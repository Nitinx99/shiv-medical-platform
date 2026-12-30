-- =============================================================================
-- Shiv Medical / Shiv Pharmacy — Production Supabase (PostgreSQL) Schema
-- Includes: Normalized Tables, Constraints, Indexes, Auth Signup Trigger,
-- Atomic Sale & Inventory RPC Transactions, Row Level Security (RLS), Realtime.
-- Run this complete script in: Supabase Dashboard → SQL Editor → New Query.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$ begin
  create type public.user_role as enum (
    'admin', 'pharmacist', 'sales', 'staff', 'inventory', 'delivery', 'customer'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.schedule_type as enum ('OTC', 'H', 'H1', 'X');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'upi', 'card', 'mixed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.sale_status as enum ('completed', 'returned', 'partially_returned', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.rx_status as enum ('pending', 'approved', 'rejected', 'needs_info');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.delivery_status as enum (
    'requested', 'under_review', 'approved', 'packed', 'assigned',
    'out_for_delivery', 'delivered', 'failed', 'cancelled', 'on_hold'
  );
exception when duplicate_object then null; end $$;

-- 2. CORE TABLES (Normalized — minimal duplication across related tables)

-- Users profile table (linked 1:1 with Supabase auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null unique check (char_length(email) between 3 and 160),
  role public.user_role not null default 'customer',
  active boolean not null default true,
  phone text check (phone is null or char_length(phone) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Store configuration
create table if not exists public.store_settings (
  id text primary key default 'store',
  pharmacy_name text not null default 'Shiv Medical',
  tagline text,
  license_no text,
  gstin text,
  address text,
  phone text,
  email text,
  invoice_prefix text not null default 'SHIV',
  default_gst_percent numeric(5,2) not null default 12 check (default_gst_percent between 0 and 28),
  low_stock_threshold integer not null default 20 check (low_stock_threshold >= 0),
  expiry_alert_days integer not null default 60 check (expiry_alert_days between 7 and 365),
  currency text not null default '₹',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id)
);

-- Medicines master catalog
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  medicine_name text not null check (char_length(medicine_name) between 1 and 160),
  generic_name text not null check (char_length(generic_name) between 1 and 160),
  strength text not null default '' check (char_length(strength) <= 60),
  dosage_form text not null default 'Tablet' check (char_length(dosage_form) <= 60),
  category text not null check (char_length(category) between 1 and 80),
  manufacturer text check (manufacturer is null or char_length(manufacturer) <= 120),
  batch_number text not null check (char_length(batch_number) between 1 and 64),
  hsn_code text default '30049099',
  gst_percent numeric(5,2) not null default 12 check (gst_percent between 0 and 28),
  schedule_type public.schedule_type not null default 'OTC',
  requires_prescription boolean not null default false,
  purchase_price numeric(12,2) not null check (purchase_price >= 0),
  selling_price numeric(12,2) not null check (selling_price >= 0),
  reorder_level integer not null default 20 check (reorder_level >= 0),
  expiry_date date not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (medicine_name, batch_number)
);

