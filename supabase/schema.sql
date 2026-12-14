-- =====================================================================
--  Конструктор букетов — схема базы для Supabase (Postgres)
--  Как применить: Supabase → SQL Editor → вставить этот файл → Run.
--  Затем выполнить supabase/seed.sql (каталог: 20 цветов, бумага, плёнки, букеты).
-- =====================================================================

create extension if not exists pgcrypto;

-- Цветы
create table if not exists flowers (
  id        text primary key,                       -- 'rose', 'peony'...
  grp       text not null default 'main' check (grp in ('main', 'accent', 'filler')),
  render    text not null default 'rose',           -- какой рисунок использовать в эскизе
  name_ru   text not null,
  name_kk   text,
  name_en   text,                                   -- для промпта нейросети
  note_ru   text,
  note_kk   text,
  head_cm   numeric not null default 6 check (head_cm > 0),
  stem_cm   numeric not null default 50 check (stem_cm > 0),
  price     integer not null default 0 check (price >= 0),
  photo_url text,
  sort      integer not null default 0,
  active    boolean not null default true
);

-- Оттенки цветов
create table if not exists flower_colors (
  id         bigint generated always as identity primary key,
  flower_id  text not null references flowers(id) on delete cascade,
  color_key  text not null,                         -- 'red', 'white'...
  name_ru    text not null,
  name_kk    text,
  name_en    text,
  hex        text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  center_hex text,
  sprite_url text,                                  -- фото бутона на прозрачном фоне (для эскиза)
  sort       integer not null default 0,
  active     boolean not null default true,
  unique (flower_id, color_key)
);

-- Бумага
create table if not exists papers (
  id      text primary key,
  name_ru text not null,
  name_kk text,
  name_en text,
  texture text not null default 'matte' check (texture in ('matte', 'kraft', 'newspaper')),
  color   text not null,
  ribbon  text not null default '#E9E2D6',
  texture_url text,                                 -- фото-текстура бумаги
  price   integer not null default 0 check (price >= 0),
  sort    integer not null default 0,
  active  boolean not null default true
);

-- Плёнка
create table if not exists films (
  id      text primary key,
  name_ru text not null,
  name_kk text,
  name_en text,
  style   text not null default 'clear' check (style in ('clear', 'frosted', 'holo')),
  price   integer not null default 0 check (price >= 0),
  sort    integer not null default 0,
  active  boolean not null default true
);

-- Готовые букеты каталога (с ними сравнивается собранный клиентом состав)
create table if not exists bouquets (
  id        text primary key,
  name_ru   text not null,
  name_kk   text,
  price     integer not null check (price >= 0),
  photo_url text,
  paper_id  text references papers(id),
  film_id   text references films(id),
  sort      integer not null default 0,
  active    boolean not null default true
);

create table if not exists bouquet_items (
  bouquet_id text not null references bouquets(id) on delete cascade,
  flower_id  text not null references flowers(id),
  color_key  text not null,
  qty        integer not null check (qty > 0),
  primary key (bouquet_id, flower_id, color_key)
);

-- Настройки магазина: currency, service_fee
create table if not exists shop_settings (
  key   text primary key,
  value text
);

-- Заказы
create table if not exists orders (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  status             text not null default 'new' check (status in ('new', 'confirmed', 'in_work', 'delivered', 'cancelled')),
  customer_name      text not null check (char_length(customer_name) between 1 and 120),
  phone              text not null check (char_length(phone) between 6 and 40),
  delivery_type      text check (delivery_type in ('deliver', 'pickup')),
  address            text check (char_length(address) <= 400),
  delivery_at        text check (char_length(delivery_at) <= 40),
  card_text          text check (char_length(card_text) <= 1000),
  comment            text check (char_length(comment) <= 1000),
  items              jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 50),
  paper_id           text,
  film_id            text,
  catalog_bouquet_id text,
  total              integer not null default 0,
  meta               jsonb
);
create index if not exists orders_created_idx on orders (created_at desc);

-- Цена заказа пересчитывается на сервере по ценам из базы:
-- клиент не может прислать свою сумму. Цена каталога применяется только если состав совпадает.
create or replace function orders_set_total() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  s integer := 0;
  it jsonb;
  fee integer := 0;
  key_client text;
  key_catalog text;
  b record;
