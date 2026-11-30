-- Hospital Management core schema — SECURITY: RLS on all PHI tables
-- Dental is pilot clinical module; pharmacy is hospital service

create extension if not exists "pgcrypto";

-- Enums
create type public.org_type as enum ('military', 'moh', 'other');
create type public.app_role as enum (
  'platform_superadmin', 'org_admin', 'doctor', 'nurse', 'pharmacy', 'patient'
);
create type public.encounter_status as enum (
  'scheduled', 'checked_in', 'in_chair', 'completed', 'cancelled'
);
create type public.referral_status as enum (
  'requested', 'accepted', 'completed', 'cancelled'
);
create type public.transfer_status as enum (
  'draft', 'sent', 'in_transit', 'accepted', 'rejected', 'cancelled'
);
create type public.module_key as enum (
  'dental', 'medicine', 'surgery', 'emergency', 'lab', 'pharmacy_service'
);

-- Tenancy
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  org_type public.org_type not null default 'military',
  created_at timestamptz not null default now()
);

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  slug text not null,
  name text not null,
  region text,
  active boolean not null default true,
  unique (organization_id, slug)
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  module public.module_key not null default 'dental',
  enabled_by_default boolean not null default false
);

create table public.facility_departments (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  enabled boolean not null default true,
  unique (facility_id, department_id)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  facility_id uuid references public.facilities(id) on delete cascade,
  role public.app_role not null,
  primary_department_id uuid references public.departments(id),
  patient_id uuid,
  active boolean not null default true,
  unique (user_id, organization_id, facility_id, role)
);

create table public.department_care_teams (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  lead_doctor_user_id uuid not null references public.profiles(id),
  paired_nurse_user_id uuid not null references public.profiles(id),
  unique (facility_id, department_id)
);

-- Patients (central per org)
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  cid text not null,
  service_no text,
  rank text,
  full_name text not null,
  category text not null default 'Public',
  unit text,
  age int,
  gender text,
  phone text,
  email text,
  telegram_handle text,
  blood_group text,
  readiness_class text,
  home_facility_id uuid references public.facilities(id),
  current_facility_id uuid references public.facilities(id),
  avatar_path text,
  avatar_updated_at timestamptz,
  avatar_updated_by uuid references public.profiles(id),
  visit_count int not null default 0,
  last_visit_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id, cid)
);

alter table public.memberships
  add constraint memberships_patient_fk
  foreign key (patient_id) references public.patients(id);

create table public.patient_allergies (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  label text not null,
  severity text
);

create table public.lifestyle_profiles (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  tobacco_doma text,
  alcohol text,
  diet_sugar text,
  oral_hygiene text,
  bruxism text,
  occupational_risk text,
  pregnancy text,
  notes text,
  version int not null default 1,
  recorded_at timestamptz not null default now(),
  recorded_by uuid references public.profiles(id)
);

-- Encounters / referrals / transfers
create table public.encounters (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  facility_id uuid not null references public.facilities(id) on delete cascade,
  department_id uuid not null references public.departments(id),
  care_team_id uuid references public.department_care_teams(id),
  patient_id uuid not null references public.patients(id) on delete cascade,
  status public.encounter_status not null default 'scheduled',
  chief_complaint text,
  parent_encounter_id uuid references public.encounters(id),
  referral_id uuid,
  scheduled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.department_referrals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  from_encounter_id uuid not null references public.encounters(id) on delete cascade,
  to_department_id uuid not null references public.departments(id),
  to_care_team_id uuid references public.department_care_teams(id),
  reason text,
  priority text,
  status public.referral_status not null default 'requested',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.patient_transfers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  from_facility_id uuid not null references public.facilities(id),
  to_facility_id uuid not null references public.facilities(id),
  preferred_department_id uuid references public.departments(id),
  clinical_summary text,
  status public.transfer_status not null default 'draft',
  requested_by uuid references public.profiles(id),
  accepted_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.symptoms (
  id uuid primary key default gen_random_uuid(),
  encounter_id uuid not null references public.encounters(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  label text not null,
  severity int,
  tooth_fdi int,
  created_at timestamptz not null default now()
);

create table public.diagnoses (
  id uuid primary key default gen_random_uuid(),
  encounter_id uuid not null references public.encounters(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  code text,
  label text not null,
  tooth_fdi int,
  created_at timestamptz not null default now()
);

create table public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  facility_id uuid not null references public.facilities(id),
  patient_id uuid not null references public.patients(id) on delete cascade,
  encounter_id uuid references public.encounters(id),
  medication text not null,
  dosage text,
  frequency text,
  duration text,
  instructions text,
  prescriber_id uuid references public.profiles(id),
  dispensed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.risk_assessments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  score int not null default 0,
  summary text not null,
  inputs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.note_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  department_id uuid references public.departments(id),
  title text not null,
  body text not null,
  version int not null default 1
);

create table public.order_sets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  department_id uuid references public.departments(id),
  title text not null,
  payload jsonb not null default '{}'::jsonb
);

create table public.treatment_plans (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  title text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table public.treatment_plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.treatment_plans(id) on delete cascade,
  label text not null,
  tooth_fdi int,
  completed boolean not null default false
);

create table public.recalls (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  due_on date not null,
  reason text,
  notified boolean not null default false
);

create table public.lab_cases (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  facility_id uuid not null references public.facilities(id),
  stage text not null default 'Prep & Scan',
  shade text,
  notes text
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  encounter_id uuid references public.encounters(id),
  procedure_label text not null,
  signed_at timestamptz,
  storage_path text
);

-- Dental pilot extensions
create table public.tooth_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  fdi int not null,
  status text not null default 'healthy',
  surfaces text[],
  unique (patient_id, fdi)
);

