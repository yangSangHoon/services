-- [photo-calendar] 사진 달력 2027: 템플릿 의견함
-- 누구나 보낼 수 있고(RPC만), 읽기는 lab_admins 에 등록된 운영자만.

create table if not exists public.photo_calendar_ideas (
  id         bigint generated always as identity primary key,
  style      text not null check (char_length(style) between 1 and 40),
  body       text not null check (char_length(body) between 1 and 1000),
  image      text check (image is null or (char_length(image) <= 400000 and image like 'data:image/jpeg;base64,%')),
  visitor    uuid not null,              -- 브라우저마다 임의로 만든 ID (연타 방지용)
  created_at timestamptz not null default now()
);
create index if not exists photo_calendar_ideas_time_idx on public.photo_calendar_ideas (created_at desc);

alter table public.photo_calendar_ideas enable row level security;
revoke all on public.photo_calendar_ideas from anon, authenticated;
grant select on public.photo_calendar_ideas to authenticated;

drop policy if exists "photo_calendar_ideas admin read" on public.photo_calendar_ideas;
create policy "photo_calendar_ideas admin read" on public.photo_calendar_ideas
  for select to authenticated using ((select public.lab_is_admin()));

-- 한 브라우저 1시간 5개, 전체 하루 300개까지
create or replace function public.photo_calendar_send_idea(p_style text, p_body text, p_image text, p_visitor uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_visitor is null then raise exception 'INVALID'; end if;
  if (select count(*) from photo_calendar_ideas where visitor = p_visitor and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from photo_calendar_ideas where created_at > now() - interval '1 day') >= 300 then
    raise exception 'TOO_MANY';
  end if;
  insert into photo_calendar_ideas (style, body, image, visitor)
  values (btrim(p_style), btrim(p_body), p_image, p_visitor);
end;
$$;

revoke execute on function public.photo_calendar_send_idea(text, text, text, uuid) from public;
grant execute on function public.photo_calendar_send_idea(text, text, text, uuid) to anon, authenticated;
