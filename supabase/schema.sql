-- PaySlipParse database schema.
-- Run this in the Supabase SQL editor for your project.
-- Users are handled by Supabase Auth (auth.users).

-- Parsed payslips saved by authenticated users.
create table if not exists payslips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  raw_text text,
  parsed_data jsonb, -- { gross, basic, allowances, cpf_employee, cpf_employer, deductions, net }
  label text -- user-defined label e.g. "March 2025 - TechCorp"
);

-- Saved salary comparison scenarios.
create table if not exists salary_scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  label text,
  scenarios jsonb -- array of { label, gross, age_bracket, citizenship_status, computed_results }
);

-- Profile flag for Pro gating (Stripe sets is_pro to true on subscription).
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_pro boolean default false,
  created_at timestamptz default now()
);

-- Indexes for the history views.
create index if not exists payslips_user_created_idx
  on payslips (user_id, created_at desc);
create index if not exists scenarios_user_created_idx
  on salary_scenarios (user_id, created_at desc);

-- Row Level Security: each user only ever sees their own rows.
alter table payslips enable row level security;
alter table salary_scenarios enable row level security;
alter table profiles enable row level security;

create policy "own payslips" on payslips
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own scenarios" on salary_scenarios
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Create a profile row automatically when a new user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
