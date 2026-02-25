import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, TrendingUp, Wallet, Percent, Clock, Wifi } from 'lucide-react';
import {
  useGetCommissionBalance,
  useGetCommissionHistory,
  useGetUserActiveFundType,
  useGetCommissionRates,
} from '../hooks/useQueries';
import { FundType } from '../backend';

const userId = localStorage.getItem('kuber_user_id') || '';

function getFundLabel(ft: FundType): string {
  switch (ft) {
    case FundType.gaming: return 'Gaming Fund';
    case FundType.stock: return 'Stock Fund';
    case FundType.political: return 'Political Fund';
    case FundType.mixed: return 'Mixed Fund';
    default: return String(ft);
  }
}

function getFundColor(ft: FundType): string {
  switch (ft) {
    case FundType.gaming: return 'text-purple-400';
    case FundType.stock: return 'text-blue-400';
    case FundType.political: return 'text-orange-400';
    case FundType.mixed: return 'text-teal-400';
    default: return 'text-white/60';
  }
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function MyCommissionPage() {
  const navigate = useNavigate();
  const uid = userId;

  const { data: balance = BigInt(0), isLoading: balanceLoading } = useGetCommissionBalance(uid);
  const { data: history = [] } = useGetCommissionHistory(uid);
  const { data: activeFundType = FundType.gaming } = useGetUserActiveFundType(uid);
  const { data: rates } = useGetCommissionRates();

  const currentRate = rates ? rates[activeFundType as keyof typeof rates] ?? 15 : 15;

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
          <TrendingUp className="w-5 h-5 text-gold" />
          <h1 className="text-lg font-bold text-gold">My Commission</h1>
        </div>
        <div className="flex items-center gap-1.5 bg-green-500/20 border border-green-500/40 rounded-full px-3 py-1">
          <Wifi className="w-3 h-3 text-green-400" />
          <span className="text-green-400 text-xs font-bold">LIVE</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {/* Balance Card */}
        <div className="rounded-2xl bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/30 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-5 h-5 text-gold" />
            <span className="text-white/60 text-sm">Total Commission Balance</span>
          </div>
          {balanceLoading ? (
            <div className="h-10 w-40 bg-white/10 rounded-lg animate-pulse" />
          ) : (
            <div className="text-4xl font-bold text-gold">
              ₹{Number(balance).toLocaleString('en-IN')}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-white/40">Active Fund:</span>
            <span className={`font-semibold ${getFundColor(activeFundType)}`}>
              {getFundLabel(activeFundType)}
            </span>
          </div>
        </div>

        {/* Rate Card */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
            <Percent className="w-6 h-6 text-gold" />
          </div>
          <div>
            <div className="text-white/50 text-xs mb-1">Current Commission Rate</div>
            <div className="text-2xl font-bold text-gold">{currentRate}%</div>
            <div className="text-white/40 text-xs mt-0.5">
              Based on {getFundLabel(activeFundType)}
            </div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-white/40 text-xs mb-1">All Rates</div>
            <div className="text-xs space-y-0.5">
              <div className="text-purple-400">Gaming: {rates?.gaming ?? 15}%</div>
              <div className="text-blue-400">Stock: {rates?.stock ?? 30}%</div>
              <div className="text-orange-400">Political: {rates?.political ?? 30}%</div>
              <div className="text-teal-400">Mixed: {rates?.mixed ?? 25}%</div>
            </div>
          </div>
        </div>

        {/* Commission History */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-gold" />
            <h2 className="text-white/80 font-semibold">Commission History</h2>
            <span className="ml-auto text-white/30 text-xs">{history.length} entries</span>
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl bg-white/5 border border-white/10 p-8 text-center">
              <TrendingUp className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/40">No commission history yet</p>
              <p className="text-white/25 text-xs mt-1">Credits will appear here in real-time</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map(entry => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white/80 text-sm font-medium truncate">{entry.label}</div>
                    <div className="text-white/40 text-xs mt-0.5">
                      {getFundLabel(entry.fundType)} · {entry.rate}% rate · {formatTime(entry.timestamp)}
                    </div>
                  </div>
                  <div className="text-green-400 font-bold text-sm shrink-0">
                    +₹{entry.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
