import { useEffect, useState, type FormEvent } from 'react';
import { Award, CheckCircle2, HeartHandshake, Home, Printer, ShieldCheck, X } from 'lucide-react';
import { CORE_OBJECTIVES, FOUNDATION_INFO, formatINR } from '../data/foundation';
import type { AppRoute } from '../types';

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];
const CAUSES = ['Where Needed Most', ...CORE_OBJECTIVES.map((o) => o.title)];

function getImpactPreview(amount: number, frequency: 'one-time' | 'monthly'): string {
  const suffix = frequency === 'monthly' ? ' every month' : '';
  if (amount >= 10000) {
    return `Supports a village learning circle or equips a rural women’s livelihood cooperative with raw materials${suffix}.`;
  }
  if (amount >= 5000) {
    return `Funds a semester of inclusive schooling and nutrition for 3 rural children or supports a Veer Nari family grant${suffix}.`;
  }
  if (amount >= 2500) {
    return `Provides preventive health check-ups and Ayurveda wellness kits for 15 rural households${suffix}.`;
  }
  if (amount >= 1000) {
    return `Delivers nutritious midday meals for 25 children or plants 20 native agroforestry saplings${suffix}.`;
  }
  return `Contributes directly toward school books, nutrition kits, and primary rural healthcare outreach${suffix}.`;
}

interface DonatePageProps {
  initialCause?: string;
  onNavigate: (route: AppRoute) => void;
}

