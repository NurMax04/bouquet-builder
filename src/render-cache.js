/* ---------- Кэш отрисовки ----------
 * Тяжёлый SVG (100+ фото-бутонов с тенями) один раз превращается в обычную картинку
 * (SVG со встроенными фото -> Blob URL). На телефоне это рисуется мгновенно и не мигает:
 * новая картинка подставляется только когда полностью готова.
 * Каждое фото встраивается в картинку ОДИН раз (<symbol>), бутоны ссылаются на него через <use>.
 */
const RC = {
  data: new Map(), // url фото -> Promise<{uri, w, h}>
  jobs: new Map(), // ключ -> Promise<url>
  ready: new Map(), // ключ -> url (LRU)
  meta: new Map(), // ключ -> любые данные (размеры и т. п.)
  failed: false, // если фото нельзя встроить (CORS) — рисуем SVG прямо в DOM, как раньше
  limit: 60,
};

function rcAsset(url) {
  if (!RC.data.has(url)) {
    RC.data.set(url, fetch(url, { mode: 'cors' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
      .then((b) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); }))
      .then((uri) => new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ uri, w: im.naturalWidth || 100, h: im.naturalHeight || 100 });
        im.onerror = () => res({ uri, w: 100, h: 100 });
        im.src = uri;
      })));
  }
  return RC.data.get(url);
}

const RC_IMG = /<image\b([^>]*?)\/>/g;
function rcAttr(attrs, name) {
  const m = attrs.match(new RegExp('\\s' + name + '="([^"]*)"'));
  return m ? m[1] : null;
}

async function rcInline(svg) {
  const urls = new Set();
  svg.replace(RC_IMG, (m, a) => { const h = rcAttr(a, 'href'); if (h && !h.startsWith('data:')) urls.add(h); return m; });
  const assets = {};
  await Promise.all([...urls].map(async (u) => { assets[u] = await rcAsset(u.replace(/&amp;/g, '&')); }));
  const syms = new Map();
  let defs = '';
  const out = svg.replace(RC_IMG, (m, a) => {
    const href = rcAttr(a, 'href');
    const as = href && assets[href];
    if (!as) return m;
    const par = rcAttr(a, 'preserveAspectRatio') || 'xMidYMid meet';
    const sk = href + '|' + par;
    if (!syms.has(sk)) {
      const id = 'rcs' + syms.size;
      syms.set(sk, id);
      defs += `<symbol id="${id}" viewBox="0 0 ${as.w} ${as.h}" preserveAspectRatio="${par}"><image width="${as.w}" height="${as.h}" href="${as.uri}"/></symbol>`;
    }
    const rest = a.replace(/\s(href|preserveAspectRatio)="[^"]*"/g, '');
    return `<use href="#${syms.get(sk)}"${rest}/>`;
  });
  return out.replace(/<svg\b([^>]*)>/, (m) => `${m}<defs>${defs}</defs>`);
}

function rcTouch(key, url) {
  RC.ready.delete(key);
  RC.ready.set(key, url);
  while (RC.ready.size > RC.limit) {
    const [k, u] = RC.ready.entries().next().value;
    RC.ready.delete(k); RC.jobs.delete(k); RC.meta.delete(k);
    try { URL.revokeObjectURL(u); } catch (e) { /* */ }
  }
}

/* key -> Promise<url>. build() возвращает строку SVG. */
function rcGet(key, build) {
  if (RC.ready.has(key)) { const u = RC.ready.get(key); rcTouch(key, u); return Promise.resolve(u); }
  if (RC.jobs.has(key)) return RC.jobs.get(key);
  const job = (async () => {
    let svg = build();
    if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    svg = await rcInline(svg);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const im = new Image();
    im.src = url;
    try { await im.decode(); } catch (e) { /* покажем как есть */ }
    rcTouch(key, url);
    return url;
  })();
  job.catch((e) => { RC.failed = true; RC.jobs.delete(key); console.warn('BouquetBuilder: рисую без кэша —', e && e.message); });
  RC.jobs.set(key, job);
  return job;
}

function rcSync(key) { return RC.ready.get(key) || null; }

/* Небольшие вычисления (размеры), которые нужны сразу, — запоминаем по ключу */
function rcMemo(key, fn) {
  if (RC.meta.size > 400) RC.meta.clear();
  if (!RC.meta.has(key)) RC.meta.set(key, fn());
  return RC.meta.get(key);
}
