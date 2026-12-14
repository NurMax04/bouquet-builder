/* ---------- Данные: каталог (локальный JSON или Supabase) и отправка заказов ---------- */

function resolveUrl(path, base) {
  if (!path) return null;
  if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
  return (base || '') + path;
}

function L(obj, lang) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.ru || obj.en || Object.values(obj)[0] || '';
}

function normalizeCatalog(raw, assetsBase) {
  const cat = {
    currency: raw.currency || '₸',
    serviceFee: raw.serviceFee || 0,
    flowers: (raw.flowers || []).map((f) => ({
      ...f,
      group: f.group || 'main',
      render: f.render || 'rose',
      headCm: +f.headCm || 6,
      stemCm: +f.stemCm || 50,
      price: +f.price || 0,
      photo: resolveUrl(f.photo, assetsBase),
      colors: (f.colors && f.colors.length ? f.colors : [{ id: 'default', hex: '#E35D84', name: { ru: 'Стандарт' } }])
        .map((c) => ({ ...c, sprite: resolveUrl(c.sprite, assetsBase), thumb: resolveUrl(c.thumb, assetsBase) })),
    })),
    papers: (raw.papers || []).map((p) => ({ ...p, price: +p.price || 0, img: resolveUrl(p.img, assetsBase) })),
    ribbonImg: resolveUrl(raw.ribbonImg, assetsBase),
    ribbonKnot: raw.ribbonKnot,
    ribbonAspect: raw.ribbonAspect,
    mannequins: raw.mannequins ? Object.fromEntries(Object.entries(raw.mannequins).map(([k, m]) => [k, { ...m, src: resolveUrl(m.src, assetsBase) }])) : null,
    films: (raw.films || []).map((p) => ({ ...p, price: +p.price || 0 })),
    bouquets: (raw.bouquets || []).map((b) => ({ ...b, photo: resolveUrl(b.photo, assetsBase), price: +b.price || 0 })),
  };
  cat.flowerMap = {};
  cat.colorMap = {};
  cat.flowers.forEach((f) => {
    cat.flowerMap[f.id] = f;
    cat.colorMap[f.id] = {};
    f.colors.forEach((c) => (cat.colorMap[f.id][c.id] = c));
  });
  cat.paperMap = {};
  cat.papers.forEach((p) => (cat.paperMap[p.id] = p));
  cat.filmMap = {};
  cat.films.forEach((p) => (cat.filmMap[p.id] = p));
  return cat;
}

/* ---- Supabase (REST, без SDK) ---- */
function sbHeaders(sb) {
  const h = { apikey: sb.anonKey, 'Content-Type': 'application/json' };
  // старый anon-ключ (JWT) идёт и в Authorization; новый sb_publishable_ — только в apikey
  if (/^eyJ/.test(sb.anonKey)) h.Authorization = 'Bearer ' + sb.anonKey;
  return h;
}
async function sbGet(sb, path) {
  const opts = { headers: sbHeaders(sb) };
  // приостановленная база может не отвечать — не ждём дольше 6 секунд
  if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) opts.signal = AbortSignal.timeout(6000);
  const r = await fetch(sb.url.replace(/\/$/, '') + '/rest/v1/' + path, opts);
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
  return r.json();
}
const names = (row, key) => ({ ru: row[key + '_ru'], kk: row[key + '_kk'] || row[key + '_ru'], en: row[key + '_en'] || row[key + '_ru'] });

