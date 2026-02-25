import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { FundType, TransactionType, UserView, WithdrawalMethod } from '../backend';

// ─── Auth / Profile ───────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: { displayName: string; email: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── User Auth ────────────────────────────────────────────────────────────────

export function useLoginUser() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.loginUser(email, password);
    },
  });
}

export function useRegisterUser() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerUser(email, password);
    },
  });
}

// ─── Caller Status ────────────────────────────────────────────────────────────

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerApproved() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['isCallerApproved'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerApproved();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Admin: Users ─────────────────────────────────────────────────────────────

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.activateUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useDeactivateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deactivateUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useAssignActivationCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, code }: { userId: string; code: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.assignActivationCode(userId, code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allActivationCodes'] });
    },
  });
}

export function useActivateWithCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, code }: { userId: string; code: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.activateWithCode(userId, code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['userById'] });
    },
  });
}

// ─── Activation Codes ─────────────────────────────────────────────────────────

export interface ActivationCodeEntry {
  code: string;
  userId: string;
  userEmail: string;
  isUsed: boolean;
  generatedAt: number;
}

function getStoredActivationCodes(): ActivationCodeEntry[] {
  try {
    const stored = localStorage.getItem('kuber_activation_codes');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveActivationCodes(codes: ActivationCodeEntry[]) {
  localStorage.setItem('kuber_activation_codes', JSON.stringify(codes));
}

export function useGetAllActivationCodes(users: UserView[]) {
  return useQuery({
    queryKey: ['allActivationCodes', users.map(u => u.id + (u.activationCode ?? ''))],
    queryFn: async () => {
      const stored = getStoredActivationCodes();
      return stored.map(entry => {
        const user = users.find(u => u.id === entry.userId);
        return { ...entry, userEmail: user?.email ?? entry.userEmail };
      });
    },
    enabled: true,
  });
}

export function useGenerateActivationCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, userEmail }: { userId: string; userEmail: string }) => {
      if (!actor) throw new Error('Actor not available');
      const code =
        'KP-' +
        Math.random().toString(36).substring(2, 8).toUpperCase() +
        '-' +
        Date.now().toString(36).toUpperCase();
      await actor.assignActivationCode(userId, code);
      const stored = getStoredActivationCodes();
      const existing = stored.findIndex(e => e.userId === userId);
      const entry: ActivationCodeEntry = {
        code,
        userId,
        userEmail,
        isUsed: false,
        generatedAt: Date.now(),
      };
      if (existing >= 0) {
        stored[existing] = entry;
      } else {
        stored.push(entry);
      }
      saveActivationCodes(stored);
      return code;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allActivationCodes'] });
    },
  });
}

// ─── Bank Accounts ────────────────────────────────────────────────────────────

export function useGetPendingBankAccounts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['pendingBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingBankAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBankAccounts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['allBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBankAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVerifyBankAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (accountId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.verifyBankAccount(accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingBankAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['allBankAccounts'] });
    },
  });
}

export function useRejectBankAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (accountId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectBankAccount(accountId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingBankAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['allBankAccounts'] });
    },
  });
}

// useGetBankAccountsForUser accepts string (callers must pass '' instead of null)
export function useGetBankAccountsForUser(userId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['bankAccountsForUser', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getBankAccountsForUser(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useAddBankAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      userId: string;
      bankName: string;
      accountNumber: string;
      ifscCode: string;
      internetBankingId: string;
      fundType: FundType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addBankAccount(
        params.userId,
        params.bankName,
        params.accountNumber,
        params.ifscCode,
        params.internetBankingId,
        params.fundType
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bankAccountsForUser', variables.userId] });
    },
  });
}

// ─── Support Links ────────────────────────────────────────────────────────────

export function useGetSupportLinks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['supportLinks'],
    queryFn: async () => {
      if (!actor) return ['', ''] as [string, string];
      return actor.getSupportLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateSupportLinks() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ telegramLink, whatsappLink }: { telegramLink: string; whatsappLink: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSupportLinks(telegramLink, whatsappLink);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supportLinks'] });
    },
  });
}

// ─── Withdrawals ──────────────────────────────────────────────────────────────

// useGetWithdrawalHistory accepts string (callers must pass '' instead of null)
export function useGetWithdrawalHistory(userId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['withdrawalHistory', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getWithdrawalHistory(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useHandleWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { userId: string; amount: bigint; method: WithdrawalMethod }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.handleWithdrawal(params.userId, params.amount, params.method);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalHistory', variables.userId] });
    },
  });
}

