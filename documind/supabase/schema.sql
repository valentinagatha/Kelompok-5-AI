-- DocuMind Supabase schema.
-- Bootstrap schema: inspect existing database objects before running on a project with data.
-- Run manually in the Supabase SQL Editor; this file does not run itself.

create table if not exists public.plans (
  id text primary key,
  name text not null unique,
  storage_limit_bytes bigint not null check (storage_limit_bytes > 0),
  price_idr integer not null check (price_idr >= 0),
  billing_period text check (billing_period is null or billing_period = 'monthly'),
  is_active boolean not null default true,
  constraint plans_id_storage_limit_key unique (id, storage_limit_bytes)
);

insert into public.plans (id, name, storage_limit_bytes, price_idr, billing_period, is_active)
values
  ('free', 'Free',  5368709120, 0,     null,      true),
  ('starter', 'Premium Starter',  53687091200,  9900, 'monthly', true),
  ('plus', 'Premium Plus',       107374182400, 17900, 'monthly', true),
  ('pro', 'Premium Pro',         214748364800, 29900, 'monthly', true)
on conflict (id) do update
set name = excluded.name,
    storage_limit_bytes = excluded.storage_limit_bytes,
    price_idr = excluded.price_idr,
    billing_period = excluded.billing_period,
    is_active = excluded.is_active;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  active_plan text not null default 'free',
  storage_limit_bytes bigint not null default 5368709120,
  subscription_started_at timestamptz,
  subscription_expires_at timestamptz,
  created_at timestamptz not null default now(),
  constraint profiles_subscription_dates_check check (
    (subscription_started_at is null and subscription_expires_at is null)
    or (
      subscription_started_at is not null
      and subscription_expires_at > subscription_started_at
    )
  ),
  constraint profiles_active_plan_storage_fk
    foreign key (active_plan, storage_limit_bytes)
    references public.plans (id, storage_limit_bytes)
    on update restrict
    on delete restrict
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  plan_id text not null references public.plans (id) on update restrict on delete restrict,
  amount integer not null check (amount > 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  payment_proof text,
  payment_proof_uploaded_at timestamptz,
  payment_email text,
  payment_reference text,
  rejection_reason text,
  verified_by uuid references public.profiles (id) on delete restrict,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint transactions_paid_plan_only check (plan_id <> 'free'),
  constraint transactions_verification_state check (
    (status = 'pending' and verified_by is null and verified_at is null)
    or
    (status in ('approved', 'rejected') and verified_by is not null and verified_at is not null)
  ),
  constraint transactions_rejection_reason_check check (
    (status = 'rejected' and nullif(btrim(rejection_reason), '') is not null)
    or (status <> 'rejected' and rejection_reason is null)
  ),
  constraint transactions_payment_proof_timestamp_check check (
    (payment_proof is null and payment_proof_uploaded_at is null)
    or (payment_proof is not null and payment_proof_uploaded_at is not null)
  ),
  constraint transactions_payment_proof_path check (
    payment_proof is null
    or (
      payment_proof <> ''
      and payment_proof !~ '(^/|//|/$)'
    )
  ),
  constraint transactions_payment_confirmation_fields_check check (
    (payment_email is null or (nullif(btrim(payment_email), '') is not null and length(payment_email) <= 320))
    and (payment_reference is null or (nullif(btrim(payment_reference), '') is not null and length(payment_reference) <= 200))
  )
);

alter table public.profiles
  add column if not exists subscription_started_at timestamptz,
  add column if not exists subscription_expires_at timestamptz;

alter table public.transactions
  add column if not exists rejection_reason text,
  add column if not exists payment_proof_uploaded_at timestamptz,
  add column if not exists payment_email text,
  add column if not exists payment_reference text;

alter table public.transactions
  drop constraint if exists transactions_payment_confirmation_fields_check;
