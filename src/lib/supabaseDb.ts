import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';

export type SupabaseRole =
  | 'admin'
  | 'pharmacist'
  | 'sales'
  | 'staff'
  | 'inventory'
  | 'delivery'
  | 'customer';

export interface SupabaseUserProfile {
  id: string;
  full_name: string;
  email: string;
  role: SupabaseRole;
  active: boolean;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupabaseMedicine {
  id: string;
  medicine_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  category: string;
  manufacturer: string | null;
  batch_number: string;
  hsn_code: string | null;
  gst_percent: number;
  schedule_type: 'OTC' | 'H' | 'H1' | 'X';
  requires_prescription: boolean;
  purchase_price: number;
  selling_price: number;
  reorder_level: number;
  expiry_date: string;
  active: boolean;
  inventory?: {
    id: string;
    stock_quantity: number;
    rack_location: string | null;
    is_blocked: boolean;
    updated_at: string;
  }[];
  created_at: string;
  updated_at: string;
}

export interface SupabaseSale {
  id: string;
  invoice_no: string;
  customer_name: string;
  customer_phone: string | null;
  subtotal: number;
  discount_total: number;
  tax_total: number;
  total_amount: number;
  payment_method: 'cash' | 'upi' | 'card' | 'mixed';
  payment_reference: string | null;
  status: 'completed' | 'returned' | 'partially_returned' | 'cancelled';
  cashier_id: string;
  sale_date: string;
}

export interface SaleItemInput {
  medicine_id: string;
  quantity: number;
  discount_percent?: number;
}

// ---------------------------------------------------------------------------
// Input validation helpers
// ---------------------------------------------------------------------------
function assertEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 160) {
    throw new Error('Please enter a valid email address.');
  }
  return clean;
}

function assertNonEmpty(value: string, label: string, maxLen = 160): string {
  const clean = value.trim();
  if (!clean || clean.length > maxLen) {
    throw new Error(`${label} is required (max ${maxLen} characters).`);
  }
  return clean;
}

