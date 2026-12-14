/* ---------- Интерфейс конструктора ---------- */

const PRESETS_MAIN = [1, 3, 5, 7, 9, 11, 15, 25, 51, 101];
const PRESETS_SMALL = [1, 2, 3, 5, 7];
const DEFAULT_HEIGHT = { f: 165, m: 178 };

class BouquetApp {
  constructor(host, config) {
    this.host = host;
    this.config = config;
    this.root = config.shadow === false ? host : host.shadowRoot || host.attachShadow({ mode: 'open' });
    this.storeKey = 'bouquet-builder:' + (config.storageKey || location.host || 'local');
    const saved = config.persist === false ? null : this.load();
    this.state = {
      step: 0,
      lang: config.lang || 'ru',
      filter: 'all',
      items: [],
      paper: null,
      film: null,
      pick: {},
      catalogId: null,
      person: { gender: 'f', height: 165, build: 'regular', pose: 'front' },
      customer: { name: '', phone: '', delivery: 'deliver', address: '', date: '', card: '', comment: '' },
      errors: {},
      order: null, // {status, msg, data}
      ai: null, // {status, url, msg}
      ...(saved || {}),
    };
    if (saved && saved.step > 3) this.state.step = 3;
    this.state.order = null;
    this.state.ai = null;
    this.state.errors = {};
  }

  /* ---- хранение ---- */
  load() {
    try { return JSON.parse(localStorage.getItem(this.storeKey) || 'null'); } catch (e) { return null; }
  }
  save() {
    if (this.config.persist === false) return;
    const { items, paper, film, person, lang, step, pick, catalogId } = this.state;
    try { localStorage.setItem(this.storeKey, JSON.stringify({ items, paper, film, person, lang, step, pick, catalogId })); } catch (e) { /* приватный режим */ }
  }

  t(key, vars) { return tr(this.state.lang, key, vars); }
  L(obj) { return L(obj, this.state.lang); }
  money(n) { return fmtMoney(n, this.cat ? this.cat.currency : '₸'); }
  get sel() { return { items: cleanItems(this.state.items), paper: this.state.paper, film: this.state.film }; }

  /* ---- запуск ---- */
  async init() {
    const style = document.createElement('style');
    style.textContent = CSS + (this.config.css || '');
    this.root.innerHTML = '';
    this.root.appendChild(style);
    this.el = document.createElement('div');
    this.el.className = 'bb';
    const th = this.config.theme || {};
    Object.keys(th).forEach((k) => this.el.style.setProperty('--bb-' + k, th[k]));
    this.root.appendChild(this.el);
    this.el.innerHTML = `<div class="bb-loading">${esc(this.t('loading'))}</div>`;
    try {
      this.cat = await loadCatalog(this.config);
    } catch (e) {
      this.el.innerHTML = `<div class="bb-loading">${esc(this.t('loadError', { msg: e.message }))}</div>`;
      return;
    }
    // убрать из сохранённого состава то, чего больше нет в каталоге
    this.state.items = this.state.items.filter((i) => this.cat.flowerMap[i.flower] && this.cat.colorMap[i.flower][i.color]);
    if (this.state.paper && !this.cat.paperMap[this.state.paper]) this.state.paper = null;
    if (this.state.film && !this.cat.filmMap[this.state.film]) this.state.film = null;
    if (!saved(this)) {
      this.state.paper = this.cat.papers[0] ? this.cat.papers[0].id : null;
      this.state.film = this.cat.films[0] ? this.cat.films[0].id : null;
    }
    if (!this.state.items.length) this.state.step = 0;
    this.el.innerHTML = `<header class="bb-head" data-r="head"></header><main class="bb-main"><section class="bb-panel" data-r="panel" aria-live="off"></section><aside class="bb-stage" data-r="stage"></aside></main><div class="bb-bar" data-r="bar"></div><div class="bb-foot" data-r="foot"></div>`;
    this.regions = {};
    this.el.querySelectorAll('[data-r]').forEach((n) => (this.regions[n.dataset.r] = n));
    this.el.addEventListener('click', (e) => this.onClick(e));
    this.el.addEventListener('input', (e) => this.onInput(e));
    this.el.addEventListener('change', (e) => this.onChange(e));
    this.el.addEventListener('submit', (e) => this.onSubmit(e));
    this.render();
    function saved(app) { return !!app.load(); }
  }

  /* ---- обновление ---- */
  set(patch, regions) {
    Object.assign(this.state, patch);
    this.save();
    this.render(regions);
  }

