-- Papaznieks — admin rakstīšanas politikas
-- Admin panelis aizsargāts ar paroli frontend pusē (VITE_ADMIN_PASSWORD).
-- DB līmenī anon lomai atļauta rakstīšana games/teams/tasks tabulās.
-- ⚠️ Drošības piezīme: jebkurš ar publisko API atslēgu tehniski var rakstīt.
--    Der maziem pasākumiem. Lielākai drošībai pārej uz Supabase Auth.

-- Admin vajag redzēt arī 'draft'/'finished' spēles (ne tikai 'active')
drop policy if exists "public read games" on games;
create policy "public read games" on games for select using (true);

-- games rakstīšana
drop policy if exists "admin insert games" on games;
create policy "admin insert games" on games for insert with check (true);
drop policy if exists "admin update games" on games;
create policy "admin update games" on games for update using (true) with check (true);
drop policy if exists "admin delete games" on games;
create policy "admin delete games" on games for delete using (true);

-- teams rakstīšana
drop policy if exists "admin insert teams" on teams;
create policy "admin insert teams" on teams for insert with check (true);
drop policy if exists "admin update teams" on teams;
create policy "admin update teams" on teams for update using (true) with check (true);
drop policy if exists "admin delete teams" on teams;
create policy "admin delete teams" on teams for delete using (true);

-- tasks rakstīšana
drop policy if exists "admin insert tasks" on tasks;
create policy "admin insert tasks" on tasks for insert with check (true);
drop policy if exists "admin update tasks" on tasks;
create policy "admin update tasks" on tasks for update using (true) with check (true);
drop policy if exists "admin delete tasks" on tasks;
create policy "admin delete tasks" on tasks for delete using (true);
