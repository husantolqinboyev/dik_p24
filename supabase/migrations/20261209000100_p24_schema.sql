create extension if not exists pgcrypto;

create table if not exists public.p24_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'researcher' check (role in ('researcher', 'staff')),
  created_at timestamptz not null default now()
);

create table if not exists public.p24_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.p24_profiles(id) on delete restrict,
  assignee_id uuid references public.p24_profiles(id) on delete set null,
  demo_key text,
  is_demo boolean not null default false,
  title text not null check (char_length(trim(title)) between 8 and 100),
  asset text not null check (char_length(trim(asset)) between 1 and 240),
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'new' check (status in ('new', 'triage', 'needs_info', 'accepted', 'resolved', 'rejected')),
  description text not null check (char_length(trim(description)) >= 20),
  steps text not null check (char_length(trim(steps)) >= 12),
  evidence text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (reporter_id, demo_key)
);

create table if not exists public.p24_messages (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.p24_reports(id) on delete cascade,
  author_id uuid not null references public.p24_profiles(id) on delete restrict,
  audience text not null check (audience in ('reporter', 'internal')),
  demo_key text,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now(),
  unique (report_id, demo_key)
);

create index if not exists p24_reports_reporter_created_idx on public.p24_reports (reporter_id, created_at desc);
create index if not exists p24_reports_status_created_idx on public.p24_reports (status, created_at desc);
create index if not exists p24_messages_report_created_idx on public.p24_messages (report_id, created_at);

create or replace function public.p24_touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists p24_reports_touch_updated_at on public.p24_reports;
create trigger p24_reports_touch_updated_at before update on public.p24_reports
for each row execute function public.p24_touch_updated_at();

create or replace function public.p24_handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.p24_profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_p24 on auth.users;
create trigger on_auth_user_created_p24 after insert on auth.users
for each row execute function public.p24_handle_new_user();

create or replace function public.p24_is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.p24_profiles where id = auth.uid() and role = 'staff');
$$;

alter table public.p24_profiles enable row level security;
alter table public.p24_reports enable row level security;
alter table public.p24_messages enable row level security;

drop policy if exists p24_profiles_read on public.p24_profiles;
create policy p24_profiles_read on public.p24_profiles for select to authenticated
using (id = auth.uid() or public.p24_is_staff());

drop policy if exists p24_reports_read on public.p24_reports;
create policy p24_reports_read on public.p24_reports for select to authenticated
using (reporter_id = auth.uid() or public.p24_is_staff());

drop policy if exists p24_reports_create on public.p24_reports;
create policy p24_reports_create on public.p24_reports for insert to authenticated
with check (reporter_id = auth.uid() and (status = 'new' or (is_demo and status = 'accepted')));

drop policy if exists p24_reports_staff_update on public.p24_reports;
create policy p24_reports_staff_update on public.p24_reports for update to authenticated
using (public.p24_is_staff()) with check (public.p24_is_staff());

drop policy if exists p24_messages_read on public.p24_messages;
create policy p24_messages_read on public.p24_messages for select to authenticated
using (
  exists (
    select 1 from public.p24_reports r
    where r.id = report_id
      and (r.reporter_id = auth.uid() or public.p24_is_staff())
      and (audience = 'reporter' or public.p24_is_staff())
  )
);

drop policy if exists p24_messages_create on public.p24_messages;
create policy p24_messages_create on public.p24_messages for insert to authenticated
with check (
  author_id = auth.uid()
  and exists (
    select 1 from public.p24_reports r
    where r.id = report_id
      and (
        (audience = 'reporter' and (r.reporter_id = auth.uid() or public.p24_is_staff()))
        or (audience = 'internal' and public.p24_is_staff())
      )
  )
);

create or replace function public.p24_apply_workflow(
  p_report_id uuid,
  p_action text,
  p_text text default null,
  p_assignee_id uuid default null
) returns jsonb language plpgsql security invoker set search_path = public as $$
declare
  v_status text;
  v_audience text := 'reporter';
