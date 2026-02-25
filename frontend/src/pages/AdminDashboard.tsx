import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Users, CheckCircle, XCircle, Settings, LogOut, CreditCard,
  Activity, TrendingUp, ArrowDownCircle, Key, Percent, Copy, Check,
  RefreshCw,
} from 'lucide-react';
import {
  useGetAllUsers,
  useActivateUser,
  useDeactivateUser,
  useAssignActivationCode,
  useGetPendingBankAccounts,
  useVerifyBankAccount,
  useRejectBankAccount,
  useGetSupportLinks,
  useUpdateSupportLinks,
  useApproveWithdrawal,
  useRejectWithdrawal,
  useTriggerFundActivity,
  useSimulateCommission,
  useSimulateWithdrawal,
  useGenerateActivationCode,
  useGetAllActivationCodes,
  useGetCommissionRates,
  useUpdateCommissionRates,
  useSetUserFundType,
  CommissionRates,
} from '../hooks/useQueries';
import { FundType, TransactionType, WithdrawalMethod } from '../backend';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

type TabId = 'users' | 'bank' | 'support' | 'withdrawals' | 'simulator' | 'codes' | 'commission';

function formatDate(ts: number | bigint): string {
  if (!ts) return '—';
  const ms = typeof ts === 'bigint' ? Number(ts) / 1_000_000 : ts;
  return new Date(ms).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="ml-1 text-white/40 hover:text-gold transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('users');

  // ── Data queries ──────────────────────────────────────────────────────────
  const { data: users = [], isLoading: usersLoading, refetch: refetchUsers } = useGetAllUsers();
  const { data: pendingAccounts = [] } = useGetPendingBankAccounts();
  const { data: supportLinks } = useGetSupportLinks();
  const { data: commissionRates } = useGetCommissionRates();

  // ── Activation codes ──────────────────────────────────────────────────────
  const { data: activationCodes = [] } = useGetAllActivationCodes(users);

  // ── Mutations ─────────────────────────────────────────────────────────────
  const activateUser = useActivateUser();
  const deactivateUser = useDeactivateUser();
  const assignCode = useAssignActivationCode();
  const verifyBank = useVerifyBankAccount();
  const rejectBank = useRejectBankAccount();
  const updateSupport = useUpdateSupportLinks();
  const approveWithdrawal = useApproveWithdrawal();
  const rejectWithdrawal = useRejectWithdrawal();
  const triggerActivity = useTriggerFundActivity();
  const simulateCommission = useSimulateCommission();
  const simulateWithdrawal = useSimulateWithdrawal();
  const generateCode = useGenerateActivationCode();
  const updateRates = useUpdateCommissionRates();
  const setUserFundType = useSetUserFundType();

  // ── Support form ──────────────────────────────────────────────────────────
  const [telegramLink, setTelegramLink] = useState(supportLinks?.[0] ?? '');
  const [whatsappLink, setWhatsappLink] = useState(supportLinks?.[1] ?? '');
  React.useEffect(() => {
    if (supportLinks) {
      setTelegramLink(supportLinks[0]);
      setWhatsappLink(supportLinks[1]);
    }
  }, [supportLinks]);

  // ── Simulator form ────────────────────────────────────────────────────────
  const [simUserId, setSimUserId] = useState('');
  const [simFundType, setSimFundType] = useState<FundType>(FundType.gaming);
  const [simAmount, setSimAmount] = useState('');
  const [simTxType, setSimTxType] = useState<TransactionType>(TransactionType.credit);
  const [simLabel, setSimLabel] = useState('');
  const [commSimUserId, setCommSimUserId] = useState('');
  const [commSimAmount, setCommSimAmount] = useState('');
  const [wdSimUserId, setWdSimUserId] = useState('');
  const [wdSimAmount, setWdSimAmount] = useState('');
  const [wdSimMethod, setWdSimMethod] = useState<'upi' | 'usdt' | 'bankAccount'>('upi');
  const [wdSimMethodValue, setWdSimMethodValue] = useState('');

  // ── Activation code form ──────────────────────────────────────────────────
  const [codeUserId, setCodeUserId] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  // ── Commission rates form ─────────────────────────────────────────────────
  const [rateGaming, setRateGaming] = useState(String(commissionRates?.gaming ?? 15));
  const [rateStock, setRateStock] = useState(String(commissionRates?.stock ?? 30));
  const [ratePolitical, setRatePolitical] = useState(String(commissionRates?.political ?? 30));
  const [rateMixed, setRateMixed] = useState(String(commissionRates?.mixed ?? 25));
  const [fundTypeUserId, setFundTypeUserId] = useState('');
  const [fundTypeValue, setFundTypeValue] = useState<FundType>(FundType.gaming);

  React.useEffect(() => {
    if (commissionRates) {
      setRateGaming(String(commissionRates.gaming));
      setRateStock(String(commissionRates.stock));
      setRatePolitical(String(commissionRates.political));
      setRateMixed(String(commissionRates.mixed));
    }
  }, [commissionRates]);

  const handleLogout = () => {
    localStorage.removeItem('kuber_user_id');
    localStorage.removeItem('kuber_user_email');
    localStorage.removeItem('kuber_is_admin');
    navigate({ to: '/login' });
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'codes', label: 'Activation Codes', icon: <Key className="w-4 h-4" /> },
    { id: 'commission', label: 'Commission Rates', icon: <Percent className="w-4 h-4" /> },
    { id: 'bank', label: 'Bank Verification', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'withdrawals', label: 'Withdrawals', icon: <ArrowDownCircle className="w-4 h-4" /> },
    { id: 'simulator', label: 'Simulators', icon: <Activity className="w-4 h-4" /> },
    { id: 'support', label: 'Support', icon: <Settings className="w-4 h-4" /> },
  ];

  // ── Withdrawal helpers ────────────────────────────────────────────────────
  const allWithdrawals = users.flatMap(u =>
    u.withdrawals.map((w, i) => ({ ...w, userId: u.id, userEmail: u.email, index: i }))
  );
  const pendingWithdrawals = allWithdrawals.filter(w => w.status === 'pending');

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-navy/95 backdrop-blur border-b border-gold/20 px-4 py-3 flex items-center gap-3">
        <img src="/assets/generated/kuber-logo.dim_512x512.png" alt="Kuber" className="w-8 h-8 rounded-lg" />
        <h1 className="text-lg font-bold text-gold flex-1">Admin Panel</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-white/50 hover:text-red-400 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </header>

      {/* Tab bar */}
      <div className="overflow-x-auto border-b border-white/10 bg-white/5">
        <div className="flex min-w-max px-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-gold text-gold'
                  : 'border-transparent text-white/50 hover:text-white/80'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4">

        {/* ── USERS TAB ── */}
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold text-lg">All Users ({users.length})</h2>
              <button
                onClick={() => refetchUsers()}
                className="flex items-center gap-1.5 text-white/50 hover:text-gold transition-colors text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
            {usersLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-12 text-white/40">No users registered yet.</div>
            ) : (
              <ScrollArea className="h-[calc(100vh-220px)]">
                <div className="space-y-2 pr-2">
                  {users.map(user => (
                    <div key={user.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-white font-medium text-sm truncate">{user.email}</span>
                            <Badge variant={user.activationCode ? 'default' : 'secondary'} className="text-xs">
                              {user.activationCode ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <div className="text-white/40 text-xs mt-1">
                            ID: {user.id}
                            {user.activationCode && (
                              <span className="ml-2 text-gold/70">
                                Code: {user.activationCode}
                                <CopyButton text={user.activationCode} />
                              </span>
                            )}
                          </div>
                          <div className="text-white/30 text-xs mt-0.5">
                            Balance: ₹{Number(user.commissionBalance).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap shrink-0">
                          <button
                            onClick={() => activateUser.mutate(user.id)}
                            disabled={activateUser.isPending}
                            className="flex items-center gap-1 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Activate
                          </button>
                          <button
                            onClick={() => deactivateUser.mutate(user.id)}
                            disabled={deactivateUser.isPending}
                            className="flex items-center gap-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Deactivate
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        )}

        {/* ── ACTIVATION CODES TAB ── */}
        {activeTab === 'codes' && (
          <div className="space-y-5">
            <h2 className="text-white font-semibold text-lg">Activation Codes</h2>

            {/* Generate Code Form */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-gold font-medium flex items-center gap-2">
                <Key className="w-4 h-4" />
                Generate New Code
              </h3>
              <div>
                <label className="text-white/60 text-xs mb-1 block">Select User</label>
                <select
                  value={codeUserId}
                  onChange={e => setCodeUserId(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-navy text-white">
                      {u.email} (ID: {u.id})
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={async () => {
                  if (!codeUserId) return;
                  const user = users.find(u => u.id === codeUserId);
                  if (!user) return;
                  try {
                    const code = await generateCode.mutateAsync({ userId: codeUserId, userEmail: user.email });
                    setGeneratedCode(code);
                  } catch (err) {
                    console.error(err);
                  }
                }}
                disabled={!codeUserId || generateCode.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {generateCode.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <Key className="w-4 h-4" />
                )}
                Generate & Assign Code
              </button>
              {generatedCode && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-green-400 text-xs font-medium">Code Generated!</div>
                    <div className="text-white font-mono text-sm mt-0.5 break-all">{generatedCode}</div>
                  </div>
                  <CopyButton text={generatedCode} />
                </div>
              )}
            </div>

            {/* Codes List */}
            <div>
              <h3 className="text-white/70 font-medium mb-3 text-sm">Generated Codes ({activationCodes.length})</h3>
              {activationCodes.length === 0 ? (
                <div className="text-center py-8 text-white/30 text-sm">No codes generated yet.</div>
              ) : (
                <div className="space-y-2">
                  {activationCodes.map(entry => (
                    <div key={entry.code} className="bg-white/5 border border-white/10 rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-gold text-sm">{entry.code}</span>
                            <CopyButton text={entry.code} />
                          </div>
                          <div className="text-white/40 text-xs mt-1">
                            User: {entry.userEmail}
                          </div>
                          <div className="text-white/30 text-xs">
                            Generated: {new Date(entry.generatedAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <Badge variant={entry.isUsed ? 'secondary' : 'default'} className="shrink-0">
                          {entry.isUsed ? 'Used' : 'Active'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Manual assign code */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-white/70 font-medium text-sm">Manual Code Assignment</h3>
              <ManualAssignForm users={users} assignCode={assignCode} />
            </div>
          </div>
        )}

        {/* ── COMMISSION RATES TAB ── */}
        {activeTab === 'commission' && (
          <div className="space-y-5">
            <h2 className="text-white font-semibold text-lg">Commission Rates</h2>

            {/* Rates Form */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-4">
              <h3 className="text-gold font-medium flex items-center gap-2">
                <Percent className="w-4 h-4" />
                Update Fund Type Rates
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-purple-400 text-xs mb-1 block font-medium">Gaming Fund (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rateGaming}
                    onChange={e => setRateGaming(e.target.value)}
                    className="w-full bg-white/10 border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="text-blue-400 text-xs mb-1 block font-medium">Stock Fund (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rateStock}
                    onChange={e => setRateStock(e.target.value)}
                    className="w-full bg-white/10 border border-blue-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="text-orange-400 text-xs mb-1 block font-medium">Political Fund (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={ratePolitical}
                    onChange={e => setRatePolitical(e.target.value)}
                    className="w-full bg-white/10 border border-orange-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-400"
                  />
                </div>
                <div>
                  <label className="text-teal-400 text-xs mb-1 block font-medium">Mixed Fund (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rateMixed}
                    onChange={e => setRateMixed(e.target.value)}
                    className="w-full bg-white/10 border border-teal-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  const rates: CommissionRates = {
                    gaming: Number(rateGaming),
                    stock: Number(rateStock),
                    political: Number(ratePolitical),
                    mixed: Number(rateMixed),
                  };
                  updateRates.mutate(rates);
                }}
                disabled={updateRates.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {updateRates.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <Percent className="w-4 h-4" />
                )}
                Save Commission Rates
              </button>
              {updateRates.isSuccess && (
                <div className="text-green-400 text-sm text-center flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" />
                  Rates updated successfully!
                </div>
              )}
            </div>

            {/* Assign Fund Type to User */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-white/70 font-medium text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gold" />
                Assign Fund Type to User
              </h3>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Select User</label>
                <select
                  value={fundTypeUserId}
                  onChange={e => setFundTypeUserId(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-navy text-white">
                      {u.email} (ID: {u.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Fund Type</label>
                <select
                  value={fundTypeValue}
                  onChange={e => setFundTypeValue(e.target.value as FundType)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value={FundType.gaming} className="bg-navy">Gaming (15%)</option>
                  <option value={FundType.stock} className="bg-navy">Stock (30%)</option>
                  <option value={FundType.political} className="bg-navy">Political (30%)</option>
                  <option value={FundType.mixed} className="bg-navy">Mixed (25%)</option>
                </select>
              </div>
              <button
                onClick={() => {
                  if (fundTypeUserId) {
                    setUserFundType.mutate({ userId: fundTypeUserId, fundType: fundTypeValue });
                  }
                }}
                disabled={!fundTypeUserId || setUserFundType.isPending}
                className="w-full bg-white/10 border border-white/20 text-white font-medium py-2 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50 text-sm flex items-center justify-center gap-2"
              >
                {setUserFundType.isPending ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : null}
                Assign Fund Type
              </button>
              {setUserFundType.isSuccess && (
                <div className="text-green-400 text-sm text-center flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" />
                  Fund type assigned!
                </div>
              )}
            </div>

            {/* Current Rates Display */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <h3 className="text-white/70 font-medium text-sm mb-3">Current Rates</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Gaming', value: commissionRates?.gaming ?? 15, color: 'text-purple-400' },
                  { label: 'Stock', value: commissionRates?.stock ?? 30, color: 'text-blue-400' },
                  { label: 'Political', value: commissionRates?.political ?? 30, color: 'text-orange-400' },
                  { label: 'Mixed', value: commissionRates?.mixed ?? 25, color: 'text-teal-400' },
                ].map(r => (
                  <div key={r.label} className="bg-white/5 rounded-lg p-3 text-center">
                    <div className={`text-2xl font-bold ${r.color}`}>{r.value}%</div>
                    <div className="text-white/40 text-xs mt-1">{r.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── BANK VERIFICATION TAB ── */}
        {activeTab === 'bank' && (
          <div>
            <h2 className="text-white font-semibold text-lg mb-4">
              Pending Bank Accounts ({pendingAccounts.length})
            </h2>
            {pendingAccounts.length === 0 ? (
              <div className="text-center py-12 text-white/40">No pending bank accounts.</div>
            ) : (
              <div className="space-y-3">
                {pendingAccounts.map(acc => (
                  <div key={String(acc.id)} className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-white font-medium text-sm">{acc.bankName}</div>
                        <div className="text-white/50 text-xs mt-1">
                          Acc: {acc.accountNumber} · IFSC: {acc.ifscCode}
                        </div>
                        <div className="text-white/40 text-xs">
                          User: {acc.userId} · Fund: {acc.fundType}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => verifyBank.mutate(acc.id)}
                          disabled={verifyBank.isPending}
                          className="flex items-center gap-1 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => rejectBank.mutate(acc.id)}
                          disabled={rejectBank.isPending}
                          className="flex items-center gap-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── WITHDRAWALS TAB ── */}
        {activeTab === 'withdrawals' && (
          <div>
            <h2 className="text-white font-semibold text-lg mb-4">
              Pending Withdrawals ({pendingWithdrawals.length})
            </h2>
            {pendingWithdrawals.length === 0 ? (
              <div className="text-center py-12 text-white/40">No pending withdrawals.</div>
            ) : (
              <div className="space-y-3">
                {pendingWithdrawals.map((w, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-white font-medium text-sm">{w.userEmail}</div>
                        <div className="text-gold font-bold">₹{Number(w.amount).toLocaleString('en-IN')}</div>
                        <div className="text-white/40 text-xs mt-1">
                          Method: {w.method.__kind__} · {formatDate(w.timestamp)}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => approveWithdrawal.mutate({ userId: w.userId, withdrawalIndex: BigInt(w.index) })}
                          disabled={approveWithdrawal.isPending}
                          className="flex items-center gap-1 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => rejectWithdrawal.mutate({ userId: w.userId, withdrawalIndex: BigInt(w.index) })}
                          disabled={rejectWithdrawal.isPending}
                          className="flex items-center gap-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SIMULATOR TAB ── */}
        {activeTab === 'simulator' && (
          <div className="space-y-5">
            <h2 className="text-white font-semibold text-lg">Activity Simulators</h2>

            {/* Fund Activity Simulator */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-gold font-medium flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Fund Activity Simulator
              </h3>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Select User</label>
                <select
                  value={simUserId}
                  onChange={e => setSimUserId(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-navy text-white">
                      {u.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Fund Type</label>
                  <select
                    value={simFundType}
                    onChange={e => setSimFundType(e.target.value as FundType)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                  >
                    <option value={FundType.gaming} className="bg-navy">Gaming</option>
                    <option value={FundType.stock} className="bg-navy">Stock</option>
                    <option value={FundType.political} className="bg-navy">Political</option>
                    <option value={FundType.mixed} className="bg-navy">Mixed</option>
                  </select>
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Transaction Type</label>
                  <select
                    value={simTxType}
                    onChange={e => setSimTxType(e.target.value as TransactionType)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                  >
                    <option value={TransactionType.credit} className="bg-navy">Credit</option>
                    <option value={TransactionType.debit} className="bg-navy">Debit</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Amount (₹)</label>
                <input
                  type="number"
                  value={simAmount}
                  onChange={e => setSimAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Label / Description</label>
                <input
                  type="text"
                  value={simLabel}
                  onChange={e => setSimLabel(e.target.value)}
                  placeholder="e.g. Gaming Fund Credit"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <button
                onClick={() => {
                  if (!simUserId || !simAmount) return;
                  const user = users.find(u => u.id === simUserId);
                  triggerActivity.mutate({
                    userId: simUserId,
                    userEmail: user?.email ?? simUserId,
                    fundType: simFundType,
                    amount: BigInt(simAmount),
                    transactionType: simTxType,
                    label: simLabel || `${simFundType} ${simTxType}`,
                  });
                }}
                disabled={!simUserId || !simAmount || triggerActivity.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {triggerActivity.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <Activity className="w-4 h-4" />
                )}
                Trigger Activity
              </button>
              {triggerActivity.isSuccess && (
                <div className="text-green-400 text-sm text-center">✓ Activity triggered!</div>
              )}
            </div>

            {/* Commission Simulator */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-gold font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Commission Simulator
              </h3>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Select User</label>
                <select
                  value={commSimUserId}
                  onChange={e => setCommSimUserId(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-navy text-white">
                      {u.email}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Amount (₹)</label>
                <input
                  type="number"
                  value={commSimAmount}
                  onChange={e => setCommSimAmount(e.target.value)}
                  placeholder="e.g. 1000"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <button
                onClick={() => {
                  if (!commSimUserId || !commSimAmount) return;
                  simulateCommission.mutate({ userId: commSimUserId, amount: BigInt(commSimAmount) });
                }}
                disabled={!commSimUserId || !commSimAmount || simulateCommission.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {simulateCommission.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <TrendingUp className="w-4 h-4" />
                )}
                Add Commission
              </button>
              {simulateCommission.isSuccess && (
                <div className="text-green-400 text-sm text-center">✓ Commission added!</div>
              )}
            </div>

            {/* Withdrawal Simulator */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-gold font-medium flex items-center gap-2">
                <ArrowDownCircle className="w-4 h-4" />
                Withdrawal Simulator
              </h3>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Select User</label>
                <select
                  value={wdSimUserId}
                  onChange={e => setWdSimUserId(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                >
                  <option value="">-- Select a user --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} className="bg-navy text-white">
                      {u.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Amount (₹)</label>
                  <input
                    type="number"
                    value={wdSimAmount}
                    onChange={e => setWdSimAmount(e.target.value)}
                    placeholder="e.g. 2000"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                  />
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-1 block">Method</label>
                  <select
                    value={wdSimMethod}
                    onChange={e => setWdSimMethod(e.target.value as 'upi' | 'usdt' | 'bankAccount')}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                  >
                    <option value="upi" className="bg-navy">UPI</option>
                    <option value="usdt" className="bg-navy">USDT</option>
                    <option value="bankAccount" className="bg-navy">Bank Account</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1 block">Method Value</label>
                <input
                  type="text"
                  value={wdSimMethodValue}
                  onChange={e => setWdSimMethodValue(e.target.value)}
                  placeholder="UPI ID / USDT address / Account number"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <button
                onClick={() => {
                  if (!wdSimUserId || !wdSimAmount) return;
                  let method: WithdrawalMethod;
                  if (wdSimMethod === 'upi') {
                    method = { __kind__: 'upi', upi: wdSimMethodValue };
                  } else if (wdSimMethod === 'usdt') {
                    method = { __kind__: 'usdt', usdt: wdSimMethodValue };
                  } else {
                    method = { __kind__: 'bankAccount', bankAccount: wdSimMethodValue };
                  }
                  simulateWithdrawal.mutate({ userId: wdSimUserId, amount: BigInt(wdSimAmount), method });
                }}
                disabled={!wdSimUserId || !wdSimAmount || simulateWithdrawal.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {simulateWithdrawal.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <ArrowDownCircle className="w-4 h-4" />
                )}
                Simulate Withdrawal
              </button>
              {simulateWithdrawal.isSuccess && (
                <div className="text-green-400 text-sm text-center">✓ Withdrawal simulated!</div>
              )}
            </div>
          </div>
        )}

        {/* ── SUPPORT TAB ── */}
        {activeTab === 'support' && (
          <div className="space-y-5">
            <h2 className="text-white font-semibold text-lg">Support Settings</h2>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <div>
                <label className="text-white/60 text-sm mb-1.5 block">Telegram Support Link</label>
                <input
                  type="url"
                  value={telegramLink}
                  onChange={e => setTelegramLink(e.target.value)}
                  placeholder="https://t.me/..."
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1.5 block">WhatsApp Support Link</label>
                <input
                  type="url"
                  value={whatsappLink}
                  onChange={e => setWhatsappLink(e.target.value)}
                  placeholder="https://wa.me/..."
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
              <button
                onClick={() => updateSupport.mutate({ telegramLink, whatsappLink })}
                disabled={updateSupport.isPending}
                className="w-full bg-gold text-navy font-bold py-2.5 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {updateSupport.isPending ? (
                  <div className="w-4 h-4 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
                ) : (
                  <Settings className="w-4 h-4" />
                )}
                Update Support Links
              </button>
              {updateSupport.isSuccess && (
                <div className="text-green-400 text-sm text-center">✓ Links updated!</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ── Sub-component to avoid DOM-based getElementById anti-pattern ──────────────
function ManualAssignForm({
  users,
  assignCode,
}: {
  users: { id: string; email: string }[];
  assignCode: ReturnType<typeof useAssignActivationCode>;
}) {
  const [manualUserId, setManualUserId] = useState('');
  const [manualCode, setManualCode] = useState('');
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-white/50 text-xs mb-1 block">User</label>
          <select
            value={manualUserId}
            onChange={e => setManualUserId(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
          >
            <option value="">-- Select --</option>
            {users.map(u => (
              <option key={u.id} value={u.id} className="bg-navy text-white">
                {u.email}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-white/50 text-xs mb-1 block">Code</label>
          <input
            type="text"
            value={manualCode}
            onChange={e => setManualCode(e.target.value)}
            placeholder="Activation code"
            className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/60"
          />
        </div>
      </div>
      <button
        onClick={() => {
          if (manualUserId && manualCode) {
            assignCode.mutate({ userId: manualUserId, code: manualCode });
            setManualCode('');
          }
        }}
        disabled={!manualUserId || !manualCode || assignCode.isPending}
        className="w-full bg-white/10 border border-white/20 text-white font-medium py-2 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50 text-sm"
      >
        Assign Code
      </button>
    </div>
  );
}