async function loadFromSupabase(sb) {
  const [flowers, papers, films, bouquets, settings] = await Promise.all([
    sbGet(sb, 'flowers?select=*,flower_colors(*)&active=eq.true&order=sort.asc'),
    sbGet(sb, 'papers?select=*&active=eq.true&order=sort.asc'),
    sbGet(sb, 'films?select=*&active=eq.true&order=sort.asc'),
    sbGet(sb, 'bouquets?select=*,bouquet_items(*)&active=eq.true&order=sort.asc'),
    sbGet(sb, 'shop_settings?select=*').catch(() => []),
  ]);
  const st = {};
  settings.forEach((s) => (st[s.key] = s.value));
  return {
    currency: st.currency || '₸',
    serviceFee: +st.service_fee || 0,
    flowers: flowers.map((f) => ({
      id: f.id, group: f.grp, render: f.render, name: names(f, 'name'), note: names(f, 'note'),
      headCm: f.head_cm, stemCm: f.stem_cm, price: f.price, photo: f.photo_url,
      colors: (f.flower_colors || []).filter((c) => c.active !== false).sort((a, b) => (a.sort || 0) - (b.sort || 0))
        .map((c) => ({ id: c.color_key, hex: c.hex, center: c.center_hex || undefined, sprite: c.sprite_url || null, thumb: c.sprite_url ? c.sprite_url.replace('/sprites/', '/thumbs/') : null, name: names(c, 'name') })),
    })),
    papers: papers.map((p) => ({ id: p.id, texture: p.texture, color: p.color, ribbon: p.ribbon, price: p.price, img: p.texture_url || null, name: names(p, 'name') })),
    ribbonImg: DEFAULT_CATALOG.ribbonImg, ribbonKnot: DEFAULT_CATALOG.ribbonKnot, ribbonAspect: DEFAULT_CATALOG.ribbonAspect, mannequins: DEFAULT_CATALOG.mannequins,
    films: films.map((p) => ({ id: p.id, style: p.style, price: p.price, name: names(p, 'name') })),
    bouquets: bouquets.map((b) => ({
      id: b.id, price: b.price, photo: b.photo_url, paper: b.paper_id, film: b.film_id, name: names(b, 'name'),
      items: (b.bouquet_items || []).map((i) => ({ flower: i.flower_id, color: i.color_key, qty: i.qty })),
    })),
  };
}

async function loadCatalog(config) {
  let raw;
  if (config.catalog) raw = config.catalog;
  else if (config.supabase && config.supabase.url && config.supabase.anonKey) {
    try {
      raw = await loadFromSupabase(config.supabase);
      if (!raw.flowers.length) throw new Error('empty catalog');
    } catch (e) {
      console.warn('BouquetBuilder: база недоступна, показан встроенный каталог.', e);
      raw = DEFAULT_CATALOG;
    }
  }
  else if (config.catalogUrl) {
    const r = await fetch(config.catalogUrl);
    if (!r.ok) throw new Error('catalog ' + r.status);
    raw = await r.json();
  } else raw = DEFAULT_CATALOG;
  const cat = normalizeCatalog(raw, config.assetsBase);
  if (config.currency) cat.currency = config.currency;
  if (config.serviceFee != null) cat.serviceFee = config.serviceFee;
  return cat;
}

async function submitOrder(config, order, hostEl) {
  const result = { saved: false, id: null };
  if (config.supabase && config.supabase.url && config.supabase.anonKey) {
    const sb = config.supabase;
    const row = {
      customer_name: order.customer.name,
      phone: order.customer.phone,
      delivery_type: order.customer.delivery,
      address: order.customer.address || null,
      delivery_at: order.customer.date || null,
      card_text: order.customer.card || null,
      comment: order.customer.comment || null,
      items: order.items,
      paper_id: order.paper ? order.paper.id : null,
      film_id: order.film ? order.film.id : null,
      catalog_bouquet_id: order.catalogBouquetId || null,
      total: order.total,
      meta: { dims: order.dims, preview: order.person, lang: order.lang, source: location.href },
    };
    const r = await fetch(sb.url.replace(/\/$/, '') + '/rest/v1/orders', {
      method: 'POST',
      headers: { ...sbHeaders(sb), Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
    result.saved = true;
  }
  if (config.orderEndpoint) {
    const r = await fetch(config.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
    if (!r.ok) throw new Error('Order endpoint ' + r.status);
    result.saved = true;
  }
  if (typeof config.onOrder === 'function') {
    await config.onOrder(order);
    result.saved = true;
  }
  if (hostEl) hostEl.dispatchEvent(new CustomEvent('bouquet:order', { detail: order, bubbles: true }));
  return result;
}