alter table public.transactions
  add constraint transactions_payment_confirmation_fields_check check (
    (payment_email is null or (nullif(btrim(payment_email), '') is not null and length(payment_email) <= 320))
    and (payment_reference is null or (nullif(btrim(payment_reference), '') is not null and length(payment_reference) <= 200))
  );

update public.transactions
set rejection_reason = 'Previously rejected; no reason recorded.'
where status = 'rejected'
  and nullif(btrim(rejection_reason), '') is null;

update public.transactions
set rejection_reason = null
where status <> 'rejected'
  and rejection_reason is not null;

update public.transactions
set payment_proof_uploaded_at = created_at
where payment_proof is not null
  and payment_proof_uploaded_at is null;

update public.transactions
set payment_proof_uploaded_at = null
where payment_proof is null
  and payment_proof_uploaded_at is not null;

alter table public.profiles
  drop constraint if exists profiles_subscription_dates_check;
alter table public.profiles
  add constraint profiles_subscription_dates_check check (
    (subscription_started_at is null and subscription_expires_at is null)
    or (
      subscription_started_at is not null
      and subscription_expires_at > subscription_started_at
    )
  );

alter table public.transactions
  drop constraint if exists transactions_rejection_reason_check;
alter table public.transactions
  add constraint transactions_rejection_reason_check check (
    (status = 'rejected' and nullif(btrim(rejection_reason), '') is not null)
    or (status <> 'rejected' and rejection_reason is null)
  );

alter table public.transactions
  drop constraint if exists transactions_payment_proof_timestamp_check;
alter table public.transactions
  add constraint transactions_payment_proof_timestamp_check check (
    (payment_proof is null and payment_proof_uploaded_at is null)
    or (payment_proof is not null and payment_proof_uploaded_at is not null)
  );

create or replace function public.documind_set_payment_proof_uploaded_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.payment_proof is distinct from old.payment_proof then
    new.payment_proof_uploaded_at := case
      when new.payment_proof is null then null
      else now()
    end;
  end if;
  return new;
end;
$$;

revoke all on function public.documind_set_payment_proof_uploaded_at() from public, anon, authenticated;

drop trigger if exists documind_set_payment_proof_uploaded_at on public.transactions;
create trigger documind_set_payment_proof_uploaded_at
  before update of payment_proof on public.transactions
  for each row
  execute function public.documind_set_payment_proof_uploaded_at();

create index if not exists transactions_user_created_at_idx
  on public.transactions (user_id, created_at desc);

create index if not exists transactions_status_created_at_idx
  on public.transactions (status, created_at desc);

alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;

revoke all on table public.plans from public, anon, authenticated;
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.transactions from public, anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.plans to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.transactions to authenticated;
grant insert (user_id, plan_id, amount, status, payment_email, payment_reference) on public.transactions to authenticated;
grant update (payment_proof) on public.transactions to authenticated;

create or replace function public.documind_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.documind_is_admin() from public, anon;
grant execute on function public.documind_is_admin() to authenticated;

create or replace function public.documind_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_free_storage_limit bigint;
  v_full_name text;
begin
  select storage_limit_bytes
    into v_free_storage_limit
  from public.plans
  where id = 'free'
    and is_active;

  if v_free_storage_limit is null then
    raise exception 'The active Free plan is missing; cannot create a profile.';
  end if;

  v_full_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'DocuMind User'
  );

  insert into public.profiles (
    id,
    full_name,
    email,
    role,
    active_plan,
    storage_limit_bytes
  )
  values (
    new.id,
    v_full_name,
    new.email,
    'user',
    'free',
    v_free_storage_limit
  );

  return new;
end;
$$;

revoke all on function public.documind_handle_new_user() from public, anon, authenticated;

drop trigger if exists documind_on_auth_user_created on auth.users;
create trigger documind_on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.documind_handle_new_user();

