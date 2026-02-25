import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Users,
  Key,
  CreditCard,
  Activity,
  Settings,
  LogOut,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Plus,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  UserCheck,
  UserX,
  DollarSign,
  Building2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import {
  useGetAllUsers,
  useListActivationCodes,
  useGenerateActivationCode,
  useGetPendingBankAccounts,
  useGetAllBankAccounts,
  useVerifyBankAccount,
  useRejectBankAccount,
  useSimulateCommission,
  useTriggerFundActivity,
  useApproveWithdrawal,
  useRejectWithdrawal,
  useGetSupportLinks,
  useUpdateSupportLinks,
  useActivateUser,
  useDeactivateUser,
  useSimulateWithdrawal,
} from '../hooks/useQueries';
import { ApprovalStatus, FundType, TransactionType } from '../backend';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMethod(method: { __kind__: string; upi?: string; bankAccount?: string; usdt?: string }): string {
  if (method.__kind__ === 'upi') return `UPI: ${method.upi}`;
  if (method.__kind__ === 'bankAccount') return `Bank: ${method.bankAccount}`;
  if (method.__kind__ === 'usdt') return `USDT: ${method.usdt}`;
  return 'Unknown';
}

// ─── ActivationCodesTab ───────────────────────────────────────────────────────

interface ActivationCodesTabProps {
  users: Array<{ id: string; email: string }>;
}