export function useApproveWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, withdrawalIndex }: { userId: string; withdrawalIndex: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveWithdrawal(userId, withdrawalIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useRejectWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, withdrawalIndex }: { userId: string; withdrawalIndex: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectWithdrawal(userId, withdrawalIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// ─── Commission ───────────────────────────────────────────────────────────────

export interface CommissionHistoryEntry {
  id: string;
  userId: string;
  amount: number;
  fundType: FundType;
  rate: number;
  timestamp: number;
  label: string;
}

function getStoredCommissionHistory(userId: string): CommissionHistoryEntry[] {
  try {
    const stored = localStorage.getItem(`kuber_commission_history_${userId}`);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// useGetCommissionBalance accepts string (callers must pass '' instead of null)
export function useGetCommissionBalance(userId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['commissionBalance', userId],
    queryFn: async () => {
      if (!actor || !userId) return BigInt(0);
      return actor.getCommissionBalance(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
    refetchInterval: 4000,
  });
}

export function useGetCommissionHistory(userId: string) {
  return useQuery({
    queryKey: ['commissionHistory', userId],
    queryFn: async () => {
      return getStoredCommissionHistory(userId);
    },
    enabled: !!userId,
    refetchInterval: 4000,
  });
}

export function useSimulateCommission() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount }: { userId: string; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.simulateCommission(userId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissionBalance'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// ─── Commission Rates ─────────────────────────────────────────────────────────

export interface CommissionRates {
  gaming: number;
  stock: number;
  political: number;
  mixed: number;
}

const DEFAULT_COMMISSION_RATES: CommissionRates = {
  gaming: 15,
  stock: 30,
  political: 30,
  mixed: 25,
};

function getStoredCommissionRates(): CommissionRates {
  try {
    const stored = localStorage.getItem('kuber_commission_rates');
    return stored ? JSON.parse(stored) : DEFAULT_COMMISSION_RATES;
  } catch {
    return DEFAULT_COMMISSION_RATES;
  }
}

function saveCommissionRates(rates: CommissionRates) {
  localStorage.setItem('kuber_commission_rates', JSON.stringify(rates));
}

export function useGetCommissionRates() {
  return useQuery({
    queryKey: ['commissionRates'],
    queryFn: async () => getStoredCommissionRates(),
    refetchInterval: 5000,
  });
}

export function useUpdateCommissionRates() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rates: CommissionRates) => {
      saveCommissionRates(rates);
      return rates;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissionRates'] });
    },
  });
}

// ─── User Active Fund Type ────────────────────────────────────────────────────

function getStoredUserFundType(userId: string): FundType {
  try {
    const stored = localStorage.getItem(`kuber_user_fund_type_${userId}`);
    return (stored as FundType) || FundType.gaming;
  } catch {
    return FundType.gaming;
  }
}

function saveUserFundType(userId: string, fundType: FundType) {
  localStorage.setItem(`kuber_user_fund_type_${userId}`, fundType);
}

export function useGetUserActiveFundType(userId: string) {
  return useQuery({
    queryKey: ['userActiveFundType', userId],
    queryFn: async () => getStoredUserFundType(userId),
    enabled: !!userId,
    refetchInterval: 5000,
  });
}

export function useSetUserFundType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, fundType }: { userId: string; fundType: FundType }) => {
      saveUserFundType(userId, fundType);
      return { userId, fundType };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['userActiveFundType', data.userId] });
    },
  });
}

// ─── Fund Activity ────────────────────────────────────────────────────────────

export interface FundActivityEntry {
  id: string;
  userId: string;
  userEmail: string;
  fundType: FundType;
  amount: number;
  transactionType: TransactionType;
  timestamp: number;
  label: string;
}

function getStoredFundActivity(): FundActivityEntry[] {
  try {
    const stored = localStorage.getItem('kuber_fund_activity');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveFundActivityEntry(entry: FundActivityEntry) {
  const stored = getStoredFundActivity();
  stored.unshift(entry);
  const trimmed = stored.slice(0, 200);
  localStorage.setItem('kuber_fund_activity', JSON.stringify(trimmed));
}

export function useGetFundActivity(userId?: string) {
  return useQuery({
    queryKey: ['fundActivity', userId],
    queryFn: async () => {
      const all = getStoredFundActivity();
      if (userId) {
        return all.filter(e => e.userId === userId);
      }
      return all;
    },
    refetchInterval: 3000,
  });
}

export function useTriggerFundActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      userId: string;
      userEmail: string;
      fundType: FundType;
      amount: bigint;
      transactionType: TransactionType;
      label: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.triggerFundActivitySimulator(
        params.userId,
        params.fundType,
        params.amount,
        params.transactionType
      );
      const entry: FundActivityEntry = {
        id: Date.now().toString() + Math.random().toString(36).substring(2),
        userId: params.userId,
        userEmail: params.userEmail,
        fundType: params.fundType,
        amount: Number(params.amount),
        transactionType: params.transactionType,
        timestamp: Date.now(),
        label: params.label,
      };
      saveFundActivityEntry(entry);

      if (params.transactionType === TransactionType.credit) {
        const rates = getStoredCommissionRates();
        const userFundType = getStoredUserFundType(params.userId);
        const rate = rates[userFundType as keyof CommissionRates] ?? 15;
        const commissionAmount = Math.floor(Number(params.amount) * rate / 100);
        const commEntry: CommissionHistoryEntry = {
          id: Date.now().toString() + Math.random().toString(36).substring(2),
          userId: params.userId,
          amount: commissionAmount,
          fundType: params.fundType,
          rate,
          timestamp: Date.now(),
          label: `Commission from ${params.label}`,
        };
        const history = getStoredCommissionHistory(params.userId);
        history.unshift(commEntry);
        localStorage.setItem(
          `kuber_commission_history_${params.userId}`,
          JSON.stringify(history.slice(0, 100))
        );
      }

      return entry;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fundActivity'] });
      queryClient.invalidateQueries({ queryKey: ['commissionHistory'] });
      queryClient.invalidateQueries({ queryKey: ['commissionBalance'] });
    },
  });
}

export function useSimulateWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { userId: string; amount: bigint; method: WithdrawalMethod }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.simulateWithdrawal(params.userId, params.amount, params.method);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}
