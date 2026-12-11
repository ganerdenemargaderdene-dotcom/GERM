-- =====================================================================
-- DeutschWeg — Supabase өгөгдлийн сангийн схем
-- Supabase → SQL Editor → New query → энэ файлыг бүтнээр нь хуулж → Run.
-- Дахин ажиллуулахад аюулгүй (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------- 1. Тохиргоо
create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  allowed_domains text[] not null default array['num.edu.mn'],
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------- 2. Профайл
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  banned boolean not null default false,
  onboarded boolean not null default false,
  xp integer not null default 0 check (xp >= 0),
  today_xp integer not null default 0,
  today date,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_active date,
  daily_goal integer not null default 50 check (daily_goal between 10 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.item_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null,
  box smallint not null default 0,
  wrong integer not null default 0,
  seen integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null,
  best_pct smallint not null default 0,
  times integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.writings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  task_id text not null,
  body text not null check (char_length(body) between 1 and 5000),
  feedback jsonb,
  ai_used boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists writings_user_idx on public.writings (user_id, created_at desc);

create table if not exists public.plan_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  due date,
  lesson_id text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists plan_items_user_idx on public.plan_items (user_id, due);

create table if not exists public.trivia (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) between 3 and 500),
  options text[] not null check (array_length(options, 1) between 2 and 4),
  answer smallint not null,
  explanation text not null default '',
  active boolean not null default true,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (answer >= 0 and answer < array_length(options, 1))
);

create table if not exists public.trivia_answers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  trivia_id bigint not null references public.trivia (id) on delete cascade,
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, trivia_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null default 'question' check (kind in ('question', 'trivia', 'feedback')),
  body text not null check (char_length(body) between 3 and 2000),
  reply text,
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  created_at timestamptz not null default now(),
  replied_at timestamptz
);
create index if not exists messages_status_idx on public.messages (status, created_at desc);

-- ---------------------------------------------------------------- 3. Туслах функц
create or replace function public.mn_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Ulaanbaatar')::date $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned)
$$;

create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not banned)
$$;

-- Имэйлийн домэйн зөвшөөрөгдсөн эсэх (бүртгэлийн хуудас урьдчилан шалгана)
create or replace function public.email_allowed(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.app_settings s, unnest(s.allowed_domains) d
    where lower(split_part(trim(p_email), '@', 2)) = lower(d)
       or lower(split_part(trim(p_email), '@', 2)) like '%.' || lower(d)
  )
$$;

create or replace function public.allowed_domains() returns text[]
language sql stable security definer set search_path = public as $$
  select allowed_domains from public.app_settings where id = 1
$$;

-- ---------------------------------------------------------------- 4. Бүртгэлийн trigger
-- Сургуулийн бус имэйлээр хаяг үүсгэхийг өгөгдлийн сангийн түвшинд хориглоно.
create or replace function public.enforce_school_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email is null or not public.email_allowed(new.email) then
    raise exception 'SCHOOL_EMAIL_REQUIRED';
  end if;
  return new;
end $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, lower(new.email), split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists enforce_school_email on auth.users;
create trigger enforce_school_email before insert on auth.users
  for each row execute function public.enforce_school_email();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- 5. XP, streak
create or replace function public._add_xp(p_uid uuid, p_amount int) returns void
language plpgsql security definer set search_path = public as $$
declare
  t date := public.mn_today();
  p public.profiles%rowtype;
  new_streak int;
begin
  select * into p from public.profiles where id = p_uid for update;
  if not found then return; end if;
  if p.last_active = t then
    new_streak := greatest(p.streak, 1);
  elsif p.last_active = t - 1 then
    new_streak := p.streak + 1;
  else
    new_streak := 1;
  end if;
  update public.profiles set
    xp = xp + greatest(p_amount, 0),
    today_xp = case when today = t then today_xp + greatest(p_amount, 0) else greatest(p_amount, 0) end,
    today = t,
    streak = new_streak,
    best_streak = greatest(best_streak, new_streak),
    last_active = t
  where id = p_uid;
end $$;

-- Хичээл дууссаны дараа: p_results = [{"id":"...","ok":true,"first":true}, ...]
create or replace function public.record_session(p_lesson text, p_results jsonb)
returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  r jsonb;
  n_first_ok int := 0;
  n_total int := 0;
  gained int;
  pct int;
  result public.profiles;