export function DonatePage({ initialCause, onNavigate }: DonatePageProps) {
  const [frequency, setFrequency] = useState<'one-time' | 'monthly'>('one-time');
  const [selectedAmount, setSelectedAmount] = useState<number | 'custom'>(2500);
  const [customAmount, setCustomAmount] = useState('');
  const [cause, setCause] = useState(
    initialCause && CAUSES.includes(initialCause) ? initialCause : 'Where Needed Most'
  );
  const [donor, setDonor] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    pan: '',
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [pledge, setPledge] = useState<{
    referenceId: string;
    amount: number;
    frequency: 'one-time' | 'monthly';
    cause: string;
    donor: typeof donor;
    timestamp: string;
  } | null>(null);

  useEffect(() => {
    if (initialCause && CAUSES.includes(initialCause)) {
      setCause(initialCause);
    }
  }, [initialCause]);

  const effectiveAmount = selectedAmount === 'custom' ? Number(customAmount) || 0 : selectedAmount;

  const validate = () => {
    const next: Record<string, string | undefined> = {};
    if (!effectiveAmount || effectiveAmount < 100) {
      next.amount = 'Please choose or enter a contribution of at least ₹100.';
    }
    if (!donor.fullName.trim() || donor.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name as it should appear on the receipt.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donor.email.trim())) {
      next.email = 'Please enter a valid email address for your 80G receipt.';
    }
    const cleanPhone = donor.phone.replace(/[\s\-+()]/g, '');
    if (!cleanPhone || !/^\d{10,13}$/.test(cleanPhone)) {
      next.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!donor.address.trim() || donor.address.trim().length < 8) {
      next.address = 'Please enter your city and postal address.';
    }
    if (donor.pan.trim()) {
      const upperPan = donor.pan.trim().toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(upperPan)) {
        next.pan = 'PAN format should be 10 characters (e.g. ABCDE1234F).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const rand = Math.floor(100000 + Math.random() * 900000);
    setPledge({
      referenceId: `AGF-${new Date().getFullYear()}-${rand}`,
      amount: effectiveAmount,
      frequency,
      cause,
      donor: { ...donor, pan: donor.pan.trim().toUpperCase() },
      timestamp: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
  };

  return (
    <div className="bg-[#F6F3EF] min-h-screen">
      <section className="bg-[#1E6A41] text-white py-14 sm:py-16">
        <div className="wrap">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#FCE9E3]">
              Direct Grassroots Giving · 80G Tax Exempt
            </p>
            <h1 className="mt-3 font-hd text-3xl sm:text-5xl font-extrabold leading-tight text-white">
              Every contribution fuels our 11 grassroots objectives
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-white/90">
              88.4% of every rupee donated goes directly into rural healthcare, inclusive education,
              women’s livelihoods, ecological conservation, and veteran family welfare across India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 bg-white rounded-[20px] border border-[#E7E0D8] p-6 sm:p-8 lg:p-10">
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div>
                  <h2 className="font-hd text-xl font-bold text-[#231C19] mb-3">
                    1. Choose giving frequency
                  </h2>
                  <div
                    role="group"
                    aria-label="Donation frequency"
                    className="grid grid-cols-2 p-1 rounded-full bg-[#F6F3EF] border border-[#E7E0D8] max-w-md"
                  >
                    <button
                      type="button"
                      onClick={() => setFrequency('one-time')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                        frequency === 'one-time'
                          ? 'bg-[#E8684E] text-white'
                          : 'text-[#6B605A] hover:text-[#231C19]'
                      }`}
                    >
                      One-Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency('monthly')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                        frequency === 'monthly'
                          ? 'bg-[#2F8F5B] text-white'
                          : 'text-[#6B605A] hover:text-[#231C19]'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="font-hd text-xl font-bold text-[#231C19] mb-3">
                    2. Select donation amount (INR)
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PRESET_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          if (errors.amount) setErrors({ ...errors, amount: undefined });
                        }}
                        className={`py-3.5 px-4 rounded-2xl border-2 text-base font-bold tabular-nums transition-colors cursor-pointer ${
                          selectedAmount === amt
                            ? 'border-[#E8684E] bg-[#FCE9E3] text-[#B8432D]'
                            : 'border-[#E7E0D8] bg-white text-[#231C19] hover:border-[#231C19]'
                        }`}
                      >
                        {formatINR(amt)}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedAmount('custom')}
                      className={`py-3.5 px-4 rounded-2xl border-2 text-sm font-bold transition-colors cursor-pointer ${
                        selectedAmount === 'custom'
                          ? 'border-[#E8684E] bg-[#FCE9E3] text-[#B8432D]'
                          : 'border-[#E7E0D8] bg-white text-[#6B605A] hover:border-[#231C19]'
                      }`}
                    >
                      Custom Amount
                    </button>
                  </div>

                  {selectedAmount === 'custom' && (
                    <div className="mt-4 max-w-sm">
                      <label
                        htmlFor="custom-donation-amount"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        Enter Custom Amount (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#6B605A]">
                          ₹
                        </span>
                        <input
                          id="custom-donation-amount"
                          type="number"
                          min={100}
                          step={50}
                          value={customAmount}
                          onChange={(e) => {
                            setCustomAmount(e.target.value);
                            if (errors.amount) setErrors({ ...errors, amount: undefined });
                          }}
                          placeholder="e.g. 3500"
                          className="w-full pl-9 pr-4 py-3 rounded-full border border-[#E7E0D8] text-base font-semibold text-[#231C19] tabular-nums focus:border-[#E8684E]"
                        />
                      </div>
                    </div>
                  )}

                  {errors.amount && (
                    <p className="mt-2 text-xs font-medium text-[#B8432D]">{errors.amount}</p>
                  )}

                  {effectiveAmount >= 100 && (
                    <p className="mt-4 px-5 py-3.5 rounded-2xl bg-[#E3F1E8] text-sm text-[#1E6A41] leading-relaxed">
                      <span className="font-bold">Your Impact: </span>
                      {getImpactPreview(effectiveAmount, frequency)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="donation-cause"
                    className="block font-hd text-xl font-bold text-[#231C19] mb-3"
                  >
                    3. Select a cause
                  </label>
                  <select
                    id="donation-cause"
                    value={cause}
                    onChange={(e) => setCause(e.target.value)}
                    className="w-full px-4 py-3 rounded-full border border-[#E7E0D8] bg-white text-sm font-medium text-[#231C19] focus:border-[#E8684E]"
                  >
                    {CAUSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#E7E0D8]">
                  <h2 className="font-hd text-xl font-bold text-[#231C19] mb-1">
                    4. Donor details
                  </h2>
                  <p className="text-xs text-[#6B605A] mb-5">
                    Required to issue your official digital 80G tax exemption receipt.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-name"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        Full Name <span className="text-[#E8684E]">*</span>
                      </label>
                      <input
                        id="donor-name"
                        type="text"
                        required
                        value={donor.fullName}
                        onChange={(e) => {
                          setDonor({ ...donor, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                        }}
                        placeholder="e.g. Rajeshwar Kulkarni"
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#231C19] ${
                          errors.fullName ? 'border-[#E8684E]' : 'border-[#E7E0D8]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-[#B8432D]">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="donor-email"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        Email Address <span className="text-[#E8684E]">*</span>
                      </label>
                      <input
                        id="donor-email"
                        type="email"
                        required
                        value={donor.email}
                        onChange={(e) => {
                          setDonor({ ...donor, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="name@example.com"
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#231C19] ${
                          errors.email ? 'border-[#E8684E]' : 'border-[#E7E0D8]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#B8432D]">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="donor-phone"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        Phone Number <span className="text-[#E8684E]">*</span>
                      </label>
                      <input
                        id="donor-phone"
                        type="tel"
                        required
                        value={donor.phone}
                        onChange={(e) => {
                          setDonor({ ...donor, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: undefined });
                        }}
                        placeholder="+91 98765 43210"
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#231C19] tabular-nums ${
                          errors.phone ? 'border-[#E8684E]' : 'border-[#E7E0D8]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#B8432D]">{errors.phone}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-address"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        Address <span className="text-[#E8684E]">*</span>
                      </label>
                      <input
                        id="donor-address"
                        type="text"
                        required
                        value={donor.address}
                        onChange={(e) => {
                          setDonor({ ...donor, address: e.target.value });
                          if (errors.address) setErrors({ ...errors, address: undefined });
                        }}
                        placeholder="Street Address, City, State, PIN Code"
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#231C19] ${
                          errors.address ? 'border-[#E8684E]' : 'border-[#E7E0D8]'
                        }`}
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-[#B8432D]">{errors.address}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-pan"
                        className="block text-xs font-semibold text-[#231C19] mb-1.5"
                      >
                        PAN Number{' '}
                        <span className="font-normal text-[#6B605A]">
                          (Optional — Required for 80G Tax Exemption Certificate)
                        </span>
                      </label>
                      <input
                        id="donor-pan"
                        type="text"
                        maxLength={10}
                        value={donor.pan}
                        onChange={(e) => {
                          setDonor({ ...donor, pan: e.target.value.toUpperCase() });
                          if (errors.pan) setErrors({ ...errors, pan: undefined });
                        }}
                        placeholder="e.g. ABCDE1234F"
                        className={`w-full sm:max-w-xs px-4 py-2.5 text-sm uppercase tracking-wider rounded-full border bg-white text-[#231C19] tabular-nums ${
                          errors.pan ? 'border-[#E8684E]' : 'border-[#E7E0D8]'
                        }`}
                      />
                      {errors.pan && (
                        <p className="mt-1 text-xs text-[#B8432D]">{errors.pan}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E7E0D8] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-[#6B605A]">
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#2F8F5B]" aria-hidden="true" />
                      100% Secure
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#2F8F5B]" aria-hidden="true" />
                      80G Tax Exempt
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <HeartHandshake className="w-4 h-4 text-[#E8684E]" aria-hidden="true" />
                      Direct Grassroots Impact
                    </span>
                  </div>

                  <button type="submit" className="btn-base btn-fill w-full !py-4">
                    Proceed to Donate
                    {effectiveAmount >= 100
                      ? ` · ${formatINR(effectiveAmount)}${frequency === 'monthly' ? ' / mo' : ''}`
                      : ''}
                  </button>
                </div>
              </form>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-[20px] border border-[#E7E0D8] p-6 space-y-5">
                <h3 className="font-hd text-xl font-bold text-[#231C19]">
                  Where your contribution goes
                </h3>
                <div className="space-y-4">
                  {[
                    {
                      label: 'Direct Field Programmes & Materials',
                      pct: '88.4%',
                      barWidth: 'w-[88.4%]',
                      color: 'bg-[#2F8F5B]',
                    },
                    {
                      label: 'Monitoring, Audits & Community Training',
                      pct: '7.2%',
                      barWidth: 'w-[7.2%]',
                      color: 'bg-[#E8684E]',
                    },
                    {
                      label: 'Core Trust Administration',
                      pct: '4.4%',
                      barWidth: 'w-[4.4%]',
                      color: 'bg-[#6B605A]',
                    },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#231C19]">
                        <span>{item.label}</span>
                        <span className="tabular-nums">{item.pct}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F6F3EF] overflow-hidden">
                        <div className={`h-full rounded-full ${item.color} ${item.barWidth}`} />
                      </div>
                    </div>
                  ))}
                </div>

                <dl className="pt-4 border-t border-[#E7E0D8] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#6B605A]">80G Certificate No.</dt>
                    <dd className="font-semibold text-[#231C19] tabular-nums">
                      {FOUNDATION_INFO.reg80G}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#6B605A]">12A Registration</dt>
                    <dd className="font-semibold text-[#231C19] tabular-nums">
                      {FOUNDATION_INFO.reg12A}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#6B605A]">CSR-1 Registration</dt>
                    <dd className="font-semibold text-[#231C19] tabular-nums">
                      {FOUNDATION_INFO.csrReg}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-[#FCE9E3] rounded-[20px] border border-[#E7E0D8] p-6 space-y-3">
                <h3 className="font-hd text-lg font-bold text-[#231C19]">
                  Prefer supporting artisans directly?
                </h3>
                <p className="text-sm text-[#6B605A] leading-relaxed">
                  Explore handwoven khadi, pure wild forest honey, terracotta lamps, and heirloom
                  millets crafted by our community collectives.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/shop')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E6A41] hover:underline cursor-pointer"
                >
                  Visit the Artisan Shop →
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {pledge && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#231C19]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-summary-title"
          onClick={() => setPledge(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-[20px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[#E7E0D8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1E6A41] px-6 py-5 text-white flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 id="donation-summary-title" className="font-hd text-xl font-bold">
                    Donation Pledge &amp; Payment Summary
                  </h3>
                  <p className="text-xs text-white/85 mt-0.5 tabular-nums">
                    Reference: {pledge.referenceId} · {pledge.timestamp}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPledge(null)}
                aria-label="Close summary modal"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/90 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-6 py-6 overflow-y-auto space-y-5">
              <div className="text-center py-4 bg-[#FCE9E3] rounded-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B8432D]">
                  {pledge.frequency === 'monthly'
                    ? 'Monthly Contribution'
                    : 'One-Time Contribution'}
                </p>
                <p className="font-hd text-4xl font-extrabold text-[#231C19] mt-1 tabular-nums">
                  {formatINR(pledge.amount)}
                </p>
                <p className="text-xs font-semibold text-[#231C19] mt-1.5">
                  Designated Cause: {pledge.cause}
                </p>
              </div>

              <dl className="divide-y divide-[#E7E0D8] text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6B605A]">Donor Name</dt>
                  <dd className="font-semibold text-[#231C19] text-right">
                    {pledge.donor.fullName}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6B605A]">Email</dt>
                  <dd className="font-medium text-[#231C19] text-right break-all">
                    {pledge.donor.email}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6B605A]">Phone</dt>
                  <dd className="font-medium text-[#231C19] text-right tabular-nums">
                    {pledge.donor.phone}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6B605A]">Address</dt>
                  <dd className="font-medium text-[#231C19] text-right max-w-[240px]">
                    {pledge.donor.address}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6B605A]">80G PAN</dt>
                  <dd className="font-semibold text-[#231C19] text-right tabular-nums">
                    {pledge.donor.pan || 'Not provided'}
                  </dd>
                </div>
              </dl>

              <p className="text-xs leading-relaxed text-[#6B605A] bg-[#F6F3EF] p-3.5 rounded-2xl">
                Thank you for standing with {FOUNDATION_INFO.name}. A confirmation email with UPI /
                bank transfer details and your official 80G tax receipt ({FOUNDATION_INFO.reg80G})
                will be sent to <span className="font-semibold text-[#231C19]">{pledge.donor.email}</span>.
              </p>
            </div>

            <div className="px-6 py-4 bg-[#F6F3EF] border-t border-[#E7E0D8] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-base btn-outline !py-2 !px-4 !text-xs"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Print Summary
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPledge(null);
                    onNavigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#6B605A] hover:text-[#231C19] cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => setPledge(null)}
                  className="btn-base btn-fill !py-2 !px-5 !text-xs"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