-- Inventory (authoritative stock quantity separated from medicine metadata)
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null unique references public.medicines(id) on delete cascade,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  rack_location text check (rack_location is null or char_length(rack_location) <= 40),
  is_blocked boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Suppliers
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  contact_person text,
  phone text not null,
  email text,
  address text,
  gst_number text,
  payment_terms text default 'Net 30',
  outstanding_balance numeric(12,2) not null default 0 check (outstanding_balance >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Purchases
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  invoice_date date not null default current_date,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  status text not null default 'received' check (status in ('draft', 'ordered', 'partially_received', 'received', 'cancelled', 'returned')),
  grand_total numeric(12,2) not null default 0 check (grand_total >= 0),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid')),
  notes text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sales (stores minimal customer contact only when provided)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  customer_name text not null default 'Walk-in Customer' check (char_length(customer_name) <= 140),
  customer_phone text check (customer_phone is null or char_length(customer_phone) <= 30),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_total numeric(12,2) not null default 0 check (discount_total >= 0),
  tax_total numeric(12,2) not null default 0 check (tax_total >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  payment_method public.payment_method not null default 'cash',
  payment_reference text check (payment_reference is null or char_length(payment_reference) <= 100),
  status public.sale_status not null default 'completed',
  cashier_id uuid not null references public.users(id),
  sale_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Sale Items (normalized: references sales and medicines, no duplicated names)
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  medicine_id uuid not null references public.medicines(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  gst_percent numeric(5,2) not null default 0 check (gst_percent between 0 and 28),
  tax_amount numeric(12,2) not null default 0 check (tax_amount >= 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

-- Stock Movement Audit Ledger
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null references public.medicines(id) on delete restrict,
  movement_type text not null check (movement_type in (
    'stock_in', 'stock_out', 'sale', 'sale_return', 'purchase_receive', 'adjustment', 'damage', 'block', 'unblock'
  )),
  quantity_delta integer not null,
  previous_qty integer not null check (previous_qty >= 0),
  new_qty integer not null check (new_qty >= 0),
  reference_id text,
  reason text,
  user_id uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

-- Prescriptions Review Queue (pharmacist-only approval)
create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 1 and 140),
  doctor_name text,
  medicine_names text not null check (char_length(medicine_names) between 1 and 400),
  file_ref text,
  notes text,
  status public.rx_status not null default 'pending',
  reviewer_id uuid references public.users(id),
  review_notes text,
  reviewed_at timestamptz,
  uploaded_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Home Delivery Orders
create table if not exists public.delivery_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  customer_name text not null,
  customer_phone text not null,
  address_snapshot text not null,
  instructions text,
  items_summary text not null,
  requires_prescription boolean not null default false,
  prescription_id uuid references public.prescriptions(id),
  prescription_approved boolean not null default false,
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  order_amount numeric(12,2) not null default 0 check (order_amount >= 0),
  payment_method text not null default 'cod',
  payment_status text not null default 'pending',
  status public.delivery_status not null default 'requested',
  assigned_staff_id uuid references public.users(id),
  proof_of_delivery text,
  failed_reason text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Audit Logs (append-only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  user_id uuid not null references public.users(id),
  user_role text not null,
  created_at timestamptz not null default now()
);

-- 3. INDEXES (fast search, expiry alerts, reports, joins)
create index if not exists idx_medicines_name on public.medicines (medicine_name);
create index if not exists idx_medicines_generic on public.medicines (generic_name);
create index if not exists idx_medicines_category on public.medicines (category);
create index if not exists idx_medicines_expiry on public.medicines (expiry_date);
create index if not exists idx_inventory_medicine_id on public.inventory (medicine_id);
create index if not exists idx_sales_date on public.sales (sale_date desc);
create index if not exists idx_sales_cashier on public.sales (cashier_id);
create index if not exists idx_sale_items_sale_id on public.sale_items (sale_id);
create index if not exists idx_sale_items_medicine_id on public.sale_items (medicine_id);
create index if not exists idx_stock_movements_medicine_id on public.stock_movements (medicine_id, created_at desc);
create index if not exists idx_delivery_assigned on public.delivery_orders (assigned_staff_id, status);

-- 4. AUTH TRIGGER (Auto-create profile row with safe default role 'customer')
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name, email, role, active)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'customer',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Helper function to fetch the authenticated user's role safely
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid() and active = true;
$$;

-- 5. ATOMIC TRANSACTIONAL RPC FUNCTIONS (Prevent overselling & stock drift)

create or replace function public.adjust_inventory_stock(
  p_medicine_id uuid,
  p_delta integer,
  p_movement_type text default 'adjustment',
  p_reason text default 'Manual stock adjustment'
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_inv public.inventory;
  v_prev integer;
  v_new integer;
begin
  v_role := public.current_user_role();
  if v_role is null or v_role not in ('admin', 'pharmacist', 'inventory') then
    raise exception 'Insufficient permissions to adjust inventory.';
  end if;

  select * into v_inv
  from public.inventory
  where medicine_id = p_medicine_id
  for update;

  if not found then
    if p_delta < 0 then
      raise exception 'Cannot deduct stock before an inventory record exists.';
    end if;
    insert into public.inventory (medicine_id, stock_quantity)
    values (p_medicine_id, p_delta)
    returning * into v_inv;
    v_prev := 0;
    v_new := p_delta;
  else
    v_prev := v_inv.stock_quantity;
    v_new := v_prev + p_delta;
    if v_new < 0 then
      raise exception 'Insufficient stock (available: %, requested change: %).', v_prev, p_delta;
    end if;
    update public.inventory
    set stock_quantity = v_new, updated_at = now()
    where id = v_inv.id
    returning * into v_inv;
  end if;

  insert into public.stock_movements (
    medicine_id, movement_type, quantity_delta, previous_qty, new_qty, reason, user_id
  ) values (
    p_medicine_id, p_movement_type, p_delta, v_prev, v_new, p_reason, auth.uid()
  );

  return v_inv;
end;
$$;

create or replace function public.process_sale_transaction(
  p_customer_name text,
  p_customer_phone text,
  p_payment_method public.payment_method,
  p_payment_reference text,
  p_items jsonb
)
returns public.sales
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_item jsonb;
  v_med public.medicines;
  v_inv public.inventory;
  v_qty integer;
  v_disc numeric(5,2);
  v_taxable numeric(12,2);
  v_tax numeric(12,2);
  v_line numeric(12,2);
  v_subtotal numeric(12,2) := 0;
  v_discount_total numeric(12,2) := 0;
  v_tax_total numeric(12,2) := 0;
  v_grand numeric(12,2) := 0;
  v_sale public.sales;
  v_invoice_no text;
begin
  v_role := public.current_user_role();
  if v_role is null or v_role not in ('admin', 'pharmacist', 'sales', 'staff') then
    raise exception 'Insufficient permissions to create sales.';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must include at least one medicine item.';
  end if;

  v_invoice_no := 'SHIV-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0');

  -- First pass: lock rows, validate stock & expiry, calculate server-authoritative totals
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    v_disc := coalesce((v_item ->> 'discount_percent')::numeric, 0);
    if v_qty <= 0 or v_disc < 0 or v_disc > 50 then
      raise exception 'Invalid item quantity or discount.';
    end if;

    select * into v_med from public.medicines where id = (v_item ->> 'medicine_id')::uuid;
    if not found or not v_med.active then
      raise exception 'Medicine not found or inactive.';
    end if;
    if v_med.expiry_date <= current_date then
      raise exception 'Medicine % (batch %) is expired and cannot be sold.', v_med.medicine_name, v_med.batch_number;
    end if;

    select * into v_inv from public.inventory where medicine_id = v_med.id for update;
    if not found or v_inv.is_blocked then
      raise exception 'Inventory for % is unavailable or blocked.', v_med.medicine_name;
    end if;
    if v_inv.stock_quantity < v_qty then
      raise exception 'Insufficient stock for % (available: %, requested: %).', v_med.medicine_name, v_inv.stock_quantity, v_qty;
    end if;

    v_subtotal := v_subtotal + (v_med.selling_price * v_qty);
    v_discount_total := v_discount_total + (v_med.selling_price * v_qty * v_disc / 100);
    v_taxable := (v_med.selling_price * v_qty) * (1 - v_disc / 100);
    v_tax := round(v_taxable * v_med.gst_percent / 100, 2);
    v_tax_total := v_tax_total + v_tax;
  end loop;

  v_grand := round(v_subtotal - v_discount_total + v_tax_total);

  insert into public.sales (
    invoice_no, customer_name, customer_phone, subtotal, discount_total, tax_total,
    total_amount, payment_method, payment_reference, cashier_id
  ) values (
    v_invoice_no,
    coalesce(nullif(trim(p_customer_name), ''), 'Walk-in Customer'),
    nullif(trim(p_customer_phone), ''),
    round(v_subtotal, 2),
    round(v_discount_total, 2),
    round(v_tax_total, 2),
    v_grand,
    p_payment_method,
    nullif(trim(p_payment_reference), ''),
    auth.uid()
  ) returning * into v_sale;

  -- Second pass: insert line items, decrement inventory, record stock movements
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    v_disc := coalesce((v_item ->> 'discount_percent')::numeric, 0);

    select * into v_med from public.medicines where id = (v_item ->> 'medicine_id')::uuid;
    select * into v_inv from public.inventory where medicine_id = v_med.id for update;

    v_taxable := (v_med.selling_price * v_qty) * (1 - v_disc / 100);
    v_tax := round(v_taxable * v_med.gst_percent / 100, 2);
    v_line := round(v_taxable + v_tax, 2);

    insert into public.sale_items (
      sale_id, medicine_id, quantity, unit_price, gst_percent, tax_amount, line_total
    ) values (
      v_sale.id, v_med.id, v_qty, v_med.selling_price, v_med.gst_percent, v_tax, v_line
    );

    update public.inventory
    set stock_quantity = stock_quantity - v_qty, updated_at = now()
    where id = v_inv.id;

    insert into public.stock_movements (
      medicine_id, movement_type, quantity_delta, previous_qty, new_qty, reference_id, reason, user_id
    ) values (
      v_med.id, 'sale', -v_qty, v_inv.stock_quantity, v_inv.stock_quantity - v_qty, v_sale.id::text, 'Invoice ' || v_invoice_no, auth.uid()
    );
  end loop;

  return v_sale;
end;
$$;

-- 6. ROW LEVEL SECURITY (RLS)
alter table public.users enable row level security;
alter table public.store_settings enable row level security;
alter table public.medicines enable row level security;
alter table public.inventory enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.prescriptions enable row level security;
alter table public.delivery_orders enable row level security;
alter table public.audit_logs enable row level security;

-- Users policies
drop policy if exists "users_select_self_or_admin" on public.users;
create policy "users_select_self_or_admin" on public.users for select
  using (auth.uid() = id or public.current_user_role() = 'admin');

drop policy if exists "users_update_self_safe_fields" on public.users;
create policy "users_update_self_safe_fields" on public.users for update
  using (auth.uid() = id or public.current_user_role() = 'admin')
  with check (
    public.current_user_role() = 'admin'
    or (auth.uid() = id and role = (select role from public.users where id = auth.uid()))
  );

-- Store settings
drop policy if exists "settings_select_auth" on public.store_settings;
create policy "settings_select_auth" on public.store_settings for select
  using (auth.uid() is not null);

drop policy if exists "settings_write_admin" on public.store_settings;
create policy "settings_write_admin" on public.store_settings for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Medicines
drop policy if exists "medicines_select_auth" on public.medicines;
create policy "medicines_select_auth" on public.medicines for select
  using (auth.uid() is not null);

drop policy if exists "medicines_insert_staff" on public.medicines;
create policy "medicines_insert_staff" on public.medicines for insert
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "medicines_update_staff" on public.medicines;
create policy "medicines_update_staff" on public.medicines for update
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'))
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "medicines_delete_admin" on public.medicines;
create policy "medicines_delete_admin" on public.medicines for delete
  using (public.current_user_role() = 'admin');

-- Inventory
drop policy if exists "inventory_select_staff" on public.inventory;
create policy "inventory_select_staff" on public.inventory for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff', 'inventory'));

drop policy if exists "inventory_write_staff" on public.inventory;
create policy "inventory_write_staff" on public.inventory for all
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'))
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

-- Sales & Sale Items (writes performed primarily through atomic RPC)
drop policy if exists "sales_select_staff" on public.sales;
create policy "sales_select_staff" on public.sales for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff'));

drop policy if exists "sales_insert_staff" on public.sales;
create policy "sales_insert_staff" on public.sales for insert
  with check (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff') and cashier_id = auth.uid());

drop policy if exists "sale_items_select_staff" on public.sale_items;
create policy "sale_items_select_staff" on public.sale_items for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff'));

-- Stock Movements (immutable audit ledger)
drop policy if exists "movements_select_staff" on public.stock_movements;
create policy "movements_select_staff" on public.stock_movements for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff', 'inventory'));

-- Suppliers & Purchases
drop policy if exists "suppliers_select_staff" on public.suppliers;
create policy "suppliers_select_staff" on public.suppliers for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "suppliers_write_inventory" on public.suppliers;
create policy "suppliers_write_inventory" on public.suppliers for all
  using (public.current_user_role() in ('admin', 'inventory'))
  with check (public.current_user_role() in ('admin', 'inventory'));

drop policy if exists "purchases_access_inventory" on public.purchases;
create policy "purchases_access_inventory" on public.purchases for all
  using (public.current_user_role() in ('admin', 'inventory'))
  with check (public.current_user_role() in ('admin', 'inventory'));

-- Prescriptions
drop policy if exists "rx_select_authorized" on public.prescriptions;
create policy "rx_select_authorized" on public.prescriptions for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff') or uploaded_by = auth.uid());

drop policy if exists "rx_insert_auth" on public.prescriptions;
create policy "rx_insert_auth" on public.prescriptions for insert
  with check (uploaded_by = auth.uid());

drop policy if exists "rx_update_pharmacist" on public.prescriptions;
create policy "rx_update_pharmacist" on public.prescriptions for update
  using (public.current_user_role() in ('admin', 'pharmacist'))
  with check (public.current_user_role() in ('admin', 'pharmacist'));

-- Delivery Orders
drop policy if exists "delivery_select_scoped" on public.delivery_orders;
create policy "delivery_select_scoped" on public.delivery_orders for select
  using (
    public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff')
    or assigned_staff_id = auth.uid()
    or created_by = auth.uid()
  );

drop policy if exists "delivery_insert_auth" on public.delivery_orders;
create policy "delivery_insert_auth" on public.delivery_orders for insert
  with check (created_by = auth.uid());

drop policy if exists "delivery_update_scoped" on public.delivery_orders;
create policy "delivery_update_scoped" on public.delivery_orders for update
  using (
    public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff')
    or assigned_staff_id = auth.uid()
  );

-- Audit Logs (read by admin/pharmacist only, immutable)
drop policy if exists "audit_select_admin" on public.audit_logs;
create policy "audit_select_admin" on public.audit_logs for select
  using (public.current_user_role() in ('admin', 'pharmacist'));

-- 7. REALTIME PUBLICATION
alter publication supabase_realtime add table public.medicines;
alter publication supabase_realtime add table public.inventory;
alter publication supabase_realtime add table public.sales;

-- 8. INITIAL STORE SETTINGS SEED
insert into public.store_settings (id, pharmacy_name, tagline, invoice_prefix, default_gst_percent, low_stock_threshold, expiry_alert_days, currency)
values ('store', 'Shiv Medical', 'Trusted Neighborhood Care & Prescription Fulfillment', 'SHIV', 12, 20, 60, '₹')
on conflict (id) do nothing;

-- Promote your first owner account to admin AFTER registering via Auth UI:
-- update public.users set role = 'admin' where email = 'nitinsingh2308@gmail.com';