drop policy if exists documind_plans_read_active on public.plans;
create policy documind_plans_read_active
  on public.plans
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists documind_profiles_read_self_or_admin on public.profiles;
create policy documind_profiles_read_self_or_admin
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select public.documind_is_admin()));

drop policy if exists documind_transactions_read_self_or_admin on public.transactions;
create policy documind_transactions_read_self_or_admin
  on public.transactions
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.documind_is_admin())
  );

drop policy if exists documind_transactions_insert_pending_self on public.transactions;
create policy documind_transactions_insert_pending_self
  on public.transactions
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and payment_proof is null
    and nullif(btrim(payment_email), '') is not null
    and length(payment_email) <= 320
    and nullif(btrim(payment_reference), '') is not null
    and length(payment_reference) <= 200
    and verified_by is null
    and verified_at is null
    and exists (
      select 1
      from public.plans as plan
      where plan.id = plan_id
        and plan.id <> 'free'
        and plan.is_active
        and plan.price_idr = amount
    )
  );

drop policy if exists documind_transactions_update_own_pending_proof on public.transactions;
create policy documind_transactions_update_own_pending_proof
  on public.transactions
  for update
  to authenticated
  using (
    user_id = (select auth.uid())
    and status = 'pending'
  )
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and verified_by is null
    and verified_at is null
    and (
      payment_proof is null
      or payment_proof like (
        (select auth.uid())::text || '/' || id::text || '/%'
      )
    )
  );

