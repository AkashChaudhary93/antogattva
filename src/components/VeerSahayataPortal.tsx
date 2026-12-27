import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Briefcase,
  ChevronRight,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Home,
  PlusCircle,
  Scale,
  Shield,
  TrendingUp,
  Users,
} from 'lucide-react';
import { FOUNDATION_INFO, formatINR } from '../data/foundation';
import { clearAllVeerCases, fetchVeerCases, upsertVeerCase } from '../lib/supabase';
import {
  HANDOVER_CARDS,
  VEER_BENEFICIARIES,
  VEER_FORCES,
  VEER_INCOMES,
  VEER_MODES,
  VEER_SCHEMES,
  VEER_SERVICE_STATUSES,
  VEER_STAGES,
  VEER_STATUSES,
  VEER_URGENCIES,
  WELFARE_AREAS,
  type VeerCase,
  type VeerCaseStatus,
  type VeerDraft,
  type VeerPage,
  type WelfareArea,
} from '../data/veerSahayata';

function nowFormatted() {
  return new Date().toLocaleString('en-IN');
}

function WelfareAreaIcon({ areaId }: { areaId: string }) {
  const cls = 'w-5 h-5';
  switch (areaId) {
    case 'health':
      return <HeartPulse className={cls} aria-hidden="true" />;
    case 'education':
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 'career':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'family':
      return <Users className={cls} aria-hidden="true" />;
    case 'emergency':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'disability':
      return <Accessibility className={cls} aria-hidden="true" />;
    case 'senior':
      return <Home className={cls} aria-hidden="true" />;
    case 'bereaved':
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case 'livelihood':
      return <TrendingUp className={cls} aria-hidden="true" />;
    case 'legal':
      return <Scale className={cls} aria-hidden="true" />;
    default:
      return <PlusCircle className={cls} aria-hidden="true" />;
  }
}

function CaseSummaryGrid({ data, area }: { data: VeerDraft; area: WelfareArea }) {
  const docsList = area.documents
    .filter((_, i) => data[`doc${i}` as 'doc0' | 'doc1' | 'doc2'])
    .concat(
      data.serviceProof ? ['Service / family proof'] : [],
      data.missing ? ['Help needed to collect documents'] : []
    );

  const items: [string, string][] = [
    ['Applicant', data.name || '—'],
    ['Service / status', `${data.force || '—'} / ${data.service || '—'}`],
    ['Beneficiary', data.beneficiary || '—'],
    ['State / UT', data.state || '—'],
    ['Welfare area', area.title],
    ['Support type', data.sub || '—'],
    ['Need', data.q1 || '—'],
    ['Context', data.q2 || '—'],
    ['Total cost', formatINR(Number(data.cost) || 0)],
    ['Already covered', formatINR(Number(data.covered) || 0)],
    ['Requested', formatINR(Number(data.request) || 0)],
    ['Urgency', data.urgency || '—'],
    ['Scheme status', data.scheme || '—'],
    ['Income range', data.income || 'Not provided'],
    ['Preferred method', data.mode || '—'],
    ['Provider details', data.provider || 'Not specified'],
    ['Documents', docsList.length > 0 ? docsList.join(', ') : 'None selected'],
    ['Additional circumstances', data.context || 'None'],
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {items.map(([k, v]) => (
        <div
          key={k}
          className="p-3 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] break-words"
        >
          <small className="block text-xs text-[#6E5A4F]">{k}</small>
          <strong className="text-sm font-semibold text-[#2A1A10]">{v}</strong>
        </div>
      ))}
    </div>
  );
}

function CaseTimeline({ log }: { log: VeerCase['log'] }) {
  return (
    <div className="border-l-2 border-[#2F5E43]/40 pl-5 my-4 space-y-4">
      {log.map((entry, idx) => (
        <div key={idx} className="relative">
          <span
            className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#2F5E43]"
            aria-hidden="true"
          />
          <strong className="block text-sm text-[#2A1A10]">{entry.text}</strong>
          <small className="text-xs text-[#6E5A4F]">{entry.at}</small>
        </div>
      ))}
    </div>
  );
}