  render(regions) {
    const all = !regions;
    const want = (r) => all || regions.indexOf(r) >= 0;
    const fk = this.root.activeElement && this.root.activeElement.getAttribute && this.root.activeElement.getAttribute('data-fk');
    this.el.setAttribute('lang', this.state.lang === 'kk' ? 'kk' : 'ru');
    this.el.setAttribute('data-step', this.state.step);
    if (want('head')) {
      this.regions.head.innerHTML = this.renderHead();
      const ol = this.regions.head.querySelector('.bb-steps ol');
      const cur = ol && ol.querySelector('[aria-current="step"]');
      if (cur && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = cur.parentNode.offsetLeft - ol.clientWidth / 2 + cur.offsetWidth / 2;
    }
    if (want('panel')) this.regions.panel.innerHTML = this.renderPanel();
    const prev = (sel) => { const i = this.el.querySelector(sel); return i ? i.getAttribute('src') : null; };
    this._prevMain = prev('img.bb-main'); this._prevMini = prev('img.bb-mini'); this._prevTry = prev('img.bb-try');
    if (want('stage')) this.regions.stage.innerHTML = this.renderStage();
    if (want('bar')) this.regions.bar.innerHTML = this.renderBar();
    if (want('foot')) this.regions.foot.innerHTML = this.renderFoot();
    if (fk) {
      const n = this.el.querySelector(`[data-fk="${fk}"]`);
      if (n) n.focus({ preventScroll: true });
    }
  }

  canGo(step) { return step === 0 || cleanItems(this.state.items).length > 0; }

  goStep(n) {
    if (!this.canGo(n)) return;
    this.set({ step: n, errors: {} });
    const top = this.el.getBoundingClientRect().top;
    if (top < 0) this.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---- состав ---- */
  qtyOf(f, c) {
    const it = this.state.items.find((i) => i.flower === f && i.color === c);
    return it ? it.qty : 0;
  }
  setQty(f, c, q) {
    q = clamp(Math.round(q), 0, 999);
    let items = this.state.items.slice();
    const idx = items.findIndex((i) => i.flower === f && i.color === c);
    if (idx >= 0) items[idx] = { ...items[idx], qty: q };
    else if (q > 0) items.push({ flower: f, color: c, qty: q });
    items = items.filter((i) => i.qty > 0);
    this.state.ai = null;
    Object.assign(this.state, { items, catalogId: null });
    this.save();
    this.keepFocus(() => {
      if (this.state.step === 0) this.patchFlower(f); else this.render(['panel']);
      this.render(['head', 'stage', 'bar']);
    });
  }
  pulse() {}
  pickColor(f) {
    const p = this.state.pick[f];
    const fl = this.cat.flowerMap[f];
    if (p && this.cat.colorMap[f][p]) return p;
    const inB = this.state.items.find((i) => i.flower === f);
    return inB ? inB.color : fl.colors[0].id;
  }
  flowerLabel(f, c) {
    const fl = this.cat.flowerMap[f];
    const col = this.cat.colorMap[f][c];
    return fl.colors.length > 1 ? `${this.L(fl.name)}, ${this.L(col.name).toLowerCase()}` : this.L(fl.name);
  }

  /* ---- отрисовка в картинку (кэш) ---- */
  bqKey(sel) { return 'b|' + compKey(sel.items) + '|' + (sel.paper || '') + '|' + (sel.film || ''); }
  personKey(p) { return [p.gender, p.height, p.build].join('|'); }
  /* <img>, которая получит готовую картинку, как только она отрисуется. placeholder — что показывать пока */
  rimg(key, build, cls, placeholder, fallback) {
    if (RC.failed) return fallback ? fallback() : build();
    const u = rcSync(key);
    if (!u) rcGet(key, build).then((url) => this.fillImg(key, url)).catch(() => this.render());
    const src = u || placeholder;
    return `<img class="bb-r ${cls || ''}" data-rk="${esc(key)}" alt="" decoding="async"${src ? ` src="${src}"` : ''}>`;
  }
  fillImg(key, url) {
    if (!this.el) return;
    this.el.querySelectorAll('img[data-rk]').forEach((i) => { if (i.dataset.rk === key && i.getAttribute('src') !== url) i.src = url; });
  }
  bouquetImg(sel, cls, placeholder, opts) {
    const key = this.bqKey(sel) + (opts && opts.mini ? '|mini' : '');
    return this.rimg(key, () => bouquetSVG(sel, this.cat, { pad: opts && opts.mini ? 1 : 4, noShadow: !!(opts && opts.mini) }).svg, cls, placeholder,
      () => bouquetSVG(sel, this.cat, { pad: opts && opts.mini ? 1 : 4, noShadow: !!(opts && opts.mini) }).svg);
  }
  dimsOf(sel) { return rcMemo('d|' + this.bqKey(sel), () => buildBouquet(sel, this.cat, 'd').dims); }
  /* Точечное обновление строки цветка — без перерисовки всего списка (фото не мигают) */
  patchFlower(fid) {
    const li = this.regions.panel.querySelector(`li[data-row="${fid}"]`);
    if (!li || this.state.step !== 0) { this.render(['panel']); return; }
    const tmp = document.createElement('ul');
    tmp.innerHTML = this.flowerRow(this.cat.flowerMap[fid]);
    const nli = tmp.firstElementChild;
    const op = li.querySelector('.bb-photo'), np = nli.querySelector('.bb-photo');
    if (op && np && op.getAttribute('src') === np.getAttribute('src')) np.replaceWith(op);
    li.replaceWith(nli);
    const fl = this.regions.panel.querySelector('.bb-filters');
    if (fl) fl.outerHTML = this.filtersHTML();
  }
  keepFocus(fn) {
    const fk = this.root.activeElement && this.root.activeElement.getAttribute && this.root.activeElement.getAttribute('data-fk');
    fn();
    if (fk) { const n = this.el.querySelector(`[data-fk="${fk}"]`); if (n) n.focus({ preventScroll: true }); }
  }

  /* ---- события ---- */
  onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b || !this.el.contains(b) || b.disabled) return;
    const d = b.dataset;
    // Басылған батырма экранда сол орнында қалуы керек (iPhone Safari бетті өзі ұстамайды)
    const keep = ['step', 'next', 'prev', 'clear', 'take', 'choose', 'new', 'lang'].indexOf(d.act) < 0 && d.fk;
    const top0 = keep ? b.getBoundingClientRect().top : 0;
    this.handleAct(d);
    if (keep) {
      const fix = () => {
        const n = this.el.querySelector(`[data-fk="${d.fk}"]`);
        if (!n) return;
        const dy = n.getBoundingClientRect().top - top0;
        if (Math.abs(dy) > 1) window.scrollBy(0, dy);
      };
      fix();
      requestAnimationFrame(fix);
    }
  }
  handleAct(d) {
    switch (d.act) {
      case 'step': this.goStep(+d.n); break;
      case 'next': this.goStep(this.state.step + 1); break;
      case 'prev': this.goStep(this.state.step - 1); break;
      case 'lang': this.set({ lang: d.v }); break;
      case 'filter': this.set({ filter: d.v }, ['panel']); break;
      case 'color': this.state.pick = { ...this.state.pick, [d.f]: d.c }; this.save(); this.keepFocus(() => this.patchFlower(d.f)); break;
      case 'inc': this.setQty(d.f, d.c, this.qtyOf(d.f, d.c) + 1); break;
      case 'dec': this.setQty(d.f, d.c, this.qtyOf(d.f, d.c) - 1); break;
      case 'preset': this.setQty(d.f, d.c, +d.q); break;
      case 'remove': this.setQty(d.f, d.c, 0); break;
      case 'clear': this.state.ai = null; this.set({ items: [], catalogId: null, step: 0 }); break;
      case 'odd': {
        const main = cleanItems(this.state.items).filter((i) => this.cat.flowerMap[i.flower].group !== 'filler').sort((a, b2) => b2.qty - a.qty)[0];
        if (main) this.setQty(main.flower, main.color, main.qty + 1);
        break;
      }
      case 'paper': this.state.ai = null; this.set({ paper: d.v || null, catalogId: null }, ['panel', 'stage', 'bar']); this.pulse(); break;
      case 'film': this.state.ai = null; this.set({ film: d.v || null, catalogId: null }, ['panel', 'stage', 'bar']); this.pulse(); break;
      case 'take': {
        const bq = this.cat.bouquets.find((x) => x.id === d.id);
        if (bq) { this.state.ai = null; this.set({ items: bq.items.map((i) => ({ ...i })), paper: bq.paper || null, film: bq.film || null, catalogId: null }); }
        break;
      }
      case 'choose': this.set({ catalogId: d.id, step: 3 }); break;
      case 'gender': this.set({ person: { ...this.state.person, gender: d.v, height: DEFAULT_HEIGHT[d.v] } }, ['panel', 'stage']); break;
      case 'build': this.set({ person: { ...this.state.person, build: d.v } }, ['panel', 'stage']); break;
      case 'pose': this.set({ person: { ...this.state.person, pose: d.v } }, ['panel', 'stage']); break;
      case 'ai': this.runAI(); break;
      case 'deliv': this.state.customer.delivery = d.v; this.render(['panel']); break;
      case 'wa': this.openWhatsApp(); break;
      case 'new': this.state.order = null; this.state.ai = null; this.set({ items: [], catalogId: null, step: 0 }); break;
      default: break;
    }
  }
  onInput(e) {
    const n = e.target;
    if (n.name === 'height') {
      this.state.person.height = +n.value;
      const out = this.el.querySelector('[data-out="height"]');
      if (out) out.innerHTML = `${n.value}<small>${esc(this.t('cm'))}</small>`;
      clearTimeout(this._hT);
      this._hT = setTimeout(() => this.render(['stage']), 90);
    } else if (n.form && n.form.dataset.form === 'order' && n.name in this.state.customer) {
      this.state.customer[n.name] = n.value;
      if (this.state.errors[n.name]) { delete this.state.errors[n.name]; n.removeAttribute('aria-invalid'); }
    }
  }
  onChange(e) {
    if (e.target.name === 'height') { this.save(); this.render(['panel', 'stage']); }
  }
  onSubmit(e) {
    if (!e.target.dataset || e.target.dataset.form !== 'order') return;
    e.preventDefault();
    this.sendOrder();
  }

