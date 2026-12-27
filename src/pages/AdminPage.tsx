import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  X,
} from 'lucide-react';
import { FOUNDATION_INFO, formatINR } from '../data/foundation';
import { WELFARE_AREAS, type VeerCase } from '../data/veerSahayata';
import {
  fetchAllAdminData,
  isSupabaseConfigured,
  supabase,
  type DonationRecord,
  type NewsletterRecord,
  type ShopOrderRecord,
} from '../lib/supabase';
import type { AppRoute } from '../types';

type AdminTab = 'overview' | 'veer' | 'donations' | 'shop' | 'newsletter';

interface AdminPageProps {
  onNavigate: (route: AppRoute) => void;
}

const SETUP_SQL = `-- Antogattva Foundation & VeerSahayata Schema
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
grant usage on schema public to anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;
drop policy if exists "Allow public newsletter signup" on public.newsletter_subscribers;
create policy "Allow public newsletter signup" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
drop policy if exists "Allow authenticated admin read newsletter" on public.newsletter_subscribers;
create policy "Allow authenticated admin read newsletter" on public.newsletter_subscribers for select to authenticated using (true);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  frequency text not null check (frequency in ('one-time', 'monthly')),
  amount integer not null check (amount >= 100),
  cause text not null,
  donor_name text not null,
  donor_email text not null,
  donor_phone text not null,
  donor_address text not null,
  donor_pan text,
  created_at timestamptz not null default now()
);
create index if not exists donations_created_at_idx on public.donations (created_at desc);
alter table public.donations enable row level security;
grant insert on public.donations to anon, authenticated;
grant select on public.donations to authenticated;
drop policy if exists "Allow public donation pledge insert" on public.donations;
create policy "Allow public donation pledge insert" on public.donations for insert to anon, authenticated with check (true);
drop policy if exists "Allow authenticated admin read donations" on public.donations;
create policy "Allow authenticated admin read donations" on public.donations for select to authenticated using (true);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  notes text,
  items jsonb not null,
  grand_total integer not null check (grand_total >= 0),
  created_at timestamptz not null default now()
);
create index if not exists shop_orders_created_at_idx on public.shop_orders (created_at desc);
alter table public.shop_orders enable row level security;
grant insert on public.shop_orders to anon, authenticated;
grant select on public.shop_orders to authenticated;
drop policy if exists "Allow public shop order insert" on public.shop_orders;
create policy "Allow public shop order insert" on public.shop_orders for insert to anon, authenticated with check (true);
drop policy if exists "Allow authenticated admin read shop_orders" on public.shop_orders;
create policy "Allow authenticated admin read shop_orders" on public.shop_orders for select to authenticated using (true);

create table if not exists public.veer_cases (
  id text primary key,
  area_id text not null,
  applicant_name text not null,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'Submitted',
  log jsonb not null default '[]'::jsonb,
  approved integer not null default 0 check (approved >= 0),
  payment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists veer_cases_status_idx on public.veer_cases (status);
create index if not exists veer_cases_created_at_idx on public.veer_cases (created_at desc);
alter table public.veer_cases enable row level security;
grant select, insert, update, delete on public.veer_cases to anon, authenticated;
drop policy if exists "Allow portal read veer_cases" on public.veer_cases;
create policy "Allow portal read veer_cases" on public.veer_cases for select to anon, authenticated using (true);
drop policy if exists "Allow portal insert veer_cases" on public.veer_cases;
create policy "Allow portal insert veer_cases" on public.veer_cases for insert to anon, authenticated with check (true);
drop policy if exists "Allow portal update veer_cases" on public.veer_cases;
create policy "Allow portal update veer_cases" on public.veer_cases for update to anon, authenticated using (true) with check (true);
drop policy if exists "Allow portal delete veer_cases" on public.veer_cases;
create policy "Allow portal delete veer_cases" on public.veer_cases for delete to anon, authenticated using (true);`;

