import React, { useState } from 'react';
import { ArrowUpCircle, CheckCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useGetCommissionBalance, useHandleWithdrawal } from '../hooks/useQueries';
import { useAppContext } from '../context/AppContext';
import { WithdrawalMethod } from '../backend';

type MethodType = 'usdt' | 'upi' | 'bankAccount';

export default function WithdrawalPage() {
  const { userId } = useAppContext();
  // Pass empty string fallback so the hook receives a string, not null
  const { data: balance } = useGetCommissionBalance(userId ?? '');
  const withdrawalMutation = useHandleWithdrawal();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<MethodType>('upi');
  const [methodDetail, setMethodDetail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const formattedBalance = balance !== undefined ? Number(balance) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const amountNum = parseInt(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (amountNum > formattedBalance) {
      setError('Withdrawal amount exceeds available balance.');
      return;
    }
    if (!methodDetail) {
      setError('Please enter the payment details.');
      return;
    }
    if (!userId) {
      setError('Session expired. Please login again.');
      return;
    }

    let withdrawalMethod: WithdrawalMethod;
    if (method === 'usdt') {
      withdrawalMethod = { __kind__: 'usdt', usdt: methodDetail };
    } else if (method === 'upi') {
      withdrawalMethod = { __kind__: 'upi', upi: methodDetail };
    } else {
      withdrawalMethod = { __kind__: 'bankAccount', bankAccount: methodDetail };
    }

    try {
      await withdrawalMutation.mutateAsync({ userId, amount: BigInt(amountNum), method: withdrawalMethod });
      setSuccess(true);
      setAmount(''); setMethodDetail('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || 'Withdrawal request failed.');
    }
  };

  const methodLabels: Record<MethodType, string> = {
    usdt: 'USDT Wallet Address',
    upi: 'UPI ID',
    bankAccount: 'Bank Account Number',
  };

  const methodPlaceholders: Record<MethodType, string> = {
    usdt: 'Enter USDT wallet address',
    upi: 'e.g. name@upi',
    bankAccount: 'Enter bank account number',
  };

  return (
    <div className="page-bg min-h-screen">
      <PageHeader title="Withdrawal" backTo="/dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Balance */}
        <div className="kuber-card p-6 text-center">
          <p className="text-muted-foreground text-sm mb-1">Available Balance</p>
          <div className="font-cinzel text-4xl font-black gold-gradient-text">₹{formattedBalance.toLocaleString('en-IN')}</div>
          <p className="text-muted-foreground text-xs mt-1">Commission balance available for withdrawal</p>
        </div>

        {/* Form */}
        <div className="kuber-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <ArrowUpCircle size={20} className="text-blue-400" />
            </div>
            <h2 className="font-cinzel text-lg font-bold text-foreground">Request Withdrawal</h2>
          </div>

          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-400" />
              </div>
              <h3 className="font-cinzel text-xl text-gold mb-2">Request Submitted!</h3>
              <p className="text-muted-foreground text-sm">Your withdrawal request is pending admin approval.</p>
              <button onClick={() => setSuccess(false)} className="mt-4 text-gold text-sm underline hover:text-gold-light">
                Make another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">Amount (₹)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="Enter withdrawal amount"
                  className="navy-input"
                  min="1"
                  max={formattedBalance}
                />
              </div>

              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">Withdrawal Method</label>
                <select value={method} onChange={e => { setMethod(e.target.value as MethodType); setMethodDetail(''); }} className="navy-input">
                  <option value="upi">UPI</option>
                  <option value="usdt">USDT</option>
                  <option value="bankAccount">Bank Account</option>
                </select>
              </div>

              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">{methodLabels[method]}</label>
                <input
                  type="text"
                  value={methodDetail}
                  onChange={e => setMethodDetail(e.target.value)}
                  placeholder={methodPlaceholders[method]}
                  className="navy-input"
                />
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-sm text-red-400">{error}</div>
              )}

              <button type="submit" disabled={withdrawalMutation.isPending} className="gold-btn w-full py-3 rounded-xl flex items-center justify-center gap-2">
                {withdrawalMutation.isPending ? (
                  <div className="w-5 h-5 border-2 border-navy-deep/40 border-t-navy-deep rounded-full animate-spin" />
                ) : <ArrowUpCircle size={18} />}
                {withdrawalMutation.isPending ? 'Processing...' : 'Submit Withdrawal Request'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
