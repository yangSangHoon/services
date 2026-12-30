-- [photo-calendar] 자랑 갤러리
-- 모든 접근은 RPC로만. 올린 달력은 운영자가 확인한 뒤 공개되고(wait → ok), 올린 사람은 비밀 토큰으로 언제든 지울 수 있다.

create table if not exists public.photo_calendar_gallery (
  id         bigint generated always as identity primary key,
  title      text not null check (char_length(title) between 1 and 30),
  nick       text not null default '' check (char_length(nick) <= 12),
  frame      text not null check (frame ~ '^[a-z0-9]{1,16}$'),
  filter     text not null check (filter ~ '^[a-z0-9]{1,16}$'),
  thumb      text not null check (char_length(thumb) <= 60000 and thumb like 'data:image/jpeg;base64,%'),
  image      text not null check (char_length(image) <= 320000 and image like 'data:image/jpeg;base64,%'),
  status     text not null default 'wait' check (status in ('wait', 'ok')),
  likes      int not null default 0,
  reports    int not null default 0,
  visitor    uuid not null,
  token      uuid not null unique,       -- 올린 사람만 아는 값. 삭제할 때 쓴다
  created_at timestamptz not null default now()
);
create index if not exists photo_calendar_gallery_new_idx on public.photo_calendar_gallery (status, id desc);
create index if not exists photo_calendar_gallery_like_idx on public.photo_calendar_gallery (status, likes desc, id desc);

create table if not exists public.photo_calendar_reactions (
  item    bigint not null references public.photo_calendar_gallery (id) on delete cascade,
  visitor uuid not null,
  kind    text not null check (kind in ('like', 'report')),
  primary key (item, visitor, kind)
);

alter table public.photo_calendar_gallery enable row level security;
alter table public.photo_calendar_reactions enable row level security;
revoke all on public.photo_calendar_gallery, public.photo_calendar_reactions from anon, authenticated;

-- 올리기: 한 브라우저 하루 5개, 전체 하루 100개, 보관 500개까지
create or replace function public.photo_calendar_share(p_title text, p_nick text, p_frame text, p_filter text, p_thumb text, p_image text, p_visitor uuid, p_token uuid)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if p_visitor is null or p_token is null then raise exception 'INVALID'; end if;
  perform pg_advisory_xact_lock(hashtext('photo_calendar_share'));
  if (select count(*) from photo_calendar_gallery where visitor = p_visitor and created_at > now() - interval '1 day') >= 5
     or (select count(*) from photo_calendar_gallery where created_at > now() - interval '1 day') >= 100 then
    raise exception 'TOO_MANY';
  end if;
  if (select count(*) from photo_calendar_gallery) >= 500 then raise exception 'FULL'; end if;
  insert into photo_calendar_gallery (title, nick, frame, filter, thumb, image, visitor, token)
  values (btrim(p_title), btrim(coalesce(p_nick, '')), p_frame, p_filter, p_thumb, p_image, p_visitor, p_token)
  returning id into v_id;
  return v_id;
end; $$;

-- 목록: 공개된 것만, 작은 그림만
create or replace function public.photo_calendar_gallery_list(p_sort text, p_offset int, p_visitor uuid)
returns table (id bigint, title text, nick text, frame text, filter text, thumb text, likes int, liked boolean)
language sql stable security definer set search_path = public as $$
  select g.id, g.title, g.nick, g.frame, g.filter, g.thumb, g.likes,
         exists (select 1 from photo_calendar_reactions r where r.item = g.id and r.visitor = p_visitor and r.kind = 'like')
  from photo_calendar_gallery g
  where g.status = 'ok'
  order by case when p_sort = 'like' then g.likes end desc nulls last, g.id desc
  limit 12 offset greatest(coalesce(p_offset, 0), 0);
$$;

create or replace function public.photo_calendar_gallery_image(p_id bigint)
returns text language sql stable security definer set search_path = public as $$
  select image from photo_calendar_gallery where id = p_id and status = 'ok';
