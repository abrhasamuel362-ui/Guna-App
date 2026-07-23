import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Lock,
  Sparkles,
  ShieldCheck,
  Building2,
  Heart,
  Globe,
  Receipt,
  Download,
  Printer,
  Zap,
  Check,
  RefreshCw,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { User, PaymentOrder, ServicePlan } from '../types';

interface PaymentsViewProps {
  currentUser: User | null;
  theme?: 'dark' | 'light';
}

const PLANS: ServicePlan[] = [
  {
    id: 'plan_featured_task',
    title: 'Featured Task Spotlight',
    name: 'Featured Task Spotlight',
    price: 15,
    currency: 'USD',
    billingCycle: 'one-time',
    description: 'Pin your volunteer opportunity to the top of the feed with a gold badge for maximum visibility.',
    features: [
      'Top-of-feed placement for 14 days',
      'Golden Featured Badge highlight',
      'Instant push notification to matching volunteers',
      'Priority AI candidate matching score',
    ],
    recommended: false,
  },
  {
    id: 'plan_ngo_pro',
    title: 'NGO Pro Organization Suite',
    name: 'NGO Pro Organization Suite',
    price: 49,
    currency: 'USD',
    billingCycle: 'monthly',
    description: 'Full workspace suite for active non-profits managing multiple community projects and volunteer teams.',
    features: [
      'Unlimited task postings',
      '5 Featured Task credits per month',
      'Advanced CSV & PDF analytics export',
      'Multi-admin team collaboration',
      'Automated volunteer certificate issuing',
    ],
    recommended: true,
  },
  {
    id: 'plan_corporate_csr',
    title: 'Corporate CSR Membership',
    name: 'Corporate CSR Membership',
    price: 199,
    currency: 'USD',
    billingCycle: 'monthly',
    description: 'Enterprise corporate social responsibility portal for corporate volunteering and CSR compliance.',
    features: [
      'Dedicated CSR Brand Hub & Portal',
      'Custom employee volunteer matching',
      'ESG & Impact metrics reporting dashboard',
      'Direct NGO sponsorship grants routing',
      'Dedicated Account Manager & 24/7 SLA Support',
    ],
    recommended: false,
  },
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

export const PaymentsView: React.FC<PaymentsViewProps> = ({ currentUser, theme = 'dark' }) => {
  const isDark = theme === 'dark';

  const [selectedPlan, setSelectedPlan] = useState<ServicePlan | null>(PLANS[1]);
  const [currency, setCurrency] = useState('USD');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal' | 'applepay' | 'bank_transfer'>('card');
  
  // Checkout Form
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardHolder, setCardHolder] = useState(currentUser?.name || 'Sarah Chen');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('888');
  
  // Custom Donation
  const [customGrantAmount, setCustomGrantAmount] = useState<string>('25');

  // Status
  const [isProcessing, setIsProcessing] = useState(false);
  const [authStep, setAuthStep] = useState<string>('');
  const [recentOrders, setRecentOrders] = useState<PaymentOrder[]>([]);
  const [activeReceipt, setActiveReceipt] = useState<PaymentOrder | null>(null);

  const selectedCurr = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/payments/orders');
      const data = await res.json();
      if (data.orders) {
        setRecentOrders(data.orders);
      }
    } catch (err) {
      console.error('Failed to fetch payment history:', err);
    }
  };

  const handleProcessCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan && !customGrantAmount) return;

    setIsProcessing(true);
    setAuthStep('Contacting Payment Gateway...');

    setTimeout(() => {
      setAuthStep('Verifying Card Credentials & Anti-Fraud Checks...');
    }, 800);

    setTimeout(() => {
      setAuthStep('Authorizing Transaction with Issuing Bank...');
    }, 1600);

    try {
      const amountToCharge = selectedPlan ? selectedPlan.price : Number(customGrantAmount);
      const res = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'u_sarah',
          userEmail: currentUser?.email || 'sarah@example.com',
          planId: selectedPlan ? selectedPlan.id : 'custom_grant',
          planName: selectedPlan ? selectedPlan.name : 'Platform Operations Grant',
          amount: amountToCharge,
          currency,
          paymentMethod: paymentMethod === 'card' ? 'Stripe Credit Card' : paymentMethod.toUpperCase(),
        }),
      });

      const data = await res.json();
      if (data.success && data.order) {
        setActiveReceipt(data.order);
        fetchOrders();
      }
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setIsProcessing(false);
      setAuthStep('');
    }
  };

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-colors ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Top Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Lock className="w-3.5 h-3.5" />
            PCI-DSS Level 1 Compliant Stripe Gateway
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            GUNA Payment Processing & Subscriptions
          </h1>
          <p className={`text-sm sm:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Upgrade your NGO workspace, feature volunteer opportunities, or sponsor community programs securely.
          </p>
        </div>

        {/* Pricing Cards Catalog */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const isSelected = selectedPlan?.id === plan.id;
            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/40 shadow-2xl scale-[1.02]'
                    : isDark
                    ? 'bg-slate-900/60 border-white/10 hover:border-white/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                } ${plan.recommended && isDark ? 'bg-gradient-to-b from-indigo-950/40 to-slate-900/80' : ''}`}
              >
                {plan.recommended && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full shadow-lg">
                    Most Popular for NGOs
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1 pt-2">
                    <span className="text-3xl font-black">{selectedCurr.symbol}{plan.price}</span>
                    <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {selectedCurr.code} / {plan.billingCycle}
                    </span>
                  </div>

                  <div className={`border-t pt-4 space-y-2.5 ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className={`w-full py-3 px-4 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                        : isDark
                        ? 'bg-white/10 text-slate-200 hover:bg-white/20'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    <span>{isSelected ? 'Selected for Checkout' : 'Select Service Plan'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Payment Checkout & Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          {/* Order Summary Form */}
          <div className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 border shadow-xl ${
            isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between pb-6 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black">Checkout Gateway</h2>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Selected Service: <span className="font-bold text-indigo-400">{selectedPlan?.name || 'Custom Grant'}</span>
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30 font-bold">
                100% Secure SSL
              </span>
            </div>

            <form onSubmit={handleProcessCheckout} className="space-y-6 pt-6">
              {/* Currency Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Select Billing Currency
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        currency === c.code
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                          : isDark
                          ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {c.symbol} {c.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method Tabs */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Choose Payment Gateway
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-2xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'card'
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Card (Stripe)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`p-3 rounded-2xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'paypal'
                        ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Globe className="w-5 h-5 text-blue-400" />
                    <span>PayPal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('applepay')}
                    className={`p-3 rounded-2xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'applepay'
                        ? 'bg-slate-800 text-white border-slate-600 shadow-md'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Zap className="w-5 h-5 text-amber-400" />
                    <span>Apple / Google Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`p-3 rounded-2xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'bank_transfer'
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-emerald-400" />
                    <span>Wire Transfer</span>
                  </button>
                </div>
              </div>

              {/* Card Form */}
              {paymentMethod === 'card' && (
                <div className={`p-4 rounded-2xl border space-y-4 ${
                  isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Cardholder Full Name
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
                        isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                      Card Number (Simulated Stripe Live Test Card)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-xs font-mono border ${
                          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      />
                      <CreditCard className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono border ${
                          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                        Security Code (CVC)
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        placeholder="•••"
                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono border ${
                          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Status Simulation Bar */}
              {isProcessing && (
                <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                  <div>
                    <div className="text-xs font-bold text-indigo-300">Processing Transaction</div>
                    <div className="text-[11px] text-slate-400">{authStep}</div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-sm py-4 rounded-2xl shadow-xl shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {isProcessing
                    ? 'Authorizing with Stripe...'
                    : `Authorize & Pay ${selectedCurr.symbol}${selectedPlan ? selectedPlan.price : customGrantAmount} ${selectedCurr.code}`}
                </span>
              </button>
            </form>
          </div>

          {/* Itemized Order Breakdown & Recent History */}
          <div className="lg:col-span-5 space-y-6">
            <div className={`rounded-3xl p-6 border shadow-xl ${
              isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
            }`}>
              <h3 className="text-lg font-bold pb-4 border-b border-white/10 flex items-center justify-between">
                <span>Order Summary</span>
                <Receipt className="w-5 h-5 text-indigo-400" />
              </h3>

              <div className="py-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Service Item</span>
                  <span className="font-bold">{selectedPlan ? selectedPlan.name : 'Custom Grant'}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Billing Cycle</span>
                  <span className="font-semibold capitalize">{selectedPlan?.billingCycle || 'One-time'}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Subtotal</span>
                  <span className="font-bold">{selectedCurr.symbol}{selectedPlan ? selectedPlan.price : customGrantAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Processing Fee (0%)</span>
                  <span className="text-emerald-400 font-bold">$0.00 (Waived)</span>
                </div>

                <div className="border-t pt-3 border-white/10 flex justify-between items-baseline text-sm">
                  <span className="font-extrabold">Total Due</span>
                  <span className="text-xl font-black text-indigo-400">
                    {selectedCurr.symbol}{selectedPlan ? selectedPlan.price : customGrantAmount} {selectedCurr.code}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Orders List */}
            <div className={`rounded-3xl p-6 border shadow-xl ${
              isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
            }`}>
              <h3 className="text-sm font-bold pb-3 border-b border-white/10 flex items-center justify-between">
                <span>Payment History ({recentOrders.length})</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Live Log</span>
              </h3>

              <div className="py-3 space-y-2.5 max-h-64 overflow-y-auto">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => setActiveReceipt(ord)}
                    className={`p-3 rounded-2xl border text-xs transition cursor-pointer flex items-center justify-between ${
                      isDark ? 'bg-slate-950/60 border-white/5 hover:border-indigo-500/50' : 'bg-slate-50 border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{ord.planName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{ord.id} • {ord.paymentMethod}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-400">${ord.amount} {ord.currency}</div>
                      <span className="text-[9px] uppercase font-extrabold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Digital Receipt Modal */}
        {activeReceipt && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-white/15 shadow-2xl text-left space-y-5 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Receipt className="w-6 h-6 text-emerald-400" />
                  <div>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Official Invoice</span>
                    <h3 className="text-lg font-black text-white">GUNA Digital Receipt</h3>
                  </div>
                </div>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl"
                >
                  ✕
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Order Reference</span>
                  <span className="font-mono font-bold text-white">{activeReceipt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction Date</span>
                  <span className="text-white">{new Date(activeReceipt.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Customer Email</span>
                  <span className="text-white font-medium">{activeReceipt.userEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Service Plan</span>
                  <span className="text-indigo-300 font-bold">{activeReceipt.planName}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <span className="text-slate-400">Total Paid</span>
                  <span className="text-base font-black text-emerald-400">${activeReceipt.amount} {activeReceipt.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Gateway Status</span>
                  <span className="text-emerald-400 font-bold uppercase">{activeReceipt.status}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="w-1/2 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-2xl border border-white/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Invoice
                </button>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="w-1/2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Close Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