begin
  for it in select * from jsonb_array_elements(new.items) loop
    s := s + coalesce((select price from flowers where id = it->>'flower'), 0)
           * greatest(0, least(999, coalesce((it->>'qty')::int, 0)));
  end loop;
  s := s + coalesce((select price from papers where id = new.paper_id), 0)
         + coalesce((select price from films where id = new.film_id), 0);
  select coalesce(nullif(value, '')::int, 0) into fee from shop_settings where key = 'service_fee';
  if s > 0 then s := s + coalesce(fee, 0); end if;

  if new.catalog_bouquet_id is not null then
    select * into b from bouquets where id = new.catalog_bouquet_id and active;
    select string_agg(e->>'flower' || ':' || (e->>'color') || ':' || (e->>'qty'), '|' order by e->>'flower', e->>'color')
      into key_client from jsonb_array_elements(new.items) e;
    select string_agg(flower_id || ':' || color_key || ':' || qty, '|' order by flower_id, color_key)
      into key_catalog from bouquet_items where bouquet_id = new.catalog_bouquet_id;
    if b.id is not null and key_client = key_catalog
       and coalesce(b.paper_id, '') = coalesce(new.paper_id, '')
       and coalesce(b.film_id, '') = coalesce(new.film_id, '') then
      s := b.price;
    else
      new.catalog_bouquet_id := null;
    end if;
  end if;

  new.meta := coalesce(new.meta, '{}'::jsonb) || jsonb_build_object('client_total', new.total);
  new.total := s;
  new.status := 'new';
  new.created_at := now();
  return new;
end $$;

drop trigger if exists orders_set_total_trg on orders;
create trigger orders_set_total_trg before insert on orders
  for each row execute function orders_set_total();

-- ------------------------- Защита от спама -------------------------
-- Лимиты: 3 заказа с одного телефона и 10 с одного адреса за 10 минут, 200 в сутки всего.
-- Числа можно поднять, если настоящих заказов станет больше.
alter table orders add column if not exists ip_hash text;

alter table orders drop constraint if exists orders_size_limit;
alter table orders add constraint orders_size_limit check (
  pg_column_size(items) <= 8000
  and pg_column_size(meta) <= 4000
  and char_length(coalesce(paper_id, '') || coalesce(film_id, '') || coalesce(catalog_bouquet_id, '')) <= 200
) not valid;

create or replace function orders_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  ip text := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1));
  digits text := regexp_replace(new.phone, '[^0-9]', '', 'g');
  since timestamptz := now() - interval '10 minutes';
begin
  perform pg_advisory_xact_lock(hashtext('orders_guard'));
  new.ip_hash := case when ip <> '' then md5(ip) end;
  if length(digits) < 6 then
    raise exception 'bad_phone';
  end if;
  if (select count(*) from orders where created_at > since and regexp_replace(phone, '[^0-9]', '', 'g') = digits) >= 3
     or (select count(*) from orders where created_at > since and ip_hash = new.ip_hash) >= 10
     or (select count(*) from orders where created_at > now() - interval '1 day') >= 200 then
    raise exception 'too_many_orders';
  end if;
  return new;
end $$;

-- имя триггера идёт по алфавиту раньше orders_set_total_trg
drop trigger if exists orders_guard_trg on orders;
create trigger orders_guard_trg before insert on orders
  for each row execute function orders_guard();

-- ------------------------- Доступ (RLS) -------------------------
-- Каталог читают все (только активные позиции). Заказ можно создать, но не прочитать:
-- заказы видит только магазин в панели Supabase (Table Editor → orders).
alter table flowers       enable row level security;
alter table flower_colors enable row level security;
alter table papers        enable row level security;
alter table films         enable row level security;
alter table bouquets      enable row level security;
alter table bouquet_items enable row level security;
alter table shop_settings enable row level security;
alter table orders        enable row level security;

drop policy if exists "read flowers" on flowers;
create policy "read flowers" on flowers for select to anon, authenticated using (active);
drop policy if exists "read colors" on flower_colors;
create policy "read colors" on flower_colors for select to anon, authenticated using (active);
drop policy if exists "read papers" on papers;
create policy "read papers" on papers for select to anon, authenticated using (active);
drop policy if exists "read films" on films;
create policy "read films" on films for select to anon, authenticated using (active);
drop policy if exists "read bouquets" on bouquets;
create policy "read bouquets" on bouquets for select to anon, authenticated using (active);
drop policy if exists "read bouquet items" on bouquet_items;
create policy "read bouquet items" on bouquet_items for select to anon, authenticated using (true);
drop policy if exists "read settings" on shop_settings;
create policy "read settings" on shop_settings for select to anon, authenticated using (true);
drop policy if exists "create order" on orders;
create policy "create order" on orders for insert to anon, authenticated with check (true);

-- Явные права для Data API (если в проекте выключено «Grant API access automatically»)
grant usage on schema public to anon, authenticated;
grant select on flowers, flower_colors, papers, films, bouquets, bouquet_items, shop_settings
  to anon, authenticated;
grant insert on orders to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Хранилище для фото (Storage → bucket 'bouquet'), публичное чтение:
insert into storage.buckets (id, name, public) values ('bouquet', 'bouquet', true)
  on conflict (id) do nothing;

-- Для уже созданной базы (миграция):
alter table flower_colors add column if not exists sprite_url text;
alter table papers add column if not exists texture_url text;
