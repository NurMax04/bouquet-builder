/* ---------- Логика: цена, поиск в каталоге, промпт для нейросети ---------- */

function cleanItems(items) {
  return (items || []).filter((i) => i && i.qty > 0);
}

function compKey(items) {
  const m = {};
  cleanItems(items).forEach((i) => {
    const k = i.flower + ':' + i.color;
    m[k] = (m[k] || 0) + i.qty;
  });
  return Object.keys(m).sort().map((k) => k + ':' + m[k]).join('|');
}

function priceOf(sel, cat) {
  const items = cleanItems(sel.items);
  let flowers = 0;
  const lines = items.map((i) => {
    const f = cat.flowerMap[i.flower];
    const sum = f ? f.price * i.qty : 0;
    flowers += sum;
    return { ...i, unit: f ? f.price : 0, sum };
  });
  const paper = sel.paper && cat.paperMap[sel.paper] ? cat.paperMap[sel.paper].price : 0;
  const film = sel.film && cat.filmMap[sel.film] ? cat.filmMap[sel.film].price : 0;
  const service = items.length ? cat.serviceFee : 0;
  return { lines, flowers, wrap: paper + film, service, total: flowers + paper + film + service };
}

function stemsCount(items, cat, withFillers) {
  return cleanItems(items).reduce((a, i) => {
    const f = cat.flowerMap[i.flower];
    if (!withFillers && f && f.group === 'filler') return a;
    return a + i.qty;
  }, 0);
}

/* Совпадение с готовыми букетами.
 * exact — тот же состав (цветы, оттенки, количество), та же бумага и плёнка.
 * similar — взвешенное сходство состава + бонус за упаковку. */
function findMatches(sel, cat) {
  const A = {}, Af = {};
  cleanItems(sel.items).forEach((i) => {
    A[i.flower + ':' + i.color] = (A[i.flower + ':' + i.color] || 0) + i.qty;
    Af[i.flower] = (Af[i.flower] || 0) + i.qty;
  });
  const key = compKey(sel.items);
  const res = [];
  let exact = null;
  if (!key) return { exact, similar: [] };
  cat.bouquets.forEach((b) => {
    const B = {}, Bf = {};
    b.items.forEach((i) => {
      B[i.flower + ':' + i.color] = (B[i.flower + ':' + i.color] || 0) + i.qty;
      Bf[i.flower] = (Bf[i.flower] || 0) + i.qty;
    });
    const jac = (X, Y) => {
      let num = 0, den = 0;
      new Set([...Object.keys(X), ...Object.keys(Y)]).forEach((k) => {
        num += Math.min(X[k] || 0, Y[k] || 0);
        den += Math.max(X[k] || 0, Y[k] || 0);
      });
      return den ? num / den : 0;
    };
    const jc = jac(A, B), jf = jac(Af, Bf);
    const samePaper = (b.paper || null) === (sel.paper || null);
    const sameFilm = (b.film || null) === (sel.film || null);
    const score = 0.55 * jc + 0.25 * jf + 0.12 * (samePaper ? 1 : 0) + 0.08 * (sameFilm ? 1 : 0);
    if (key === compKey(b.items) && samePaper && sameFilm) exact = b;
    else res.push({ b, score });
  });
  res.sort((x, y) => y.score - x.score);
  return { exact, similar: res.filter((r) => r.score >= 0.3).slice(0, 3) };
}

/* Промпт для генерации фото. Главное правило: только выбранные позиции, реальные пропорции. */
function buildAIPrompt(sel, cat, dims) {
  const items = cleanItems(sel.items);
  const total = items.reduce((a, i) => a + i.qty, 0);
  const lines = items.map((i) => {
    const f = cat.flowerMap[i.flower];
    const c = (cat.colorMap[i.flower] || {})[i.color] || f.colors[0];
    const size = f.group === 'filler' ? `each sprig about ${f.headCm} cm` : `flower head about ${f.headCm} cm across`;
    return `- exactly ${i.qty} stem${i.qty > 1 ? 's' : ''} of ${L(f.name, 'en')}, color: ${L(c.name, 'en')} (${c.hex}), ${size}`;
  });
  const paper = sel.paper ? cat.paperMap[sel.paper] : null;
  const film = sel.film ? cat.filmMap[sel.film] : null;
  const hasGreen = items.some((i) => (cat.flowerMap[i.flower] || {}).group === 'filler');
  const p = [];
  p.push('Photorealistic product photograph of ONE hand-tied florist bouquet, made by a real flower shop.');
  p.push('');
  p.push(`FLOWERS — use ONLY the following, with exactly these counts (${total} stems in total):`);
  p.push(...lines);
  p.push('Do not add any other flower, bud, leaf, greenery, filler, berry, branch, feather or decoration that is not in this list.');
  if (!hasGreen) p.push('There is NO greenery in this bouquet: only the listed flowers and their own stems.');
  p.push('');
  if (paper) p.push(`WRAPPING: ${L(paper.name, 'en')} (${paper.color}), several sheets folded around the bouquet in Korean florist style, open at the top so the flower heads are fully visible.`);
  else p.push('WRAPPING: no wrapping paper; the stems are visible and tied together.');
  if (film) p.push(`OUTER LAYER: ${L(film.name, 'en')} over the ${paper ? 'paper' : 'stems'}.`);
  else p.push('OUTER LAYER: none, no cellophane or film.');
  p.push(`RIBBON: a satin ribbon bow at the binding point, color ${paper ? paper.ribbon : '#E9E2D6'}.`);
  p.push('');
  if (dims) p.push(`SIZE: the bouquet is about ${dims.width} cm wide and ${dims.height} cm tall including stems. All flowers are true to life size.`);
  p.push('PHOTO: the bouquet stands upright, centered, front view from slightly above, whole bouquet in frame including the stem ends, plain light neutral studio background, soft daylight, natural true colors, sharp focus.');
  p.push('No people, no hands, no vase, no text, no logo.');
  const negative = 'extra flowers, other flower species, greenery or leaves that are not listed, fillers, berries, artificial or plastic flowers, illustration, drawing, cartoon, 3d render, CGI, painting, text, watermark, logo, people, hands, vase, several bouquets, blurry, deformed petals, oversaturated colors';
  return { prompt: p.join('\n'), negative };
}

async function generateAIImage(config, sel, cat, dims) {
  const ai = config.ai || {};
  const { prompt, negative } = buildAIPrompt(sel, cat, dims);
  if (typeof ai.generate === 'function') return ai.generate({ prompt, negative, selection: sel });
  if (!ai.endpoint) throw new Error('AI not configured');
  const headers = { 'Content-Type': 'application/json' };
  if (config.supabase && config.supabase.anonKey) {
    headers.apikey = config.supabase.anonKey;
    headers.Authorization = 'Bearer ' + config.supabase.anonKey;
  }
  const r = await fetch(ai.endpoint, { method: 'POST', headers, body: JSON.stringify({ prompt, negative_prompt: negative, selection: sel }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const data = await r.json();
  return data.image || data.url || data.imageUrl;
}