  /* ---- нейросеть ---- */
  async runAI() {
    const dims = buildBouquet(this.sel, this.cat, 'ai').dims;
    this.state.ai = { status: 'busy' };
    this.render(['panel']);
    try {
      const url = await generateAIImage(this.config, this.sel, this.cat, dims);
      this.state.ai = { status: 'done', url };
    } catch (err) {
      this.state.ai = { status: 'error', msg: err.message };
    }
    this.render(['panel']);
  }

  /* ---- заказ ---- */
  buildOrder() {
    const sel = this.sel, cat = this.cat, lang = this.state.lang;
    const price = priceOf(sel, cat);
    const bq = this.state.catalogId ? cat.bouquets.find((b) => b.id === this.state.catalogId) : null;
    const paper = sel.paper ? cat.paperMap[sel.paper] : null;
    const film = sel.film ? cat.filmMap[sel.film] : null;
    return {
      id: 'BB-' + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      lang,
      items: price.lines.map((l) => ({
        flower: l.flower, color: l.color, qty: l.qty, unitPrice: l.unit, sum: l.sum,
        name: L(cat.flowerMap[l.flower].name, lang), colorName: L(cat.colorMap[l.flower][l.color].name, lang),
      })),
      paper: paper ? { id: paper.id, name: L(paper.name, lang), price: paper.price } : null,
      film: film ? { id: film.id, name: L(film.name, lang), price: film.price } : null,
      catalogBouquetId: bq ? bq.id : null,
      catalogBouquetName: bq ? L(bq.name, lang) : null,
      price: { flowers: price.flowers, wrap: price.wrap, service: price.service, composed: price.total },
      total: bq ? bq.price : price.total,
      currency: cat.currency,
      dims: buildBouquet(sel, cat, 'o').dims,
      person: { ...this.state.person },
      customer: { ...this.state.customer },
    };
  }
  validate() {
    const c = this.state.customer, er = {};
    if (!c.name.trim()) er.name = this.t('needName');
    if (c.phone.replace(/\D/g, '').length < 10) er.phone = this.t('needPhone');
    if (c.delivery === 'deliver' && !c.address.trim()) er.address = this.t('needAddress');
    return er;
  }
  async sendOrder() {
    const er = this.validate();
    if (!cleanItems(this.state.items).length) er.flowers = this.t('needFlowers');
    if (Object.keys(er).length) {
      this.state.errors = er;
      this.render(['panel']);
      const first = this.el.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const data = this.buildOrder();
    this.state.order = { status: 'busy', data };
    this.render(['panel']);
    try {
      const res = await submitOrder(this.config, data, this.host);
      this.state.order = { status: 'done', data, saved: res.saved };
    } catch (err) {
      this.state.order = { status: 'error', data, msg: err.message };
      this.state.order.tooMany = /too_many_orders/.test(err.message);
    }
    this.render(['panel']);
  }
  waText(o) {
    const t = (k) => this.t(k);
    const lines = [t('waGreeting')];
    if (o.catalogBouquetName) lines.push(`${t('waCatalog')}: ${o.catalogBouquetName}`);
    o.items.forEach((i) => lines.push(`— ${i.name}${i.colorName && this.cat.flowerMap[i.flower].colors.length > 1 ? ', ' + i.colorName.toLowerCase() : ''} × ${i.qty}`));
    const wrap = [o.paper && o.paper.name, o.film && o.film.name].filter(Boolean).join(', ');
    if (wrap) lines.push(`${t('waWrap')}: ${wrap}`);
    lines.push(`${t('waSize')}: ≈ ${o.dims.width} × ${o.dims.height} см`);
    lines.push(`${t('waTotal')}: ${this.money(o.total)}`);
    const c = o.customer;
    if (c.name) lines.push(`${t('name')}: ${c.name}`);
    if (c.delivery === 'deliver' && c.address) lines.push(`${t('address')}: ${c.address}`);
    if (c.delivery === 'pickup') lines.push(t('pickup'));
    if (c.date) lines.push(`${t('date')}: ${c.date.replace('T', ' ')}`);
    if (c.card) lines.push(`${t('card')}: ${c.card}`);
    if (c.comment) lines.push(`${t('comment')}: ${c.comment}`);
    lines.push(`№ ${o.id}`);
    return lines.join('\n');
  }
  openWhatsApp() {
    const num = String(this.config.whatsapp || '').replace(/\D/g, '');
    if (!num) return;
    const o = (this.state.order && this.state.order.data) || this.buildOrder();
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(this.waText(o)), '_blank', 'noopener');
  }

