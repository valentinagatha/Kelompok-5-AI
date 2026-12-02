-- Create admin@documind.com through Supabase Auth first, then run this script
-- manually in the Supabase SQL Editor to assign the protected Admin role.
do $$
declare
  v_admin_id uuid;
begin
  select auth_user.id
    into strict v_admin_id
  from auth.users as auth_user
  where lower(auth_user.email) = 'admin@documind.com';

  update public.profiles
  set full_name = 'DocuMind Admin',
      role = 'admin'
  where id = v_admin_id;

  if not found then
    raise exception 'The Admin profile was not created. Check the Supabase auth-user profile trigger.';
  end if;
end;
$$;
