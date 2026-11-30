// Regression tests for booking/credit invariants (FR05-FR08, NFR02-03).
// Runs against the compiled service (npm test builds first) with an in-memory
// Prisma stand-in. Every call yields to the event loop, so concurrent calls
// interleave like separate requests. It cannot prove PostgreSQL locking;
// that needs the DB-backed acceptance tests (T04-T08).
const test = require('node:test');
const assert = require('node:assert/strict');
const { BookingsService } = require('../dist/modules/bookings/bookings.service.js');
const { LedgerService } = require('../dist/modules/ledger/ledger.service.js');

const tick = () => new Promise((r) => setImmediate(r));
const matches = (row, where) =>
  Object.entries(where).every(([k, v]) => {
    if (v && typeof v === 'object' && 'in' in v) return v.in.includes(row[k]);
    if (v && typeof v === 'object' && 'gte' in v) return row[k] >= v.gte;
    if (v && typeof v === 'object') return true; // relation filters: single studio in tests
    return row[k] === v;
  });
const apply = (row, data) => {
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === 'object' && 'increment' in v) row[k] += v.increment;
    else if (v && typeof v === 'object' && 'decrement' in v) row[k] -= v.decrement;
    else row[k] = v;
  }
};

function fakeDb({ credits = 10, status = 'CONFIRMED', checkedInAt = null } = {}) {
  const future = new Date(Date.now() + 86_400_000);
  const slot = { id: 's1', bookedCount: 1, startTime: future, endTime: future };
  const classSlot = { ...slot, classType: { id: 'ct', name: 'Yoga', creditCost: 3, studio: {} } };
  const profile = { id: 'c1', credits };
  const booking = { id: 'b1', consumerId: 'c1', classSlotId: 's1', creditsCost: 3, status, checkedInAt };
  const view = () => ({ ...booking, classSlot });
  const table = (rows) => ({
    async findUnique({ where }) { await tick(); const r = rows.find((x) => matches(x, where)); return r ? { ...r } : null; },
    async update({ where, data }) { await tick(); const r = rows.find((x) => matches(x, where)); apply(r, data); return { ...r }; },
    async updateMany({ where, data }) {
      await tick();
      const hit = rows.filter((x) => matches(x, where));
      hit.forEach((r) => apply(r, data)); // match and write in one step, like a single SQL UPDATE
      return { count: hit.length };
    },
  });
  const db = {
    consumerProfile: table([profile]),
    classSlot: table([slot]),
    booking: {
      ...table([booking]),
      async findFirst({ where }) { await tick(); return matches(booking, { id: where.id }) ? view() : null; },
      async findUniqueOrThrow() { await tick(); return view(); },
      async update({ data }) { await tick(); apply(booking, data); return view(); },
    },
  };
  db.$transaction = (fn) => fn(db);
  return { db, profile, slot, booking };
}

const services = (db) => {
  const ledger = new LedgerService(db);
  return { ledger, bookings: new BookingsService(db, ledger) };
};
const studio = { studioId: 'st1' };

test('debit is refused when balance is too low and leaves it unchanged', async () => {
  const { db, profile } = fakeDb({ credits: 2 });
  assert.equal(await services(db).ledger.debitCredits('c1', 3), false);
  assert.equal(profile.credits, 2);
});

test('two concurrent debits cannot overdraw one balance', async () => {
  const { db, profile } = fakeDb({ credits: 5 });
  const { ledger } = services(db);
  const results = await Promise.all([ledger.debitCredits('c1', 5), ledger.debitCredits('c1', 5)]);
  assert.deepEqual(results.sort(), [false, true]);
  assert.equal(profile.credits, 0);
});

test('two concurrent cancellations refund once and free one place', async () => {
  const { db, profile, slot, booking } = fakeDb({ credits: 0 });
  const { bookings } = services(db);
  const results = await Promise.allSettled([
    bookings.cancelBooking('c1', 'b1'),
    bookings.cancelBookingByStudio(studio, 'b1'),
  ]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(profile.credits, 3);
  assert.equal(slot.bookedCount, 0);
  assert.match(booking.status, /^CANCELLED_BY_/);
});

for (const status of ['NO_SHOW', 'COMPLETED', 'CANCELLED_BY_USER']) {
  test(`studio cannot cancel and refund a ${status} booking`, async () => {
    const { db, profile, slot } = fakeDb({ credits: 0, status });
    await assert.rejects(services(db).bookings.cancelBookingByStudio(studio, 'b1'));
    assert.equal(profile.credits, 0);
    assert.equal(slot.bookedCount, 1);
  });
}

test('staff cannot check in a cancelled booking', async () => {
  const { db, booking } = fakeDb({ status: 'CANCELLED_BY_USER' });
  await assert.rejects(services(db).bookings.staffCheckIn(studio, 'b1'));
  assert.equal(booking.checkedInAt, null);
});

test('no-show only applies to confirmed bookings not checked in', async () => {
  for (const state of [{ status: 'CANCELLED_BY_STUDIO' }, { status: 'CONFIRMED', checkedInAt: new Date() }]) {
    const { db, booking } = fakeDb(state);
    await assert.rejects(services(db).bookings.markNoShow(studio, 'b1'));
    assert.equal(booking.status, state.status);
  }
  const { db, booking } = fakeDb();
  await services(db).bookings.markNoShow(studio, 'b1');
  assert.equal(booking.status, 'NO_SHOW');
});