  /* ================= Рендер ================= */
  renderHead() {
    const st = this.state;
    const steps = this.t('steps').map((s, i) => {
      const dis = !this.canGo(i);
      return `<li><button type="button" data-act="step" data-n="${i}" data-fk="step${i}" class="${i < st.step ? 'done' : ''}" ${i === st.step ? 'aria-current="step"' : ''} ${dis ? 'disabled' : ''}><span class="n">${i + 1}</span><span class="t">${esc(s)}</span></button></li>`;
    }).join('');
    const langs = [['ru', 'RU'], ['kk', 'KZ']].map(([v, l]) => `<button type="button" data-act="lang" data-v="${v}" aria-pressed="${st.lang === v}">${l}</button>`).join('');
    return `<div class="bb-shop">${esc(this.config.shopName || '')}</div><nav class="bb-steps" aria-label="Steps"><ol>${steps}</ol></nav><div class="bb-lang" role="group" aria-label="Language">${langs}</div>`;
  }

  renderPanel() {
    switch (this.state.step) {
      case 1: return this.panelWrap();
      case 2: return this.panelCatalog();
      case 3: return this.panelTry();
      case 4: return this.panelOrder();
      default: return this.panelFlowers();
    }
  }

  panelFlowers() {
    const st = this.state, cat = this.cat;
    const rows = cat.flowers.filter((f) => st.filter === 'all' || f.group === st.filter).map((f) => this.flowerRow(f)).join('');
    return `<div class="bb-intro"><h2>${esc(this.t('flowersTitle'))}</h2><p>${esc(this.t('flowersHint'))}</p></div>
      ${this.filtersHTML()}<ul class="bb-flowers">${rows}</ul>`;
  }

