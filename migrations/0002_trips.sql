create table if not exists trips (
  id text primary key,
  user_id text not null,
  name text not null,
  destination text not null default '',
  start_date text not null default '',
  end_date text not null default '',
  currency text not null default 'USD',
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists trips_user_updated_idx on trips (user_id, updated_at desc);
