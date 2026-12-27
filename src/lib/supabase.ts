import { createClient } from '@supabase/supabase-js';
import type { VeerCase } from '../data/veerSahayata';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export async function subscribeNewsletter(name: string, email: string) {
  if (!supabase) return { ok: false, reason: 'unconfigured' as const };
  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert({ name: name.trim(), email: email.trim().toLowerCase() });

  if (error) {
    if (error.code === '23505') {
      return { ok: true, alreadySubscribed: true as const };
    }
    return { ok: false, reason: 'error' as const, error: error.message };
  }
  return { ok: true, alreadySubscribed: false as const };
}

export async function saveDonationPledge(payload: {
  referenceId: string;
  frequency: 'one-time' | 'monthly';
  amount: number;
  cause: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  donorAddress: string;
  donorPan?: string;
}) {
  if (!supabase) return { ok: false, reason: 'unconfigured' as const };
  const { error } = await supabase.from('donations').insert({
    reference_id: payload.referenceId,
    frequency: payload.frequency,
    amount: payload.amount,
    cause: payload.cause,
    donor_name: payload.donorName,
    donor_email: payload.donorEmail,
    donor_phone: payload.donorPhone,
    donor_address: payload.donorAddress,
    donor_pan: payload.donorPan || null,
  });

  if (error) return { ok: false, reason: 'error' as const, error: error.message };
  return { ok: true };
}

export async function saveShopOrder(payload: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string;
  items: { productId: string; name: string; price: number; quantity: number }[];
  grandTotal: number;
}) {
  if (!supabase) return { ok: false, reason: 'unconfigured' as const };
  const { error } = await supabase.from('shop_orders').insert({
    customer_name: payload.customerName,
    customer_phone: payload.customerPhone,
    customer_address: payload.customerAddress,
    notes: payload.notes || null,
    items: payload.items,
    grand_total: payload.grandTotal,
  });

  if (error) return { ok: false, reason: 'error' as const, error: error.message };
  return { ok: true };
}

export async function fetchVeerCases(): Promise<{ ok: boolean; cases: VeerCase[]; error?: string }> {
  if (!supabase) return { ok: false, cases: [], error: 'Supabase not configured' };
  const { data, error } = await supabase
    .from('veer_cases')
    .select('id, area_id, data, status, log, approved, payment')
    .order('created_at', { ascending: false });

  if (error) return { ok: false, cases: [], error: error.message };

  const mapped: VeerCase[] = (data || []).map((row) => ({
    id: row.id,
    areaId: row.area_id,
    data: row.data || {},
    status: row.status,
    log: Array.isArray(row.log) ? row.log : [],
    approved: Number(row.approved) || 0,
    payment: row.payment || undefined,
  }));

  return { ok: true, cases: mapped };
}

export async function upsertVeerCase(c: VeerCase) {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  const { error } = await supabase.from('veer_cases').upsert(
    {
      id: c.id,
      area_id: c.areaId,
      applicant_name: c.data.name || 'Applicant',
      data: c.data,
      status: c.status,
      log: c.log,
      approved: c.approved,
      payment: c.payment || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function clearAllVeerCases() {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  const { error } = await supabase.from('veer_cases').delete().neq('id', '');
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export interface DonationRecord {
  id: string;
  reference_id: string;
  frequency: 'one-time' | 'monthly';
  amount: number;
  cause: string;
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  donor_address: string;
  donor_pan: string | null;
  created_at: string;
}

export interface ShopOrderRecord {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes: string | null;
  items: { productId: string; name: string; price: number; quantity: number }[];
  grand_total: number;
  created_at: string;
}

export interface NewsletterRecord {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export async function fetchAllAdminData() {
  if (!supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured.',
      veerCases: [] as VeerCase[],
      donations: [] as DonationRecord[],
      shopOrders: [] as ShopOrderRecord[],
      subscribers: [] as NewsletterRecord[],
    };
  }

  const [veerRes, donRes, shopRes, newsRes] = await Promise.all([
    supabase
      .from('veer_cases')
      .select('id, area_id, data, status, log, approved, payment, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('shop_orders')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const errors = [
    veerRes.error && `veer_cases: ${veerRes.error.message}`,
    donRes.error && `donations: ${donRes.error.message}`,
    shopRes.error && `shop_orders: ${shopRes.error.message}`,
    newsRes.error && `newsletter_subscribers: ${newsRes.error.message}`,
  ].filter(Boolean);

  const veerCases: VeerCase[] = (veerRes.data || []).map((row) => ({
    id: row.id,
    areaId: row.area_id,
    data: row.data || {},
    status: row.status,
    log: Array.isArray(row.log) ? row.log : [],
    approved: Number(row.approved) || 0,
    payment: row.payment || undefined,
  }));

  return {
    ok: errors.length === 0,
    error: errors.length > 0 ? errors.join(' | ') : undefined,
    veerCases,
    donations: (donRes.data || []) as DonationRecord[],
    shopOrders: (shopRes.data || []) as ShopOrderRecord[],
    subscribers: (newsRes.data || []) as NewsletterRecord[],
  };
}