create table public.tooth_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  tooth_fdi int not null,
  kind text not null,
  title text not null,
  details text,
  clinician text,
  created_at timestamptz not null default now()
);

-- Pharmacy POS
create table public.pharma_suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null
);

create table public.pharma_products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  sku text not null,
  name text not null,
  generic_name text,
  strength text,
  dosage_form text,
  category text,
  barcode text,
  reorder_level int not null default 0,
  controlled boolean not null default false,
  storage_condition text,
  unique (organization_id, sku)
);

create table public.pharma_purchase_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  facility_id uuid not null references public.facilities(id),
  supplier_id uuid references public.pharma_suppliers(id),
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.pharma_po_lines (
  id uuid primary key default gen_random_uuid(),
  po_id uuid not null references public.pharma_purchase_orders(id) on delete cascade,
  product_id uuid not null references public.pharma_products(id),
  qty int not null
);

create table public.pharma_grns (
  id uuid primary key default gen_random_uuid(),
  po_id uuid not null references public.pharma_purchase_orders(id),
  facility_id uuid not null references public.facilities(id),
  received_at timestamptz not null default now(),
  received_by uuid references public.profiles(id)
);

create table public.pharma_grn_lines (
  id uuid primary key default gen_random_uuid(),
  grn_id uuid not null references public.pharma_grns(id) on delete cascade,
  product_id uuid not null references public.pharma_products(id),
  batch_no text not null,
  expiry date not null,
  qty int not null
);

create table public.pharma_stock_batches (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id) on delete cascade,
  product_id uuid not null references public.pharma_products(id),
  batch_no text not null,
  expiry date not null,
  qty int not null default 0
);

create table public.pharma_stock_movements (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id),
  product_id uuid not null references public.pharma_products(id),
  batch_no text,
  movement_type text not null,
  qty int not null,
  actor_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.pharma_dispense_tickets (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id),
  patient_id uuid not null references public.patients(id),
  prescription_id uuid references public.prescriptions(id),
  dispatch_no text not null,
  pharmacist_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.pharma_controlled_log (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id),
  product_id uuid not null references public.pharma_products(id),
  qty int not null,
  patient_id uuid references public.patients(id),
  actor_id uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for hot paths
create index patients_org_cid_idx on public.patients (organization_id, cid);
create index encounters_facility_status_idx on public.encounters (facility_id, status, scheduled_at);
create index prescriptions_pending_idx on public.prescriptions (facility_id, dispensed) where dispensed = false;
create index memberships_user_idx on public.memberships (user_id) where active = true;
create index stock_batches_fefo_idx on public.pharma_stock_batches (facility_id, product_id, expiry);

-- Membership helpers (SECURITY INVOKER)
create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.user_id = (select auth.uid())
      and m.organization_id = org_id
      and m.active = true
  );
$$;

create or replace function public.has_facility_role(fac_id uuid, roles public.app_role[])
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.user_id = (select auth.uid())
      and m.facility_id = fac_id
      and m.role = any (roles)
      and m.active = true
  ) or exists (
    select 1 from public.memberships m
    where m.user_id = (select auth.uid())
      and m.role = 'platform_superadmin'
      and m.active = true
  );