begin
  if auth.uid() is null then raise exception 'Kirish talab qilinadi.' using errcode = '28000'; end if;
  if p_action in ('accept', 'resolve', 'triage', 'request_info', 'reject', 'assign', 'internal_note')
     and not public.p24_is_staff() then
    raise exception 'Bu amal faqat jamoa xodimiga ruxsat etilgan.' using errcode = '42501';
  end if;

  if p_action in ('request_info', 'reject', 'public_message', 'internal_note')
     and (p_text is null or char_length(trim(p_text)) not between 1 and 500) then
    raise exception 'Xabar 1–500 belgi bo‘lsin.' using errcode = '22023';
  end if;

  if p_action = 'accept' then v_status := 'accepted';
  elsif p_action = 'resolve' then v_status := 'resolved';
  elsif p_action = 'triage' then v_status := 'triage';
  elsif p_action = 'request_info' then v_status := 'needs_info';
  elsif p_action = 'reject' then v_status := 'rejected';
  end if;

  if v_status is not null then
    update public.p24_reports set status = v_status where id = p_report_id;
    if not found then raise exception 'Hisobot topilmadi yoki sizga ko‘rinmaydi.' using errcode = 'P0002'; end if;
  elsif p_action = 'assign' then
    if p_assignee_id is not null and not exists (
      select 1 from public.p24_profiles where id = p_assignee_id and role = 'staff'
    ) then raise exception 'Mas’ul jamoa a’zosi bo‘lishi kerak.' using errcode = '22023'; end if;
    update public.p24_reports set assignee_id = p_assignee_id where id = p_report_id;
    if not found then raise exception 'Hisobot topilmadi.' using errcode = 'P0002'; end if;
  end if;

  if p_action in ('public_message', 'internal_note', 'request_info', 'reject') then
    if p_action = 'internal_note' then v_audience := 'internal'; end if;
    insert into public.p24_messages (report_id, author_id, audience, body)
    values (p_report_id, auth.uid(), v_audience, trim(p_text));
  elsif p_action not in ('accept', 'resolve', 'triage', 'assign') then
    raise exception 'Noma’lum amal.' using errcode = '22023';
  end if;

  return jsonb_build_object('ok', true, 'status', v_status, 'action', p_action);
end;
$$;

create or replace function public.p24_seed_demo()
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_count integer := 0;
  v_report_id uuid;
  v_row record;
begin
  if v_uid is null then raise exception 'Namuna yozuvlar uchun login qiling.' using errcode = '28000'; end if;
  for v_row in
    select * from (values
      ('permission-review', 'Profil sozlamalarida ruxsat tekshiruvi', 'app.northstar.test / profile', 'high', 'triage', 'Demo profil sozlamalarida rol almashganda ruxsat holati kutilganidan farq qilishi mumkin. Namuna hisobda qayta tekshiriladi.', '1. Demo hisobga kiring. 2. Profil sozlamalarini oching. 3. Namuna ko‘rinishini qayta tekshiring.'),
      ('session-cache', 'Sessiya tugagandan keyin eski sahifa', 'app.northstar.test / dashboard', 'medium', 'needs_info', 'Demo sessiya tugagach ayrim statik elementlar ko‘rinishda qolishi mumkin. Bu namuna xabari, haqiqiy tizimdagi zaiflikni tasdiqlamaydi.', '1. Demo hisobga kiring. 2. Chiqish tugmasini bosing. 3. Namuna sahifani qayta oching.'),
      ('sample-accepted', 'Sinov API javobidagi ortiqcha maydon', 'app.northstar.test / api/profile', 'medium', 'accepted', 'Bu oldindan yuklangan namunaviy hisobot. Qabul qilingan holat faqat demo oqimini ko‘rsatadi, real audit yoki rasmiy tasdiq emas.', '1. Demo hisobdan foydalaning. 2. Namuna API javobini oching. 3. Maydonlarni namuna sifatida solishtiring.'),
      ('resolved-sample', 'Qidiruv sarlavhasi tekshirildi', 'app.northstar.test / search', 'low', 'resolved', 'Demo qidiruv sarlavhasida namuna matn tekshirildi. Bu o‘quv yozuvi bo‘lib, haqiqiy targetni ifodalamaydi.', '1. Sinov qidiruv sahifasini oching. 2. Namuna matnini kiriting. 3. Natijani kuzating.')
    ) as s(demo_key, title, asset, severity, status, description, steps)
  loop
    insert into public.p24_reports (reporter_id, demo_key, is_demo, title, asset, severity, status, description, steps)
    values (v_uid, v_row.demo_key, true, v_row.title, v_row.asset, v_row.severity, v_row.status, v_row.description, v_row.steps)
    on conflict (reporter_id, demo_key) do nothing returning id into v_report_id;
    if v_report_id is not null then
      v_count := v_count + 1;
      if v_row.demo_key = 'permission-review' then
        insert into public.p24_messages (report_id, author_id, audience, demo_key, body)
        values (v_report_id, v_uid, 'reporter', 'demo-reply', 'Iltimos, demo hisobda qayta tekshirib natijani yuboring.')
        on conflict do nothing;
        insert into public.p24_messages (report_id, author_id, audience, demo_key, body)
        values (v_report_id, v_uid, 'internal', 'demo-internal', 'Namuna ichki izoh: jamoa ichidagi yozuv tadqiqotchiga ko‘rsatilmaydi.')
        on conflict do nothing;
      end if;
    end if;
    v_report_id := null;
  end loop;
  return v_count;
end;
$$;

grant execute on function public.p24_apply_workflow(uuid, text, text, uuid) to authenticated;
grant execute on function public.p24_seed_demo() to authenticated;
revoke all on function public.p24_apply_workflow(uuid, text, text, uuid) from public, anon;
revoke all on function public.p24_seed_demo() from public, anon;
revoke all on function public.p24_is_staff() from public, anon;
grant execute on function public.p24_is_staff() to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.p24_reports;
exception when duplicate_object then null; when undefined_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.p24_messages;
exception when duplicate_object then null; when undefined_object then null;
end $$;
