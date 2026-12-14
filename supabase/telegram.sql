-- =====================================================================
--  Уведомление флористу в Telegram о новом заказе.
--  1) Выполните этот файл в SQL Editor.
--  2) В Telegram создайте бота у @BotFather и скопируйте токен.
--  3) Supabase → Integrations → Vault → New secret:
--     имя telegram_bot_token, значение — токен.
--  4) Напишите своему боту /start (или добавьте его в группу и напишите там /start@имя_бота).
--  5) SQL Editor:  select private.telegram_connect();
--  Отключить:      delete from private.telegram;
-- =====================================================================
create extension if not exists pg_net;
create extension if not exists http with schema extensions;

-- схема private не отдаётся через API: сайт и посторонние её не видят
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.telegram (
  id      boolean primary key default true check (id),
  chat_id bigint not null
);

create or replace function private.telegram_token() returns text
language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'telegram_bot_token' limit 1
$$;

create or replace function private.order_message(o public.orders) returns text
language plpgsql security definer set search_path = public as $$
declare
  items_text text;
begin
  select string_agg(
           '• ' || coalesce(f.name_ru, e.it->>'flower')
           || coalesce(', ' || lower(c.name_ru), '')
           || ' × ' || coalesce(e.it->>'qty', '?'), E'\n' order by e.n)
    into items_text
    from jsonb_array_elements(o.items) with ordinality e(it, n)
    left join flowers f on f.id = e.it->>'flower'
    left join flower_colors c on c.flower_id = e.it->>'flower' and c.color_key = e.it->>'color';

  return left(concat_ws(E'\n',
    '🌷 Новый заказ',
    '',
    items_text,
    'Бумага: ' || (select name_ru from papers where id = o.paper_id),
    'Плёнка: ' || (select name_ru from films where id = o.film_id),
    'Готовый букет: ' || (select name_ru from bouquets where id = o.catalog_bouquet_id),
    '',
    'Сумма: ' || o.total || ' ₸',
    'Имя: ' || o.customer_name,
    'Телефон: ' || o.phone,
    case o.delivery_type when 'pickup' then 'Самовывоз' else 'Доставка: ' || coalesce(o.address, '—') end,
    'Когда: ' || replace(nullif(o.delivery_at, ''), 'T', ' '),
    'Открытка: ' || nullif(o.card_text, ''),
    'Комментарий: ' || nullif(o.comment, '')
  ), 4000);
end $$;

create or replace function private.orders_notify() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  token text;
  chat bigint;
begin
  begin
    token := private.telegram_token();
    select chat_id into chat from private.telegram;
    if token is not null and chat is not null then
      perform net.http_post(
        url  := 'https://api.telegram.org/bot' || token || '/sendMessage',
        body := jsonb_build_object('chat_id', chat, 'text', private.order_message(new)));
    end if;
  exception when others then
    -- сбой уведомления не должен отменять заказ
    raise warning 'telegram notify failed: %', sqlstate;
  end;
  return new;
end $$;

drop trigger if exists orders_notify_trg on public.orders;
create trigger orders_notify_trg after insert on public.orders
  for each row execute function private.orders_notify();

-- Запоминает чат, где боту написали последним, и шлёт туда проверочное сообщение
create or replace function private.telegram_connect() returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  token text := private.telegram_token();
  res jsonb;
  chat bigint;
begin
  if token is null then return 'Нет секрета telegram_bot_token в Vault'; end if;
  begin
    select content::jsonb into res from http_get('https://api.telegram.org/bot' || token || '/getUpdates');
  exception when others then
    return 'Telegram не ответил, попробуйте ещё раз';
  end;
  if not coalesce((res->>'ok')::boolean, false) then
    return 'Telegram отклонил токен: ' || coalesce(res->>'description', '?');
  end if;
  select coalesce(u->'message'->'chat'->>'id', u->'my_chat_member'->'chat'->>'id')::bigint into chat
    from jsonb_array_elements(res->'result') with ordinality t(u, n)
    where coalesce(u->'message'->'chat'->>'id', u->'my_chat_member'->'chat'->>'id') is not null
    order by n desc limit 1;
  if chat is null then return 'Сначала напишите боту /start, потом повторите'; end if;
  insert into private.telegram (id, chat_id) values (true, chat)
    on conflict (id) do update set chat_id = excluded.chat_id;
  perform net.http_post(
    url  := 'https://api.telegram.org/bot' || token || '/sendMessage',
    body := jsonb_build_object('chat_id', chat, 'text', '✅ Уведомления о заказах подключены'));
  return 'Готово: проверьте Telegram';
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