begin
  if uid is null or not public.is_active_user() then raise exception 'NOT_ALLOWED'; end if;
  if jsonb_typeof(p_results) <> 'array' or jsonb_array_length(p_results) > 60 then
    raise exception 'BAD_INPUT';
  end if;

  for r in select * from jsonb_array_elements(p_results) loop
    continue when coalesce(r->>'id', '') = '' or char_length(r->>'id') > 80;
    n_total := n_total + 1;
    if (r->>'ok')::boolean and coalesce((r->>'first')::boolean, true) then
      n_first_ok := n_first_ok + 1;
    end if;
    -- Санамсаргүй үүсгэсэн (цаг, тоо) асуулт явцад хадгалагдахгүй
    continue when (r->>'id') like 'gen-%';
    insert into public.item_progress as ip (user_id, item_id, box, wrong, seen)
    values (uid, r->>'id',
            case when (r->>'ok')::boolean and coalesce((r->>'first')::boolean, true) then 1 else 0 end,
            case when (r->>'ok')::boolean and coalesce((r->>'first')::boolean, true) then 0 else 1 end,
            1)
    on conflict (user_id, item_id) do update set
      box = case when (r->>'ok')::boolean and coalesce((r->>'first')::boolean, true)
                 then least(ip.box + 1, 5) else 0 end,
      wrong = ip.wrong + case when (r->>'ok')::boolean and coalesce((r->>'first')::boolean, true) then 0 else 1 end,
      seen = ip.seen + 1,
      updated_at = now();
  end loop;

  gained := least(n_first_ok * 10 + case when n_total > 0 then 5 else 0 end, 400);
  pct := case when n_total > 0 then round(100.0 * n_first_ok / n_total) else 0 end;

  if p_lesson is not null and char_length(p_lesson) <= 40 then
    insert into public.lesson_progress as lp (user_id, lesson_id, best_pct, times)
    values (uid, p_lesson, pct, 1)
    on conflict (user_id, lesson_id) do update set
      best_pct = greatest(lp.best_pct, excluded.best_pct), times = lp.times + 1, updated_at = now();
  end if;

  perform public._add_xp(uid, gained);
  select * into result from public.profiles where id = uid;
  return result;
end $$;

-- Бичих даалгавар хадгалах. Даалгавар бүрийн эхний хадгалалт 20 XP.
create or replace function public.save_writing(p_task text, p_body text, p_feedback jsonb, p_ai boolean)
returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  first_time boolean;
  result public.profiles;
begin
  if uid is null or not public.is_active_user() then raise exception 'NOT_ALLOWED'; end if;
  if char_length(coalesce(p_body, '')) < 1 or char_length(p_body) > 5000 or char_length(p_task) > 40 then
    raise exception 'BAD_INPUT';
  end if;
  first_time := not exists (select 1 from public.writings where user_id = uid and task_id = p_task);
  insert into public.writings (user_id, task_id, body, feedback, ai_used)
  values (uid, p_task, p_body, p_feedback, coalesce(p_ai, false));
  if first_time and char_length(p_body) >= 60 then
    perform public._add_xp(uid, 20);
  end if;
  select * into result from public.profiles where id = uid;
  return result;
end $$;

-- Өнөөдөр AI шалгалтыг хэдэн удаа ашигласан (API route хязгаарлахад)
create or replace function public.ai_uses_today() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.writings
  where user_id = auth.uid() and ai_used
    and (created_at at time zone 'Asia/Ulaanbaatar')::date = public.mn_today()
$$;

-- ---------------------------------------------------------------- 6. Германы тухай асуулт
create or replace function public.get_trivia(p_limit int default 10)
returns table (id bigint, question text, options text[], answered boolean)
language sql stable security definer set search_path = public as $$
  select t.id, t.question, t.options,
         exists (select 1 from public.trivia_answers a where a.trivia_id = t.id and a.user_id = auth.uid())
  from public.trivia t
  where t.active and public.is_active_user()
  order by exists (select 1 from public.trivia_answers a where a.trivia_id = t.id and a.user_id = auth.uid()), random()
  limit least(greatest(p_limit, 1), 30)
$$;

create or replace function public.answer_trivia(p_id bigint, p_choice int)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  t public.trivia%rowtype;
  ok boolean;
  first_time boolean;
begin
  if uid is null or not public.is_active_user() then raise exception 'NOT_ALLOWED'; end if;
  select * into t from public.trivia where id = p_id and active;
  if not found then raise exception 'NOT_FOUND'; end if;
  ok := (p_choice = t.answer);
  first_time := not exists (select 1 from public.trivia_answers where user_id = uid and trivia_id = p_id);
  if first_time then
    insert into public.trivia_answers (user_id, trivia_id, correct) values (uid, p_id, ok);
    if ok then perform public._add_xp(uid, 5); end if;
  end if;
  return jsonb_build_object('correct', ok, 'answer', t.answer, 'explanation', t.explanation, 'xp', case when ok and first_time then 5 else 0 end);
end $$;