  filtersHTML() {
    const st = this.state, cat = this.cat;
    const filters = [['all', 'filterAll'], ['main', 'filterMain'], ['accent', 'filterAccent'], ['filler', 'filterFiller']]
      .filter(([v]) => v === 'all' || cat.flowers.some((f) => f.group === v))
      .map(([v, k]) => `<button type="button" class="bb-chip" data-act="filter" data-v="${v}" data-fk="flt${v}" aria-pressed="${st.filter === v}">${esc(this.t(k))}</button>`).join('');
    const n = stemsCount(st.items, cat, true);
    const reset = n ? `<button type="button" class="bb-reset" data-act="clear" data-fk="reset">${esc(this.t('resetCart', { n }))}</button>` : '';
    return `<div class="bb-filters">${filters}${reset}</div>`;
  }

  flowerRow(f) {
    const cid = this.pickColor(f.id);
    const col = this.cat.colorMap[f.id][cid];
    const q = this.qtyOf(f.id, cid);
    const totalF = this.state.items.filter((i) => i.flower === f.id).reduce((a, i) => a + i.qty, 0);
    const name = this.L(f.name);
    const label = this.flowerLabel(f.id, cid);
    const sw = f.colors.map((c) => {
      const cq = this.qtyOf(f.id, c.id);
      return `<button type="button" class="bb-sw" style="--c:${c.hex}" data-act="color" data-f="${f.id}" data-c="${c.id}" data-fk="sw-${f.id}-${c.id}" aria-pressed="${c.id === cid}" title="${esc(this.L(c.name))}" aria-label="${esc(this.L(c.name))}${cq ? ', ' + cq : ''}"><span class="dot"></span>${cq ? `<span class="cnt">${cq}</span>` : ''}</button>`;
    }).join('');
    const photo = col.sprite
      ? `<img class="bb-photo sprite" src="${esc(col.thumb || col.sprite)}" alt="" loading="lazy" decoding="async" width="64" height="64">`
      : f.photo
      ? `<img class="bb-photo" src="${esc(f.photo)}" alt="" loading="lazy" ${f.photoCredit ? `title="${esc(f.photoCredit)}"` : ''}>`
      : `<span class="bb-photo-svg">${flowerIconSVG(f, col, 54)}</span>`;
    const presets = (f.group === 'main' ? PRESETS_MAIN : PRESETS_SMALL).map((n) =>
      `<button type="button" data-act="preset" data-f="${f.id}" data-c="${cid}" data-q="${n}" data-fk="pr-${f.id}-${n}" aria-pressed="${q === n}">${n}</button>`).join('');
    return `<li class="bb-row ${totalF ? 'has' : ''}" data-row="${f.id}">
      ${photo}
      <div><div class="bb-row-top"><h3>${esc(name)}</h3><span class="bb-price">${this.money(f.price)} <small>${esc(this.t('perStem'))}</small></span></div>
      <p class="bb-note">${esc(this.L(f.note))}</p></div>
      <div class="bb-row-ctl">
        <div class="bb-swatches" role="group" aria-label="${esc(name)}">${sw}</div>
        <span class="bb-cname">${esc(this.L(col.name))}</span>
        <span class="bb-stepper"><button type="button" data-act="dec" data-f="${f.id}" data-c="${cid}" data-fk="dec-${f.id}" ${q ? '' : 'disabled'} aria-label="${esc(this.t('removeOne', { name: label }))}">−</button><output aria-live="polite">${q}</output><button type="button" data-act="inc" data-f="${f.id}" data-c="${cid}" data-fk="inc-${f.id}" aria-label="${esc(this.t('addOne', { name: label }))}">+</button></span>
      </div>
      ${q ? `<div class="bb-presets">${presets}</div>` : ''}
    </li>`;
  }

  panelWrap() {
    const st = this.state, cat = this.cat;
    const papers = cat.papers.map((p) => `<button type="button" class="bb-tile" data-act="paper" data-v="${p.id}" data-fk="pa-${p.id}" aria-pressed="${st.paper === p.id}">${paperSwatchSVG(p)}<span class="nm">${esc(this.L(p.name))}</span><span class="pr">${this.money(p.price)}</span></button>`).join('');
    const films = cat.films.map((p) => `<button type="button" class="bb-tile" data-act="film" data-v="${p.id}" data-fk="fi-${p.id}" aria-pressed="${st.film === p.id}">${filmSwatchSVG(p)}<span class="nm">${esc(this.L(p.name))}</span><span class="pr">${this.money(p.price)}</span></button>`).join('');
    const none = (act, label, on) => `<button type="button" class="bb-tile" data-act="${act}" data-v="" data-fk="${act}-none" aria-pressed="${on}"><span class="none">∅</span><span class="nm">${esc(label)}</span><span class="pr">0</span></button>`;
    return `<div class="bb-intro"><h2>${esc(this.t('wrapTitle'))}</h2><p>${esc(this.t('wrapHint'))}</p></div>
      <h3 class="bb-sub">${esc(this.t('paper'))}</h3><div class="bb-tiles">${papers}${none('paper', this.t('noPaper'), !st.paper)}</div>
      <p class="bb-note-small">${esc(this.t('ribbonNote'))}</p>
      <h3 class="bb-sub">${esc(this.t('film'))}</h3><div class="bb-tiles">${films}${none('film', this.t('noFilm'), !st.film)}</div>`;
  }

