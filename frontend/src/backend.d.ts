import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BankAccount {
    id: BankAccountId;
    ifscCode: string;
    userId: UserId;
    internetBankingId: string;
    bankName: string;
    isVerified: boolean;
    fundType: FundType;
    accountNumber: string;
}
export type WithdrawalMethod = {
    __kind__: "upi";
    upi: string;
} | {
    __kind__: "bankAccount";
    bankAccount: string;
} | {
    __kind__: "usdt";
    usdt: string;
};
export type Time = bigint;
export interface UserView {
    id: UserId;
    commissionBalance: bigint;
    isActive: boolean;
    email: string;
    withdrawals: Array<Withdrawal>;
    registrationTime: Time;
}
export interface ActivationCode {
    code: string;
    createdAt: Time;
    isUsed: boolean;
}
export type UserId = string;
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface Withdrawal {
    status: ApprovalStatus;
    method: WithdrawalMethod;
    userId: UserId;
    timestamp: Time;
    amount: bigint;
}
export type BankAccountId = bigint;
export interface UserProfile {
    displayName: string;
    email: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum FundType {
    mixed = "mixed",
    gaming = "gaming",
    stock = "stock",
    political = "political"
}
export enum TransactionType {
    credit = "credit",
    debit = "debit"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activateUser(userId: UserId): Promise<void>;
    activateWithCode(userId: UserId, code: string): Promise<void>;
    addBankAccount(userId: UserId, bankName: string, accountNumber: string, ifscCode: string, internetBankingId: string, fundType: FundType): Promise<void>;
    approveWithdrawal(userId: UserId, withdrawalIndex: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deactivateUser(userId: UserId): Promise<void>;
    generateActivationCode(): Promise<string>;
    getAllBankAccounts(): Promise<Array<BankAccount>>;
    getAllUsers(): Promise<Array<UserView>>;
    getBankAccountsForUser(userId: UserId): Promise<Array<BankAccount>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommissionBalance(userId: UserId): Promise<bigint>;
    getPendingBankAccounts(): Promise<Array<BankAccount>>;
    getSupportLinks(): Promise<[string, string]>;
    getUserById(userId: UserId): Promise<UserView | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWithdrawalHistory(userId: UserId): Promise<Array<Withdrawal>>;
    handleWithdrawal(userId: UserId, amount: bigint, method: WithdrawalMethod): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    listActivationCodes(): Promise<Array<ActivationCode>>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    loginUser(email: string, password: string): Promise<string>;
    registerUser(email: string, password: string): Promise<void>;
    rejectBankAccount(accountId: BankAccountId): Promise<void>;
    rejectWithdrawal(userId: UserId, withdrawalIndex: bigint): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    simulateCommission(userId: UserId, amount: bigint): Promise<void>;
    simulateWithdrawal(userId: UserId, amount: bigint, method: WithdrawalMethod): Promise<void>;
    triggerFundActivitySimulator(userId: UserId, fundType: FundType, amount: bigint, transactionType: TransactionType): Promise<void>;
    updateSupportLinks(telegramLink: string, whatsappLink: string): Promise<void>;
    verifyBankAccount(accountId: BankAccountId): Promise<void>;
}
