-- NEPAL ASTRO initial PostgreSQL schema for Supabase.
-- Apply with: supabase db push
-- This migration creates schema only; it does not seed fake users, bookings, payments or astrology results.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('customer', 'astrologer', 'admin', 'super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('initiated', 'pending', 'succeeded', 'failed', 'refunded', 'cancelled');
exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  preferred_language text not null default 'ne' check (preferred_language in ('ne','en')),
  timezone text not null default 'Asia/Kathmandu',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'customer',
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);

-- Create a profile and least-privilege customer role for every new Auth user.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, preferred_language)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'preferred_language' = 'en' then 'en' else 'ne' end
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer'::public.app_role)
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.has_role(target_user uuid, target_role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = target_user and role = target_role
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'admin'::public.app_role)
      or public.has_role(auth.uid(), 'super_admin'::public.app_role);
$$;

create table if not exists public.astrologers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  bio text,
  specialties text[] not null default '{}',
  languages text[] not null default array['ne']::text[],
  experience_years smallint not null default 0 check (experience_years between 0 and 80),
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','suspended')),
  consultation_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.birth_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  profile_name text not null,
  relationship text not null default 'self',
  birth_date date not null,
  birth_time time,
  birth_time_known boolean not null default true,
  timezone text not null default 'Asia/Kathmandu',
  birth_place text not null,
  latitude numeric(9,6),
  longitude numeric(9,6),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ne text not null,
  description_en text,
  description_ne text,
  category text not null,
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  price_npr bigint check (price_npr is null or price_npr >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  astrologer_id uuid references public.astrologers(id) on delete set null,
  service_id uuid not null references public.services(id) on delete restrict,
  birth_profile_id uuid references public.birth_profiles(id) on delete set null,
  scheduled_at timestamptz,
  customer_timezone text not null default 'Asia/Kathmandu',
  status public.booking_status not null default 'pending',
  amount_npr bigint not null check (amount_npr >= 0),
  customer_note text,
  internal_note text,
  cancelled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  provider text not null check (provider in ('esewa','khalti','fonepay')),
  provider_transaction_id text,
  provider_reference text,
  amount_npr bigint not null check (amount_npr > 0),
  currency text not null default 'NPR' check (currency = 'NPR'),
  status public.payment_status not null default 'initiated',
  idempotency_key text not null unique,
  verified_at timestamptz,
  provider_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(provider, provider_transaction_id)
);

