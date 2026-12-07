-- 개미판 (stock-brag) 초기 스키마 — 아이디어 랩 공유 Supabase 프로젝트, 접두사 stock_brag_
-- 원칙: 모든 테이블 RLS. 읽기는 전부 공개, 쓰기/수정/삭제는 본인 데이터만.
-- stocks 는 GitHub Actions(service_role)만 쓴다. service_role 은 RLS 를 우회하므로 쓰기 정책을 두지 않는다.

-- ─────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────
create table public.stock_brag_profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text
              check (username ~ '^[A-Za-z0-9_가-힣]{2,20}$'),
  avatar_url  text check (avatar_url is null or char_length(avatar_url) <= 500),
  bio         text check (bio is null or char_length(bio) <= 160),
  created_at  timestamptz not null default now()
);
-- 대소문자 무시 중복 금지 (Ant / ant 같은 닉네임 방지)
create unique index stock_brag_profiles_username_lower_idx on public.stock_brag_profiles (lower(username));
comment on column public.stock_brag_profiles.username is '가입 직후엔 null. 프로필 설정 화면에서 정한다.';

-- 회원가입 시 profiles 자동 생성
create or replace function public.stock_brag_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.is_anonymous, false) then return new; end if;
  insert into public.stock_brag_profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger stock_brag_on_auth_user_created
  after insert on auth.users
  for each row execute function public.stock_brag_handle_new_user();

-- 이미 있는 정회원 채워넣기
insert into public.stock_brag_profiles (id)
select id from auth.users where not coalesce(is_anonymous, false)
on conflict (id) do nothing;

-- ─────────────────────────────────────────────
-- stocks (전일 종가, Actions 가 upsert)
-- ─────────────────────────────────────────────
create table public.stock_brag_stocks (
  code         text primary key check (code ~ '^[0-9A-Z]{6}$'),
  name         text not null,
  market       text not null check (market in ('KOSPI', 'KOSDAQ', 'KONEX')),
  close_price  numeric(14, 2) not null check (close_price >= 0),
  price_date   date not null,
  updated_at   timestamptz not null default now()
);
create index stock_brag_stocks_name_idx on public.stock_brag_stocks (name);

-- ─────────────────────────────────────────────
-- trades (자기 입력, 검증 안 함)
-- ─────────────────────────────────────────────
create table public.stock_brag_trades (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.stock_brag_profiles (id) on delete cascade,
  stock_code  text not null references public.stock_brag_stocks (code),
  side        text not null check (side in ('buy', 'sell')),
  quantity    bigint not null check (quantity > 0),
  price       numeric(14, 2) not null check (price > 0),
  traded_at   timestamptz not null default now(),
  memo        text check (memo is null or char_length(memo) <= 300),
  created_at  timestamptz not null default now()
);
create index stock_brag_trades_user_stock_idx on public.stock_brag_trades (user_id, stock_code, traded_at, id);

-- ─────────────────────────────────────────────
-- posts
-- ─────────────────────────────────────────────
create table public.stock_brag_posts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.stock_brag_profiles (id) on delete cascade,
  content     text not null check (char_length(content) between 1 and 2000),
  trade_id    bigint references public.stock_brag_trades (id) on delete set null,
  image_urls  text[] not null default '{}' check (cardinality(image_urls) <= 4),
  created_at  timestamptz not null default now()
);
create index stock_brag_posts_created_idx on public.stock_brag_posts (created_at desc);
create index stock_brag_posts_user_idx on public.stock_brag_posts (user_id, created_at desc);

