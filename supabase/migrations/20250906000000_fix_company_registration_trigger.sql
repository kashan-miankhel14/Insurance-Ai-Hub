-- Fix the handle_new_user trigger to include the status column for company profiles
-- This fixes the issue where company registration fails because the trigger doesn't include the status column

CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  insert into public.profiles (id, full_name, role, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role', new.email);
  
  -- If the new user is a company, create a company_profile entry
  if new.raw_user_meta_data->>'role' = 'company' then
    insert into public.company_profiles (id, company_name, company_description, phone, website, address, city, state, zip_code, status)
    values (
      new.id,
      new.raw_user_meta_data->>'company_name',
      new.raw_user_meta_data->>'company_description',
      new.raw_user_meta_data->>'phone',
      new.raw_user_meta_data->>'website',
      new.raw_user_meta_data->>'address',
      new.raw_user_meta_data->>'city',
      new.raw_user_meta_data->>'state',
      new.raw_user_meta_data->>'zip_code',
      'pending'
    );
  end if;
  
  return new;
end;
$$;