  bouquetPic(b) {
    if (b.photo) return `<img src="${esc(b.photo)}" alt="" loading="lazy">`;
    return this.bouquetImg({ items: b.items, paper: b.paper, film: b.film }, 'bb-pic', null, { mini: true });
  }
  compText(items) {
    return items.map((i) => `${this.flowerLabel(i.flower, i.color)} × ${i.qty}`).join(', ');
  }

  panelCatalog() {
    const cat = this.cat, sel = this.sel;
    const m = findMatches(sel, cat);
    const price = priceOf(sel, cat);
    let html = '';
    if (m.exact) {
      const b = m.exact, chosen = this.state.catalogId === b.id;
      html += `<div class="bb-intro"><h2>${esc(this.t('matchExactTitle'))}</h2><p>${esc(this.t('matchExactText'))}</p></div>
      <div class="bb-match exact"><div class="pic">${this.bouquetPic(b)}</div><div>
        <h3>${esc(this.L(b.name))}</h3><p class="meta">${esc(this.compText(b.items))}</p>
        <div class="prices"><span>${esc(this.t('catalogPrice'))}<b>${this.money(b.price)}</b></span>${b.price !== price.total ? `<span>${esc(this.t('yourPrice'))}<b>${this.money(price.total)}</b></span>` : ''}</div>
        <button type="button" class="bb-btn" data-act="choose" data-id="${b.id}" data-fk="choose">${esc(chosen ? this.t('chosenCatalog') : this.t('chooseCatalog'))}</button>
      </div></div>`;
    } else {
      html += `<div class="bb-intro"><h2>${esc(this.t('matchNoneTitle'))}</h2><p>${esc(this.t('matchNoneText'))}</p></div>`;
      const aiOn = !!(this.config.ai && (this.config.ai.endpoint || typeof this.config.ai.generate === 'function'));
      html += aiOn || this.config.debug ? this.aiBlock() : `<p class="bb-note-small">${esc(this.t('sketchNote'))}</p>`;
    }
    if (m.similar.length) {
      html += `<h3 class="bb-sub">${esc(this.t('similarTitle'))}</h3><p class="bb-note-small" style="margin:-6px 0 8px">${esc(this.t('similarText'))}</p><ul class="bb-similar">`;
      m.similar.forEach(({ b, score }) => {
        html += `<li><div class="pic">${this.bouquetPic(b)}</div><div><h4>${esc(this.L(b.name))}</h4><p>${esc(this.compText(b.items))}</p><p>${this.money(b.price)}, ${esc(this.t('matchPct', { p: Math.round(score * 100) }))}</p></div>
          <button type="button" class="bb-btn ghost" data-act="take" data-id="${b.id}">${esc(this.t('takeComposition'))}</button></li>`;
      });
      html += '</ul>';
    }
    return html;
  }

  aiBlock() {
    const ai = this.state.ai;
    const enabled = !!(this.config.ai && (this.config.ai.endpoint || typeof this.config.ai.generate === 'function'));
    const dims = this.dimsOf(this.sel);
    let body = `<h3>${esc(this.t('aiTitle'))}</h3><p>${esc(this.t('aiText'))}</p>`;
    if (!enabled) body += `<p><b>${esc(this.t('aiSoon'))}</b></p>`;
    else if (ai && ai.status === 'busy') body += `<p aria-live="polite">${esc(this.t('aiWorking'))}</p>`;
    else body += `<button type="button" class="bb-btn" data-act="ai" data-fk="ai">${esc(this.t('aiButton'))}</button>`;
    if (ai && ai.status === 'done' && ai.url) body += `<img src="${esc(ai.url)}" alt="${esc(this.t('aiTitle'))}">`;
    if (ai && ai.status === 'error') body += `<p class="bb-err">${esc(this.t('aiError', { msg: ai.msg }))}</p>`;
    if (this.config.debug) {
      const p = buildAIPrompt(this.sel, this.cat, dims);
      body += `<details><summary>${esc(this.t('aiPrompt'))}</summary><pre>${esc(p.prompt)}\n\nNEGATIVE: ${esc(p.negative)}</pre></details>`;
    }
    return `<div class="bb-ai">${body}</div>`;
  }

