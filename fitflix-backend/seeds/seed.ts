import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as argon2 from 'argon2';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding FitFlix database...');

  // ------------------------------------
  // Hash the shared test password
  // ------------------------------------
  const passwordHash = await argon2.hash('TestPassword123!', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  // ------------------------------------
  // 1. Admin user
  // ------------------------------------
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fitflix.com' },
    update: {},
    create: {
      email: 'admin@fitflix.com',
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      adminProfile: {
        create: { permissions: JSON.parse('["*"]') },
      },
    },
  });
  console.log(`  Admin user: ${admin.email}`);

  // ------------------------------------
  // 2. Consumer users
  // ------------------------------------
  const consumer1 = await prisma.user.upsert({
    where: { email: 'consumer@test.com' },
    update: {},
    create: {
      email: 'consumer@test.com',
      passwordHash,
      role: 'CONSUMER',
      status: 'ACTIVE',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      consumerProfile: {
        create: {
          firstName: 'Jane',
          lastName: 'Doe',
          phone: '+37060000001',
          credits: 20,
        },
      },
    },
    include: { consumerProfile: true },
  });

  const consumer2 = await prisma.user.upsert({
    where: { email: 'consumer2@test.com' },
    update: {},
    create: {
      email: 'consumer2@test.com',
      passwordHash,
      role: 'CONSUMER',
      status: 'ACTIVE',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      consumerProfile: {
        create: {
          firstName: 'John',
          lastName: 'Smith',
          phone: '+37060000002',
          credits: 20,
        },
      },
    },
    include: { consumerProfile: true },
  });
  console.log(`  Consumers: ${consumer1.email}, ${consumer2.email}`);

  // ------------------------------------
  // 3. Studio staff users
  // ------------------------------------
  const staffUser1 = await prisma.user.upsert({
    where: { email: 'owner@yogastudio.com' },
    update: {},
    create: {
      email: 'owner@yogastudio.com',
      passwordHash,
      role: 'STUDIO_STAFF',
      status: 'ACTIVE',
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  const staffUser2 = await prisma.user.upsert({
    where: { email: 'staff@pilateshub.com' },
    update: {},
    create: {
      email: 'staff@pilateshub.com',
      passwordHash,
      role: 'STUDIO_STAFF',
      status: 'ACTIVE',
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });
  console.log(`  Staff: ${staffUser1.email}, ${staffUser2.email}`);

  // ------------------------------------
  // 4. Studios
  // ------------------------------------
  const defaultSettings = {
    bookingWindow: { openDays: 7, closeMins: 60 },
    cancellation: { allowedMins: 120, refundCredits: true },
    notifications: { email: true, sms: false },
  };

  const zenYoga = await prisma.studio.upsert({
    where: { slug: 'zen-yoga-studio' },
    update: {},
    create: {
      name: 'Zen Yoga Studio',
      slug: 'zen-yoga-studio',
      description:
        'A peaceful yoga studio in the heart of Vilnius offering a variety of yoga and meditation classes.',
      status: 'ACTIVE',
      settings: defaultSettings,
      approvedAt: new Date(),
    },
  });

  const pilatesHub = await prisma.studio.upsert({
    where: { slug: 'pilates-hub' },
    update: {},
    create: {
      name: 'Pilates Hub',
      slug: 'pilates-hub',
      description:
        'Modern Pilates and HIIT studio with state-of-the-art equipment and expert instructors.',
      status: 'ACTIVE',
      settings: defaultSettings,
      approvedAt: new Date(),
    },
  });
  console.log(`  Studios: ${zenYoga.name}, ${pilatesHub.name}`);

  // ------------------------------------
  // 5. Locations (one per studio)
  // ------------------------------------
  const zenLocation = await prisma.studioLocation.create({
    data: {
      studioId: zenYoga.id,
      name: 'Zen Yoga - Old Town',
      address: 'Pilies g. 22, Vilnius',
      city: 'Vilnius',
      postalCode: 'LT-01123',
      country: 'LT',
      latitude: 54.6834,
      longitude: 25.2876,
      amenities: ['Showers', 'Mat rental', 'Changing rooms', 'Water fountain'],
    },
  });

  const pilatesLocation = await prisma.studioLocation.create({
    data: {
      studioId: pilatesHub.id,
      name: 'Pilates Hub - Gedimino',
      address: 'Gedimino pr. 45, Vilnius',
      city: 'Vilnius',
      postalCode: 'LT-01504',
      country: 'LT',
      latitude: 54.6872,
      longitude: 25.2797,
      amenities: ['Showers', 'Lockers', 'Reformers', 'Parking'],
    },
  });
  console.log(`  Locations created for both studios`);

  // ------------------------------------
  // 6. StudioStaff records (OWNER role)
  // ------------------------------------
  await prisma.studioStaff.upsert({
    where: {
      userId_studioId: {
        userId: staffUser1.id,
        studioId: zenYoga.id,
      },
    },
    update: {},
    create: {
      userId: staffUser1.id,
      studioId: zenYoga.id,
      role: 'OWNER',
    },
  });

  await prisma.studioStaff.upsert({
    where: {
      userId_studioId: {
        userId: staffUser2.id,
        studioId: pilatesHub.id,
      },
    },
    update: {},
    create: {
      userId: staffUser2.id,
      studioId: pilatesHub.id,
      role: 'OWNER',
    },
  });
  console.log(`  Studio staff linked`);

  // ------------------------------------
  // 7. Instructors
  // ------------------------------------
  const instructorAnna = await prisma.instructor.create({
    data: {
      studioId: zenYoga.id,
      name: 'Anna Petrova',
      bio: 'Certified Hatha & Vinyasa instructor with 10 years of experience.',
      specialties: ['Hatha Yoga', 'Vinyasa', 'Meditation'],
    },
  });

  const instructorMark = await prisma.instructor.create({
    data: {
      studioId: zenYoga.id,
      name: 'Mark Jonaitis',
      bio: 'Power yoga and breathwork specialist.',
      specialties: ['Power Yoga', 'Breathwork'],
    },
  });

  const instructorLina = await prisma.instructor.create({
    data: {
      studioId: pilatesHub.id,
      name: 'Lina Kazlauskaite',
      bio: 'Former ballet dancer and certified Pilates trainer.',
      specialties: ['Pilates', 'HIIT', 'Barre'],
    },
  });
  console.log(
    `  Instructors: ${instructorAnna.name}, ${instructorMark.name}, ${instructorLina.name}`,
  );

  // ------------------------------------
  // 8. Class types
  // ------------------------------------
  const yogaFlow = await prisma.classType.create({
    data: {
      studioId: zenYoga.id,
      name: 'Yoga Flow',
      description: 'Dynamic vinyasa flow linking breath with movement.',
      category: 'Yoga',
      subcategory: 'Vinyasa',
      level: 'ALL_LEVELS',
      durationMinutes: 60,
      creditCost: 1,
      classFormat: 'IN_PERSON',
    },
  });

  const meditation = await prisma.classType.create({
    data: {
      studioId: zenYoga.id,
      name: 'Meditation',
      description: 'Guided meditation and mindfulness practice.',
      category: 'Wellness',
      subcategory: 'Meditation',
      level: 'ALL_LEVELS',
      durationMinutes: 45,
      creditCost: 1,
      classFormat: 'HYBRID',
    },
  });

  const hiit = await prisma.classType.create({
    data: {
      studioId: pilatesHub.id,
      name: 'HIIT',
      description:
        'High-intensity interval training to build strength and endurance.',
      category: 'Fitness',
      subcategory: 'HIIT',
      level: 'INTERMEDIATE',
      durationMinutes: 45,
      creditCost: 2,
      classFormat: 'IN_PERSON',
    },
  });

  const pilates = await prisma.classType.create({
    data: {
      studioId: pilatesHub.id,
      name: 'Pilates',
      description: 'Core-strengthening Pilates on reformer machines.',
      category: 'Pilates',
      subcategory: 'Reformer',
      level: 'BEGINNER',
      durationMinutes: 55,
      creditCost: 2,
      classFormat: 'IN_PERSON',
    },
  });
  console.log(
    `  Class types: ${yogaFlow.name}, ${meditation.name}, ${hiit.name}, ${pilates.name}`,
  );

  // ------------------------------------
  // 9. Class slots — 15 slots over next 7 days
  // ------------------------------------
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  function slotDate(dayOffset: number, hour: number): Date {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, 0, 0, 0);
    return d;
  }

  function endDate(start: Date, durationMinutes: number): Date {
    return new Date(start.getTime() + durationMinutes * 60_000);
  }

  const slotDefs = [
    // Day 1
    { classType: yogaFlow, location: zenLocation, instructor: instructorAnna, day: 1, hour: 9, capacity: 20 },
    { classType: meditation, location: zenLocation, instructor: instructorAnna, day: 1, hour: 11, capacity: 15 },
    { classType: hiit, location: pilatesLocation, instructor: instructorLina, day: 1, hour: 17, capacity: 18 },
    // Day 2
    { classType: pilates, location: pilatesLocation, instructor: instructorLina, day: 2, hour: 9, capacity: 15 },
    { classType: yogaFlow, location: zenLocation, instructor: instructorMark, day: 2, hour: 14, capacity: 20 },
    { classType: hiit, location: pilatesLocation, instructor: instructorLina, day: 2, hour: 19, capacity: 18 },
    // Day 3
    { classType: meditation, location: zenLocation, instructor: instructorAnna, day: 3, hour: 9, capacity: 15 },
    { classType: yogaFlow, location: zenLocation, instructor: instructorAnna, day: 3, hour: 17, capacity: 20 },
    { classType: pilates, location: pilatesLocation, instructor: instructorLina, day: 3, hour: 14, capacity: 15 },
    // Day 4
    { classType: hiit, location: pilatesLocation, instructor: instructorLina, day: 4, hour: 11, capacity: 18 },
    { classType: yogaFlow, location: zenLocation, instructor: instructorMark, day: 4, hour: 9, capacity: 20 },
    // Day 5
    { classType: meditation, location: zenLocation, instructor: instructorAnna, day: 5, hour: 14, capacity: 15 },
    { classType: pilates, location: pilatesLocation, instructor: instructorLina, day: 5, hour: 17, capacity: 15 },
    // Day 6
    { classType: yogaFlow, location: zenLocation, instructor: instructorAnna, day: 6, hour: 9, capacity: 20 },
    // Day 7
    { classType: hiit, location: pilatesLocation, instructor: instructorLina, day: 7, hour: 11, capacity: 18 },
  ];

  const classSlots = [];
  for (const def of slotDefs) {
    const start = slotDate(def.day, def.hour);
    const slot = await prisma.classSlot.create({
      data: {
        classTypeId: def.classType.id,
        locationId: def.location.id,
        instructorId: def.instructor.id,
        startTime: start,
        endTime: endDate(start, def.classType.durationMinutes),
        capacity: def.capacity,
        status: 'SCHEDULED',
      },
    });
    classSlots.push(slot);
  }
  console.log(`  Created ${classSlots.length} class slots`);

  // ------------------------------------
  // 10. Sample bookings for consumer1
  // ------------------------------------
  const consumer1Profile = consumer1.consumerProfile!;

  // Book the first Yoga Flow (slot 0) and the first HIIT (slot 2)
  await prisma.booking.create({
    data: {
      consumerId: consumer1Profile.id,
      classSlotId: classSlots[0].id,
      status: 'CONFIRMED',
      creditsCost: yogaFlow.creditCost,
    },
  });

  await prisma.booking.create({
    data: {
      consumerId: consumer1Profile.id,
      classSlotId: classSlots[2].id,
      status: 'CONFIRMED',
      creditsCost: hiit.creditCost,
    },
  });

  // Update bookedCount on the slots
  await prisma.classSlot.update({
    where: { id: classSlots[0].id },
    data: { bookedCount: 1 },
  });
  await prisma.classSlot.update({
    where: { id: classSlots[2].id },
    data: { bookedCount: 1 },
  });

  // Deduct credits from consumer1
  await prisma.consumerProfile.update({
    where: { id: consumer1Profile.id },
    data: { credits: 20 - yogaFlow.creditCost - hiit.creditCost },
  });

  console.log(`  Created 2 bookings for ${consumer1.email}`);

  console.log('\nSeed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