function ActivationCodesTab({ users: _users }: ActivationCodesTabProps) {
  const [lastGeneratedCode, setLastGeneratedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const generateMutation = useGenerateActivationCode();
  const { data: activationCodes = [], isLoading: codesLoading, refetch: refetchCodes } = useListActivationCodes();

  const handleGenerate = async () => {
    try {
      const newCode = await generateMutation.mutateAsync();
      setLastGeneratedCode(newCode);
    } catch {
      // error shown via mutation state
    }
  };

  const handleCopy = (c: string) => {
    navigator.clipboard.writeText(c);
    setCopiedCode(c);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const unusedCount = activationCodes.filter((c) => !c.isUsed).length;
  const usedCount = activationCodes.filter((c) => c.isUsed).length;

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-gold/20 bg-navy-dark/60">
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-gold">{activationCodes.length}</p>
            <p className="text-gold/50 text-xs mt-0.5">Total Codes</p>
          </CardContent>
        </Card>
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-green-400">{unusedCount}</p>
            <p className="text-green-400/60 text-xs mt-0.5">Unused</p>
          </CardContent>
        </Card>
        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold text-red-400">{usedCount}</p>
            <p className="text-red-400/60 text-xs mt-0.5">Used</p>
          </CardContent>
        </Card>
      </div>

      {/* Generate Card */}
      <Card className="border-gold/30 bg-navy-dark/60">
        <CardHeader>
          <CardTitle className="text-gold text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Generate New Activation Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gold/50 text-sm">
            Click the button below to generate a unique, single-use activation code. Share it with the user who needs to activate their account.
          </p>

          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="gold-btn w-full sm:w-auto"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Generating...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Generate Code
              </>
            )}
          </Button>

          {/* Generated Code Display */}
          {lastGeneratedCode && !generateMutation.isPending && (
            <div className="mt-2 p-4 rounded-xl border border-gold/40 bg-gold/5 space-y-2">
              <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                <CheckCircle className="w-4 h-4" />
                New code generated successfully!
              </div>
              <div className="flex items-center gap-3">
                <code className="flex-1 font-mono text-gold font-bold text-lg tracking-widest bg-navy-dark/80 rounded-lg px-4 py-2 border border-gold/20 select-all">
                  {lastGeneratedCode}
                </code>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleCopy(lastGeneratedCode)}
                  className="text-gold/60 hover:text-gold border border-gold/20 hover:border-gold/40"
                  title="Copy code"
                >
                  {copiedCode === lastGeneratedCode ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-gold/40 text-xs">
                ⚠️ This code can only be used once. Share it with the intended user.
              </p>
            </div>
          )}

          {generateMutation.isError && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4" />
              {(generateMutation.error as Error)?.message || 'Failed to generate code. Please try again.'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Codes List */}
      <Card className="border-gold/20 bg-navy-dark/60">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-gold text-base">All Activation Codes</CardTitle>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => refetchCodes()}
            className="text-gold/60 hover:text-gold"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {codesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-gold" />
            </div>
          ) : activationCodes.length === 0 ? (
            <div className="text-center py-8 text-gold/40">
              No activation codes generated yet. Click "Generate Code" to create one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gold/20">
                    <TableHead className="text-gold/70">Code</TableHead>
                    <TableHead className="text-gold/70">Status</TableHead>
                    <TableHead className="text-gold/70">Created At</TableHead>
                    <TableHead className="text-gold/70 text-right">Copy</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...activationCodes]
                    .sort((a, b) => Number(b.createdAt - a.createdAt))
                    .map((ac) => (
                      <TableRow
                        key={ac.code}
                        className={`border-gold/10 transition-colors ${
                          ac.isUsed ? 'opacity-50 hover:opacity-60' : 'hover:bg-gold/5'
                        }`}
                      >
                        <TableCell>
                          <code
                            className={`font-mono font-semibold text-sm ${
                              ac.isUsed ? 'line-through text-gold/40' : 'text-gold'
                            }`}
                          >
                            {ac.code}
                          </code>
                        </TableCell>
                        <TableCell>
                          {ac.isUsed ? (
                            <Badge className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs">
                              <XCircle className="w-3 h-3 mr-1" />
                              Used
                            </Badge>
                          ) : (
                            <Badge className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Unused
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-gold/60 text-sm">{formatDate(ac.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleCopy(ac.code)}
                            disabled={ac.isUsed}
                            className="text-gold/60 hover:text-gold disabled:opacity-30"
                            title={ac.isUsed ? 'Code already used' : 'Copy code'}
                          >
                            {copiedCode === ac.code ? (
                              <Check className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main AdminDashboard ──────────────────────────────────────────────────────

export default function AdminDashboard() {
  const navigate = useNavigate();

  // Queries
  const { data: allUsers = [], isLoading: usersLoading, refetch: refetchUsers } = useGetAllUsers();
  const { data: pendingBankAccounts = [], isLoading: pendingBALoading } = useGetPendingBankAccounts();
  const { data: allBankAccounts = [] } = useGetAllBankAccounts();
  const { data: supportLinks } = useGetSupportLinks();

  // Mutations
  const verifyBankMutation = useVerifyBankAccount();
  const rejectBankMutation = useRejectBankAccount();
  const simulateCommissionMutation = useSimulateCommission();
  const triggerFundMutation = useTriggerFundActivity();
  const approveWithdrawalMutation = useApproveWithdrawal();
  const rejectWithdrawalMutation = useRejectWithdrawal();
  const updateSupportMutation = useUpdateSupportLinks();
  const activateUserMutation = useActivateUser();
  const deactivateUserMutation = useDeactivateUser();
  const simulateWithdrawalMutation = useSimulateWithdrawal();

  // Local state
  const [commissionUserId, setCommissionUserId] = useState('');
  const [commissionAmount, setCommissionAmount] = useState('');
  const [fundUserId, setFundUserId] = useState('');
  const [fundAmount, setFundAmount] = useState('');
  const [fundType, setFundType] = useState<FundType>(FundType.gaming);
  const [fundTxType, setFundTxType] = useState<TransactionType>(TransactionType.credit);
  const [telegramLink, setTelegramLink] = useState(supportLinks?.[0] ?? '');
  const [whatsappLink, setWhatsappLink] = useState(supportLinks?.[1] ?? '');
  const [supportSuccess, setSupportSuccess] = useState('');
  const [withdrawalUserId, setWithdrawalUserId] = useState('');
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalMethod, setWithdrawalMethod] = useState<'upi' | 'bankAccount' | 'usdt'>('upi');
  const [withdrawalMethodValue, setWithdrawalMethodValue] = useState('');

  React.useEffect(() => {
    if (supportLinks) {
      setTelegramLink(supportLinks[0]);
      setWhatsappLink(supportLinks[1]);
    }
  }, [supportLinks]);

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('isAdmin');
    navigate({ to: '/login' });
  };

  const handleSimulateCommission = async () => {
    if (!commissionUserId || !commissionAmount) return;
    try {
      await simulateCommissionMutation.mutateAsync({
        userId: commissionUserId,
        amount: BigInt(commissionAmount),
      });
      setCommissionUserId('');
      setCommissionAmount('');
    } catch {}
  };

  const handleTriggerFund = async () => {
    if (!fundUserId || !fundAmount) return;
    try {
      await triggerFundMutation.mutateAsync({
        userId: fundUserId,
        fundType,
        amount: BigInt(fundAmount),
        transactionType: fundTxType,
      });
      setFundUserId('');
      setFundAmount('');
    } catch {}
  };

  const handleUpdateSupport = async () => {
    try {
      await updateSupportMutation.mutateAsync({ telegramLink, whatsappLink });
      setSupportSuccess('Support links updated!');
      setTimeout(() => setSupportSuccess(''), 3000);
    } catch {}
  };

  const handleSimulateWithdrawal = async () => {
    if (!withdrawalUserId || !withdrawalAmount || !withdrawalMethodValue) return;
    let method: { __kind__: string; upi?: string; bankAccount?: string; usdt?: string };
    if (withdrawalMethod === 'upi') method = { __kind__: 'upi', upi: withdrawalMethodValue };
    else if (withdrawalMethod === 'bankAccount') method = { __kind__: 'bankAccount', bankAccount: withdrawalMethodValue };
    else method = { __kind__: 'usdt', usdt: withdrawalMethodValue };

    try {
      await simulateWithdrawalMutation.mutateAsync({
        userId: withdrawalUserId,
        amount: BigInt(withdrawalAmount),
        method: method as any,
      });
      setWithdrawalUserId('');
      setWithdrawalAmount('');
      setWithdrawalMethodValue('');
    } catch {}
  };

  // Collect all withdrawals from all users for admin view
  const allWithdrawals = allUsers.flatMap((u) =>
    u.withdrawals.map((w, idx) => ({ ...w, userEmail: u.email, userId: u.id, index: idx }))
  );

  return (
    <div className="min-h-screen bg-navy-dark text-gold">
      {/* Header */}
      <header className="border-b border-gold/20 bg-navy-dark/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/generated/kuber-logo.dim_512x512.png" alt="Kuber" className="w-8 h-8 rounded-full" />
            <div>
              <h1 className="text-gold font-bold text-lg leading-none">Kuber Panel</h1>
              <p className="text-gold/50 text-xs">Admin Dashboard</p>
            </div>
          </div>
          <Button onClick={handleLogout} variant="ghost" size="sm" className="text-gold/70 hover:text-gold">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="bg-navy-mid/50 border border-gold/20 flex-wrap h-auto gap-1 p-1">
            <TabsTrigger value="users" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <Users className="w-3 h-3 mr-1" /> Users
            </TabsTrigger>
            <TabsTrigger value="activation" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <Key className="w-3 h-3 mr-1" /> Activation Codes
            </TabsTrigger>
            <TabsTrigger value="bank" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <Building2 className="w-3 h-3 mr-1" /> Bank Accounts
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <CreditCard className="w-3 h-3 mr-1" /> Withdrawals
            </TabsTrigger>
            <TabsTrigger value="commission" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <DollarSign className="w-3 h-3 mr-1" /> Commission
            </TabsTrigger>
            <TabsTrigger value="fund" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <Activity className="w-3 h-3 mr-1" /> Fund Activity
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gold data-[state=active]:text-navy-dark text-gold/70 text-xs sm:text-sm">
              <Settings className="w-3 h-3 mr-1" /> Settings
            </TabsTrigger>
          </TabsList>

          {/* ── USERS TAB ── */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-gold font-semibold text-lg">Registered Users</h2>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => refetchUsers()}
                className="text-gold/70 hover:text-gold"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Refresh
              </Button>
            </div>

            {usersLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : allUsers.length === 0 ? (
              <Card className="border-gold/20 bg-navy-dark/60">
                <CardContent className="py-12 text-center text-gold/40">
                  No users registered yet.
                </CardContent>
              </Card>
            ) : (
              <Card className="border-gold/20 bg-navy-dark/60">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gold/20">
                          <TableHead className="text-gold/70">ID</TableHead>
                          <TableHead className="text-gold/70">Email</TableHead>
                          <TableHead className="text-gold/70">Registered At</TableHead>
                          <TableHead className="text-gold/70">Status</TableHead>
                          <TableHead className="text-gold/70">Commission</TableHead>
                          <TableHead className="text-gold/70">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allUsers.map((user) => (
                          <TableRow key={user.id} className="border-gold/10 hover:bg-gold/5">
                            <TableCell className="text-gold/60 text-xs font-mono">{user.id}</TableCell>
                            <TableCell className="text-gold text-sm">{user.email}</TableCell>
                            <TableCell className="text-gold/60 text-xs">{formatDate(user.registrationTime)}</TableCell>
                            <TableCell>
                              {user.isActive ? (
                                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Active</Badge>
                              ) : (
                                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-gold/80 text-sm">
                              ₹{user.commissionBalance.toString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {user.isActive ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => deactivateUserMutation.mutate(user.id)}
                                    disabled={deactivateUserMutation.isPending}
                                    className="text-red-400 hover:text-red-300 hover:bg-red-400/10 text-xs h-7 px-2"
                                  >
                                    {deactivateUserMutation.isPending ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <><UserX className="w-3 h-3 mr-1" />Deactivate</>
                                    )}
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => activateUserMutation.mutate(user.id)}
                                    disabled={activateUserMutation.isPending}
                                    className="text-green-400 hover:text-green-300 hover:bg-green-400/10 text-xs h-7 px-2"
                                  >
                                    {activateUserMutation.isPending ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <><UserCheck className="w-3 h-3 mr-1" />Activate</>
                                    )}
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ── ACTIVATION CODES TAB ── */}
          <TabsContent value="activation" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Activation Codes</h2>
            <ActivationCodesTab users={allUsers.map((u) => ({ id: u.id, email: u.email }))} />
          </TabsContent>

          {/* ── BANK ACCOUNTS TAB ── */}
          <TabsContent value="bank" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Bank Accounts</h2>

            {/* Pending */}
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Pending Verification
                  {pendingBankAccounts.length > 0 && (
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 ml-2">
                      {pendingBankAccounts.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingBALoading ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-gold" />
                  </div>
                ) : pendingBankAccounts.length === 0 ? (
                  <p className="text-gold/40 text-sm text-center py-4">No pending bank accounts.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gold/20">
                          <TableHead className="text-gold/70">User ID</TableHead>
                          <TableHead className="text-gold/70">Bank</TableHead>
                          <TableHead className="text-gold/70">Account No.</TableHead>
                          <TableHead className="text-gold/70">IFSC</TableHead>
                          <TableHead className="text-gold/70">Fund Type</TableHead>
                          <TableHead className="text-gold/70">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingBankAccounts.map((acc) => (
                          <TableRow key={acc.id.toString()} className="border-gold/10 hover:bg-gold/5">
                            <TableCell className="text-gold/60 text-xs font-mono">{acc.userId}</TableCell>
                            <TableCell className="text-gold text-sm">{acc.bankName}</TableCell>
                            <TableCell className="text-gold/80 text-sm font-mono">{acc.accountNumber}</TableCell>
                            <TableCell className="text-gold/80 text-sm font-mono">{acc.ifscCode}</TableCell>
                            <TableCell>
                              <Badge className="bg-gold/10 text-gold border-gold/20 text-xs capitalize">
                                {acc.fundType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => verifyBankMutation.mutate(acc.id)}
                                  disabled={verifyBankMutation.isPending}
                                  className="text-green-400 hover:text-green-300 hover:bg-green-400/10 text-xs h-7 px-2"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Verify
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => rejectBankMutation.mutate(acc.id)}
                                  disabled={rejectBankMutation.isPending}
                                  className="text-red-400 hover:text-red-300 hover:bg-red-400/10 text-xs h-7 px-2"
                                >
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* All Bank Accounts */}
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">All Bank Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                {allBankAccounts.length === 0 ? (
                  <p className="text-gold/40 text-sm text-center py-4">No bank accounts added yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gold/20">
                          <TableHead className="text-gold/70">User ID</TableHead>
                          <TableHead className="text-gold/70">Bank</TableHead>
                          <TableHead className="text-gold/70">Account No.</TableHead>
                          <TableHead className="text-gold/70">Fund Type</TableHead>
                          <TableHead className="text-gold/70">Verified</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allBankAccounts.map((acc) => (
                          <TableRow key={acc.id.toString()} className="border-gold/10 hover:bg-gold/5">
                            <TableCell className="text-gold/60 text-xs font-mono">{acc.userId}</TableCell>
                            <TableCell className="text-gold text-sm">{acc.bankName}</TableCell>
                            <TableCell className="text-gold/80 text-sm font-mono">{acc.accountNumber}</TableCell>
                            <TableCell>
                              <Badge className="bg-gold/10 text-gold border-gold/20 text-xs capitalize">
                                {acc.fundType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {acc.isVerified ? (
                                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Verified</Badge>
                              ) : (
                                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">Pending</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── WITHDRAWALS TAB ── */}
          <TabsContent value="withdrawals" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Withdrawal Requests</h2>

            {/* Simulate Withdrawal */}
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">Simulate Withdrawal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">User ID</Label>
                    <Input
                      value={withdrawalUserId}
                      onChange={(e) => setWithdrawalUserId(e.target.value)}
                      placeholder="User ID"
                      className="navy-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Amount (₹)</Label>
                    <Input
                      type="number"
                      value={withdrawalAmount}
                      onChange={(e) => setWithdrawalAmount(e.target.value)}
                      placeholder="Amount"
                      className="navy-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Method</Label>
                    <Select value={withdrawalMethod} onValueChange={(v) => setWithdrawalMethod(v as any)}>
                      <SelectTrigger className="navy-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-navy-dark border-gold/20">
                        <SelectItem value="upi" className="text-gold/90">UPI</SelectItem>
                        <SelectItem value="bankAccount" className="text-gold/90">Bank Account</SelectItem>
                        <SelectItem value="usdt" className="text-gold/90">USDT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Method Value</Label>
                    <Input
                      value={withdrawalMethodValue}
                      onChange={(e) => setWithdrawalMethodValue(e.target.value)}
                      placeholder="UPI ID / Account / Address"
                      className="navy-input"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleSimulateWithdrawal}
                  disabled={!withdrawalUserId || !withdrawalAmount || !withdrawalMethodValue || simulateWithdrawalMutation.isPending}
                  className="gold-btn"
                >
                  {simulateWithdrawalMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Simulate Withdrawal
                </Button>
              </CardContent>
            </Card>

            {/* All Withdrawals */}
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">All Withdrawals</CardTitle>
              </CardHeader>
              <CardContent>
                {allWithdrawals.length === 0 ? (
                  <p className="text-gold/40 text-sm text-center py-4">No withdrawal requests yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gold/20">
                          <TableHead className="text-gold/70">User</TableHead>
                          <TableHead className="text-gold/70">Amount</TableHead>
                          <TableHead className="text-gold/70">Method</TableHead>
                          <TableHead className="text-gold/70">Status</TableHead>
                          <TableHead className="text-gold/70">Date</TableHead>
                          <TableHead className="text-gold/70">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allWithdrawals.map((w, i) => (
                          <TableRow key={i} className="border-gold/10 hover:bg-gold/5">
                            <TableCell className="text-gold/80 text-sm">{w.userEmail}</TableCell>
                            <TableCell className="text-gold text-sm font-semibold">₹{w.amount.toString()}</TableCell>
                            <TableCell className="text-gold/60 text-xs">{formatMethod(w.method as any)}</TableCell>
                            <TableCell>
                              {w.status === ApprovalStatus.pending && (
                                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">Pending</Badge>
                              )}
                              {w.status === ApprovalStatus.approved && (
                                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Approved</Badge>
                              )}
                              {w.status === ApprovalStatus.rejected && (
                                <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">Rejected</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-gold/60 text-xs">{formatDate(w.timestamp)}</TableCell>
                            <TableCell>
                              {w.status === ApprovalStatus.pending && (
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => approveWithdrawalMutation.mutate({ userId: w.userId, withdrawalIndex: BigInt(w.index) })}
                                    disabled={approveWithdrawalMutation.isPending}
                                    className="text-green-400 hover:text-green-300 hover:bg-green-400/10 text-xs h-7 px-2"
                                  >
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => rejectWithdrawalMutation.mutate({ userId: w.userId, withdrawalIndex: BigInt(w.index) })}
                                    disabled={rejectWithdrawalMutation.isPending}
                                    className="text-red-400 hover:text-red-300 hover:bg-red-400/10 text-xs h-7 px-2"
                                  >
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── COMMISSION TAB ── */}
          <TabsContent value="commission" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Commission Management</h2>
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">Simulate Commission Credit</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">User ID</Label>
                    <Input
                      value={commissionUserId}
                      onChange={(e) => setCommissionUserId(e.target.value)}
                      placeholder="User ID"
                      className="navy-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Amount (₹)</Label>
                    <Input
                      type="number"
                      value={commissionAmount}
                      onChange={(e) => setCommissionAmount(e.target.value)}
                      placeholder="Amount"
                      className="navy-input"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleSimulateCommission}
                  disabled={!commissionUserId || !commissionAmount || simulateCommissionMutation.isPending}
                  className="gold-btn"
                >
                  {simulateCommissionMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Credit Commission
                </Button>
                {simulateCommissionMutation.isSuccess && (
                  <p className="text-green-400 text-sm flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Commission credited successfully!
                  </p>
                )}
                {simulateCommissionMutation.isError && (
                  <p className="text-red-400 text-sm flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {(simulateCommissionMutation.error as Error)?.message || 'Failed to credit commission'}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── FUND ACTIVITY TAB ── */}
          <TabsContent value="fund" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Fund Activity Simulator</h2>
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">Trigger Fund Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">User ID</Label>
                    <Input
                      value={fundUserId}
                      onChange={(e) => setFundUserId(e.target.value)}
                      placeholder="User ID"
                      className="navy-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Amount (₹)</Label>
                    <Input
                      type="number"
                      value={fundAmount}
                      onChange={(e) => setFundAmount(e.target.value)}
                      placeholder="Amount"
                      className="navy-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Fund Type</Label>
                    <Select value={fundType} onValueChange={(v) => setFundType(v as FundType)}>
                      <SelectTrigger className="navy-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-navy-dark border-gold/20">
                        {Object.values(FundType).map((ft) => (
                          <SelectItem key={ft} value={ft} className="text-gold/90 capitalize">{ft}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gold/80 text-sm">Transaction Type</Label>
                    <Select value={fundTxType} onValueChange={(v) => setFundTxType(v as TransactionType)}>
                      <SelectTrigger className="navy-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-navy-dark border-gold/20">
                        <SelectItem value={TransactionType.credit} className="text-gold/90">Credit</SelectItem>
                        <SelectItem value={TransactionType.debit} className="text-gold/90">Debit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  onClick={handleTriggerFund}
                  disabled={!fundUserId || !fundAmount || triggerFundMutation.isPending}
                  className="gold-btn"
                >
                  {triggerFundMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Trigger Fund Activity
                </Button>
                {triggerFundMutation.isSuccess && (
                  <p className="text-green-400 text-sm flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Fund activity triggered!
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── SETTINGS TAB ── */}
          <TabsContent value="settings" className="space-y-4">
            <h2 className="text-gold font-semibold text-lg">Settings</h2>
            <Card className="border-gold/20 bg-navy-dark/60">
              <CardHeader>
                <CardTitle className="text-gold text-base">Support Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-gold/80 text-sm">Telegram Link</Label>
                  <Input
                    value={telegramLink}
                    onChange={(e) => setTelegramLink(e.target.value)}
                    placeholder="https://t.me/..."
                    className="navy-input"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-gold/80 text-sm">WhatsApp Link</Label>
                  <Input
                    value={whatsappLink}
                    onChange={(e) => setWhatsappLink(e.target.value)}
                    placeholder="https://wa.me/..."
                    className="navy-input"
                  />
                </div>
                <Button
                  onClick={handleUpdateSupport}
                  disabled={updateSupportMutation.isPending}
                  className="gold-btn"
                >
                  {updateSupportMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Update Support Links
                </Button>
                {supportSuccess && (
                  <p className="text-green-400 text-sm flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> {supportSuccess}
                  </p>
                )}
                {updateSupportMutation.isError && (
                  <p className="text-red-400 text-sm flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {(updateSupportMutation.error as Error)?.message || 'Failed to update links'}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-gold/10 mt-12 py-4 text-center">
        <p className="text-gold/20 text-xs">
          © {new Date().getFullYear()} Kuber Panel · Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gold/40"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
