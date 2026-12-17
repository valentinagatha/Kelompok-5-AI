-- Run supabase/schema.sql first. This re-applies DocuMind's existing access
-- model: customers can read their own records; only Admins can read other
-- customers' records or change payment/subscription state.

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

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;

revoke all on table public.profiles, public.transactions from public, anon, authenticated;
grant select on public.profiles, public.transactions to authenticated;
grant insert (user_id, plan_id, amount, status, payment_email, payment_reference) on public.transactions to authenticated;
grant update (payment_proof) on public.transactions to authenticated;

drop policy if exists documind_profiles_read_self_or_admin on public.profiles;
create policy documind_profiles_read_self_or_admin
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select public.documind_is_admin()));

drop policy if exists documind_profiles_read_scope_guard on public.profiles;
create policy documind_profiles_read_scope_guard
  on public.profiles
  as restrictive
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

drop policy if exists documind_transactions_read_scope_guard on public.transactions;
create policy documind_transactions_read_scope_guard
  on public.transactions
  as restrictive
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

drop policy if exists documind_transactions_insert_scope_guard on public.transactions;
create policy documind_transactions_insert_scope_guard
  on public.transactions
  as restrictive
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

drop policy if exists documind_transactions_update_scope_guard on public.transactions;
create policy documind_transactions_update_scope_guard
  on public.transactions
  as restrictive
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

drop policy if exists documind_payment_proofs_read_scope_guard on storage.objects;
create policy documind_payment_proofs_read_scope_guard
  on storage.objects
  as restrictive
  for select
  to authenticated
  using (
    bucket_id <> 'payment-proofs'
    or (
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
    )
  );

drop policy if exists documind_payment_proofs_insert_scope_guard on storage.objects;
create policy documind_payment_proofs_insert_scope_guard
  on storage.objects
  as restrictive
  for insert
  to authenticated
  with check (
    bucket_id <> 'payment-proofs'
    or (
      bucket_id = 'payment-proofs'
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and exists (
        select 1
        from public.transactions as transaction_row
        where transaction_row.id::text = (storage.foldername(name))[2]
          and transaction_row.user_id = (select auth.uid())
          and transaction_row.status = 'pending'
      )
    )
  );

drop policy if exists documind_payment_proofs_delete_scope_guard on storage.objects;
create policy documind_payment_proofs_delete_scope_guard
  on storage.objects
  as restrictive
  for delete
  to authenticated
  using (
    bucket_id <> 'payment-proofs'
    or (
      bucket_id = 'payment-proofs'
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and exists (
        select 1
        from public.transactions as transaction_row
        where transaction_row.id::text = (storage.foldername(name))[2]
          and transaction_row.user_id = (select auth.uid())
          and transaction_row.status = 'pending'
      )
    )
  );

-- Direct table updates cannot approve payments or change customer subscriptions.
-- Those changes must go through documind_verify_transaction(), which checks Admin.
