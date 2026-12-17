-- Replace admin@example.com with the existing Supabase Auth user's email,
-- then run this script in the Supabase SQL Editor to assign the Admin role.
do $$
declare
  v_admin_id uuid;
begin
  select auth_user.id
    into strict v_admin_id
  from auth.users as auth_user
  where lower(auth_user.email) = lower('admin@example.com');

  update public.profiles
  set role = 'admin'
  where id = v_admin_id;

  if not found then
    raise exception 'The Admin profile was not created. Check the Supabase auth-user profile trigger.';
  end if;
end;
$$;