export function VeerSahayataPortal() {
  const [page, setPage] = useState<VeerPage>('home');
  const [step, setStep] = useState(0);
  const [activeArea, setActiveArea] = useState<WelfareArea | null>(null);
  const [draft, setDraft] = useState<VeerDraft>({});
  const [cases, setCases] = useState<VeerCase[]>([]);
  const [dbSynced, setDbSynced] = useState<'loading' | 'connected' | 'local'>('loading');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [lastSubmittedId, setLastSubmittedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('All');

  const [applyError, setApplyError] = useState('');
  const [decisionError, setDecisionError] = useState('');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  // Admin decision & payment form state
  const [decisionForm, setDecisionForm] = useState({
    identity: false,
    need: false,
    fund: false,
    decision: '',
    amount: '',
    note: '',
  });
  const [paymentForm, setPaymentForm] = useState({
    method: '',
    reference: '',
    verified: false,
    authorised: false,
  });

  const portalTopRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchVeerCases().then((res) => {
      if (!active) return;
      if (res.ok) {
        setCases(res.cases);
        setDbSynced('connected');
      } else {
        setDbSynced('local');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const navigatePortal = (nextPage: VeerPage) => {
    setPage(nextPage);
    setApplyError('');
    setDecisionError('');
    requestAnimationFrame(() => {
      portalTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const startApplication = (area: WelfareArea) => {
    setActiveArea(area);
    setDraft({});
    setStep(0);
    navigatePortal('apply');
  };

  const openCaseDetail = (c: VeerCase) => {
    setSelectedCaseId(c.id);
    setDecisionForm({
      identity: false,
      need: false,
      fund: false,
      decision: '',
      amount: c.data.request || '',
      note: '',
    });
    setPaymentForm({
      method: c.data.mode || VEER_MODES[0],
      reference: `DEMO-REF-${c.id.slice(-4)}`,
      verified: false,
      authorised: false,
    });
    navigatePortal('detail');
  };

  const fillSample = () => {
    if (!activeArea) return;
    if (step === 0) {
      setDraft((prev) => ({
        ...prev,
        name: 'Demo Veteran',
        force: 'Indian Army',
        service: 'Ex-serviceman / veteran',
        beneficiary: 'Self',
        state: 'Karnataka',
        sub: activeArea.subOptions[0],
        q1: `I require assistance with ${activeArea.subOptions[0].toLowerCase()}. This is a fictional demonstration.`,
        q2: 'Support is required within the next month.',
      }));
    } else if (step === 1) {
      setDraft((prev) => ({
        ...prev,
        cost: '30000',
        covered: '10000',
        request: '20000',
        urgency: 'Within 30 days',
        scheme: 'Partially covered',
        income: '₹15,000 to ₹30,000',
        context: 'Fictional household circumstances for demonstration.',
      }));
    } else if (step === 2) {
      setDraft((prev) => ({
        ...prev,
        doc0: true,
        doc1: true,
        serviceProof: true,
        mode: 'Direct payment to provider',
        provider: 'Demo Provider',
      }));
    } else if (step === 3) {
      setDraft((prev) => ({
        ...prev,
        truth: true,
        consent: true,
        terms: true,
      }));
    }
  };

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    setApplyError('');
    if (step === 1) {
      const cost = Number(draft.cost);
      const covered = Number(draft.covered);
      const req = Number(draft.request);
      if (covered > cost || req > cost - covered) {
        setApplyError('The requested amount must not exceed the uncovered cost.');
        return;
      }
    }
    if (step < 3) {
      setStep((s) => s + 1);
      portalTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (activeArea) {
      const newCase: VeerCase = {
        id: `VS-${new Date().getFullYear()}-${String(cases.length + 1).padStart(4, '0')}`,
        areaId: activeArea.id,
        data: { ...draft },
        status: 'Submitted',
        log: [{ at: nowFormatted(), text: 'Welfare request submitted.' }],
        approved: 0,
      };
      setCases((prev) => [newCase, ...prev]);
      void upsertVeerCase(newCase).then((r) => {
        if (r.ok) setDbSynced('connected');
      });
      setLastSubmittedId(newCase.id);
      setDraft({});
      navigatePortal('track');
    }
  };

  const updateCase = (caseId: string, nextStatus: VeerCaseStatus, text: string, extra?: Partial<VeerCase>) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const updated: VeerCase = {
          ...c,
          ...extra,
          status: nextStatus,
          log: [...c.log, { at: nowFormatted(), text }],
        };
        void upsertVeerCase(updated);
        return updated;
      })
    );
  };

  const loadSampleCase = () => {
    const newCase: VeerCase = {
      id: `VS-${new Date().getFullYear()}-${String(cases.length + 1).padStart(4, '0')}`,
      areaId: WELFARE_AREAS[0].id,
      data: {
        name: 'Demo Veteran',
        force: 'Indian Navy',
        service: 'Ex-serviceman / veteran',
        beneficiary: 'Spouse',
        state: 'Kerala',
        sub: WELFARE_AREAS[0].subOptions[0],
        q1: 'Fictional treatment support request',
        q2: 'Scheduled treatment',
        cost: '30000',
        covered: '10000',
        request: '20000',
        urgency: 'Within 7 days',
        scheme: 'Partially covered',
        mode: 'Direct payment to provider',
        doc0: true,
        serviceProof: true,
        truth: true,
        consent: true,
        terms: true,
      },
      status: 'Submitted',
      log: [{ at: nowFormatted(), text: 'Welfare request submitted.' }],
      approved: 0,
    };
    setCases((prev) => [newCase, ...prev]);
    void upsertVeerCase(newCase).then((r) => {
      if (r.ok) setDbSynced('connected');
    });
    setLastSubmittedId(newCase.id);
  };

  const resetDemo = () => {
    if (window.confirm('Clear all fictional requests in this demo?')) {
      setCases([]);
      void clearAllVeerCases();
      setLastSubmittedId(null);
      setDraft({});
      setFilterStatus('All');
      navigatePortal('admin');
    }
  };

  const handleDecisionSubmit = (e: FormEvent, c: VeerCase) => {
    e.preventDefault();
    setDecisionError('');
    const s = decisionForm.decision as VeerCaseStatus;
    const n = Number(decisionForm.amount);
    const reqAmt = Number(c.data.request);

    if (
      (s === 'Approved' || s === 'Partially approved') &&
      (!decisionForm.identity ||
        !decisionForm.need ||
        !decisionForm.fund ||
        n <= 0 ||
        n > reqAmt ||
        (s === 'Approved' && n !== reqAmt) ||
        (s === 'Partially approved' && n >= reqAmt))
    ) {
      setDecisionError('Verify all three checks and enter an appropriate approved amount.');
      return;
    }

    if (s === 'Approved' || s === 'Partially approved') {
      const authority =
        n <= 5000
          ? 'Programme manager'
          : n <= 25000
          ? 'Director'
          : n <= 100000
          ? 'Committee'
          : 'Board-approved authority';
      updateCase(
        c.id,
        s,
        `${s} for ${formatINR(n)} by ${authority} (simulated). ${decisionForm.note}`,
        { approved: n }
      );
    } else {
      updateCase(c.id, s, `${s}: ${decisionForm.note}`);
    }
  };

  const handlePaymentSubmit = (e: FormEvent, c: VeerCase) => {
    e.preventDefault();
    const delivery = `${paymentForm.method} / ${paymentForm.reference}`;
    updateCase(
      c.id,
      'Disbursed',
      `Simulated assistance delivered: ${delivery} (${formatINR(c.approved)}).`,
      { payment: delivery }
    );
  };

  const selectedCase = cases.find((c) => c.id === selectedCaseId) || null;
  const selectedCaseArea = selectedCase
    ? WELFARE_AREAS.find((a) => a.id === selectedCase.areaId) || WELFARE_AREAS[0]
    : null;

  const filteredCases = cases.filter(
    (c) => filterStatus === 'All' || c.status === filterStatus
  );

  const navItems: { id: VeerPage; label: string }[] = [
    { id: 'home', label: 'Welfare portal' },
    { id: 'track', label: 'My requests' },
    { id: 'admin', label: 'AGF desk' },
    { id: 'guide', label: 'Developer guide' },
  ];

  return (
    <div
      ref={portalTopRef}
      className="rounded-[24px] overflow-hidden border border-[#E6D8C9] bg-[#FAF4E8] shadow-sm scroll-mt-24"
    >
      {/* Portal Top Header */}
      <div className="bg-[#224632] text-white px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-full bg-white p-1 flex items-center justify-center shrink-0">
            <img
              src={FOUNDATION_INFO.logoUrl}
              alt="Antogattva Foundation"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <strong className="font-hd text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                VeerSahayata
              </strong>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider text-[#F5E8DC]">
                <Shield className="w-3 h-3" aria-hidden="true" />
                VeerNXT
              </span>
            </div>
            <small className="block text-xs sm:text-sm text-[#E6EFE9]">
              Antogattva Foundation • Veteran &amp; Family Welfare
            </small>
          </div>
        </div>

        <nav aria-label="VeerSahayata portal navigation" className="flex flex-wrap gap-1.5 w-full lg:w-auto">
          {navItems.map((item) => {
            const isActive =
              page === item.id ||
              (page === 'apply' && item.id === 'home') ||
              (page === 'detail' && item.id === 'admin');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigatePortal(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer flex-1 lg:flex-none whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#224632] border-white'
                    : 'bg-transparent text-white border-white/40 hover:bg-white/10'
                }`}
              >
                {item.label}
                {item.id === 'track' && cases.length > 0 ? ` (${cases.length})` : ''}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Portal Main Body */}
      <div className="p-5 sm:p-8">
        <div className="bg-[#FFF4D9] border border-[#E9D5A3] px-4 py-3 rounded-xl text-xs sm:text-sm text-[#6F5321] mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>Interactive demonstration.</strong> Use fictional details only. All cases,
            decisions and payments are simulated in this page.
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/80 text-[#224632] border border-[#E9D5A3]">
            <span
              className={`w-2 h-2 rounded-full ${
                dbSynced === 'connected' ? 'bg-[#2F5E43]' : 'bg-[#C59B43]'
              }`}
              aria-hidden="true"
            />
            {dbSynced === 'connected'
              ? 'Supabase Connected'
              : dbSynced === 'loading'
              ? 'Connecting to Supabase…'
              : 'Local Mode (run SQL migration)'}
          </span>
        </div>

        {/* HOME VIEW */}
        {page === 'home' && (
          <div className="space-y-8">
            <section className="rounded-2xl bg-[#193A2B] text-white p-6 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5BE66]">
                A social impact initiative by AGF
              </p>
              <h2 className="mt-2 font-hd text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-white">
                Your Service. Our Commitment.
              </h2>
              <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-white/85">
                VeerSahayata is a confidential welfare assistance gateway for ex-servicemen,
                transitioning personnel, CAPF veterans, Agniveers and their eligible families.
                Tell us what matters to you. We will assess your needs with dignity and help
                connect you to suitable support.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="px-5 py-2.5 rounded-full font-semibold text-sm bg-[#E5BE66] text-[#103A2D] hover:bg-[#d8b055] transition-colors cursor-pointer"
                >
                  Explore welfare areas
                </button>
                <button
                  type="button"
                  onClick={() => navigatePortal('track')}
                  className="px-5 py-2.5 rounded-full font-semibold text-sm bg-white/10 border border-white/30 text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  Track my request
                </button>
              </div>
            </section>

            <div ref={categoriesRef} className="scroll-mt-24">
              <h3 className="font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10]">
                How can we assist you?
              </h3>
              <p className="mt-1 text-sm text-[#6E5A4F]">
                Choose the area that best describes your need. You can apply on your own behalf or
                for an eligible family member.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {WELFARE_AREAS.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => startApplication(area)}
                    className="text-left bg-white border border-[#E6D8C9] hover:border-[#8A3F14] rounded-xl p-5 transition-all hover:shadow-md flex flex-col cursor-pointer group"
                  >
                    <span className="w-10 h-10 rounded-lg bg-[#E6EFE9] text-[#224632] grid place-items-center mb-3.5 group-hover:bg-[#8A3F14] group-hover:text-white transition-colors">
                      <WelfareAreaIcon areaId={area.id} />
                    </span>
                    <strong className="font-hd text-base font-bold text-[#2A1A10]">
                      {area.title}
                    </strong>
                    <span className="mt-1 text-xs sm:text-sm text-[#6E5A4F] leading-relaxed flex-1">
                      {area.description}
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#224632] group-hover:text-[#8A3F14]">
                      Explore assistance
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#E6EFE9] border-l-4 border-[#2F5E43] rounded-r-xl p-4 text-sm text-[#2A1A10]">
              <strong className="block mb-1">
                Assistance is based on need, not investment.
              </strong>
              All eligible applicants are assessed fairly, whether or not they use VeerNXT
              financial services. There is no entitlement to a refund of investment commission.
            </div>
          </div>
        )}

        {/* APPLY WIZARD VIEW */}
        {page === 'apply' && activeArea && (
          <div>
            <button
              type="button"
              onClick={() => navigatePortal('home')}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
            >
              ‹ All welfare areas
            </button>

            <h3 className="mt-4 font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10]">
              {activeArea.title}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-5">
              {VEER_STAGES.map((stageName, i) => (
                <div
                  key={stageName}
                  className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium ${
                    i === step
                      ? 'bg-[#224632] text-white font-semibold'
                      : i < step
                      ? 'bg-[#D5E8D8] text-[#224632]'
                      : 'bg-[#E7E9E1] text-[#65746A]'
                  }`}
                >
                  {i + 1}. {stageName}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleApplySubmit}
              className="bg-white border border-[#E6D8C9] rounded-2xl p-5 sm:p-7 space-y-5"
            >
              {step === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Applicant name *
                    <input
                      type="text"
                      required
                      value={draft.name || ''}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Service / force *
                    <select
                      required
                      value={draft.force || ''}
                      onChange={(e) => setDraft({ ...draft, force: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      <option value="">Select an option</option>
                      {VEER_FORCES.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Service status *
                    <select
                      required
                      value={draft.service || ''}
                      onChange={(e) => setDraft({ ...draft, service: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      <option value="">Select an option</option>
                      {VEER_SERVICE_STATUSES.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Who requires assistance? *
                    <select
                      required
                      value={draft.beneficiary || ''}
                      onChange={(e) => setDraft({ ...draft, beneficiary: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      <option value="">Select an option</option>
                      {VEER_BENEFICIARIES.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    State / UT *
                    <input
                      type="text"
                      required
                      value={draft.state || ''}
                      onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Type of support *
                    <select
                      required
                      value={draft.sub || ''}
                      onChange={(e) => setDraft({ ...draft, sub: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      <option value="">Select an option</option>
                      {activeArea.subOptions.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="md:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    {activeArea.questions[0]} *
                    <textarea
                      required
                      rows={3}
                      value={draft.q1 || ''}
                      onChange={(e) => setDraft({ ...draft, q1: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    />
                  </label>

                  <label className="md:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    {activeArea.questions[1]} *
                    <textarea
                      required
                      rows={3}
                      value={draft.q2 || ''}
                      onChange={(e) => setDraft({ ...draft, q2: e.target.value })}
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    />
                  </label>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Estimated total cost (₹) *
                      <input
                        type="number"
                        required
                        min={0}
                        step={1}
                        value={draft.cost || ''}
                        onChange={(e) => setDraft({ ...draft, cost: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal tabular-nums"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Amount already covered (₹) *
                      <input
                        type="number"
                        required
                        min={0}
                        step={1}
                        value={draft.covered || ''}
                        onChange={(e) => setDraft({ ...draft, covered: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal tabular-nums"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Amount requested (₹) *
                      <input
                        type="number"
                        required
                        min={0}
                        step={1}
                        value={draft.request || ''}
                        onChange={(e) => setDraft({ ...draft, request: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal tabular-nums"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Urgency *
                      <select
                        required
                        value={draft.urgency || ''}
                        onChange={(e) => setDraft({ ...draft, urgency: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      >
                        <option value="">Select an option</option>
                        {VEER_URGENCIES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Existing assistance or scheme coverage *
                      <select
                        required
                        value={draft.scheme || ''}
                        onChange={(e) => setDraft({ ...draft, scheme: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      >
                        <option value="">Select an option</option>
                        {VEER_SCHEMES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Monthly household income range (optional)
                      <select
                        value={draft.income || ''}
                        onChange={(e) => setDraft({ ...draft, income: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      >
                        <option value="">Select an option</option>
                        {VEER_INCOMES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="md:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Additional circumstances (optional)
                      <textarea
                        rows={3}
                        value={draft.context || ''}
                        onChange={(e) => setDraft({ ...draft, context: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      />
                    </label>
                  </div>

                  <div className="bg-[#FFF4DF] border-l-4 border-[#B88B32] rounded-r-lg p-3.5 text-sm text-[#2A1A10]">
                    For immediate danger or a medical emergency, seek local emergency services.
                    This portal is not an emergency response service.
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-hd text-lg font-bold text-[#2A1A10]">
                      Supporting documents
                    </h4>
                    <p className="text-sm text-[#6E5A4F]">
                      Select documents you can provide. In this demo, no file is uploaded. Missing
                      documents can be discussed with the welfare desk.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {activeArea.documents.map((docLabel, i) => {
                      const key = `doc${i}` as 'doc0' | 'doc1' | 'doc2';
                      return (
                        <label
                          key={docLabel}
                          className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(draft[key])}
                            onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                            className="w-4 h-4 mt-0.5 accent-[#224632]"
                          />
                          <span>{docLabel}</span>
                        </label>
                      );
                    })}

                    <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.serviceProof)}
                        onChange={(e) => setDraft({ ...draft, serviceProof: e.target.checked })}
                        className="w-4 h-4 mt-0.5 accent-[#224632]"
                      />
                      <span>Service or eligible family relationship verification available</span>
                    </label>

                    <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.missing)}
                        onChange={(e) => setDraft({ ...draft, missing: e.target.checked })}
                        className="w-4 h-4 mt-0.5 accent-[#224632]"
                      />
                      <span>I need assistance collecting documents</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Preferred assistance method *
                      <select
                        required
                        value={draft.mode || ''}
                        onChange={(e) => setDraft({ ...draft, mode: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      >
                        <option value="">Select an option</option>
                        {VEER_MODES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="md:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                      Provider or expense details (optional)
                      <textarea
                        rows={3}
                        value={draft.provider || ''}
                        onChange={(e) => setDraft({ ...draft, provider: e.target.value })}
                        className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                      />
                    </label>
                  </div>

                  <div className="bg-[#EDF3ED] border-l-4 border-[#224632] rounded-r-lg p-3.5 text-sm text-[#2A1A10]">
                    Bank verification and payment details will be collected only through a secure
                    approved process after assessment. Please do not enter account numbers or
                    sensitive identifiers here.
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h4 className="font-hd text-lg font-bold text-[#2A1A10]">Review your request</h4>
                  <CaseSummaryGrid data={draft} area={activeArea} />

                  <div className="space-y-2 pt-2">
                    <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={Boolean(draft.truth)}
                        onChange={(e) => setDraft({ ...draft, truth: e.target.checked })}
                        className="w-4 h-4 mt-0.5 accent-[#224632]"
                      />
                      <span>
                        I confirm the information provided is accurate to the best of my knowledge.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={Boolean(draft.consent)}
                        onChange={(e) => setDraft({ ...draft, consent: e.target.checked })}
                        className="w-4 h-4 mt-0.5 accent-[#224632]"
                      />
                      <span>
                        I consent to AGF assessing this request and contacting me through my
                        registered profile. Information will be used for welfare assessment.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={Boolean(draft.terms)}
                        onChange={(e) => setDraft({ ...draft, terms: e.target.checked })}
                        className="w-4 h-4 mt-0.5 accent-[#224632]"
                      />
                      <span>
                        I understand assistance is discretionary, subject to verification and
                        available funds, and independent of any investment activity.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {applyError && (
                <p role="alert" className="text-sm font-semibold text-[#A83228]">
                  {applyError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
                  >
                    ‹ Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigatePortal('home')}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={fillSample}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
                  >
                    Fill fictional example
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
                  >
                    {step === 3 ? 'Submit welfare request' : 'Continue ›'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TRACK REQUESTS VIEW */}
        {page === 'track' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10]">
                My welfare requests
              </h3>
              <p className="text-sm text-[#6E5A4F]">
                Follow the progress of your application and any further information required.
              </p>
            </div>

            {lastSubmittedId && (
              <div className="bg-[#EDF3ED] border-l-4 border-[#224632] rounded-r-lg p-4 text-sm text-[#2A1A10]">
                <strong>Request received: {lastSubmittedId}</strong>
                <br />
                Your fictional request is now with the AGF welfare desk.
              </div>
            )}

            {cases.length === 0 ? (
              <div className="bg-white border border-[#E6D8C9] rounded-2xl p-6 text-sm text-[#6E5A4F]">
                No requests yet. Start by choosing a welfare area.
              </div>
            ) : (
              cases.map((c) => {
                const area = WELFARE_AREAS.find((a) => a.id === c.areaId) || WELFARE_AREAS[0];
                return (
                  <section
                    key={c.id}
                    className="bg-white border border-[#E6D8C9] rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E6D8C9] rounded-xl p-4 bg-[#FAF4E8]">
                      <div>
                        <strong className="text-base text-[#2A1A10] tabular-nums">{c.id}</strong>
                        <p className="text-xs sm:text-sm text-[#6E5A4F]">
                          {area.title} • Requested {formatINR(Number(c.data.request) || 0)}
                        </p>
                      </div>
                      <span className="inline-block bg-[#E6EFE9] text-[#224632] font-bold px-3 py-1 rounded-full text-xs">
                        {c.status}
                      </span>
                    </div>

                    {c.approved > 0 && (
                      <p className="text-sm text-[#2A1A10]">
                        Approved support: <strong>{formatINR(c.approved)}</strong>
                      </p>
                    )}

                    {c.payment && (
                      <p className="text-sm text-[#2A1A10]">Simulated delivery: {c.payment}</p>
                    )}

                    <CaseTimeline log={c.log} />

                    {c.status === 'Information required' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const msg = (replyTexts[c.id] || '').trim();
                          if (!msg) return;
                          updateCase(c.id, 'Under review', `Applicant response: ${msg}`);
                          setReplyTexts((prev) => ({ ...prev, [c.id]: '' }));
                        }}
                        className="space-y-2.5 pt-2"
                      >
                        <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                          Provide the requested information
                          <textarea
                            required
                            rows={3}
                            value={replyTexts[c.id] || ''}
                            onChange={(e) =>
                              setReplyTexts((prev) => ({ ...prev, [c.id]: e.target.value }))
                            }
                            className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                          />
                        </label>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
                        >
                          Send demo response
                        </button>
                      </form>
                    )}
                  </section>
                );
              })
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigatePortal('home')}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
              >
                New welfare request
              </button>
              <button
                type="button"
                onClick={() => navigatePortal('admin')}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
              >
                Switch to AGF desk
              </button>
            </div>
          </div>
        )}

        {/* AGF DESK (ADMIN) VIEW */}
        {page === 'admin' && (
          <div className="space-y-5">
            <div>
              <h3 className="font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10]">
                AGF welfare desk
              </h3>
              <p className="text-sm text-[#6E5A4F]">
                Simulated case officer, approving authority and finance desk. Real permissions must
                be separated in production.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                ['Total cases', String(cases.length)],
                [
                  'Pending',
                  String(
                    cases.filter((c) =>
                      ['Submitted', 'Under review', 'Information required'].includes(c.status)
                    ).length
                  ),
                ],
                [
                  'Approved / delivered',
                  String(cases.filter((c) => c.approved > 0).length),
                ],
                [
                  'Total approved',
                  formatINR(cases.reduce((sum, c) => sum + c.approved, 0)),
                ],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="bg-[#E6EFE9] border border-[#E6D8C9] rounded-xl p-4"
                >
                  <small className="block text-xs text-[#6E5A4F]">{label}</small>
                  <strong className="block mt-1 font-hd text-2xl font-extrabold text-[#224632] tabular-nums">
                    {val}
                  </strong>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#E6D8C9] rounded-2xl p-5 space-y-4">
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10] max-w-xs">
                Filter cases
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                >
                  {['All', ...VEER_STATUSES].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              {filteredCases.length === 0 ? (
                <p className="text-sm text-[#6E5A4F]">No cases in this view.</p>
              ) : (
                <div className="space-y-2.5">
                  {filteredCases.map((c) => {
                    const area =
                      WELFARE_AREAS.find((a) => a.id === c.areaId) || WELFARE_AREAS[0];
                    return (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-3 border border-[#E6D8C9] rounded-xl p-4"
                      >
                        <div>
                          <strong className="text-sm sm:text-base text-[#2A1A10]">
                            {c.id} • {c.data.name}
                          </strong>
                          <p className="text-xs sm:text-sm text-[#6E5A4F]">
                            {area.title} • {formatINR(Number(c.data.request) || 0)} •{' '}
                            {c.data.urgency}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="inline-block bg-[#E6EFE9] text-[#224632] font-bold px-3 py-1 rounded-full text-xs">
                            {c.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => openCaseDetail(c)}
                            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
                          >
                            Open case
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={loadSampleCase}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
              >
                Load sample case
              </button>
              <button
                type="button"
                onClick={() => navigatePortal('track')}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
              >
                Return to applicant view
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#D6A8A2] text-[#9E3A30] hover:bg-[#FDF2F1] cursor-pointer"
              >
                Reset demo
              </button>
            </div>
          </div>
        )}

        {/* CASE DETAIL VIEW */}
        {page === 'detail' && selectedCase && selectedCaseArea && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => navigatePortal('admin')}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
            >
              ‹ All cases
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10] tabular-nums">
                {selectedCase.id}
              </h3>
              <span className="inline-block bg-[#E6EFE9] text-[#224632] font-bold px-3 py-1 rounded-full text-xs">
                {selectedCase.status}
              </span>
            </div>

            <section className="bg-white border border-[#E6D8C9] rounded-2xl p-5">
              <CaseSummaryGrid data={selectedCase.data} area={selectedCaseArea} />
            </section>

            <section className="bg-white border border-[#E6D8C9] rounded-2xl p-5">
              <h4 className="font-hd text-lg font-bold text-[#2A1A10]">Case history</h4>
              <CaseTimeline log={selectedCase.log} />
            </section>

            {['Submitted', 'Under review', 'Information required'].includes(
              selectedCase.status
            ) && (
              <form
                onSubmit={(e) => handleDecisionSubmit(e, selectedCase)}
                className="bg-white border border-[#E6D8C9] rounded-2xl p-5 space-y-4"
              >
                <h4 className="font-hd text-lg font-bold text-[#2A1A10]">
                  Assessment and decision
                </h4>

                <div className="space-y-2">
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={decisionForm.identity}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, identity: e.target.checked })
                      }
                      className="w-4 h-4 mt-0.5 accent-[#224632]"
                    />
                    <span>Service and beneficiary eligibility verified</span>
                  </label>
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={decisionForm.need}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, need: e.target.checked })
                      }
                      className="w-4 h-4 mt-0.5 accent-[#224632]"
                    />
                    <span>Need, costs and other support verified</span>
                  </label>
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={decisionForm.fund}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, fund: e.target.checked })
                      }
                      className="w-4 h-4 mt-0.5 accent-[#224632]"
                    />
                    <span>Available welfare funds checked; no investment linkage</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Decision *
                    <select
                      required
                      value={decisionForm.decision}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, decision: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      <option value="">Select</option>
                      <option>Under review</option>
                      <option>Information required</option>
                      <option>Approved</option>
                      <option>Partially approved</option>
                      <option>Declined</option>
                      <option>Referred</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Approved amount (₹)
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={decisionForm.amount}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, amount: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal tabular-nums"
                    />
                  </label>

                  <label className="md:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Case note / reason *
                    <textarea
                      required
                      rows={3}
                      placeholder="Record the assessment or information needed"
                      value={decisionForm.note}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, note: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    />
                  </label>
                </div>

                <div className="bg-[#EDF3ED] border-l-4 border-[#224632] rounded-r-lg p-3.5 text-xs sm:text-sm text-[#2A1A10]">
                  Illustrative authority: up to ₹5,000 programme manager; above ₹5,000 to ₹25,000
                  director; above ₹25,000 to ₹1 lakh committee; above ₹1 lakh board-approved
                  authority. Real thresholds require AGF approval.
                </div>

                {decisionError && (
                  <p role="alert" className="text-sm font-semibold text-[#A83228]">
                    {decisionError}
                  </p>
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
                >
                  Record decision
                </button>
              </form>
            )}

            {['Approved', 'Partially approved'].includes(selectedCase.status) && (
              <form
                onSubmit={(e) => handlePaymentSubmit(e, selectedCase)}
                className="bg-white border border-[#E6D8C9] rounded-2xl p-5 space-y-4"
              >
                <h4 className="font-hd text-lg font-bold text-[#2A1A10]">
                  Finance desk: simulated disbursement
                </h4>
                <p className="text-sm text-[#2A1A10]">
                  Approved: <strong>{formatINR(selectedCase.approved)}</strong>
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Delivery method *
                    <select
                      required
                      value={paymentForm.method}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, method: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal"
                    >
                      {VEER_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2A1A10]">
                    Fictional payment / delivery reference *
                    <input
                      type="text"
                      required
                      value={paymentForm.reference}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, reference: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-lg border border-[#BECBC0] bg-white font-normal tabular-nums"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={paymentForm.verified}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, verified: e.target.checked })
                      }
                      className="w-4 h-4 mt-0.5 accent-[#224632]"
                    />
                    <span>Recipient / provider and approval checked</span>
                  </label>
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E6D8C9] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={paymentForm.authorised}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, authorised: e.target.checked })
                      }
                      className="w-4 h-4 mt-0.5 accent-[#224632]"
                    />
                    <span>Independent finance authorisation completed (simulated)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
                >
                  Record simulated delivery
                </button>
              </form>
            )}

            {['Disbursed', 'Declined', 'Referred'].includes(selectedCase.status) && (
              <div className="bg-white border border-[#E6D8C9] rounded-2xl p-5 space-y-3">
                <h4 className="font-hd text-lg font-bold text-[#2A1A10]">Case closure</h4>
                <p className="text-sm text-[#6E5A4F]">
                  Document the outcome and close the case.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    updateCase(selectedCase.id, 'Closed', 'Case closed after outcome review.')
                  }
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
                >
                  Close case
                </button>
              </div>
            )}
          </div>
        )}

        {/* DEVELOPER GUIDE VIEW */}
        {page === 'guide' && (
          <div className="space-y-5">
            <div>
              <h3 className="font-hd text-2xl sm:text-3xl font-bold text-[#2A1A10]">
                Developer handover
              </h3>
              <p className="text-sm text-[#6E5A4F]">
                Reference architecture for production implementation. This is a front-end demo,
                not a connected backend system.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {HANDOVER_CARDS.map((card) => (
                <section
                  key={card.num}
                  className="bg-white border border-[#E6D8C9] rounded-2xl p-5"
                >
                  <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#8A3F14]">
                    {card.num}
                  </div>
                  <h4 className="mt-1 font-hd text-lg font-bold text-[#2A1A10]">{card.title}</h4>
                  <p className="mt-1.5 text-sm text-[#6E5A4F]">{card.desc}</p>
                </section>
              ))}
            </div>

            <div className="space-y-2.5">
              <details open className="bg-white border border-[#E6D8C9] rounded-xl p-4">
                <summary className="cursor-pointer font-bold text-sm text-[#2A1A10]">
                  Data model and status transitions
                </summary>
                <div className="mt-2.5 space-y-2 text-sm text-[#6E5A4F]">
                  <p>
                    <code className="text-xs bg-[#FAF4E8] px-2 py-1 rounded break-all text-[#2A1A10]">
                      ApplicantProfile, Dependent, WelfareCategory, WelfareCase, Evidence,
                      ConsentRecord, CaseEvent, Assessment, Approval, FundLedger, Payment,
                      Grievance
                    </code>
                  </p>
                  <p>
                    Submitted → Under review → Information required → Under review → Approved /
                    Partially approved / Declined / Referred → Disbursed (where applicable) →
                    Closed.
                  </p>
                  <p>
                    Each case event should record actor, timestamp, action and reason. Production
                    must retain immutable audit records and prevent duplicate payouts.
                  </p>
                </div>
              </details>

              <details className="bg-white border border-[#E6D8C9] rounded-xl p-4">
                <summary className="cursor-pointer font-bold text-sm text-[#2A1A10]">
                  Security, privacy and verification
                </summary>
                <p className="mt-2.5 text-sm text-[#6E5A4F]">
                  Use authenticated sessions, server-side authorisation, encrypted restricted
                  document storage, purpose-based consent, retention controls, malware scanning,
                  secure bank verification, masked payment references and access logging. Do not
                  expose investment balances, commission, broker data or transaction history to
                  welfare reviewers.
                </p>
              </details>

              <details className="bg-white border border-[#E6D8C9] rounded-xl p-4">
                <summary className="cursor-pointer font-bold text-sm text-[#2A1A10]">
                  Funding and compliance guardrails
                </summary>
                <p className="mt-2.5 text-sm text-[#6E5A4F]">
                  Welfare must be independently assessed, open to eligible applicants irrespective
                  of investment, and never calculated from an individual’s brokerage. No commission
                  rebate, passback, investor-only credit or indirect inducement. Any general-profit
                  contribution to AGF needs written compliance clearance and legal/tax review;
                  align charitable objects, accounting, approvals and applicable restrictions before
                  launch.
                </p>
              </details>

              <details className="bg-white border border-[#E6D8C9] rounded-xl p-4">
                <summary className="cursor-pointer font-bold text-sm text-[#2A1A10]">
                  Demo walkthrough
                </summary>
                <p className="mt-2.5 text-sm text-[#6E5A4F]">
                  Choose any category, use Fill fictional example at each stage, submit, open AGF
                  desk, review evidence, request information or approve, return to My requests to
                  respond if needed, then record simulated delivery and close. Try a partial
                  approval, decline or referral using fresh cases. Cases are held in memory and
                  clear when the page reloads. No real authentication, upload, backend,
                  notification, banking or payment integration is included.
                </p>
              </details>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigatePortal('home')}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#224632] text-white hover:bg-[#193526] cursor-pointer"
              >
                Start applicant journey
              </button>
              <button
                type="button"
                onClick={() => navigatePortal('admin')}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-[#224632] text-[#224632] hover:bg-[#E6EFE9] cursor-pointer"
              >
                Open AGF desk
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Portal Sub-footer */}
      <div className="border-t border-[#E6D8C9] bg-white px-5 py-4 text-center text-xs text-[#6E5A4F]">
        <strong className="text-[#2A1A10]">
          VeerNXT × Antogattva Foundation | Your Service. Our Commitment.
        </strong>
        <br />
        Assistance subject to eligibility, assessment, available funds and applicable regulations.
      </div>
    </div>
  );
}