function formatDate(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusPillClass(status: string) {
  if (status === 'Information required') return 'bg-[#FFF3D6] text-[#7A5410]';
  if (status === 'Declined') return 'bg-[#FDECEC] text-[#9E3A30]';
  if (['Approved', 'Partially approved', 'Disbursed', 'Closed'].includes(status)) {
    return 'bg-[#DDF0E2] text-[#124E2D]';
  }
  return 'bg-[#E6EFE9] text-[#224632]';
}

function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  const escapeCell = (v: string | number | null | undefined) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const [veerCases, setVeerCases] = useState<VeerCase[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [shopOrders, setShopOrders] = useState<ShopOrderRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [selectedCase, setSelectedCase] = useState<VeerCase | null>(null);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    const res = await fetchAllAdminData();
    setVeerCases(res.veerCases);
    setDonations(res.donations);
    setShopOrders(res.shopOrders);
    setSubscribers(res.subscribers);
    if (!res.ok && res.error) {
      setDataError(res.error);
    } else {
      setLastSynced(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
    }
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      void loadData();
    }
  }, [session, loadData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSigningIn(false);
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSelectedCase(null);
  };

  const copySetupSql = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const q = search.trim().toLowerCase();

  const filteredVeer = useMemo(
    () =>
      veerCases.filter((c) => {
        if (!q) return true;
        const areaTitle = WELFARE_AREAS.find((a) => a.id === c.areaId)?.title || c.areaId;
        return [
          c.id,
          c.status,
          areaTitle,
          c.data.name,
          c.data.force,
          c.data.service,
          c.data.state,
          c.data.sub,
          c.data.q1,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [veerCases, q]
  );

  const filteredDonations = useMemo(
    () =>
      donations.filter((d) => {
        if (!q) return true;
        return [
          d.reference_id,
          d.donor_name,
          d.donor_email,
          d.donor_phone,
          d.donor_pan,
          d.cause,
          d.frequency,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [donations, q]
  );

  const filteredOrders = useMemo(
    () =>
      shopOrders.filter((o) => {
        if (!q) return true;
        return [
          o.customer_name,
          o.customer_phone,
          o.customer_address,
          o.notes,
          ...(o.items || []).map((i) => i.name),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [shopOrders, q]
  );

  const filteredSubscribers = useMemo(
    () =>
      subscribers.filter((s) => {
        if (!q) return true;
        return `${s.name} ${s.email}`.toLowerCase().includes(q);
      }),
    [subscribers, q]
  );

  const totalDonationsAmount = useMemo(
    () => donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0),
    [donations]
  );

  const totalShopAmount = useMemo(
    () => shopOrders.reduce((sum, o) => sum + (Number(o.grand_total) || 0), 0),
    [shopOrders]
  );

  const pendingVeerCount = useMemo(
    () =>
      veerCases.filter((c) =>
        ['Submitted', 'Under review', 'Information required'].includes(c.status)
      ).length,
    [veerCases]
  );

  const handleExport = () => {
    if (tab === 'veer' || tab === 'overview') {
      downloadCsv(
        'veersahayata-cases.csv',
        [
          'Case ID',
          'Status',
          'Area',
          'Applicant',
          'Force',
          'Service Status',
          'Beneficiary',
          'State',
          'Support Type',
          'Total Cost',
          'Covered',
          'Requested',
          'Approved',
          'Urgency',
          'Preferred Method',
          'Payment Ref',
        ],
        filteredVeer.map((c) => [
          c.id,
          c.status,
          WELFARE_AREAS.find((a) => a.id === c.areaId)?.title || c.areaId,
          c.data.name,
          c.data.force,
          c.data.service,
          c.data.beneficiary,
          c.data.state,
          c.data.sub,
          c.data.cost,
          c.data.covered,
          c.data.request,
          c.approved,
          c.data.urgency,
          c.data.mode,
          c.payment,
        ])
      );
    } else if (tab === 'donations') {
      downloadCsv(
        'agf-donations.csv',
        ['Reference', 'Date', 'Frequency', 'Amount', 'Cause', 'Donor Name', 'Email', 'Phone', 'Address', 'PAN'],
        filteredDonations.map((d) => [
          d.reference_id,
          d.created_at,
          d.frequency,
          d.amount,
          d.cause,
          d.donor_name,
          d.donor_email,
          d.donor_phone,
          d.donor_address,
          d.donor_pan,
        ])
      );
    } else if (tab === 'shop') {
      downloadCsv(
        'agf-shop-orders.csv',
        ['Order ID', 'Date', 'Customer', 'Phone', 'Address', 'Items', 'Grand Total', 'Notes'],
        filteredOrders.map((o) => [
          o.id,
          o.created_at,
          o.customer_name,
          o.customer_phone,
          o.customer_address,
          (o.items || []).map((i) => `${i.name} x${i.quantity}`).join('; '),
          o.grand_total,
          o.notes,
        ])
      );
    } else {
      downloadCsv(
        'agf-newsletter.csv',
        ['Name', 'Email', 'Subscribed At'],
        filteredSubscribers.map((s) => [s.name, s.email, s.created_at])
      );
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF4E8] grid place-items-center p-6">
        <p className="text-sm text-[#6E5A4F]">Checking admin session…</p>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#FAF4E8] grid place-items-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6D8C9] rounded-2xl p-6 space-y-3">
          <h1 className="font-hd text-2xl font-bold text-[#2A1A10]">Supabase Not Configured</h1>
          <p className="text-sm text-[#6E5A4F]">
            Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
            <code>.env.local</code> to use the Admin Panel.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="btn-base btn-outline !py-2 !px-4 !text-xs"
          >
            ← Back to Website
          </button>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#123225] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E6D8C9] rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3.5">
            <img
              src={FOUNDATION_INFO.logoUrl}
              alt={FOUNDATION_INFO.name}
              className="w-12 h-12 rounded-full object-cover border border-[#E6D8C9]"
            />
            <div>
              <h1 className="font-hd text-2xl font-extrabold text-[#2A1A10]">AGF Admin Panel</h1>
              <p className="text-xs text-[#6E5A4F]">Antogattva Foundation · Data Console</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-semibold text-[#2A1A10]">
              <span>Admin Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@antogattvafoundation.org"
                className="w-full px-3.5 py-2.5 text-sm font-normal rounded-xl border border-[#D6C7B8] bg-white text-[#2A1A10]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-[#2A1A10]">
              <span>Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm font-normal rounded-xl border border-[#D6C7B8] bg-white text-[#2A1A10]"
              />
            </label>

            {authError && (
              <p role="alert" className="text-xs font-semibold text-[#9E3A30]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="btn-base btn-green w-full !py-3 disabled:opacity-60"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              {signingIn ? 'Signing in…' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#E6D8C9] flex items-center justify-between text-xs text-[#6E5A4F]">
            <span>Protected by Supabase Auth</span>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-semibold text-[#8A3F14] hover:underline cursor-pointer"
            >
              ← Back to Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; count?: number; icon: typeof Shield }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'veer', label: 'VeerSahayata Cases', count: veerCases.length, icon: Shield },
    { id: 'donations', label: '80G Donations', count: donations.length, icon: HeartHandshake },
    { id: 'shop', label: 'Shop Orders', count: shopOrders.length, icon: ShoppingBag },
    { id: 'newsletter', label: 'Newsletter', count: subscribers.length, icon: Mail },
  ];

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Dashboard Overview',
      subtitle: 'Live summary of all Antogattva Foundation & VeerSahayata submissions.',
    },
    veer: {
      title: 'VeerSahayata Welfare Cases',
      subtitle: 'All veteran & family assistance requests submitted via the portal.',
    },
    donations: {
      title: '80G Donation Pledges',
      subtitle: 'Donor records, amounts, causes, and PAN details for tax receipts.',
    },
    shop: {
      title: 'Artisan Shop Orders',
      subtitle: 'Customer orders logged from the Livelihood Marketplace.',
    },
    newsletter: {
      title: 'Newsletter Subscribers',
      subtitle: 'Supporters subscribed to quarterly field reports.',
    },
  };

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#2A1A10] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-[#123225] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={FOUNDATION_INFO.logoUrl}
              alt={FOUNDATION_INFO.name}
              className="w-10 h-10 rounded-full bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0">
              <strong className="font-hd text-base font-bold block truncate">
                Antogattva Admin
              </strong>
              <small className="text-[11px] text-[#E5BE66] block">Supabase Live Console</small>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden w-8 h-8 rounded-lg grid place-items-center hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Admin sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#123225] font-semibold shadow-xs'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      active ? 'bg-[#E6EFE9] text-[#123225]' : 'bg-white/10 text-white/90'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
            <a
              href="/veersahayata.html"
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white no-underline"
            >
              <span>Open VeerSahayata Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Website</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 bg-[#0D261C] space-y-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-white/50">Signed in as</p>
            <p className="text-xs font-medium text-white truncate">{session.user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E6D8C9] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E6D8C9] grid place-items-center text-[#2A1A10] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-hd text-xl sm:text-2xl font-extrabold text-[#2A1A10] truncate">
                {tabTitles[tab].title}
              </h1>
              <p className="text-xs text-[#6E5A4F] hidden sm:block">{tabTitles[tab].subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                dataError
                  ? 'bg-[#FFF3D6] text-[#7A5410]'
                  : 'bg-[#E6EFE9] text-[#224632]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dataError ? 'bg-[#C59B43]' : 'bg-[#2F5E43]'
                }`}
              />
              {dataError
                ? 'Tables Setup Needed'
                : lastSynced
                ? `Synced ${lastSynced}`
                : 'Connected'}
            </span>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#E6D8C9] bg-white hover:bg-[#FAF4E8] text-[#2A1A10] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#224632] hover:bg-[#163324] text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 space-y-6">
          {/* Clean One-Click Database Setup Helper if tables aren't created yet */}
          {dataError && (
            <div className="bg-white border border-[#E9D5A3] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3D6] text-[#8A5A0A] grid place-items-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-hd text-lg font-bold text-[#2A1A10]">
                    One-time Supabase table setup required
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E5A4F] mt-0.5">
                    Your Supabase auth is connected, but the 4 tables (<code>veer_cases</code>,{' '}
                    <code>donations</code>, <code>shop_orders</code>,{' '}
                    <code>newsletter_subscribers</code>) haven’t been created yet. Copy the SQL
                    below, run it in your Supabase SQL Editor, and click <strong>Refresh</strong>.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void copySetupSql()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#224632] text-white hover:bg-[#163324] cursor-pointer"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSql ? 'SQL Copied!' : 'Copy Setup SQL'}
                </button>
                <a
                  href="https://supabase.com/dashboard/project/gtevazffcxmerugtxcne/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E6D8C9] bg-[#FAF4E8] hover:bg-[#F5E8DC] text-[#2A1A10] no-underline"
                >
                  Open SQL Editor
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setTab('veer')}
              className="text-left bg-white border border-[#E6D8C9] hover:border-[#2F5E43] rounded-2xl p-5 transition-all hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E5A4F]">VeerSahayata Cases</span>
                <span className="w-9 h-9 rounded-xl bg-[#E6EFE9] text-[#224632] grid place-items-center">
                  <Shield className="w-4 h-4" />
                </span>
              </div>
              <strong className="block mt-3 font-hd text-3xl font-extrabold text-[#2A1A10] tabular-nums">
                {veerCases.length}
              </strong>
              <span className="text-xs text-[#6E5A4F] mt-1 block">
                {pendingVeerCount} pending review
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('donations')}
              className="text-left bg-white border border-[#E6D8C9] hover:border-[#8A3F14] rounded-2xl p-5 transition-all hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E5A4F]">80G Donations</span>
                <span className="w-9 h-9 rounded-xl bg-[#F5E8DC] text-[#8A3F14] grid place-items-center">
                  <HeartHandshake className="w-4 h-4" />
                </span>
              </div>
              <strong className="block mt-3 font-hd text-3xl font-extrabold text-[#224632] tabular-nums">
                {formatINR(totalDonationsAmount)}
              </strong>
              <span className="text-xs text-[#6E5A4F] mt-1 block">
                {donations.length} pledges recorded
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('shop')}
              className="text-left bg-white border border-[#E6D8C9] hover:border-[#8A3F14] rounded-2xl p-5 transition-all hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E5A4F]">Artisan Shop Orders</span>
                <span className="w-9 h-9 rounded-xl bg-[#F5E8DC] text-[#8A3F14] grid place-items-center">
                  <ShoppingBag className="w-4 h-4" />
                </span>
              </div>
              <strong className="block mt-3 font-hd text-3xl font-extrabold text-[#2A1A10] tabular-nums">
                {formatINR(totalShopAmount)}
              </strong>
              <span className="text-xs text-[#6E5A4F] mt-1 block">
                {shopOrders.length} orders logged
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('newsletter')}
              className="text-left bg-white border border-[#E6D8C9] hover:border-[#2F5E43] rounded-2xl p-5 transition-all hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E5A4F]">Newsletter Subscribers</span>
                <span className="w-9 h-9 rounded-xl bg-[#E6EFE9] text-[#224632] grid place-items-center">
                  <Mail className="w-4 h-4" />
                </span>
              </div>
              <strong className="block mt-3 font-hd text-3xl font-extrabold text-[#2A1A10] tabular-nums">
                {subscribers.length}
              </strong>
              <span className="text-xs text-[#6E5A4F] mt-1 block">Quarterly field updates</span>
            </button>
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Recent VeerSahayata Cases */}
              <section className="bg-white border border-[#E6D8C9] rounded-2xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-[#E6D8C9] flex items-center justify-between">
                  <h2 className="font-hd text-lg font-bold text-[#2A1A10]">
                    Recent VeerSahayata Requests
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('veer')}
                    className="text-xs font-semibold text-[#8A3F14] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                <div className="divide-y divide-[#E6D8C9] flex-1">
                  {veerCases.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-sm font-medium text-[#2A1A10]">No welfare cases yet</p>
                      <p className="text-xs text-[#6E5A4F]">
                        Submit a request in VeerSahayata to see it appear here live.
                      </p>
                      <a
                        href="/veersahayata.html"
                        className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#E6EFE9] text-[#224632] no-underline hover:bg-[#D5E6DB]"
                      >
                        Open VeerSahayata Portal →
                      </a>
                    </div>
                  ) : (
                    veerCases.slice(0, 5).map((c) => (
                      <div
                        key={c.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF4E8]/60"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">
                            {c.id} · {c.data.name || 'Applicant'}
                          </div>
                          <div className="text-xs text-[#6E5A4F] truncate">
                            {WELFARE_AREAS.find((a) => a.id === c.areaId)?.title || c.areaId} ·{' '}
                            {formatINR(Number(c.data.request) || 0)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusPillClass(
                              c.status
                            )}`}
                          >
                            {c.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedCase(c)}
                            className="text-xs font-semibold text-[#8A3F14] hover:underline cursor-pointer"
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Recent Donations */}
              <section className="bg-white border border-[#E6D8C9] rounded-2xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-[#E6D8C9] flex items-center justify-between">
                  <h2 className="font-hd text-lg font-bold text-[#2A1A10]">
                    Recent 80G Donation Pledges
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('donations')}
                    className="text-xs font-semibold text-[#8A3F14] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                <div className="divide-y divide-[#E6D8C9] flex-1">
                  {donations.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-sm font-medium text-[#2A1A10]">No donations recorded yet</p>
                      <p className="text-xs text-[#6E5A4F]">
                        Pledges submitted on the Donate page will appear here immediately.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('/donate')}
                        className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#F5E8DC] text-[#8A3F14] hover:bg-[#EEDBCE] cursor-pointer"
                      >
                        Go to Donate Page →
                      </button>
                    </div>
                  ) : (
                    donations.slice(0, 5).map((d) => (
                      <div
                        key={d.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF4E8]/60"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{d.donor_name}</div>
                          <div className="text-xs text-[#6E5A4F] truncate">
                            {d.cause} · {d.reference_id}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-sm text-[#224632] tabular-nums">
                            {formatINR(d.amount)}
                          </div>
                          <div className="text-[11px] text-[#6E5A4F] capitalize">{d.frequency}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          )}

          {/* DATA TABLE PANEL (for Veer, Donations, Shop, Newsletter tabs) */}
          {tab !== 'overview' && (
            <div className="bg-white border border-[#E6D8C9] rounded-2xl overflow-hidden shadow-xs">
              <div className="p-4 sm:p-5 border-b border-[#E6D8C9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${tabTitles[tab].title.toLowerCase()}…`}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-[#D6C7B8] bg-white text-[#2A1A10]"
                  />
                </div>
                <p className="text-xs text-[#6E5A4F] tabular-nums">
                  Showing{' '}
                  <strong>
                    {tab === 'veer'
                      ? filteredVeer.length
                      : tab === 'donations'
                      ? filteredDonations.length
                      : tab === 'shop'
                      ? filteredOrders.length
                      : filteredSubscribers.length}
                  </strong>{' '}
                  records
                </p>
              </div>

              <div className="overflow-x-auto">
                {tab === 'veer' && (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#FAF4E8] text-xs uppercase tracking-wider text-[#6E5A4F] border-b border-[#E6D8C9]">
                      <tr>
                        <th className="py-3.5 px-4">Case ID</th>
                        <th className="py-3.5 px-4">Applicant</th>
                        <th className="py-3.5 px-4">Force / Status</th>
                        <th className="py-3.5 px-4">Welfare Area</th>
                        <th className="py-3.5 px-4">Requested</th>
                        <th className="py-3.5 px-4">Approved</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6D8C9]">
                      {filteredVeer.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-[#6E5A4F]">
                            No VeerSahayata welfare cases found.
                          </td>
                        </tr>
                      ) : (
                        filteredVeer.map((c) => {
                          const areaTitle =
                            WELFARE_AREAS.find((a) => a.id === c.areaId)?.title || c.areaId;
                          return (
                            <tr key={c.id} className="hover:bg-[#FAF4E8]/60">
                              <td className="py-3.5 px-4 font-semibold tabular-nums whitespace-nowrap">
                                {c.id}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold">{c.data.name || '—'}</div>
                                <div className="text-xs text-[#6E5A4F]">
                                  {c.data.beneficiary || '—'} · {c.data.state || '—'}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-xs">
                                <div>{c.data.force || '—'}</div>
                                <div className="text-[#6E5A4F]">{c.data.service || '—'}</div>
                              </td>
                              <td className="py-3.5 px-4 text-xs">
                                <div className="font-medium">{areaTitle}</div>
                                <div className="text-[#6E5A4F]">{c.data.sub || '—'}</div>
                              </td>
                              <td className="py-3.5 px-4 font-semibold tabular-nums whitespace-nowrap">
                                {formatINR(Number(c.data.request) || 0)}
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-[#224632] tabular-nums whitespace-nowrap">
                                {c.approved > 0 ? formatINR(c.approved) : '—'}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusPillClass(
                                    c.status
                                  )}`}
                                >
                                  {c.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCase(c)}
                                  className="text-xs font-semibold text-[#8A3F14] hover:underline cursor-pointer whitespace-nowrap"
                                >
                                  View Full Data
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                )}

                {tab === 'donations' && (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#FAF4E8] text-xs uppercase tracking-wider text-[#6E5A4F] border-b border-[#E6D8C9]">
                      <tr>
                        <th className="py-3.5 px-4">Reference</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Donor</th>
                        <th className="py-3.5 px-4">Contact</th>
                        <th className="py-3.5 px-4">Address &amp; PAN</th>
                        <th className="py-3.5 px-4">Cause</th>
                        <th className="py-3.5 px-4">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6D8C9]">
                      {filteredDonations.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-14 text-center text-[#6E5A4F]">
                            No donation pledges recorded yet.
                          </td>
                        </tr>
                      ) : (
                        filteredDonations.map((d) => (
                          <tr key={d.id} className="hover:bg-[#FAF4E8]/60 align-top">
                            <td className="py-3.5 px-4 font-semibold tabular-nums whitespace-nowrap">
                              {d.reference_id}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#6E5A4F] whitespace-nowrap">
                              {formatDate(d.created_at)}
                            </td>
                            <td className="py-3.5 px-4 font-semibold">{d.donor_name}</td>
                            <td className="py-3.5 px-4 text-xs">
                              <div>{d.donor_email}</div>
                              <div className="text-[#6E5A4F] tabular-nums">{d.donor_phone}</div>
                            </td>
                            <td className="py-3.5 px-4 text-xs max-w-xs">
                              <div>{d.donor_address}</div>
                              <div className="text-[#6E5A4F] mt-0.5 tabular-nums">
                                PAN: {d.donor_pan || 'Not provided'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <div>{d.cause}</div>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#F5E8DC] text-[#6B2E0D] font-semibold capitalize">
                                {d.frequency}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#224632] tabular-nums whitespace-nowrap">
                              {formatINR(d.amount)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {tab === 'shop' && (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#FAF4E8] text-xs uppercase tracking-wider text-[#6E5A4F] border-b border-[#E6D8C9]">
                      <tr>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Customer</th>
                        <th className="py-3.5 px-4">Delivery Address</th>
                        <th className="py-3.5 px-4">Items Ordered</th>
                        <th className="py-3.5 px-4">Notes</th>
                        <th className="py-3.5 px-4">Grand Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6D8C9]">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-14 text-center text-[#6E5A4F]">
                            No shop orders recorded yet.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-[#FAF4E8]/60 align-top">
                            <td className="py-3.5 px-4 text-xs text-[#6E5A4F] whitespace-nowrap">
                              {formatDate(o.created_at)}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold">{o.customer_name}</div>
                              <div className="text-xs text-[#6E5A4F] tabular-nums">
                                {o.customer_phone}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs max-w-xs">{o.customer_address}</td>
                            <td className="py-3.5 px-4 text-xs">
                              <ul className="space-y-1">
                                {(o.items || []).map((item, idx) => (
                                  <li key={idx}>
                                    {item.name} × <strong>{item.quantity}</strong> (
                                    {formatINR(item.price * item.quantity)})
                                  </li>
                                ))}
                              </ul>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#6E5A4F] max-w-xs">
                              {o.notes || '—'}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#224632] tabular-nums whitespace-nowrap">
                              {formatINR(o.grand_total)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {tab === 'newsletter' && (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#FAF4E8] text-xs uppercase tracking-wider text-[#6E5A4F] border-b border-[#E6D8C9]">
                      <tr>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Subscribed At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6D8C9]">
                      {filteredSubscribers.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-14 text-center text-[#6E5A4F]">
                            No newsletter subscribers yet.
                          </td>
                        </tr>
                      ) : (
                        filteredSubscribers.map((s) => (
                          <tr key={s.id} className="hover:bg-[#FAF4E8]/60">
                            <td className="py-3.5 px-4 font-semibold">{s.name}</td>
                            <td className="py-3.5 px-4">{s.email}</td>
                            <td className="py-3.5 px-4 text-xs text-[#6E5A4F]">
                              {formatDate(s.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Full VeerSahayata Case Detail Modal */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-50 bg-[#2A1A10]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCase(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-[#E6D8C9] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#123225] text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-hd text-xl font-bold">{selectedCase.id}</h2>
                <p className="text-xs text-[#E6EFE9]">
                  Status: {selectedCase.status} ·{' '}
                  {WELFARE_AREAS.find((a) => a.id === selectedCase.areaId)?.title ||
                    selectedCase.areaId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close case details"
                className="w-8 h-8 rounded-full grid place-items-center hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ['Applicant', selectedCase.data.name],
                  ['Force', selectedCase.data.force],
                  ['Service Status', selectedCase.data.service],
                  ['Beneficiary', selectedCase.data.beneficiary],
                  ['State / UT', selectedCase.data.state],
                  ['Support Type', selectedCase.data.sub],
                  ['Need Details (Q1)', selectedCase.data.q1],
                  ['Context / Timeline (Q2)', selectedCase.data.q2],
                  ['Total Cost', formatINR(Number(selectedCase.data.cost) || 0)],
                  ['Already Covered', formatINR(Number(selectedCase.data.covered) || 0)],
                  ['Requested Amount', formatINR(Number(selectedCase.data.request) || 0)],
                  [
                    'Approved Amount',
                    selectedCase.approved ? formatINR(selectedCase.approved) : '—',
                  ],
                  ['Urgency', selectedCase.data.urgency],
                  ['Scheme Coverage', selectedCase.data.scheme],
                  ['Income Range', selectedCase.data.income || 'Not provided'],
                  ['Preferred Method', selectedCase.data.mode],
                  ['Provider Details', selectedCase.data.provider || 'Not specified'],
                  ['Additional Circumstances', selectedCase.data.context || 'None'],
                  ['Payment / Delivery', selectedCase.payment || 'Not disbursed'],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="p-3 rounded-xl bg-[#FAF4E8] border border-[#E6D8C9] break-words"
                  >
                    <small className="block text-xs text-[#6E5A4F]">{label}</small>
                    <strong className="font-semibold text-[#2A1A10]">{val || '—'}</strong>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-hd text-lg font-bold text-[#2A1A10] mb-3">Case History</h3>
                <div className="border-l-2 border-[#2F5E43]/40 pl-4 space-y-3">
                  {selectedCase.log.map((entry, idx) => (
                    <div key={idx}>
                      <strong className="block text-sm text-[#2A1A10]">{entry.text}</strong>
                      <small className="text-xs text-[#6E5A4F]">{entry.at}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