$$;

-- Enable RLS
alter table public.organizations enable row level security;
alter table public.facilities enable row level security;
alter table public.departments enable row level security;
alter table public.facility_departments enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.department_care_teams enable row level security;
alter table public.patients enable row level security;
alter table public.patient_allergies enable row level security;
alter table public.lifestyle_profiles enable row level security;
alter table public.encounters enable row level security;
alter table public.department_referrals enable row level security;
alter table public.patient_transfers enable row level security;
alter table public.symptoms enable row level security;
alter table public.diagnoses enable row level security;
alter table public.prescriptions enable row level security;
alter table public.risk_assessments enable row level security;
alter table public.note_templates enable row level security;
alter table public.order_sets enable row level security;
alter table public.treatment_plans enable row level security;
alter table public.treatment_plan_items enable row level security;
alter table public.recalls enable row level security;
alter table public.lab_cases enable row level security;
alter table public.consents enable row level security;
alter table public.tooth_records enable row level security;
alter table public.tooth_logs enable row level security;
alter table public.pharma_suppliers enable row level security;
alter table public.pharma_products enable row level security;
alter table public.pharma_purchase_orders enable row level security;
alter table public.pharma_po_lines enable row level security;
alter table public.pharma_grns enable row level security;
alter table public.pharma_grn_lines enable row level security;
alter table public.pharma_stock_batches enable row level security;
alter table public.pharma_stock_movements enable row level security;
alter table public.pharma_dispense_tickets enable row level security;
alter table public.pharma_controlled_log enable row level security;
alter table public.audit_events enable row level security;

-- Core policies (org membership)
create policy org_select on public.organizations for select to authenticated
  using (public.is_org_member(id) or exists (
    select 1 from public.memberships m where m.user_id = (select auth.uid()) and m.role = 'platform_superadmin'
  ));

create policy facilities_select on public.facilities for select to authenticated
  using (public.is_org_member(organization_id));

create policy departments_select on public.departments for select to authenticated using (true);

create policy patients_select on public.patients for select to authenticated
  using (public.is_org_member(organization_id));

create policy patients_write on public.patients for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy encounters_select on public.encounters for select to authenticated
  using (public.is_org_member(organization_id));

create policy encounters_write on public.encounters for all to authenticated
  using (public.has_facility_role(facility_id, array['doctor','nurse','org_admin','platform_superadmin']::public.app_role[]))
  with check (public.has_facility_role(facility_id, array['doctor','nurse','org_admin','platform_superadmin']::public.app_role[]));

create policy prescriptions_select on public.prescriptions for select to authenticated
  using (public.is_org_member(organization_id));

create policy prescriptions_write on public.prescriptions for insert to authenticated
  with check (public.has_facility_role(facility_id, array['doctor','nurse','org_admin','platform_superadmin']::public.app_role[]));

create policy pharma_products_select on public.pharma_products for select to authenticated
  using (public.is_org_member(organization_id));

create policy pharma_stock_select on public.pharma_stock_batches for select to authenticated
  using (public.has_facility_role(facility_id, array['pharmacy','org_admin','doctor','nurse','platform_superadmin']::public.app_role[]));

create policy pharma_stock_write on public.pharma_stock_batches for all to authenticated
  using (public.has_facility_role(facility_id, array['pharmacy','org_admin','platform_superadmin']::public.app_role[]))
  with check (public.has_facility_role(facility_id, array['pharmacy','org_admin','platform_superadmin']::public.app_role[]));

create policy profiles_self on public.profiles for select to authenticated
  using (id = (select auth.uid()) or exists (
    select 1 from public.memberships m where m.user_id = (select auth.uid()) and m.role in ('org_admin','platform_superadmin')
  ));

create policy memberships_select on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or public.is_org_member(organization_id));

create policy audit_insert on public.audit_events for insert to authenticated
  with check (actor_id = (select auth.uid()));

create policy audit_select on public.audit_events for select to authenticated
  using (
    exists (
      select 1 from public.memberships m
      where m.user_id = (select auth.uid())
        and m.role in ('org_admin','platform_superadmin')
        and m.active = true
    )
  );

-- Grant API access
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_facility_role(uuid, public.app_role[]) to authenticated;