// ---------------------------------------------------------------------------
// Authentication (Registration, Login, Logout, Password Reset, Sessions)
// ---------------------------------------------------------------------------
export async function registerUser(fullName: string, email: string, password: string) {
  const supabase = getSupabaseClient();
  const validName = assertNonEmpty(fullName, 'Full name', 120);
  const validEmail = assertEmail(email);
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  const { data, error } = await supabase.auth.signUp({
    email: validEmail,
    password,
    options: {
      data: { full_name: validName },
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function loginUser(email: string, password: string) {
  const supabase = getSupabaseClient();
  const validEmail = assertEmail(email);
  if (!password) throw new Error('Password is required.');
  const { data, error } = await supabase.auth.signInWithPassword({
    email: validEmail,
    password,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function logoutUser() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function requestPasswordReset(email: string, redirectTo?: string) {
  const supabase = getSupabaseClient();
  const validEmail = assertEmail(email);
  const { error } = await supabase.auth.resetPasswordForEmail(validEmail, {
    redirectTo: redirectTo || `${window.location.origin}/`,
  });
  if (error) throw new Error(error.message);
}

export async function getActiveSession(): Promise<Session | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  return data.session;
}

export function subscribeAuthChanges(
  callback: (session: Session | null, user: User | null) => void
) {
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session, session?.user ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export async function fetchUserProfile(userId: string): Promise<SupabaseUserProfile | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, email, role, active, phone, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as SupabaseUserProfile | null;
}

// ---------------------------------------------------------------------------
// Medicines CRUD & SEARCH
// ---------------------------------------------------------------------------
export async function fetchMedicines(): Promise<SupabaseMedicine[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, medicine_name, generic_name, strength, dosage_form, category, manufacturer, batch_number, hsn_code, gst_percent, schedule_type, requires_prescription, purchase_price, selling_price, reorder_level, expiry_date, active, created_at, updated_at, inventory(id, stock_quantity, rack_location, is_blocked, updated_at)'
    )
    .order('medicine_name', { ascending: true })
    .limit(250);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseMedicine[];
}

export async function searchMedicines(term: string): Promise<SupabaseMedicine[]> {
  const supabase = getSupabaseClient();
  const clean = term.trim().replace(/[%,()]/g, '');
  if (!clean) return fetchMedicines();

  const pattern = `%${clean}%`;
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, medicine_name, generic_name, strength, dosage_form, category, manufacturer, batch_number, hsn_code, gst_percent, schedule_type, requires_prescription, purchase_price, selling_price, reorder_level, expiry_date, active, created_at, updated_at, inventory(id, stock_quantity, rack_location, is_blocked, updated_at)'
    )
    .or(
      `medicine_name.ilike.${pattern},generic_name.ilike.${pattern},category.ilike.${pattern},batch_number.ilike.${pattern}`
    )
    .order('medicine_name', { ascending: true })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseMedicine[];
}

export async function insertMedicine(input: {
  medicine_name: string;
  generic_name: string;
  strength?: string;
  dosage_form?: string;
  category: string;
  manufacturer?: string;
  batch_number: string;
  gst_percent?: number;
  schedule_type?: 'OTC' | 'H' | 'H1' | 'X';
  requires_prescription?: boolean;
  purchase_price: number;
  selling_price: number;
  reorder_level?: number;
  expiry_date: string;
  initial_stock: number;
  rack_location?: string;
}): Promise<SupabaseMedicine> {
  const supabase = getSupabaseClient();
  const medName = assertNonEmpty(input.medicine_name, 'Medicine name');
  const genericName = assertNonEmpty(input.generic_name, 'Generic name');
  const category = assertNonEmpty(input.category, 'Category', 80);
  const batchNo = assertNonEmpty(input.batch_number, 'Batch number', 64).toUpperCase();

  if (input.purchase_price < 0 || input.selling_price < 0) {
    throw new Error('Prices cannot be negative.');
  }
  if (!Number.isInteger(input.initial_stock) || input.initial_stock < 0) {
    throw new Error('Initial stock must be a non-negative whole number.');
  }

  const { data: med, error: medErr } = await supabase
    .from('medicines')
    .insert({
      medicine_name: medName,
      generic_name: genericName,
      strength: (input.strength ?? '').trim(),
      dosage_form: (input.dosage_form ?? 'Tablet').trim(),
      category,
      manufacturer: input.manufacturer?.trim() || null,
      batch_number: batchNo,
      gst_percent: input.gst_percent ?? 12,
      schedule_type: input.schedule_type ?? 'OTC',
      requires_prescription: Boolean(input.requires_prescription),
      purchase_price: input.purchase_price,
      selling_price: input.selling_price,
      reorder_level: input.reorder_level ?? 20,
      expiry_date: input.expiry_date,
      active: true,
    })
    .select()
    .single();
  if (medErr) throw new Error(medErr.message);

  // Create linked inventory row
  const { error: invErr } = await supabase.from('inventory').insert({
    medicine_id: med.id,
    stock_quantity: input.initial_stock,
    rack_location: input.rack_location?.trim() || null,
  });
  if (invErr) throw new Error(invErr.message);

  return med as SupabaseMedicine;
}

export async function updateMedicine(
  medicineId: string,
  updates: Partial<
    Pick<
      SupabaseMedicine,
      | 'medicine_name'
      | 'generic_name'
      | 'strength'
      | 'dosage_form'
      | 'category'
      | 'manufacturer'
      | 'batch_number'
      | 'gst_percent'
      | 'schedule_type'
      | 'requires_prescription'
      | 'purchase_price'
      | 'selling_price'
      | 'reorder_level'
      | 'expiry_date'
      | 'active'
    >
  >
): Promise<SupabaseMedicine> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medicines')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', medicineId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as SupabaseMedicine;
}

export async function deleteMedicine(medicineId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('medicines').delete().eq('id', medicineId);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// Inventory (Atomic PostgreSQL RPC)
// ---------------------------------------------------------------------------
export async function adjustInventoryStock(
  medicineId: string,
  delta: number,
  movementType: 'stock_in' | 'stock_out' | 'adjustment' | 'damage' = 'adjustment',
  reason = 'Manual stock adjustment'
) {
  const supabase = getSupabaseClient();
  if (!Number.isInteger(delta) || delta === 0) {
    throw new Error('Stock adjustment quantity must be a non-zero integer.');
  }
  const { data, error } = await supabase.rpc('adjust_inventory_stock', {
    p_medicine_id: medicineId,
    p_delta: delta,
    p_movement_type: movementType,
    p_reason: reason.slice(0, 240),
  });
  if (error) throw new Error(error.message);
  return data;
}

// ---------------------------------------------------------------------------
// Sales (Atomic PostgreSQL RPC Transaction)
// ---------------------------------------------------------------------------
export async function fetchSales(): Promise<SupabaseSale[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('sales')
    .select(
      'id, invoice_no, customer_name, customer_phone, subtotal, discount_total, tax_total, total_amount, payment_method, payment_reference, status, cashier_id, sale_date'
    )
    .order('sale_date', { ascending: false })
    .limit(150);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseSale[];
}

export async function createSaleTransaction(params: {
  customerName: string;
  customerPhone?: string;
  paymentMethod: 'cash' | 'upi' | 'card' | 'mixed';
  paymentReference?: string;
  items: SaleItemInput[];
}): Promise<SupabaseSale> {
  const supabase = getSupabaseClient();
  if (!params.items.length) {
    throw new Error('Add at least one medicine item before completing the sale.');
  }
  const { data, error } = await supabase.rpc('process_sale_transaction', {
    p_customer_name: params.customerName.trim() || 'Walk-in Customer',
    p_customer_phone: params.customerPhone?.trim() || '',
    p_payment_method: params.paymentMethod,
    p_payment_reference: params.paymentReference?.trim() || '',
    p_items: params.items,
  });
  if (error) throw new Error(error.message);
  return data as SupabaseSale;
}

// ---------------------------------------------------------------------------
// Realtime Subscriptions (returns cleanup callback)
// ---------------------------------------------------------------------------
export function subscribePharmacyRealtime(handlers: {
  onMedicinesChange?: () => void;
  onInventoryChange?: () => void;
  onSalesChange?: () => void;
}): () => void {
  const supabase = getSupabaseClient();
  const channel = supabase
    .channel('shiv-medical-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, () => {
      handlers.onMedicinesChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => {
      handlers.onInventoryChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
      handlers.onSalesChange?.();
    })
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