drop function if exists public.documind_verify_transaction(uuid, text);
create or replace function public.documind_verify_transaction(
  p_transaction_id uuid,
  p_decision text,
  p_rejection_reason text
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_decision text := lower(btrim(p_decision));
  v_reason text := nullif(btrim(coalesce(p_rejection_reason, '')), '');
  v_transaction public.transactions%rowtype;
  v_storage_limit bigint;
  v_billing_period text;
  v_verified_at timestamptz := now();
begin
  if (select auth.uid()) is null
    or not (select public.documind_is_admin()) then
    raise exception 'Only an authenticated Admin can verify transactions.'
      using errcode = '42501';
  end if;

  if v_decision is distinct from 'approved'
    and v_decision is distinct from 'rejected' then
    raise exception 'Decision must be approved or rejected.'
      using errcode = '22023';
  end if;

  if v_decision = 'rejected'
    and (v_reason is null or length(v_reason) > 500) then
    raise exception 'A rejection reason of 1 to 500 characters is required.'
      using errcode = '22023';
  end if;

  select transaction_row.*
    into v_transaction
  from public.transactions as transaction_row
  where transaction_row.id = p_transaction_id
  for update;

  if not found then
    raise exception 'Transaction not found.'
      using errcode = 'P0002';
  end if;

  if v_transaction.status <> 'pending' then
    raise exception 'Only pending transactions can be verified.'
      using errcode = '55000';
  end if;

  if v_decision = 'approved' then
    if nullif(btrim(v_transaction.payment_reference), '') is null
      and (
        v_transaction.payment_proof is null
        or not exists (
          select 1
          from storage.objects as proof_object
          where proof_object.bucket_id = 'payment-proofs'
            and proof_object.name = v_transaction.payment_proof
        )
      ) then
      raise exception 'A Lynk.id payment reference or stored payment proof is required before approval.'
        using errcode = '23514';
    end if;

    select plan.storage_limit_bytes, plan.billing_period
      into v_storage_limit, v_billing_period
    from public.plans as plan
    where plan.id = v_transaction.plan_id
      and plan.is_active;

    if not found or v_billing_period is distinct from 'monthly' then
      raise exception 'The selected monthly storage plan is unavailable.'
        using errcode = '23514';
    end if;
  end if;

  update public.transactions
  set status = v_decision,
      verified_by = (select auth.uid()),
      verified_at = v_verified_at,
      rejection_reason = case when v_decision = 'rejected' then v_reason else null end
  where id = v_transaction.id
  returning * into v_transaction;

  if v_decision = 'approved' then
    update public.profiles
    set active_plan = v_transaction.plan_id,
        storage_limit_bytes = v_storage_limit,
        subscription_started_at = v_verified_at,
        subscription_expires_at = v_verified_at + interval '1 month'
    where id = v_transaction.user_id;

    if not found then
      raise exception 'Could not apply the approved storage plan.'
        using errcode = '23514';
    end if;
  end if;

  return v_transaction;
end;
$$;

revoke all on function public.documind_verify_transaction(uuid, text, text) from public, anon;
grant execute on function public.documind_verify_transaction(uuid, text, text) to authenticated;

create or replace function public.documind_admin_list_users()
returns table (
  id uuid,
  full_name text,
  email text,
  active_plan text,
  storage_limit_bytes bigint,
  subscription_started_at timestamptz,
  subscription_expires_at timestamptz,
  created_at timestamptz,
  plan_name text,
  account_status text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null
    or not (select public.documind_is_admin()) then
    raise exception 'Only an authenticated Admin can list users.'
      using errcode = '42501';
  end if;

  return query
  select profile.id,
         profile.full_name,
         profile.email,
         profile.active_plan,
         profile.storage_limit_bytes,
         profile.subscription_started_at,
         profile.subscription_expires_at,
         profile.created_at,
         plan.name,
         case
           when auth_user.banned_until is not null
             and auth_user.banned_until > now() then 'suspended'
           else 'active'
         end
  from public.profiles as profile
  join auth.users as auth_user on auth_user.id = profile.id
  left join public.plans as plan on plan.id = profile.active_plan
  order by profile.created_at desc, profile.id desc;
end;
$$;

revoke all on function public.documind_admin_list_users() from public, anon;
grant execute on function public.documind_admin_list_users() to authenticated;

create or replace function public.documind_expire_subscriptions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_free_storage_limit bigint;
  v_expired_count integer;
begin
  select plan.storage_limit_bytes
    into v_free_storage_limit
  from public.plans as plan
  where plan.id = 'free'
    and plan.is_active;

  if v_free_storage_limit is null then
    raise exception 'The active Free plan is missing; cannot expire subscriptions.';
  end if;

  update public.profiles
  set active_plan = 'free',
      storage_limit_bytes = v_free_storage_limit,
      subscription_started_at = null,
      subscription_expires_at = null
  where active_plan <> 'free'
    and subscription_expires_at <= now();

  get diagnostics v_expired_count = row_count;
  return v_expired_count;
end;
$$;

revoke all on function public.documind_expire_subscriptions() from public, anon, authenticated;
grant execute on function public.documind_expire_subscriptions() to service_role;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']::text[]
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Store payment_proof as: <auth.uid()>/<transaction_id>/<filename>.
-- The bucket is private; only the owner and Admin may read an associated proof.
drop policy if exists documind_payment_proofs_read_owner_or_admin on storage.objects;
create policy documind_payment_proofs_read_owner_or_admin
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      exists (
        select 1
        from public.transactions as transaction_row
        where transaction_row.id::text = (storage.foldername(name))[2]
          and transaction_row.user_id = (select auth.uid())
      )
      or (select public.documind_is_admin())
    )
  );

drop policy if exists documind_payment_proofs_insert_own_pending on storage.objects;
create policy documind_payment_proofs_insert_own_pending
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.transactions as transaction_row
      where transaction_row.id::text = (storage.foldername(name))[2]
        and transaction_row.user_id = (select auth.uid())
        and transaction_row.status = 'pending'
    )
  );

drop policy if exists documind_payment_proofs_delete_own_pending on storage.objects;
create policy documind_payment_proofs_delete_own_pending
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.transactions as transaction_row
      where transaction_row.id::text = (storage.foldername(name))[2]
        and transaction_row.user_id = (select auth.uid())
        and transaction_row.status = 'pending'
    )
  );