  panelTry() {
    const p = this.state.person;
    const seg = (act, opts, cur) => `<div class="bb-seg" role="group">${opts.map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}" data-fk="${act}-${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
    const sel = this.sel, base = 'mt|' + this.bqKey(sel) + '|' + this.personKey(p);
    const box = rcMemo('box|' + base, () => mannequinBox(p, sel, this.cat));
    const poses = POSES.map((po) => `<button type="button" class="bb-pose" data-act="pose" data-v="${po}" data-fk="pose-${po}" aria-pressed="${p.pose === po}"><span class="pv">${this.rimg(base + '|' + po, () => mannequinSVG({ ...p, pose: po }, sel, this.cat, { box, mini: true }), 'bb-thumb')}</span>${esc(this.t('poses')[po])}</button>`).join('');
    const minH = p.gender === 'm' ? 150 : 140, maxH = p.gender === 'm' ? 205 : 195;
    return `<div class="bb-intro"><h2>${esc(this.t('tryTitle'))}</h2><p>${esc(this.t('tryHint'))}</p></div>
      <div class="bb-field">${seg('gender', [['f', this.t('woman')], ['m', this.t('man')]], p.gender)}</div>
      <div class="bb-field"><label class="bb-label" for="bb-h">${esc(this.t('height'))}</label>
        <div class="bb-height"><output data-out="height">${p.height}<small>${esc(this.t('cm'))}</small></output>
        <input id="bb-h" class="bb-range" type="range" name="height" min="${minH}" max="${maxH}" step="1" value="${p.height}" data-fk="height"></div></div>
      <div class="bb-field"><span class="bb-label">${esc(this.t('build'))}</span>${seg('build', [['slim', this.t('slim')], ['regular', this.t('regular')], ['plus', this.t('plus')]], p.build)}</div>
      <div class="bb-field"><span class="bb-label">${esc(this.t('pose'))}</span><div class="bb-poses">${poses}</div></div>`;
  }

  panelOrder() {
    const o = this.state.order;
    if (o && o.status === 'done') {
      return `<div class="bb-done"><h2>${esc(this.t('sentTitle'))}</h2><p>${esc(this.t('sentText', { phone: o.data.customer.phone }))}</p>
        <div class="bb-actions">${this.config.whatsapp ? `<button type="button" class="bb-btn wa" data-act="wa">${esc(this.t('whatsapp'))}</button>` : ''}<button type="button" class="bb-btn ghost" data-act="new">${esc(this.t('newOrder'))}</button></div></div>`;
    }
    const c = this.state.customer, er = this.state.errors;
    const fld = (name, label, type = 'text', extra = '') => `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(c[name])}" ${er[name] ? 'aria-invalid="true"' : ''} ${extra}>${er[name] ? `<span class="err">${esc(er[name])}</span>` : ''}</label>`;
    const busy = o && o.status === 'busy';
    const canSend = !!(this.config.supabase || this.config.orderEndpoint || this.config.onOrder);
    return `<div class="bb-intro"><h2>${esc(this.t('orderTitle'))}</h2><p>${esc(this.t('orderHint'))}</p></div>
      <form class="bb-form" data-form="order" novalidate>
        <div class="two">${fld('name', this.t('name'), 'text', 'autocomplete="name"')}${fld('phone', this.t('phone'), 'tel', 'autocomplete="tel" inputmode="tel" placeholder="+7 7__ ___ __ __"')}</div>
        <div><span class="bb-label">${esc(this.t('delivery'))}</span><div class="bb-seg" role="group">
          <button type="button" data-act="deliv" data-v="deliver" aria-pressed="${c.delivery === 'deliver'}">${esc(this.t('deliver'))}</button>
          <button type="button" data-act="deliv" data-v="pickup" aria-pressed="${c.delivery === 'pickup'}">${esc(this.t('pickup'))}</button></div></div>
        ${c.delivery === 'deliver' ? fld('address', this.t('address'), 'text', 'autocomplete="street-address"') : ''}
        ${fld('date', this.t('date'), 'datetime-local')}
        <label>${esc(this.t('card'))}<textarea name="card" placeholder="${esc(this.t('cardPh'))}">${esc(c.card)}</textarea></label>
        <label>${esc(this.t('comment'))}<textarea name="comment">${esc(c.comment)}</textarea></label>
        ${er.flowers ? `<p class="bb-err">${esc(er.flowers)}</p>` : ''}
        ${o && o.status === 'error' ? `<p class="bb-err">${esc(o.tooMany ? this.t('tooMany') : this.t('sendError', { msg: o.msg }))}</p>` : ''}
        <div class="bb-actions">
          ${canSend ? `<button type="submit" class="bb-btn" ${busy ? 'disabled' : ''}>${esc(busy ? this.t('sending') : this.t('submit'))}</button>` : ''}
          ${this.config.whatsapp ? `<button type="button" class="bb-btn ${canSend ? 'ghost' : 'wa'}" data-act="wa">${esc(this.t('whatsapp'))}</button>` : ''}
        </div>
      </form>`;
  }

  renderStage() {
    const st = this.state, cat = this.cat, sel = this.sel;
    const empty = !sel.items.length;
    if (st.step === 3 && !empty) {
      const p = st.person;
      const key = 'm|' + this.bqKey(sel) + '|' + this.personKey(p) + '|' + (p.pose || 'front');
      const box = rcMemo('box|' + key, () => mannequinBox(p, sel, cat, [p.pose || 'front']));
      const svg = this.rimg(key, () => mannequinSVG(p, sel, cat, { label: this.t('tryTitle'), box }), 'bb-try', this._prevTry);
      const dims = this.dimsOf(sel);
      const ar = `${f1(box.x1 - box.x0)} / ${f1(box.y1 - box.y0)}`;
      return `<div class="bb-stage-in"><div class="bb-canvas try"><div class="bb-fit" style="aspect-ratio:${ar}">${svg}</div></div>
        <p class="bb-tryinfo">${esc(this.t('tryInfo', { w: dims.width, h: dims.height, H: p.height }))}</p>
        ${this.navHTML()}</div>`;
    }
    let canvas;
    if (empty) {
      canvas = `<div class="bb-empty"><svg viewBox="-30 -40 60 70" aria-hidden="true"><path d="M-2.5,1Q-16,-14 -14,-30Q0,-36 14,-30Q16,-14 2.5,1Z" fill="none" stroke="#9DB4A5" stroke-width=".8" stroke-dasharray="2 1.6"/><path d="M0,1L-3,26M0,1L0,27M0,1L3,26" stroke="#9DB4A5" stroke-width=".8"/></svg><p>${esc(this.t('emptyStage'))}</p></div>`;
    } else {
      const dims = this.dimsOf(sel);
      const bq = st.catalogId ? cat.bouquets.find((b) => b.id === st.catalogId) : null;
      canvas = this.bouquetImg(sel, 'bb-main', this._prevMain) + `<div class="bb-dims">${esc(this.t('sizeLabel'))}: <b>${esc(this.t('size', { w: dims.width, h: dims.height }))}</b></div>` + (bq ? `<div class="bb-badge">${esc(this.L(bq.name))}</div>` : '');
    }
    return `<div class="bb-stage-in"><div class="bb-canvas">${canvas}</div>${this.oddHTML()}${this.receiptHTML()}${this.navHTML()}</div>`;
  }

  oddHTML() {
    const n = stemsCount(this.state.items, this.cat, false);
    if (!n || n % 2 === 1 || this.state.step > 1) return '';
    return `<div class="bb-odd" role="note"><span>${esc(this.t('oddHint'))}</span><button type="button" data-act="odd" data-fk="odd">${esc(this.t('oddAdd'))}</button></div>`;
  }

  receiptHTML() {
    const st = this.state, cat = this.cat, sel = this.sel;
    if (!sel.items.length) return '';
    const pr = priceOf(sel, cat);
    const bq = st.catalogId ? cat.bouquets.find((b) => b.id === st.catalogId) : null;
    const lines = pr.lines.map((l) => {
      const c = cat.colorMap[l.flower][l.color];
      const label = this.flowerLabel(l.flower, l.color);
      return `<li><span class="dot" style="--c:${c.hex}"></span><span>${esc(label)}</span><span class="q">× ${l.qty}</span><span class="s">${this.money(l.sum)}</span><button type="button" class="x" data-act="remove" data-f="${l.flower}" data-c="${l.color}" aria-label="${esc(this.t('remove'))}: ${esc(label)}">×</button></li>`;
    }).join('');
    const paper = sel.paper ? cat.paperMap[sel.paper] : null, film = sel.film ? cat.filmMap[sel.film] : null;
    let extra = '';
    if (paper) extra += `<li class="sub"><span class="dot" style="--c:${paper.color}"></span><span>${esc(this.t('paper'))}: ${esc(this.L(paper.name).toLowerCase())}</span><span></span><span class="s">${this.money(paper.price)}</span><span></span></li>`;
    if (film) extra += `<li class="sub"><span class="dot" style="--c:#F4F7FA"></span><span>${esc(this.t('film'))}: ${esc(this.L(film.name).toLowerCase())}</span><span></span><span class="s">${this.money(film.price)}</span><span></span></li>`;
    if (pr.service) extra += `<li class="sub"><span></span><span>${esc(this.t('lineService'))}</span><span></span><span class="s">${this.money(pr.service)}</span><span></span></li>`;
    const total = bq ? `<b><s>${this.money(pr.total)}</s>${this.money(bq.price)}</b>` : `<b>${this.money(pr.total)}</b>`;
    return `<div class="bb-receipt"><div class="bb-receipt-head"><h3>${esc(this.t('composition'))}</h3><button type="button" class="bb-link" data-act="clear">${esc(this.t('clear'))}</button></div>
      <ul class="bb-lines">${lines}${extra}</ul><div class="bb-total" aria-live="polite"><span>${esc(this.t('total'))}</span>${total}</div></div>`;
  }

  navHTML() {
    const st = this.state;
    const nextLabels = this.t('next');
    const can = cleanItems(st.items).length > 0;
    const back = st.step > 0 ? `<button type="button" class="bb-btn ghost" data-act="prev" data-fk="prev">${esc(this.t('back'))}</button>` : '';
    const next = st.step < 4 ? `<button type="button" class="bb-btn grow" data-act="next" data-fk="next" ${can ? '' : 'disabled'}>${esc(nextLabels[st.step])}</button>` : '';
    const hint = !can && st.step === 0 ? `<p class="bb-hint">${esc(this.t('needFlowers'))}</p>` : '';
    return `<div class="bb-nav">${back}${next}</div>${hint}`;
  }

  renderBar() {
    const st = this.state, sel = this.sel;
    const n = stemsCount(st.items, this.cat, true);
    const pr = priceOf(sel, this.cat);
    const bq = st.catalogId ? this.cat.bouquets.find((b) => b.id === st.catalogId) : null;
    const mini = n ? `<span class="mini">${this.bouquetImg(sel, 'bb-mini', this._prevMini, { mini: true })}</span>` : '';
    const next = st.step < 4 ? `<button type="button" class="bb-btn" data-act="next" ${n ? '' : 'disabled'}>${esc(this.t('next')[st.step])}</button>` : '';
    return `${mini}<span class="sum"><b>${this.money(bq ? bq.price : pr.total)}</b><small>${esc(this.t('stems', { n }))}</small></span>${next}`;
  }

  renderFoot() {
    if (this.config.credits === false) return '';
    const hasWiki = this.cat.flowers.some((f) => f.photoCredit && !f.colors.every((c) => c.sprite));
    return hasWiki ? `<a href="https://commons.wikimedia.org" target="_blank" rel="noopener">${esc(this.t('credits'))}</a>` : '';
  }
}
