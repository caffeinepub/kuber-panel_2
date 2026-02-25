import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Building2, CheckCircle, Clock } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useAddBankAccount, useGetBankAccountsForUser } from '../hooks/useQueries';
import { useAppContext } from '../context/AppContext';
import { FundType } from '../backend';

const fundTypeOptions = [
  { value: FundType.gaming, label: '15% Gaming Fund' },
  { value: FundType.stock, label: '30% Stock Fund' },
  { value: FundType.political, label: '30% Political Fund' },
  { value: FundType.mixed, label: '25% Mixed Fund' },
];

export default function AddBankAccountPage() {
  const navigate = useNavigate();
  const { userId } = useAppContext();
  const addBankMutation = useAddBankAccount();
  // Pass empty string fallback so the hook receives a string, not null
  const { data: bankAccounts = [], isLoading } = useGetBankAccountsForUser(userId ?? '');

  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [internetBankingId, setInternetBankingId] = useState('');
  const [fundType, setFundType] = useState<FundType>(FundType.gaming);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!bankName || !accountNumber || !ifscCode || !internetBankingId) {
      setError('Please fill in all fields.');
      return;
    }

    if (!userId) {
      setError('Session expired. Please login again.');
      return;
    }

    try {
      await addBankMutation.mutateAsync({ userId, bankName, accountNumber, ifscCode, internetBankingId, fundType });
      setSuccess(true);
      setBankName(''); setAccountNumber(''); setIfscCode(''); setInternetBankingId('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || 'Failed to add bank account.');
    }
  };

  const fundLabel = (ft: FundType) => fundTypeOptions.find(o => o.value === ft)?.label ?? ft;

  return (
    <div className="page-bg min-h-screen">
      <PageHeader title="Add Bank Account" backTo="/dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Form */}
        <div className="kuber-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center">
              <Building2 size={20} className="text-gold" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold text-foreground">Bank Account Details</h2>
              <p className="text-muted-foreground text-xs">Your account will be verified by admin</p>
            </div>
          </div>

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle size={16} />
              Bank account submitted for verification!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gold/80 text-sm font-medium mb-2">Bank Name</label>
              <input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. State Bank of India" className="navy-input" />
            </div>
            <div>
              <label className="block text-gold/80 text-sm font-medium mb-2">Account Number</label>
              <input value={accountNumber} onChange={e => setAccountNumber(e.target.value)} placeholder="Enter account number" className="navy-input" />
            </div>
            <div>
              <label className="block text-gold/80 text-sm font-medium mb-2">IFSC Code</label>
              <input value={ifscCode} onChange={e => setIfscCode(e.target.value.toUpperCase())} placeholder="e.g. SBIN0001234" className="navy-input" />
            </div>
            <div>
              <label className="block text-gold/80 text-sm font-medium mb-2">Internet Banking ID</label>
              <input value={internetBankingId} onChange={e => setInternetBankingId(e.target.value)} placeholder="Your net banking user ID" className="navy-input" />
            </div>
            <div>
              <label className="block text-gold/80 text-sm font-medium mb-2">Fund Type</label>
              <select
                value={fundType}
                onChange={e => setFundType(e.target.value as FundType)}
                className="navy-input"
              >
                {fundTypeOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-sm text-red-400">{error}</div>
            )}

            <button type="submit" disabled={addBankMutation.isPending} className="gold-btn w-full py-3 rounded-xl flex items-center justify-center gap-2">
              {addBankMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-navy-deep/40 border-t-navy-deep rounded-full animate-spin" />
              ) : <Building2 size={18} />}
              {addBankMutation.isPending ? 'Submitting...' : 'Submit Bank Account'}
            </button>
          </form>
        </div>

        {/* Existing Accounts */}
        <div className="kuber-card p-6">
          <h3 className="font-cinzel text-base font-bold text-foreground mb-4">Your Bank Accounts</h3>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => <div key={i} className="h-16 rounded-xl shimmer" />)}
            </div>
          ) : bankAccounts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">No bank accounts added yet.</p>
          ) : (
            <div className="space-y-3">
              {bankAccounts.map((acc) => (
                <div key={acc.id.toString()} className="p-4 rounded-xl bg-navy-mid border border-gold/10">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-foreground text-sm">{acc.bankName}</p>
                      <p className="text-muted-foreground text-xs mt-1">A/C: ****{acc.accountNumber.slice(-4)}</p>
                      <p className="text-muted-foreground text-xs">Fund: {fundLabel(acc.fundType)}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full border ${acc.isVerified ? 'verified-badge' : 'pending-badge'}`}>
                      {acc.isVerified ? (
                        <span className="flex items-center gap-1"><CheckCircle size={10} /> Verified</span>
                      ) : (
                        <span className="flex items-center gap-1"><Clock size={10} /> Pending</span>
                      )}
                    </span>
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
