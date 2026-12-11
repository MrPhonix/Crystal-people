create table if not exists reviews (
  id             bigint generated always as identity primary key,
  employee_id    text     not null,
  month          text     not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance     smallint not null check (attendance between 1 and 5),
  teamwork       smallint not null check (teamwork between 1 and 5),
  comment        text     not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (employee_id, month)
);

-- RLS on with no policies: the public key can read nothing.
-- Only the app server (service role key) can access the table.
alter table reviews enable row level security;
grant select, insert, update on table public.reviews to service_role;