import React from 'react';
import { History, ArrowUpCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useGetWithdrawalHistory } from '../hooks/useQueries';
import { useAppContext } from '../context/AppContext';
import { ApprovalStatus } from '../backend';

function formatMethod(method: { __kind__: string; usdt?: string; upi?: string; bankAccount?: string }): string {
  if (method.__kind__ === 'usdt') return `USDT: ${method.usdt?.slice(0, 8)}...`;
  if (method.__kind__ === 'upi') return `UPI: ${method.upi}`;
  if (method.__kind__ === 'bankAccount') return `Bank: ****${method.bankAccount?.slice(-4)}`;
  return 'Unknown';
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  return new Date(ms).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusConfig: Record<string, { label: string; className: string }> = {
  [ApprovalStatus.pending]: { label: 'Pending', className: 'status-pending' },
  [ApprovalStatus.approved]: { label: 'Approved', className: 'status-approved' },
  [ApprovalStatus.rejected]: { label: 'Rejected', className: 'status-rejected' },
};

export default function WithdrawalHistoryPage() {
  const { userId } = useAppContext();
  // Pass empty string fallback so the hook receives a string, not null
  const { data: withdrawals = [], isLoading } = useGetWithdrawalHistory(userId ?? '');

  return (
    <div className="page-bg min-h-screen">
      <PageHeader title="Withdrawal History" backTo="/dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="kuber-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <History size={24} className="text-purple-400" />
          </div>
          <div>
            <h2 className="font-cinzel text-lg font-bold text-foreground">Withdrawal History</h2>
            <p className="text-muted-foreground text-xs">{withdrawals.length} total requests</p>
          </div>
        </div>

        {/* List */}
        <div className="kuber-card p-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl shimmer" />
              ))}
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                <ArrowUpCircle size={32} className="text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-sm font-medium">No withdrawals yet</p>
              <p className="text-muted-foreground text-xs mt-1">Your withdrawal requests will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {[...withdrawals].reverse().map((w, idx) => {
                const sc = statusConfig[w.status as string] ?? statusConfig[ApprovalStatus.pending];
                return (
                  <div key={idx} className="p-4 rounded-xl bg-navy-mid border border-gold/10">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-foreground text-lg">
                          ₹{Number(w.amount).toLocaleString('en-IN')}
                        </p>
                        <p className="text-muted-foreground text-xs mt-1">
                          {formatMethod(w.method as { __kind__: string; usdt?: string; upi?: string; bankAccount?: string })}
                        </p>
                        <p className="text-muted-foreground text-xs mt-0.5">{formatTimestamp(w.timestamp)}</p>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full border ${sc.className}`}>
                        {sc.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