-- ─────────────────────────────────────────────
-- follows / likes / comments
-- ─────────────────────────────────────────────
create table public.stock_brag_follows (
  follower_id   uuid not null references public.stock_brag_profiles (id) on delete cascade,
  following_id  uuid not null references public.stock_brag_profiles (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);
create index stock_brag_follows_following_idx on public.stock_brag_follows (following_id);

create table public.stock_brag_likes (
  user_id     uuid not null references public.stock_brag_profiles (id) on delete cascade,
  post_id     bigint not null references public.stock_brag_posts (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index stock_brag_likes_post_idx on public.stock_brag_likes (post_id);

create table public.stock_brag_comments (
  id          bigint generated always as identity primary key,
  post_id     bigint not null references public.stock_brag_posts (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.stock_brag_profiles (id) on delete cascade,
  content     text not null check (char_length(content) between 1 and 500),
  created_at  timestamptz not null default now()
);
create index stock_brag_comments_post_idx on public.stock_brag_comments (post_id, created_at);

-- ─────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────
alter table public.stock_brag_profiles enable row level security;
alter table public.stock_brag_stocks   enable row level security;
alter table public.stock_brag_trades   enable row level security;
alter table public.stock_brag_posts    enable row level security;
alter table public.stock_brag_follows  enable row level security;
alter table public.stock_brag_likes    enable row level security;
alter table public.stock_brag_comments enable row level security;

-- 읽기: 모두 공개
create policy "stock_brag_profiles_read" on public.stock_brag_profiles for select using (true);
create policy "stock_brag_stocks_read"   on public.stock_brag_stocks   for select using (true);
create policy "stock_brag_trades_read"   on public.stock_brag_trades   for select using (true);
create policy "stock_brag_posts_read"    on public.stock_brag_posts    for select using (true);
create policy "stock_brag_follows_read"  on public.stock_brag_follows  for select using (true);
create policy "stock_brag_likes_read"    on public.stock_brag_likes    for select using (true);
create policy "stock_brag_comments_read" on public.stock_brag_comments for select using (true);

-- profiles: 본인 행만 수정 (생성은 트리거가 함)
create policy "stock_brag_profiles_update_own" on public.stock_brag_profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- 다른 앱으로 먼저 가입한 회원은 트리거가 안 돌았으므로 앱이 직접 자기 행을 만든다
create policy "stock_brag_profiles_insert_own" on public.stock_brag_profiles for insert to authenticated
  with check (id = (select auth.uid()) and not coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false));

-- trades
create policy "stock_brag_trades_insert_own" on public.stock_brag_trades for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "stock_brag_trades_update_own" on public.stock_brag_trades for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "stock_brag_trades_delete_own" on public.stock_brag_trades for delete to authenticated
  using (user_id = (select auth.uid()));

-- posts: 붙이는 매매도 본인 것이어야 함
create policy "stock_brag_posts_insert_own" on public.stock_brag_posts for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (trade_id is null or exists (
      select 1 from public.stock_brag_trades t where t.id = trade_id and t.user_id = (select auth.uid())))
  );
create policy "stock_brag_posts_update_own" on public.stock_brag_posts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (trade_id is null or exists (
      select 1 from public.stock_brag_trades t where t.id = trade_id and t.user_id = (select auth.uid())))
  );
create policy "stock_brag_posts_delete_own" on public.stock_brag_posts for delete to authenticated
  using (user_id = (select auth.uid()));

-- follows
create policy "stock_brag_follows_insert_own" on public.stock_brag_follows for insert to authenticated
  with check (follower_id = (select auth.uid()));
create policy "stock_brag_follows_delete_own" on public.stock_brag_follows for delete to authenticated
  using (follower_id = (select auth.uid()));

-- likes
create policy "stock_brag_likes_insert_own" on public.stock_brag_likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "stock_brag_likes_delete_own" on public.stock_brag_likes for delete to authenticated
  using (user_id = (select auth.uid()));

-- comments
create policy "stock_brag_comments_insert_own" on public.stock_brag_comments for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "stock_brag_comments_update_own" on public.stock_brag_comments for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "stock_brag_comments_delete_own" on public.stock_brag_comments for delete to authenticated
  using (user_id = (select auth.uid()));

-- 권한 (공유 프로젝트라 개미판 테이블에만 적용)
revoke insert, update, delete on
  public.stock_brag_profiles, public.stock_brag_stocks, public.stock_brag_trades, public.stock_brag_posts,
  public.stock_brag_follows, public.stock_brag_likes, public.stock_brag_comments
  from anon, authenticated;
grant select on
  public.stock_brag_profiles, public.stock_brag_stocks, public.stock_brag_trades, public.stock_brag_posts,
  public.stock_brag_follows, public.stock_brag_likes, public.stock_brag_comments
  to anon, authenticated;
grant insert, update, delete on public.stock_brag_trades, public.stock_brag_posts, public.stock_brag_likes, public.stock_brag_comments to authenticated;
grant insert, delete on public.stock_brag_follows to authenticated;
grant insert (id) on public.stock_brag_profiles to authenticated;
grant update (username, avatar_url, bio) on public.stock_brag_profiles to authenticated;

-- ─────────────────────────────────────────────
-- 보유현황 view (이동평균법)
--   매수: 평단 = (보유수량×평단 + 매수수량×매수가) / (보유수량+매수수량)
--   매도: 수량만 줄고 평단 유지. 0 이하가 되면 0주·평단 0으로 리셋 (초과 매도는 0으로 처리)
-- ─────────────────────────────────────────────
create view public.stock_brag_holdings
with (security_invoker = true) as
with recursive ordered as (
  select
    t.user_id, t.stock_code, t.side, t.quantity::numeric as quantity, t.price::numeric as price,
    row_number() over (partition by t.user_id, t.stock_code order by t.traded_at, t.id) as rn
  from public.stock_brag_trades t
),
running as (
  select
    o.user_id, o.stock_code, o.rn,
    case when o.side = 'buy' then o.quantity else 0::numeric end as qty,
    case when o.side = 'buy' then o.price else 0::numeric end as avg_price
  from ordered o
  where o.rn = 1
  union all
  select
    o.user_id, o.stock_code, o.rn,
    case when o.side = 'buy' then r.qty + o.quantity
         else greatest(r.qty - o.quantity, 0) end,
    case when o.side = 'buy' then (r.qty * r.avg_price + o.quantity * o.price) / (r.qty + o.quantity)
         when r.qty - o.quantity <= 0 then 0::numeric
         else r.avg_price end
  from running r
  join ordered o
    on o.user_id = r.user_id and o.stock_code = r.stock_code and o.rn = r.rn + 1
),
latest as (
  select distinct on (user_id, stock_code) user_id, stock_code, qty, avg_price
  from running
  order by user_id, stock_code, rn desc
)
select
  l.user_id,
  l.stock_code,
  s.name                                   as stock_name,
  s.market,
  l.qty::bigint                            as quantity,
  round(l.avg_price, 2)                    as avg_price,
  s.close_price,
  s.price_date,
  round(l.qty * s.close_price, 0)          as eval_amount,
  round(l.qty * (s.close_price - l.avg_price), 0) as profit,
  case when l.avg_price > 0
       then round((s.close_price - l.avg_price) / l.avg_price * 100, 2) end as return_rate
from latest l
join public.stock_brag_stocks s on s.code = l.stock_code
where l.qty > 0;

grant select on public.stock_brag_holdings to anon, authenticated;

-- ─────────────────────────────────────────────
-- Storage: 아바타 / 글 이미지 (공개 읽기, 본인 폴더에만 쓰기)
--   경로 규칙: stock-brag-avatars|stock-brag-post-images/<user_id>/<파일명>
-- ─────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('stock-brag-avatars', 'stock-brag-avatars', true, 2 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp']),
  ('stock-brag-post-images', 'stock-brag-post-images', true, 5 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "stock_brag_images_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id in ('stock-brag-avatars', 'stock-brag-post-images')
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "stock_brag_images_update_own" on storage.objects for update to authenticated
  using (bucket_id in ('stock-brag-avatars', 'stock-brag-post-images')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "stock_brag_images_delete_own" on storage.objects for delete to authenticated
  using (bucket_id in ('stock-brag-avatars', 'stock-brag-post-images')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
