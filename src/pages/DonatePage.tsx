import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  HeartHandshake,
  Home,
  Printer,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CORE_OBJECTIVES, FOUNDATION_INFO, formatINR } from '../data/foundation';
import { VeerSahayataPortal } from '../components/VeerSahayataPortal';
import { saveDonationPledge } from '../lib/supabase';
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const rand = Math.floor(100000 + Math.random() * 900000);
    const referenceId = `AGF-${new Date().getFullYear()}-${rand}`;
    const upperPan = donor.pan.trim().toUpperCase();

    void saveDonationPledge({
      referenceId,
      frequency,
      amount: effectiveAmount,
      cause,
      donorName: donor.fullName.trim(),
      donorEmail: donor.email.trim().toLowerCase(),
      donorPhone: donor.phone.trim(),
      donorAddress: donor.address.trim(),
      donorPan: upperPan || undefined,
    });

    setPledge({
      referenceId,
      amount: effectiveAmount,
      frequency,
      cause,
      donor: { ...donor, pan: upperPan },
      timestamp: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
  };

  const scrollToVeerSahayata = () => {
    const el = document.getElementById('veersahayata');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#FAF4E8] min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1A3828] via-[#224632] to-[#152E20] text-white py-12 sm:py-16 lg:py-20">
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[440px] h-[440px] rounded-full bg-[#E5BE66]/12 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold tracking-[0.16em] uppercase text-[#F3C87B]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E5BE66]" aria-hidden="true" />
              <span>Direct Grassroots Giving · 80G Tax Exempt</span>
            </div>
            <h1 className="mt-4 font-hd text-[clamp(28px,4.5vw,50px)] font-extrabold leading-[1.1] text-white">
              Every contribution fuels our 11 grassroots objectives
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[16.5px] leading-relaxed text-white/88">
              Every project is measured, reported, and open to scrutiny—eligible for 50% tax
              deduction under Section 80G ({FOUNDATION_INFO.reg80G}, valid {FOUNDATION_INFO.regValidity}).
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-[22px] border border-[#2A1A10]/10 shadow-[0_1px_2px_rgba(42,26,16,0.04),0_12px_32px_rgba(42,26,16,0.06)] p-5 sm:p-8 lg:p-10">
              <form onSubmit={handleSubmit} noValidate className="space-y-7 sm:space-y-8">
                <div>
                  <h2 className="flex items-center gap-2.5 font-hd text-lg sm:text-xl font-bold text-[#2A1A10] mb-3.5">
                    <span className="w-6 h-6 rounded-full bg-[#8A3F14] text-white text-xs font-sans font-bold grid place-items-center shrink-0">
                      1
                    </span>
                    <span>Choose giving frequency</span>
                  </h2>
                  <div
                    role="group"
                    aria-label="Donation frequency"
                    className="grid grid-cols-2 p-1 rounded-full bg-[#FAF4E8] border border-[#E6D8C9] max-w-md"
                  >
                    <button
                      type="button"
                      onClick={() => setFrequency('one-time')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-all cursor-pointer ${
                        frequency === 'one-time'
                          ? 'bg-[#8A3F14] text-white shadow-sm'
                          : 'text-[#6E5A4F] hover:text-[#2A1A10]'
                      }`}
                    >
                      One-Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency('monthly')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-all cursor-pointer ${
                        frequency === 'monthly'
                          ? 'bg-[#2F5E43] text-white shadow-sm'
                          : 'text-[#6E5A4F] hover:text-[#2A1A10]'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="flex items-center gap-2.5 font-hd text-lg sm:text-xl font-bold text-[#2A1A10] mb-3.5">
                    <span className="w-6 h-6 rounded-full bg-[#8A3F14] text-white text-xs font-sans font-bold grid place-items-center shrink-0">
                      2
                    </span>
                    <span>Select donation amount (INR)</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    {PRESET_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          if (errors.amount) setErrors({ ...errors, amount: undefined });
                        }}
                        className={`py-3 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl border-2 text-base font-bold tabular-nums transition-all cursor-pointer ${
                          selectedAmount === amt
                            ? 'border-[#8A3F14] bg-[#F5E8DC] text-[#6B2E0D] shadow-sm'
                            : 'border-[#E6D8C9] bg-white text-[#2A1A10] hover:border-[#8A3F14]/50 hover:bg-[#FAF4E8]/40'
                        }`}
                      >
                        {formatINR(amt)}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedAmount('custom')}
                      className={`py-3 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl border-2 text-sm font-bold transition-all cursor-pointer ${
                        selectedAmount === 'custom'
                          ? 'border-[#8A3F14] bg-[#F5E8DC] text-[#6B2E0D] shadow-sm'
                          : 'border-[#E6D8C9] bg-white text-[#6E5A4F] hover:border-[#8A3F14]/50 hover:bg-[#FAF4E8]/40'
                      }`}
                    >
                      Custom Amount
                    </button>
                  </div>

                  {selectedAmount === 'custom' && (
                    <div className="mt-4 max-w-sm">
                      <label
                        htmlFor="custom-donation-amount"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Enter Custom Amount (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#6E5A4F]">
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
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#D6C7B8] text-base font-semibold text-[#2A1A10] tabular-nums focus:border-[#8A3F14]"
                        />
                      </div>
                    </div>
                  )}

                  {errors.amount && (
                    <p className="mt-2 text-xs font-medium text-[#6B2E0D]">{errors.amount}</p>
                  )}

                  {effectiveAmount >= 100 && (
                    <p className="mt-4 px-5 py-3.5 rounded-2xl bg-[#E6EFE9] text-sm text-[#224632] leading-relaxed">
                      <span className="font-bold">Your Impact: </span>
                      {getImpactPreview(effectiveAmount, frequency)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="donation-cause"
                    className="block font-hd text-xl font-bold text-[#2A1A10] mb-3"
                  >
                    3. Select a cause
                  </label>
                  <select
                    id="donation-cause"
                    value={cause}
                    onChange={(e) => setCause(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D6C7B8] bg-white text-sm font-medium text-[#2A1A10] focus:border-[#8A3F14]"
                  >
                    {CAUSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#E6D8C9]">
                  <h2 className="font-hd text-xl font-bold text-[#2A1A10] mb-1">
                    4. Donor details
                  </h2>
                  <p className="text-xs text-[#6E5A4F] mb-5">
                    Required to issue your official digital 80G tax exemption receipt.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-name"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Full Name <span className="text-[#8A3F14]">*</span>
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
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-[#2A1A10] ${
                          errors.fullName ? 'border-[#8A3F14]' : 'border-[#D6C7B8]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="donor-email"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Email Address <span className="text-[#8A3F14]">*</span>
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
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-[#2A1A10] ${
                          errors.email ? 'border-[#8A3F14]' : 'border-[#D6C7B8]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="donor-phone"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Phone Number <span className="text-[#8A3F14]">*</span>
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
                        placeholder="7889530025"
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-[#2A1A10] tabular-nums ${
                          errors.phone ? 'border-[#8A3F14]' : 'border-[#D6C7B8]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{errors.phone}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-address"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Address <span className="text-[#8A3F14]">*</span>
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
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-[#2A1A10] ${
                          errors.address ? 'border-[#8A3F14]' : 'border-[#D6C7B8]'
                        }`}
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{errors.address}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="donor-pan"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        PAN Number{' '}
                        <span className="font-normal text-[#6E5A4F]">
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
                        className={`w-full sm:max-w-xs px-4 py-2.5 text-sm uppercase tracking-wider rounded-xl border bg-white text-[#2A1A10] tabular-nums ${
                          errors.pan ? 'border-[#8A3F14]' : 'border-[#D6C7B8]'
                        }`}
                      />
                      {errors.pan && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{errors.pan}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6D8C9] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-[#6E5A4F]">
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#2F5E43]" aria-hidden="true" />
                      100% Secure
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#2F5E43]" aria-hidden="true" />
                      80G Tax Exempt
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <HeartHandshake className="w-4 h-4 text-[#8A3F14]" aria-hidden="true" />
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

            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl border border-[#2A1A10]/10 shadow-[0_1px_2px_rgba(42,26,16,0.04),0_8px_24px_rgba(42,26,16,0.05)] p-6 space-y-4">
                <h3 className="font-hd text-lg sm:text-xl font-bold text-[#2A1A10]">
                  Statutory Registrations
                </h3>
                <dl className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">12A / 12B Reg.</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.reg12A}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">80G Approval</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.reg80G}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">Validity</dt>
                    <dd className="font-semibold text-[#224632]">
                      {FOUNDATION_INFO.regValidity}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">CSR-1 ID</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.csrReg}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#6E5A4F]">NGO Darpan</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.darpanId}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* VeerSahayata quick jump card */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#1C3B2A] to-[#13291D] text-white rounded-2xl border border-[#224632] shadow-lg p-6 space-y-3">
                <div
                  className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#E5BE66]/15 blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5BE66]">
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>VeerNXT × AGF</span>
                </div>
                <h3 className="relative z-10 font-hd text-xl font-bold text-white">
                  VeerSahayata Welfare Portal
                </h3>
                <p className="relative z-10 text-xs leading-relaxed text-white/80">
                  Confidential need-based welfare assistance for ex-servicemen, CAPF veterans,
                  Agniveers, and their eligible families.
                </p>
                <div className="relative z-10 grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={scrollToVeerSahayata}
                    className="btn-base btn-white w-full !py-2.5 !px-3 !text-xs"
                  >
                    View Below ↓
                  </button>
                  <a
                    href="/veersahayata.html"
                    className="btn-base w-full !border-white/35 !bg-white/10 !text-white hover:!bg-white/20 !py-2.5 !px-3 !text-xs"
                  >
                    Full Portal ↗
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* VEERSAHAYATA PORTAL SECTION */}
      <section
        id="veersahayata"
        className="bg-white border-t border-[#E6D8C9] py-16 sm:py-20 scroll-mt-18"
      >
        <div className="wrap">
          <VeerSahayataPortal />
        </div>
      </section>

      {pledge && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A1A10]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-summary-title"
          onClick={() => setPledge(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-[20px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[#E6D8C9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#224632] px-6 py-5 text-white flex items-start justify-between gap-4">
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
              <div className="text-center py-4 bg-[#F5E8DC] rounded-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B2E0D]">
                  {pledge.frequency === 'monthly'
                    ? 'Monthly Contribution'
                    : 'One-Time Contribution'}
                </p>
                <p className="font-hd text-4xl font-extrabold text-[#2A1A10] mt-1 tabular-nums">
                  {formatINR(pledge.amount)}
                </p>
                <p className="text-xs font-semibold text-[#2A1A10] mt-1.5">
                  Designated Cause: {pledge.cause}
                </p>
              </div>

              <dl className="divide-y divide-[#E6D8C9] text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E5A4F]">Donor Name</dt>
                  <dd className="font-semibold text-[#2A1A10] text-right">
                    {pledge.donor.fullName}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E5A4F]">Email</dt>
                  <dd className="font-medium text-[#2A1A10] text-right break-all">
                    {pledge.donor.email}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E5A4F]">Phone</dt>
                  <dd className="font-medium text-[#2A1A10] text-right tabular-nums">
                    {pledge.donor.phone}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E5A4F]">Address</dt>
                  <dd className="font-medium text-[#2A1A10] text-right max-w-[240px]">
                    {pledge.donor.address}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E5A4F]">80G PAN</dt>
                  <dd className="font-semibold text-[#2A1A10] text-right tabular-nums">
                    {pledge.donor.pan || 'Not provided'}
                  </dd>
                </div>
              </dl>

              <p className="text-xs leading-relaxed text-[#6E5A4F] bg-[#FAF4E8] p-3.5 rounded-2xl">
                Thank you for standing with {FOUNDATION_INFO.displayName}. A confirmation email with
                UPI / bank transfer details and your official 80G tax receipt ({FOUNDATION_INFO.reg80G})
                will be sent to{' '}
                <span className="font-semibold text-[#2A1A10]">{pledge.donor.email}</span>.
              </p>
            </div>

            <div className="px-6 py-4 bg-[#FAF4E8] border-t border-[#E6D8C9] flex flex-wrap items-center justify-between gap-3">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#6E5A4F] hover:text-[#2A1A10] cursor-pointer"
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
