import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Lock,
  DollarSign,
  Globe,
} from 'lucide-react';
import { User } from '../types';
import { Language, translations } from '../lib/i18n';

interface DonateModalProps {
  currentUser: User | null;
  currentLang: Language;
  onClose: () => void;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

const PRESETS = [10, 15, 25, 50, 100];

export const DonateModal: React.FC<DonateModalProps> = ({
  currentUser,
  currentLang,
  onClose,
}) => {
  const t = translations[currentLang];

  const [amount, setAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [currency, setCurrency] = useState('USD');
  const [purpose, setPurpose] = useState<'Platform Donation' | 'Featured Task Listing ($15)' | 'Corporate CSR Sponsorship'>('Platform Donation');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<any | null>(null);

  const selectedCurrencyObj = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
  const finalAmount = customAmount ? Number(customAmount) : amount;

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalAmount || finalAmount <= 0) return;

    setIsProcessing(true);
    try {
      const res = await fetch('/api/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'u_sarah',
          userName: currentUser?.name || 'Anonymous Donor',
          amount: finalAmount,
          currency,
          purpose,
          paymentMethod: 'Stripe Credit Card',
        }),
      });

      const data = await res.json();
      if (data.donation) {
        setReceipt(data.donation);
      }
    } catch (err) {
      console.error('Payment error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-200 my-8">
        {/* Header */}
        <div className="bg-white/5 p-6 relative flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center border border-indigo-500/30">
              <Heart className="w-5 h-5 fill-indigo-300" />
            </div>
            <div>
              <span className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                Stripe Payments & Support
              </span>
              <h2 className="text-xl font-extrabold text-white">
                Donate or Upgrade
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-2xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          /* Receipt Screen */
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-300 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-white">Payment Successful!</h3>
            <p className="text-slate-300 text-xs sm:text-sm">
              Thank you for supporting VolunteerConnect! Your transaction has been securely processed by Stripe.
            </p>

            <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl text-left space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400 font-medium">Receipt ID</span>
                <span className="font-mono font-bold text-white">{receipt.id}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400 font-medium">Amount Paid</span>
                <span className="font-bold text-emerald-400">
                  {selectedCurrencyObj.symbol}
                  {receipt.amount} {receipt.currency}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400 font-medium">Purpose</span>
                <span className="font-semibold text-white">{receipt.purpose}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Payment Gateway</span>
                <span className="font-semibold text-white">Stripe Live Checkout</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl border border-indigo-400/30 shadow-lg shadow-indigo-600/30 transition cursor-pointer"
            >
              Done & Return to Feed
            </button>
          </div>
        ) : (
          /* Payment Form Screen */
          <form onSubmit={handleDonate} className="p-6 space-y-5">
            {/* Purpose Option */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Select Purpose
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPurpose('Platform Donation');
                    setAmount(25);
                  }}
                  className={`p-3.5 rounded-2xl border text-left text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                    purpose === 'Platform Donation'
                      ? 'border-indigo-500 bg-indigo-500/20 text-white font-bold'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">General Platform Donation</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Keep VolunteerConnect 100% free for global NGOs</div>
                  </div>
                  <Heart className="w-4 h-4 text-indigo-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPurpose('Featured Task Listing ($15)');
                    setAmount(15);
                  }}
                  className={`p-3.5 rounded-2xl border text-left text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                    purpose === 'Featured Task Listing ($15)'
                      ? 'border-amber-500 bg-amber-500/20 text-white font-bold'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">Featured Task Upgrade ($15)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Pin your NGO task to top of feed for maximum reach</div>
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Currency Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Currency (Stripe 135+ Currencies Supported)
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.symbol} - {c.code} ({c.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Amount Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Amount ({selectedCurrencyObj.code})
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setAmount(p);
                      setCustomAmount('');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                      amount === p && !customAmount
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                    }`}
                  >
                    {selectedCurrencyObj.symbol}
                    {p}
                  </button>
                ))}
              </div>
              <input
                type="number"
                placeholder="Or enter custom amount..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Card Simulation Field */}
            <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl space-y-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Stripe Encrypted Card Payment</span>
                <Lock className="w-3 h-3 text-emerald-400" />
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isProcessing
                  ? 'Processing via Stripe...'
                  : `Pay ${selectedCurrencyObj.symbol}${finalAmount} ${selectedCurrencyObj.code}`}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