-- ---------------------------------------------------------------- 7. Админ функц
create or replace function public.admin_set_user(p_uid uuid, p_banned boolean, p_role text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ADMIN_ONLY'; end if;
  if p_uid = auth.uid() then raise exception 'CANNOT_CHANGE_SELF'; end if;
  if p_role not in ('student', 'admin') then raise exception 'BAD_ROLE'; end if;
  update public.profiles set banned = p_banned, role = p_role where id = p_uid;
end $$;

create or replace function public.admin_reply(p_id bigint, p_reply text, p_status text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ADMIN_ONLY'; end if;
  if p_status not in ('open', 'answered', 'closed') then raise exception 'BAD_STATUS'; end if;
  update public.messages set reply = nullif(trim(p_reply), ''), status = p_status,
    replied_at = case when nullif(trim(p_reply), '') is not null then now() else replied_at end
  where id = p_id;
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ADMIN_ONLY'; end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'active_today', (select count(*) from public.profiles where last_active = public.mn_today()),
    'active_week', (select count(*) from public.profiles where last_active >= public.mn_today() - 6),
    'open_messages', (select count(*) from public.messages where status = 'open'),
    'lessons_done', (select coalesce(sum(times), 0) from public.lesson_progress),
    'writings', (select count(*) from public.writings),
    'trivia', (select count(*) from public.trivia where active)
  );
end $$;

-- Хамгийн их алддаг асуултууд (бүх сурагчаар)
create or replace function public.admin_hard_items(p_limit int default 20)
returns table (item_id text, wrong bigint, learners bigint)
language sql stable security definer set search_path = public as $$
  select item_id, sum(wrong) as wrong, count(*) as learners
  from public.item_progress
  where public.is_admin()
  group by item_id
  order by sum(wrong) desc
  limit least(greatest(p_limit, 1), 100)
$$;

-- ---------------------------------------------------------------- 8. Row Level Security
alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.item_progress enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.writings enable row level security;
alter table public.plan_items enable row level security;
alter table public.trivia enable row level security;
alter table public.trivia_answers enable row level security;
alter table public.messages enable row level security;

-- Бүх хуучин эрхийг цэвэрлээд зөвхөн хэрэгтэйг нь өгнө
revoke all on public.app_settings, public.profiles, public.item_progress, public.lesson_progress,
  public.writings, public.plan_items, public.trivia, public.trivia_answers, public.messages from anon, authenticated;

grant select on public.app_settings to authenticated;
grant update (allowed_domains, updated_at) on public.app_settings to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, daily_goal, onboarded) on public.profiles to authenticated;
grant select on public.item_progress, public.lesson_progress, public.writings, public.trivia_answers to authenticated;
grant select, insert, update, delete on public.plan_items to authenticated;
grant select, insert, update, delete on public.trivia to authenticated;
grant select, insert on public.messages to authenticated;
grant delete on public.messages to authenticated;

drop policy if exists settings_read on public.app_settings;
create policy settings_read on public.app_settings for select to authenticated using (true);
drop policy if exists settings_admin on public.app_settings;
create policy settings_admin on public.app_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists ip_read on public.item_progress;
create policy ip_read on public.item_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists lp_read on public.lesson_progress;
create policy lp_read on public.lesson_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wr_read on public.writings;
create policy wr_read on public.writings for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ta_read on public.trivia_answers;
create policy ta_read on public.trivia_answers for select to authenticated using (user_id = auth.uid());

drop policy if exists plan_own on public.plan_items;
create policy plan_own on public.plan_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_active_user());

drop policy if exists trivia_admin on public.trivia;
create policy trivia_admin on public.trivia for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists msg_read on public.messages;
create policy msg_read on public.messages for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert to authenticated
  with check (user_id = auth.uid() and public.is_active_user() and reply is null and status = 'open');
drop policy if exists msg_delete on public.messages;
create policy msg_delete on public.messages for delete to authenticated using (public.is_admin());

-- Функцүүдийн эрх
revoke execute on function public._add_xp(uuid, int) from public, anon, authenticated;
revoke execute on function public.enforce_school_email() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.email_allowed(text) to anon, authenticated;
grant execute on function public.allowed_domains() to anon, authenticated;
grant execute on function public.record_session(text, jsonb) to authenticated;
grant execute on function public.save_writing(text, text, jsonb, boolean) to authenticated;
grant execute on function public.ai_uses_today() to authenticated;
grant execute on function public.get_trivia(int) to authenticated;
grant execute on function public.answer_trivia(bigint, int) to authenticated;
grant execute on function public.admin_set_user(uuid, boolean, text) to authenticated;
grant execute on function public.admin_reply(bigint, text, text) to authenticated;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_hard_items(int) to authenticated;
grant execute on function public.is_admin() to authenticated;