create table if not exists public.astrology_reports (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  birth_profile_id uuid not null references public.birth_profiles(id) on delete restrict,
  report_type text not null check (report_type in ('kundali','navamsa_d9','vimshottari_dasha','guna_milan','horoscope','panchang','transit','other')),
  language text not null default 'ne' check (language in ('ne','en')),
  calculation_provider text,
  provider_reference text,
  calculation_version text,
  input_snapshot jsonb not null default '{}'::jsonb,
  result_payload jsonb,
  status text not null default 'queued' check (status in ('queued','processing','completed','failed','unavailable')),
  error_code text,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  meeting_url text,
  private_astrologer_notes text,
  customer_summary text,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('fixed','percentage')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  max_discount_npr bigint,
  minimum_amount_npr bigint not null default 0 check (minimum_amount_npr >= 0),
  usage_limit integer,
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  check (usage_limit is null or usage_limit >= used_count)
);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  redeemed_at timestamptz not null default now(),
  unique(coupon_id, user_id, booking_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  channel text not null default 'in_app' check (channel in ('in_app','email','sms','whatsapp')),
  read_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.corporate_clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  organization_name text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  billing_address text,
  tax_identifier text,
  status text not null default 'lead' check (status in ('lead','active','inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.corporate_bookings (
  id uuid primary key default gen_random_uuid(),
  corporate_client_id uuid not null references public.corporate_clients(id) on delete restrict,
  service_id uuid references public.services(id) on delete set null,
  event_name text not null,
  attendee_count integer not null default 1 check (attendee_count > 0),
  scheduled_at timestamptz,
  amount_npr bigint check (amount_npr is null or amount_npr >= 0),
  status text not null default 'inquiry' check (status in ('inquiry','quoted','confirmed','completed','cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.horoscope_content (
  id uuid primary key default gen_random_uuid(),
  zodiac_sign text not null check (zodiac_sign in ('aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces')),
  period text not null check (period in ('daily','weekly','monthly','yearly')),
  period_start date not null,
  period_end date not null,
  language text not null check (language in ('ne','en')),
  content text not null,
  source_name text,
  source_reference text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique(zodiac_sign, period, period_start, language),
  check (period_end >= period_start)
);

create table if not exists public.panchang_records (
  id uuid primary key default gen_random_uuid(),
  local_date date not null,
  location_name text not null,
  latitude numeric(9,6) not null,
  longitude numeric(9,6) not null,
  timezone text not null default 'Asia/Kathmandu',
  provider text not null,
  provider_reference text,
  data jsonb not null,
  calculated_at timestamptz not null default now(),
  unique(local_date, latitude, longitude, provider)
);

create index if not exists idx_birth_profiles_owner on public.birth_profiles(owner_id);
create index if not exists idx_bookings_customer_created on public.bookings(customer_id, created_at desc);
create index if not exists idx_bookings_astrologer_schedule on public.bookings(astrologer_id, scheduled_at);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_payments_customer_created on public.payments(customer_id, created_at desc);
create index if not exists idx_payments_booking on public.payments(booking_id);
create index if not exists idx_reports_customer_created on public.astrology_reports(customer_id, created_at desc);
create index if not exists idx_reports_birth_profile on public.astrology_reports(birth_profile_id);
create index if not exists idx_notifications_user_created on public.notifications(user_id, created_at desc);
create index if not exists idx_horoscope_lookup on public.horoscope_content(zodiac_sign, period, period_start, language);
create index if not exists idx_panchang_date_location on public.panchang_records(local_date, latitude, longitude);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

do $$
declare t text;
begin
  foreach t in array array['profiles','astrologers','birth_profiles','services','bookings','payments','astrology_reports','consultations','corporate_clients','corporate_bookings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.astrologers enable row level security;
alter table public.birth_profiles enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.astrology_reports enable row level security;
alter table public.consultations enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.corporate_clients enable row level security;
alter table public.corporate_bookings enable row level security;
alter table public.horoscope_content enable row level security;
alter table public.panchang_records enable row level security;

create policy "profiles_select_self_or_admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles_update_self_or_admin" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "profiles_insert_self" on public.profiles for insert to authenticated with check (id = auth.uid());

create policy "roles_select_self_or_admin" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "roles_admin_manage" on public.user_roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "astrologers_public_verified" on public.astrologers for select to anon, authenticated using (verification_status = 'verified' and consultation_enabled or profile_id = auth.uid() or public.is_admin());
create policy "astrologers_admin_manage" on public.astrologers for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "birth_profiles_owner_or_admin" on public.birth_profiles for all to authenticated using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());

create policy "services_public_active" on public.services for select to anon, authenticated using (is_active or public.is_admin());
create policy "services_admin_manage" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "bookings_customer_astrologer_admin_read" on public.bookings for select to authenticated using (
  customer_id = auth.uid()
  or public.is_admin()
  or exists (select 1 from public.astrologers a where a.id = astrologer_id and a.profile_id = auth.uid())
);
create policy "bookings_customer_create" on public.bookings for insert to authenticated with check (customer_id = auth.uid());
create policy "bookings_admin_update_only" on public.bookings for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "payments_customer_or_admin_read" on public.payments for select to authenticated using (customer_id = auth.uid() or public.is_admin());
create policy "reports_customer_or_admin_read" on public.astrology_reports for select to authenticated using (customer_id = auth.uid() or public.is_admin());
create policy "consultations_booking_parties_read" on public.consultations for select to authenticated using (
  public.is_admin()
  or exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = auth.uid())
  or exists (select 1 from public.bookings b join public.astrologers a on a.id = b.astrologer_id where b.id = booking_id and a.profile_id = auth.uid())
);

create policy "coupons_public_active_read" on public.coupons for select to anon, authenticated using (is_active and (starts_at is null or starts_at <= now()) and (expires_at is null or expires_at > now()) or public.is_admin());
create policy "coupon_redemptions_owner_or_admin_read" on public.coupon_redemptions for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "notifications_owner_or_admin_read" on public.notifications for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "notifications_owner_update" on public.notifications for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

create policy "audit_logs_admin_read" on public.audit_logs for select to authenticated using (public.is_admin());

create policy "corporate_client_owner_or_admin" on public.corporate_clients for select to authenticated using (owner_id = auth.uid() or public.is_admin());
create policy "corporate_client_owner_create" on public.corporate_clients for insert to authenticated with check (owner_id = auth.uid() or public.is_admin());
create policy "corporate_client_owner_update" on public.corporate_clients for update to authenticated using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());
create policy "corporate_bookings_admin_read" on public.corporate_bookings for select to authenticated using (public.is_admin());
create policy "corporate_bookings_admin_manage" on public.corporate_bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "horoscope_published_read" on public.horoscope_content for select to anon, authenticated using (published_at is not null or public.is_admin());
create policy "horoscope_admin_manage" on public.horoscope_content for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "panchang_public_read" on public.panchang_records for select to anon, authenticated using (true);
create policy "panchang_admin_manage" on public.panchang_records for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.services, public.horoscope_content, public.panchang_records to anon, authenticated;
grant select, insert, update on public.profiles, public.birth_profiles, public.notifications, public.corporate_clients to authenticated;
grant select, insert on public.bookings to authenticated;
grant select on public.astrology_reports to authenticated;
grant select on public.astrologers, public.user_roles, public.payments, public.consultations, public.coupons, public.coupon_redemptions, public.audit_logs, public.corporate_bookings to authenticated;
grant insert, update, delete on public.user_roles, public.astrologers, public.services, public.consultations, public.coupons, public.coupon_redemptions, public.audit_logs, public.corporate_bookings, public.horoscope_content, public.panchang_records to authenticated;
grant update, delete on public.bookings to authenticated;

-- Intentionally no public policies for payments/audit logs and no client-side payment success updates.


-- Atomically finalize a Khalti payment only after the server-side lookup confirms it.
create or replace function public.finalize_khalti_payment(
  p_payment_id uuid,
  p_pidx text,
  p_transaction_id text,
  p_amount_paisa bigint
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public.payments%rowtype;
begin
  select * into v_payment
  from public.payments
  where id = p_payment_id
    and provider = 'khalti'
    and provider_reference = p_pidx
  for update;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_payment.status = 'succeeded' then
    return;
  end if;

  if v_payment.amount_npr * 100 <> p_amount_paisa then
    raise exception 'Payment amount mismatch';
  end if;

  update public.payments
  set status = 'succeeded',
      provider_transaction_id = p_transaction_id,
      verified_at = now(),
      updated_at = now()
  where id = p_payment_id;

  update public.bookings
  set status = 'confirmed',
      updated_at = now()
  where id = v_payment.booking_id
    and status = 'pending';
end;
$$;

revoke all on function public.finalize_khalti_payment(uuid, text, text, bigint) from public, anon, authenticated;
grant execute on function public.finalize_khalti_payment(uuid, text, text, bigint) to service_role;
