import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserView,
  BankAccount,
  Withdrawal,
  ActivationCode,
  UserProfile,
} from '../backend';
import { FundType, TransactionType, WithdrawalMethod } from '../backend';

// ─── Local-storage helpers for fund activity ─────────────────────────────────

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
  localStorage.setItem('kuber_fund_activity', JSON.stringify(stored.slice(0, 200)));
}

// ─── Local-storage helpers for commission history ─────────────────────────────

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

// ─── Local-storage helpers for commission rates ───────────────────────────────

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

// ─── Local-storage helpers for user active fund type ─────────────────────────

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

// ─── Auth ─────────────────────────────────────────────────────────────────────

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

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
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
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Approval ─────────────────────────────────────────────────────────────────

export function useIsCallerApproved() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerApproved'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerApproved();
    },
    enabled: !!actor && !actorFetching,
  });
}

// ─── Admin: All Users ─────────────────────────────────────────────────────────

export function useGetAllUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserView[]>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !actorFetching,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
}

export function useGetUserById(userId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserView | null>({
    queryKey: ['user', userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserById(userId);
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

// ─── User Activation ──────────────────────────────────────────────────────────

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

export function useActivateWithCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, code }: { userId: string; code: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.activateWithCode(userId, code);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      queryClient.invalidateQueries({ queryKey: ['activationCodes'] });
    },
  });
}

// ─── Activation Codes ─────────────────────────────────────────────────────────

export function useListActivationCodes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ActivationCode[]>({
    queryKey: ['activationCodes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listActivationCodes();
    },
    enabled: !!actor && !actorFetching,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
}

// generateActivationCode() takes no parameters — backend generates the unique code itself
export function useGenerateActivationCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<string> => {
      if (!actor) throw new Error('Actor not available');
      return actor.generateActivationCode();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activationCodes'] });
    },
  });
}

// ─── Bank Accounts ────────────────────────────────────────────────────────────

export function useGetBankAccountsForUser(userId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BankAccount[]>({
    queryKey: ['bankAccounts', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getBankAccountsForUser(userId);
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetAllBankAccounts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BankAccount[]>({
    queryKey: ['allBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBankAccounts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetPendingBankAccounts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BankAccount[]>({
    queryKey: ['pendingBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingBankAccounts();
    },
    enabled: !!actor && !actorFetching,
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
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts', variables.userId] });
    },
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

// ─── Withdrawals ──────────────────────────────────────────────────────────────

export function useGetWithdrawalHistory(userId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Withdrawal[]>({
    queryKey: ['withdrawalHistory', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getWithdrawalHistory(userId);
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useHandleWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      amount,
      method,
    }: {
      userId: string;
      amount: bigint;
      method: WithdrawalMethod;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.handleWithdrawal(userId, amount, method);
    },
    onSuccess: (_data, variables) => {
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

export function useSimulateWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      amount,
      method,
    }: {
      userId: string;
      amount: bigint;
      method: WithdrawalMethod;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.simulateWithdrawal(userId, amount, method);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// ─── Commission ───────────────────────────────────────────────────────────────

export function useGetCommissionBalance(userId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['commissionBalance', userId],
    queryFn: async () => {
      if (!actor || !userId) return BigInt(0);
      return actor.getCommissionBalance(userId);
    },
    enabled: !!actor && !actorFetching && !!userId,
    refetchInterval: 4000,
  });
}

export function useGetCommissionHistory(userId: string) {
  return useQuery<CommissionHistoryEntry[]>({
    queryKey: ['commissionHistory', userId],
    queryFn: async () => getStoredCommissionHistory(userId),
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
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['commissionBalance', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// ─── Commission Rates ─────────────────────────────────────────────────────────

export function useGetCommissionRates() {
  return useQuery<CommissionRates>({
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

export function useGetUserActiveFundType(userId: string) {
  return useQuery<FundType>({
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

export function useGetFundActivity(userId?: string) {
  return useQuery<FundActivityEntry[]>({
    queryKey: ['fundActivity', userId],
    queryFn: async () => {
      const all = getStoredFundActivity();
      return userId ? all.filter((e) => e.userId === userId) : all;
    },
    refetchInterval: 3000,
  });
}

export function useTriggerFundActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      fundType,
      amount,
      transactionType,
    }: {
      userId: string;
      fundType: FundType;
      amount: bigint;
      transactionType: TransactionType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.triggerFundActivitySimulator(userId, fundType, amount, transactionType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fundActivity'] });
    },
  });
}

// ─── Support Links ────────────────────────────────────────────────────────────

export function useGetSupportLinks() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<[string, string]>({
    queryKey: ['supportLinks'],
    queryFn: async () => {
      if (!actor) return ['', ''];
      return actor.getSupportLinks();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useUpdateSupportLinks() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      telegramLink,
      whatsappLink,
    }: {
      telegramLink: string;
      whatsappLink: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSupportLinks(telegramLink, whatsappLink);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supportLinks'] });
    },
  });
}