$$;

-- 좋아요 켜고 끄기. 지금 좋아요 수를 돌려준다
create or replace function public.photo_calendar_like(p_id bigint, p_visitor uuid)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if p_visitor is null then raise exception 'INVALID'; end if;
  perform 1 from photo_calendar_gallery where id = p_id and status = 'ok' for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  delete from photo_calendar_reactions where item = p_id and visitor = p_visitor and kind = 'like';
  if not found then insert into photo_calendar_reactions values (p_id, p_visitor, 'like'); end if;
  update photo_calendar_gallery set likes = (select count(*) from photo_calendar_reactions where item = p_id and kind = 'like') where id = p_id returning likes into v;
  return v;
end; $$;

-- 신고 3번이면 다시 확인 대기로 내린다
create or replace function public.photo_calendar_report(p_id bigint, p_visitor uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_visitor is null then raise exception 'INVALID'; end if;
  perform 1 from photo_calendar_gallery where id = p_id and status = 'ok' for update;
  if not found then return; end if;
  insert into photo_calendar_reactions values (p_id, p_visitor, 'report') on conflict do nothing;
  update photo_calendar_gallery g set reports = c.n, status = case when c.n >= 3 then 'wait' else g.status end
  from (select count(*)::int n from photo_calendar_reactions where item = p_id and kind = 'report') c where g.id = p_id;
end; $$;

-- 내가 올린 것의 상태 / 지우기 (토큰을 아는 사람만)
create or replace function public.photo_calendar_mine(p_tokens uuid[])
returns table (token uuid, status text, likes int) language sql stable security definer set search_path = public as $$
  select g.token, g.status, g.likes from photo_calendar_gallery g where g.token = any (p_tokens[1:50]);
$$;
create or replace function public.photo_calendar_unshare(p_token uuid)
returns void language sql security definer set search_path = public as $$
  delete from photo_calendar_gallery where token = p_token;
$$;

-- 운영자: 확인할 목록과 공개·삭제
create or replace function public.photo_calendar_admin_list()
returns table (id bigint, title text, nick text, status text, likes int, reports int, image text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not lab_is_admin() then raise exception 'FORBIDDEN'; end if;
  return query select g.id, g.title, g.nick, g.status, g.likes, g.reports, case when g.status = 'wait' then g.image else g.thumb end, g.created_at
    from photo_calendar_gallery g order by g.status desc, g.id desc limit 60;
end; $$;
create or replace function public.photo_calendar_review(p_id bigint, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not lab_is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_ok then
    delete from photo_calendar_reactions where item = p_id and kind = 'report';
    update photo_calendar_gallery set status = 'ok', reports = 0 where id = p_id;
  else delete from photo_calendar_gallery where id = p_id; end if;
end; $$;

revoke execute on function
  public.photo_calendar_share(text, text, text, text, text, text, uuid, uuid), public.photo_calendar_gallery_list(text, int, uuid),
  public.photo_calendar_gallery_image(bigint), public.photo_calendar_like(bigint, uuid), public.photo_calendar_report(bigint, uuid),
  public.photo_calendar_mine(uuid[]), public.photo_calendar_unshare(uuid),
  public.photo_calendar_admin_list(), public.photo_calendar_review(bigint, boolean) from public, anon, authenticated;
grant execute on function
  public.photo_calendar_share(text, text, text, text, text, text, uuid, uuid), public.photo_calendar_gallery_list(text, int, uuid),
  public.photo_calendar_gallery_image(bigint), public.photo_calendar_like(bigint, uuid), public.photo_calendar_report(bigint, uuid),
  public.photo_calendar_mine(uuid[]), public.photo_calendar_unshare(uuid) to anon, authenticated;
grant execute on function public.photo_calendar_admin_list(), public.photo_calendar_review(bigint, boolean) to authenticated;
