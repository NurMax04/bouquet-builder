/* ---------- Публичный API ----------
 *  BouquetBuilder.mount('#el', { shopName, lang, supabase, whatsapp, ai, onOrder, ... })
 *  или просто <div data-bouquet-builder data-config='{"shopName":"..."}'></div>
 */
function loadFontsOnce() {
  if (document.querySelector('link[data-bb-fonts]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&family=Onest:wght@400;500;600;700&display=swap';
  l.setAttribute('data-bb-fonts', '');
  document.head.appendChild(l);
}

function mount(target, config) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) throw new Error('BouquetBuilder: элемент не найден: ' + target);
  if (el.__bouquetBuilder) return el.__bouquetBuilder.api;
  const cfg = Object.assign({ assetsBase: SCRIPT_BASE, fonts: true }, window.BouquetBuilderConfig || {}, config || {});
  if (cfg.fonts !== false) loadFontsOnce();
  const app = new BouquetApp(el, cfg);
  const ready = app.init();
  const api = {
    app,
    ready,
    /** текущий состав: { items, paper, film } */
    getSelection: () => app.sel,
    /** задать состав программно (например, из карточки товара) */
    setSelection(sel) {
      app.set({ items: (sel.items || []).map((i) => ({ ...i })), paper: sel.paper || null, film: sel.film || null, catalogId: null });
    },
    /** промпт для нейросети по текущему составу */
    getPrompt: () => buildAIPrompt(app.sel, app.cat, buildBouquet(app.sel, app.cat, 'p').dims),
    setLang: (lang) => app.set({ lang }),
    goTo: (step) => app.goStep(step),
  };
  el.__bouquetBuilder = { app, api };
  return api;
}

function autoMount() {
  document.querySelectorAll('[data-bouquet-builder]').forEach((el) => {
    if (el.__bouquetBuilder) return;
    let cfg = {};
    try { cfg = JSON.parse(el.getAttribute('data-config') || '{}'); } catch (e) { console.error('BouquetBuilder: неверный data-config', e); }
    mount(el, cfg);
  });
}

window.BouquetBuilder = Object.assign(window.BouquetBuilder || {}, {
  version: VERSION,
  mount,
  autoMount,
  _internal: { buildBouquet, bouquetSVG, flowerIconSVG, normalizeCatalog, mannequinSVG, mannequinBox, buildAIPrompt, findMatches, priceOf, DEFAULT_CATALOG, SCRIPT_BASE },
});

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
else autoMount();
