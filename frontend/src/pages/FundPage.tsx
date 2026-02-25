import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { CheckCircle, Clock, Plus, TrendingUp } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useGetBankAccountsForUser } from '../hooks/useQueries';
import { useAppContext } from '../context/AppContext';
import { FundType } from '../backend';

interface FundPageProps {
  fundType: FundType;
  percentage: number;
  color: string;
}

const fundConfig: Record<FundType, { label: string; description: string; icon: string }> = {
  [FundType.gaming]: { label: 'Gaming Fund', description: 'High-yield gaming investment portfolio', icon: '🎮' },
  [FundType.stock]: { label: 'Stock Fund', description: 'Diversified stock market investments', icon: '📈' },
  [FundType.political]: { label: 'Political Fund', description: 'Political sector investment fund', icon: '🏛️' },
  [FundType.mixed]: { label: 'Mixed Fund', description: 'Balanced mixed investment portfolio', icon: '⚖️' },
};

export default function FundPage({ fundType, percentage, color }: FundPageProps) {
  const navigate = useNavigate();
  const { userId } = useAppContext();
  // Pass empty string fallback so the hook receives a string, not null
  const { data: bankAccounts = [], isLoading } = useGetBankAccountsForUser(userId ?? '');

  const config = fundConfig[fundType];
  const linkedAccounts = bankAccounts.filter(acc => acc.fundType === fundType);
  const verifiedAccount = linkedAccounts.find(acc => acc.isVerified);

  return (
    <div className="page-bg min-h-screen">
      <PageHeader title={config.label} backTo="/dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Fund Header Card */}
        <div className="kuber-card p-6 text-center">
          <div className="text-5xl mb-3">{config.icon}</div>
          <h2 className="font-cinzel text-2xl font-black gold-gradient-text">{config.label}</h2>
          <p className="text-muted-foreground text-sm mt-1">{config.description}</p>
          <div className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gold/10 border border-gold/30">
            <TrendingUp size={20} className="text-gold" />
            <span className="font-cinzel text-3xl font-black text-gold">{percentage}%</span>
            <span className="text-muted-foreground text-sm">Returns</span>
          </div>
        </div>

        {/* Linked Bank Account */}
        <div className="kuber-card p-6">
          <h3 className="font-cinzel text-base font-bold text-foreground mb-4">Linked Bank Account</h3>
          {isLoading ? (
            <div className="h-20 rounded-xl shimmer" />
          ) : verifiedAccount ? (
            <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{verifiedAccount.bankName}</p>
                  <p className="text-muted-foreground text-sm">A/C: ****{verifiedAccount.accountNumber.slice(-4)}</p>
                  <p className="text-muted-foreground text-xs">IFSC: {verifiedAccount.ifscCode}</p>
                </div>
                <span className="verified-badge text-xs px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle size={12} /> Verified
                </span>
              </div>
            </div>
          ) : linkedAccounts.length > 0 ? (
            <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{linkedAccounts[0].bankName}</p>
                  <p className="text-muted-foreground text-sm">A/C: ****{linkedAccounts[0].accountNumber.slice(-4)}</p>
                </div>
                <span className="pending-badge text-xs px-3 py-1 rounded-full flex items-center gap-1">
                  <Clock size={12} /> Pending Verification
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No bank account linked to this fund.</p>
              <button
                onClick={() => navigate({ to: '/add-bank-account' })}
                className="gold-btn px-6 py-2 rounded-xl flex items-center gap-2 mx-auto text-sm"
              >
                <Plus size={16} />
                Add Bank Account
              </button>
            </div>
          )}
        </div>

        {/* Fund Activity */}
        <div className="kuber-card p-6">
          <h3 className="font-cinzel text-base font-bold text-foreground mb-4">Fund Activity</h3>
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-3">
              <TrendingUp size={24} className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">No activity yet.</p>
            <p className="text-muted-foreground text-xs mt-1">Fund activity will appear here once admin triggers simulation.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
