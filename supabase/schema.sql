-- Papaznieks — datubāzes shēma (Supabase / PostgreSQL)
-- Palaid Supabase SQL Editor: viss šis fails vienā piegājienā.

-- ───────────────────────── Tabulas ─────────────────────────

-- Spēļu sesijas
create table if not exists games (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_date date,
  status text default 'draft' check (status in ('draft','active','finished')),
  created_at timestamptz default now()
);

-- Komandas
create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade,
  name text not null,
  team_token text unique not null default gen_random_uuid()::text,
  color text default '#22c55e',
  created_at timestamptz default now()
);

-- Uzdevumi
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade,
  order_index integer not null,
  title text not null,
  description text,
  location_hint text,                  -- teksts, kur jāiet/jāatrod
  type text not null check (type in ('number','text','photo','video','combined')),
  correct_answer text,                 -- null = foto/video uzdevumiem
  answer_tolerance numeric default 0,  -- ±tolerance skaitļiem
  points integer not null default 10,
  created_at timestamptz default now()
);

-- Iesniegumi
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  task_id uuid references tasks(id) on delete cascade,
  value_text text,
  value_number numeric,
  file_url text,                       -- Supabase Storage URL
  is_correct boolean,
  score_earned integer default 0,
  submitted_at timestamptz default now(),
  unique(team_id, task_id)             -- viena submission uz uzdevumu
);

-- ───────────────────────── Indeksi ─────────────────────────
create index if not exists idx_submissions_team on submissions(team_id);
create index if not exists idx_submissions_task on submissions(task_id);
create index if not exists idx_teams_token on teams(team_token);
create index if not exists idx_tasks_game_order on tasks(game_id, order_index);

-- ───────────────────────── RLS politikas ─────────────────────────
alter table games enable row level security;
alter table teams enable row level security;
alter table tasks enable row level security;
alter table submissions enable row level security;

-- Publiska lasīšana (app validē team_token URL līmenī)
drop policy if exists "public read games" on games;
create policy "public read games" on games for select using (status = 'active');

drop policy if exists "public read tasks" on tasks;
create policy "public read tasks" on tasks for select using (true);

drop policy if exists "public read teams" on teams;
create policy "public read teams" on teams for select using (true);

drop policy if exists "public read submissions" on submissions;
create policy "public read submissions" on submissions for select using (true);

drop policy if exists "public insert submissions" on submissions;
create policy "public insert submissions" on submissions for insert with check (true);

drop policy if exists "public update submissions" on submissions;
create policy "public update submissions" on submissions for update using (true) with check (true);

-- ───────────────────────── Scoring funkcija ─────────────────────────
create or replace function score_submission(
  p_team_id uuid,
  p_task_id uuid,
  p_value_text text default null,
  p_value_number numeric default null,
  p_file_url text default null
) returns submissions as $$
declare
  v_task tasks%rowtype;
  v_is_correct boolean := false;
  v_score integer := 0;
  v_result submissions%rowtype;
begin
  select * into v_task from tasks where id = p_task_id;

  case v_task.type
    when 'number' then
      v_is_correct := abs(p_value_number - v_task.correct_answer::numeric) <= v_task.answer_tolerance;
    when 'text' then
      v_is_correct := lower(trim(p_value_text)) = lower(trim(v_task.correct_answer));
    when 'photo' then
      v_is_correct := p_file_url is not null;
    when 'video' then
      v_is_correct := p_file_url is not null;
    when 'combined' then
      v_is_correct := p_file_url is not null;
  end case;

  if v_is_correct then v_score := v_task.points; end if;

  insert into submissions (team_id, task_id, value_text, value_number, file_url, is_correct, score_earned)
  values (p_team_id, p_task_id, p_value_text, p_value_number, p_file_url, v_is_correct, v_score)
  on conflict (team_id, task_id) do update
    set value_text = excluded.value_text,
        value_number = excluded.value_number,
        file_url = excluded.file_url,
        is_correct = excluded.is_correct,
        score_earned = excluded.score_earned,
        submitted_at = now()
  returning * into v_result;

  return v_result;
end;
$$ language plpgsql security definer;

-- Atļauj anon lomai izsaukt RPC
grant execute on function score_submission(uuid, uuid, text, numeric, text) to anon;

-- ───────────────────────── Realtime ─────────────────────────
-- Iespējo realtime submissions tabulai (leaderboard atjauninājumiem)
alter publication supabase_realtime add table submissions;
