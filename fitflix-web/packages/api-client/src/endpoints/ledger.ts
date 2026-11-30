import { apiClient } from '../client';
import type { CreditBalanceResponse, CreditPack, CreditPurchase } from '../types';

export const ledgerEndpoints = {
  getBalance: () =>
    apiClient.get<CreditBalanceResponse>('/me/balance'),
  getCreditPacks: () =>
    apiClient.get<CreditPack[]>('/me/credit-packs'),
  buyCredits: (packId: string) =>
    apiClient.post<CreditPurchase>('/me/buy-credits', { packId }),
  getPurchases: () =>
    apiClient.get<CreditPurchase[]>('/me/purchases'),
};
