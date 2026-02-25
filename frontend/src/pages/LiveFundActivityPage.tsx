import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, Wifi } from 'lucide-react';
import { useGetFundActivity, FundActivityEntry } from '../hooks/useQueries';
import { FundType, TransactionType } from '../backend';

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getFundLabel(ft: FundType): string {
  switch (ft) {
    case FundType.gaming: return 'Gaming';
    case FundType.stock: return 'Stock';
    case FundType.political: return 'Political';
    case FundType.mixed: return 'Mixed';
    default: return String(ft);
  }
}

function getFundColor(ft: FundType): string {
  switch (ft) {
    case FundType.gaming: return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    case FundType.stock: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    case FundType.political: return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    case FundType.mixed: return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
    default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
  }
}

interface TransactionRowProps {
  entry: FundActivityEntry;
  isNew: boolean;
}

function TransactionRow({ entry, isNew }: TransactionRowProps) {
  const isCredit = entry.transactionType === TransactionType.credit;
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-500 ${
        isNew
          ? 'border-gold/40 bg-gold/5 animate-slide-in'
          : 'border-white/10 bg-white/5'
      }`}
    >
      {/* Icon */}
      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
        isCredit ? 'bg-green-500/20' : 'bg-red-500/20'
      }`}>
        {isCredit
          ? <TrendingUp className="w-4 h-4 text-green-400" />
          : <TrendingDown className="w-4 h-4 text-red-400" />
        }
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-white/90 text-sm font-medium truncate">{entry.label}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${getFundColor(entry.fundType)}`}>
            {getFundLabel(entry.fundType)}
          </span>
        </div>
        <div className="text-white/40 text-xs mt-0.5">
          {entry.userEmail} · {formatDate(entry.timestamp)} {formatTime(entry.timestamp)}
        </div>
      </div>

      {/* Amount */}
      <div className={`text-sm font-bold shrink-0 ${isCredit ? 'text-green-400' : 'text-red-400'}`}>
        {isCredit ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
      </div>
    </div>
  );
}

export default function LiveFundActivityPage() {
  const navigate = useNavigate();
  const { data: activities = [], isLoading } = useGetFundActivity();
  const [newIds, setNewIds] = useState<Set<string>>(new Set<string>());
  const prevIdsRef = useRef<Set<string>>(new Set<string>());
  const [isLive, setIsLive] = useState(true);

  // Detect new entries
  useEffect(() => {
    const currentIds = new Set<string>(activities.map((a) => a.id));
    const added = new Set<string>();
    currentIds.forEach((id: string) => {
      if (!prevIdsRef.current.has(id)) added.add(id);
    });
    if (added.size > 0) {
      setNewIds((prev) => new Set<string>([...prev, ...added]));
      setTimeout(() => {
        setNewIds((prev) => {
          const next = new Set<string>(prev);
          added.forEach((id: string) => next.delete(id));
          return next;
        });
      }, 2000);
    }
    prevIdsRef.current = currentIds;
  }, [activities]);

  // Pulse live indicator
  useEffect(() => {
    const interval = setInterval(() => setIsLive((v) => !v), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-navy/95 backdrop-blur border-b border-gold/20 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: '/dashboard' })}
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-white" />
        </button>
        <div className="flex items-center gap-2 flex-1">
          <Activity className="w-5 h-5 text-gold" />
          <h1 className="text-lg font-bold text-gold">Live Fund Activity</h1>
        </div>
        {/* LIVE badge */}
        <div className="flex items-center gap-1.5 bg-red-500/20 border border-red-500/40 rounded-full px-3 py-1">
          <div className={`w-2 h-2 rounded-full bg-red-500 transition-opacity duration-500 ${isLive ? 'opacity-100' : 'opacity-30'}`} />
          <span className="text-red-400 text-xs font-bold tracking-wider">LIVE</span>
        </div>
      </header>

      {/* Stats bar */}
      <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1.5">
          <Wifi className="w-4 h-4 text-green-400" />
          <span className="text-white/60">Auto-refresh every 3s</span>
        </div>
        <div className="ml-auto text-white/40 text-xs">
          {activities.length} transaction{activities.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Feed */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Activity className="w-16 h-16 text-white/20 mb-4" />
            <p className="text-white/40 text-lg font-medium">No transactions yet</p>
            <p className="text-white/25 text-sm mt-1">Transactions will appear here in real-time</p>
          </div>
        ) : (
          activities.map((entry) => (
            <TransactionRow
              key={entry.id}
              entry={entry}
              isNew={newIds.has(entry.id)}
            />
          ))
        )}
      </main>
    </div>
  );
}
