import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  HeartHandshake,
  Home,
  Lock,
  Printer,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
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

  // VeerSahayata confidential questionnaire state
  const [veerForm, setVeerForm] = useState({
    applicantName: '',
    serviceCategory: 'Indian Army Veteran / ESM',
    supportCategory: 'Healthcare',
    phone: '',
    email: '',
    details: '',
  });
  const [veerErrors, setVeerErrors] = useState<Record<string, string | undefined>>({});
  const [veerSubmittedRef, setVeerSubmittedRef] = useState<string | null>(null);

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

  const handleVeerSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string | undefined> = {};
    if (!veerForm.applicantName.trim() || veerForm.applicantName.trim().length < 2) {
      next.applicantName = 'Please enter your full name.';
    }
    const cleanPhone = veerForm.phone.replace(/[\s\-+()]/g, '');
    if (!cleanPhone || !/^\d{10,13}$/.test(cleanPhone)) {
      next.phone = 'Please enter a valid 10-digit contact number.';
    }
    if (!veerForm.details.trim() || veerForm.details.trim().length < 15) {
      next.details = 'Please share a brief description of the assistance required.';
    }
    setVeerErrors(next);
    if (Object.keys(next).length > 0) return;

    const ref = `VS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    setVeerSubmittedRef(ref);
    setVeerForm({
      applicantName: '',
      serviceCategory: 'Indian Army Veteran / ESM',
      supportCategory: 'Healthcare',
      phone: '',
      email: '',
      details: '',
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
      <section className="bg-[#224632] text-white py-14 sm:py-16">
        <div className="wrap">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#F5E8DC]">
              Direct Grassroots Giving · 80G Tax Exempt
            </p>
            <h1 className="mt-3 font-hd text-3xl sm:text-5xl font-extrabold leading-tight text-white">
              Every contribution fuels our 11 grassroots objectives
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-white/90">
              Every project is measured, reported, and open to scrutiny—eligible for 50% tax
              deduction under Section 80G ({FOUNDATION_INFO.reg80G}, valid {FOUNDATION_INFO.regValidity}).
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 bg-white rounded-[20px] border border-[#E6D8C9] p-6 sm:p-8 lg:p-10">
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div>
                  <h2 className="font-hd text-xl font-bold text-[#2A1A10] mb-3">
                    1. Choose giving frequency
                  </h2>
                  <div
                    role="group"
                    aria-label="Donation frequency"
                    className="grid grid-cols-2 p-1 rounded-full bg-[#FAF4E8] border border-[#E6D8C9] max-w-md"
                  >
                    <button
                      type="button"
                      onClick={() => setFrequency('one-time')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                        frequency === 'one-time'
                          ? 'bg-[#8A3F14] text-white'
                          : 'text-[#6E5A4F] hover:text-[#2A1A10]'
                      }`}
                    >
                      One-Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency('monthly')}
                      className={`py-2.5 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                        frequency === 'monthly'
                          ? 'bg-[#2F5E43] text-white'
                          : 'text-[#6E5A4F] hover:text-[#2A1A10]'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="font-hd text-xl font-bold text-[#2A1A10] mb-3">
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
                            ? 'border-[#8A3F14] bg-[#F5E8DC] text-[#6B2E0D]'
                            : 'border-[#E6D8C9] bg-white text-[#2A1A10] hover:border-[#2A1A10]'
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
                          ? 'border-[#8A3F14] bg-[#F5E8DC] text-[#6B2E0D]'
                          : 'border-[#E6D8C9] bg-white text-[#6E5A4F] hover:border-[#2A1A10]'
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
                          className="w-full pl-9 pr-4 py-3 rounded-full border border-[#E6D8C9] text-base font-semibold text-[#2A1A10] tabular-nums focus:border-[#8A3F14]"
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
                    className="w-full px-4 py-3 rounded-full border border-[#E6D8C9] bg-white text-sm font-medium text-[#2A1A10] focus:border-[#8A3F14]"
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
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#2A1A10] ${
                          errors.fullName ? 'border-[#8A3F14]' : 'border-[#E6D8C9]'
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
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#2A1A10] ${
                          errors.email ? 'border-[#8A3F14]' : 'border-[#E6D8C9]'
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
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#2A1A10] tabular-nums ${
                          errors.phone ? 'border-[#8A3F14]' : 'border-[#E6D8C9]'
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
                        className={`w-full px-4 py-2.5 text-sm rounded-full border bg-white text-[#2A1A10] ${
                          errors.address ? 'border-[#8A3F14]' : 'border-[#E6D8C9]'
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
                        className={`w-full sm:max-w-xs px-4 py-2.5 text-sm uppercase tracking-wider rounded-full border bg-white text-[#2A1A10] tabular-nums ${
                          errors.pan ? 'border-[#8A3F14]' : 'border-[#E6D8C9]'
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

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-[20px] border border-[#E6D8C9] p-6 space-y-5">
                <h3 className="font-hd text-xl font-bold text-[#2A1A10]">
                  Statutory Registrations
                </h3>
                <dl className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">12A / 12B Reg.</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.reg12A}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">80G Approval</dt>
                    <dd className="font-semibold text-[#2A1A10] tabular-nums">
                      {FOUNDATION_INFO.reg80G}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FAF4E8]">
                    <dt className="text-[#6E5A4F]">Validity</dt>
                    <dd className="font-semibold text-[#224632]">
                      {FOUNDATION_INFO.regValidity}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FAF4E8]">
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

              {/* 14. VeerNXT Logo + VeerSahayata trigger card */}
              <button
                type="button"
                onClick={scrollToVeerSahayata}
                className="w-full text-center bg-[#F5E8DC] hover:bg-[#EFE0D0] rounded-[20px] border-2 border-[#8A3F14] p-6 space-y-3 transition-all cursor-pointer group"
              >
                <div className="inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-full bg-[#2A1A10] text-white mx-auto">
                  <Shield className="w-4 h-4 text-[#F5E8DC]" aria-hidden="true" />
                  <span className="font-hd font-extrabold text-sm tracking-wider uppercase">
                    VeerNXT
                  </span>
                </div>
                <h3 className="font-hd text-2xl font-extrabold text-[#8A3F14] group-hover:underline">
                  VeerSahayata
                </h3>
                <p className="text-xs text-[#6E5A4F]">
                  ESM / Veteran Welfare Support Portal · Press here to go to VeerSahayata ↓
                </p>
              </button>
            </aside>
          </div>
        </div>
      </section>

      {/* 14. VEERSAHAYATA (ESM / VETERAN WELFARE) SECTION */}
      <section id="veersahayata" className="bg-white border-t border-[#E6D8C9] py-16 sm:py-24 scroll-mt-18">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#2A1A10] text-white text-xs font-bold tracking-wider uppercase">
                <Shield className="w-3.5 h-3.5 text-[#F5E8DC]" aria-hidden="true" />
                <span>VeerNXT · ESM / Veteran Welfare</span>
              </div>

              <h2 className="font-hd text-3xl sm:text-4xl font-extrabold text-[#2A1A10]">
                VeerSahayata (ESM/Veteran Welfare)
              </h2>
              <p className="font-hd italic text-xl text-[#8A3F14]">
                Your Service. Our Commitment.
              </p>

              <div className="space-y-4 text-[16px] leading-[1.75] text-[#2A1A10]">
                <p>
                  Life brings aspirations, opportunities and sometimes unforeseen challenges.
                  Antogattva Foundation, through VeerSahayata, seeks to stand alongside
                  Ex-Servicemen/Veterans and their families when meaningful assistance can make a
                  difference.
                </p>
                <p className="text-[#6E5A4F]">
                  AGF facilitates need-based support across healthcare, education, livelihood
                  development, rehabilitation, family welfare and other genuine circumstances
                  requiring assistance for ESMs/Veterans.
                </p>
                <p className="text-[#6E5A4F]">
                  Eligible individuals may confidentially submit their requirement through the
                  interactive questionnaire. Every request is considered with respect, sensitivity
                  and due diligence.
                </p>
                <p className="text-[#6E5A4F]">
                  Assistance may be extended through financial grants, reimbursements, direct
                  payment to service providers, in-kind support or appropriate institutional
                  referrals, subject to verification, eligibility and availability of resources.
                </p>
                <p className="text-sm bg-[#FAF4E8] border border-[#E6D8C9] rounded-2xl p-4 text-[#2A1A10]">
                  Welfare assistance is voluntary, independently assessed and does not require the
                  purchase of any financial product or service on the VeerNXT portal.
                </p>
              </div>

              <p className="font-hd font-bold text-lg text-[#224632] pt-2">
                Honouring Service. Preserving Dignity. Empowering Generations.
              </p>
            </div>

            {/* Interactive Confidential Questionnaire */}
            <div className="lg:col-span-6 bg-[#FAF4E8] rounded-[20px] border border-[#E6D8C9] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#224632] mb-2">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confidential Welfare Questionnaire</span>
              </div>
              <h3 className="font-hd text-2xl font-bold text-[#2A1A10] mb-5">
                Submit an Assistance Request
              </h3>

              {veerSubmittedRef ? (
                <div className="bg-[#E6EFE9] border border-[#2F5E43]/30 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#224632]">
                    <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <h4 className="font-hd text-lg font-bold">
                      Request Received Confidentially
                    </h4>
                  </div>
                  <p className="text-sm text-[#224632] leading-relaxed">
                    Reference ID: <strong className="tabular-nums">{veerSubmittedRef}</strong>. Our
                    VeerSahayata welfare team will review your submission with due diligence and
                    reach out via phone.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVeerSubmittedRef(null)}
                    className="btn-base btn-green !py-2 !px-5 !text-xs"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVeerSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="vs-name"
                      className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                    >
                      Applicant / Veteran / Family Member Name{' '}
                      <span className="text-[#8A3F14]">*</span>
                    </label>
                    <input
                      id="vs-name"
                      type="text"
                      value={veerForm.applicantName}
                      onChange={(e) => {
                        setVeerForm({ ...veerForm, applicantName: e.target.value });
                        if (veerErrors.applicantName)
                          setVeerErrors({ ...veerErrors, applicantName: undefined });
                      }}
                      placeholder="Full Name"
                      className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E6D8C9] bg-white text-[#2A1A10]"
                    />
                    {veerErrors.applicantName && (
                      <p className="mt-1 text-xs text-[#6B2E0D]">{veerErrors.applicantName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="vs-service"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Service Category
                      </label>
                      <select
                        id="vs-service"
                        value={veerForm.serviceCategory}
                        onChange={(e) =>
                          setVeerForm({ ...veerForm, serviceCategory: e.target.value })
                        }
                        className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E6D8C9] bg-white text-[#2A1A10]"
                      >
                        <option>Indian Army Veteran / ESM</option>
                        <option>Indian Navy Veteran / ESM</option>
                        <option>Indian Air Force Veteran / ESM</option>
                        <option>CAPF / CPMF Veteran</option>
                        <option>Veer Nari / Dependent Family</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="vs-support"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Support Area
                      </label>
                      <select
                        id="vs-support"
                        value={veerForm.supportCategory}
                        onChange={(e) =>
                          setVeerForm({ ...veerForm, supportCategory: e.target.value })
                        }
                        className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E6D8C9] bg-white text-[#2A1A10]"
                      >
                        <option>Healthcare</option>
                        <option>Education</option>
                        <option>Livelihood Development</option>
                        <option>Rehabilitation</option>
                        <option>Family Welfare</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="vs-phone"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Phone Number <span className="text-[#8A3F14]">*</span>
                      </label>
                      <input
                        id="vs-phone"
                        type="tel"
                        value={veerForm.phone}
                        onChange={(e) => {
                          setVeerForm({ ...veerForm, phone: e.target.value });
                          if (veerErrors.phone)
                            setVeerErrors({ ...veerErrors, phone: undefined });
                        }}
                        placeholder="10-digit mobile number"
                        className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E6D8C9] bg-white text-[#2A1A10] tabular-nums"
                      />
                      {veerErrors.phone && (
                        <p className="mt-1 text-xs text-[#6B2E0D]">{veerErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="vs-email"
                        className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="vs-email"
                        type="email"
                        value={veerForm.email}
                        onChange={(e) => setVeerForm({ ...veerForm, email: e.target.value })}
                        placeholder="name@example.com"
                        className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E6D8C9] bg-white text-[#2A1A10]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="vs-details"
                      className="block text-xs font-semibold text-[#2A1A10] mb-1.5"
                    >
                      Requirement Details <span className="text-[#8A3F14]">*</span>
                    </label>
                    <textarea
                      id="vs-details"
                      rows={4}
                      value={veerForm.details}
                      onChange={(e) => {
                        setVeerForm({ ...veerForm, details: e.target.value });
                        if (veerErrors.details)
                          setVeerErrors({ ...veerErrors, details: undefined });
                      }}
                      placeholder="Please share your requirement confidentially..."
                      className="w-full px-4 py-3 text-sm rounded-2xl border border-[#E6D8C9] bg-white text-[#2A1A10] resize-none"
                    />
                    {veerErrors.details && (
                      <p className="mt-1 text-xs text-[#6B2E0D]">{veerErrors.details}</p>
                    )}
                  </div>

                  <button type="submit" className="btn-base btn-green w-full">
                    Submit Confidential Request
                  </button>
                </form>
              )}
            </div>
          </div>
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
