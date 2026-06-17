-- Papaznieks — testa dati (palaid pēc schema.sql)

-- Testa spēle
insert into games (id, name, event_date, status) values
  ('11111111-0000-0000-0000-000000000001', 'Jāņi 2025', '2025-06-23', 'active')
on conflict (id) do nothing;

-- 3 komandas
insert into teams (game_id, name, team_token, color) values
  ('11111111-0000-0000-0000-000000000001', 'Ozoli',  'token-ozoli-test',  '#22c55e'),
  ('11111111-0000-0000-0000-000000000001', 'Liepas', 'token-liepas-test', '#3b82f6'),
  ('11111111-0000-0000-0000-000000000001', 'Egles',  'token-egles-test',  '#f59e0b')
on conflict (team_token) do nothing;

-- 5 uzdevumi
insert into tasks (game_id, order_index, title, description, location_hint, type, correct_answer, answer_tolerance, points) values
  ('11111111-0000-0000-0000-000000000001', 1,
   'Ugunskurs', 'Saskaitiet ugunsmūra akmeņus',
   'Ejiet uz lielo ugunskuru pie ozola',
   'number', '12', 2, 10),
  ('11111111-0000-0000-0000-000000000001', 2,
   'Dabas mīkla', 'Kā sauc šo koku latviski?',
   'Atrodiet augstāko koku pie dīķa',
   'text', 'osis', 0, 15),
  ('11111111-0000-0000-0000-000000000001', 3,
   'Komandas foto', 'Uzņemiet visu komandu kopā ar Jāņu vainagu',
   'Pie galvenās estrādes',
   'photo', null, 0, 20),
  ('11111111-0000-0000-0000-000000000001', 4,
   'Līgo dziesma', 'Ierakstiet 10 sekunžu video ar Līgo dziesmu',
   'Jebkur!',
   'video', null, 0, 25),
  ('11111111-0000-0000-0000-000000000001', 5,
   'Slēptā vēstule', 'Kāds skaitlis uzrakstīts uz slēptā akmeņa?',
   'Meklējiet zem lielā koka pie vārtiem',
   'number', '7', 0, 30)
on conflict do nothing;

-- ─── Storage bucket foto/video iesniegumiem ───
-- (var izveidot arī Supabase UI: Storage → New bucket → "submissions", public)
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', true)
on conflict (id) do nothing;

-- Publiska augšupielāde un lasīšana submissions bucket
drop policy if exists "public upload submissions" on storage.objects;
create policy "public upload submissions" on storage.objects
  for insert to anon with check (bucket_id = 'submissions');

drop policy if exists "public read submission files" on storage.objects;
create policy "public read submission files" on storage.objects
  for select to anon using (bucket_id = 'submissions');
