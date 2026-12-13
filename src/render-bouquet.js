/* ---------- Сборка букета: купол из бутонов, стебли, бумага, плёнка, лента ----------
 * Все размеры в сантиметрах. Точка связки (где завязана лента) = (0,0), ось Y вниз.
 * Бутоны лежат на сферической «шапке» вокруг точки связки — так устроен
 * настоящий спиральный букет: стебли расходятся лучами из одной точки.
 */

const GOLDEN = 137.50776;
const VIEW_ELEV = 52 * DEG; // камера смотрит на купол спереди-сверху (как на фото букета)
const DIR_ELEV = 14 * DEG;  // для направления «боковых» цветов (тюльпан, калла) — чтобы смотрели вверх-наружу

function expandUnits(sel, cat) {
  const units = [];
  (sel.items || []).forEach((it) => {
    const flower = cat.flowerMap[it.flower];
    if (!flower) return;
    const color = (cat.colorMap[it.flower] || {})[it.color] || flower.colors[0];
    for (let k = 0; k < it.qty; k++) units.push({ flower, color, k, n: it.qty });
  });
  return units;
}

function orderUnits(units) {
  const keyed = units.map((u, i) => {
    let f = (u.k + 0.5) / u.n;
    if (u.flower.group === 'filler') f = 0.12 + f * 0.88;
    else if (u.flower.headCm >= 12) f *= 0.7;
    return [f + ((hashStr(u.flower.id + u.color.id) % 97) / 97) * 0.002, u];
  });
  keyed.sort((a, b) => a[0] - b[0]);
  return keyed.map((x) => x[1]);
}

function cellCm(u) {
  return u.flower.headCm * (u.flower.group === 'filler' ? 0.62 : 0.93);
}

function layoutHeads(units) {
  const ordered = orderUnits(units);
  const areas = ordered.map((u) => cellCm(u) ** 2);
  const A = areas.reduce((a, b) => a + b, 0) || 1;
  const R = Math.sqrt(A / Math.PI);
  const Rs = Math.max(R / 0.8, 14);
  const cap = R / Rs;
  const ce = Math.cos(VIEW_ELEV), se = Math.sin(VIEW_ELEV);
  const cd = Math.cos(DIR_ELEV), sd = Math.sin(DIR_ELEV);
  let cum = 0;
  const heads = ordered.map((u, i) => {
    const r = ordered.length === 1 ? 0 : R * Math.sqrt((cum + areas[i] / 2) / A);
    cum += areas[i];
    const th = i * GOLDEN * DEG + 0.3;
    const ph = (r / R) * cap;
    const filler = u.flower.group === 'filler';
    const rad = Rs * (filler ? 1.06 : 1);
    const nX = Math.sin(ph) * Math.cos(th), nU = Math.cos(ph), nD = Math.sin(ph) * Math.sin(th);
    const X = rad * nX, U = rad * nU, D = rad * nD;
    return {
      u,
      x: X,
      y: -(U * ce - D * se),
      depth: D * ce + U * se,
      nx: nX,
      ny: -(nU * ce - nD * se), // экранная ось Y вниз
      nz: nD * ce + nU * se,
      dy: -(nU * cd - nD * sd) - 0.25, // направление для боковых цветов
    };
  });
  // поднимаем «шапку» над точкой связки: между низом шапки и лентой видна часть стеблей/бумаги
  let ymin = 0, ymax = 0;
  heads.forEach((h, i) => {
    const r = h.u.flower.headCm / 2;
    if (!i) { ymin = h.y - r; ymax = h.y + r; }
    ymin = Math.min(ymin, h.y - r); ymax = Math.max(ymax, h.y + r);
  });
  const half = (ymax - ymin) / 2;
  const lift = half + clamp(Rs * 0.55, 10, 24);
  const shift = -lift - (ymin + ymax) / 2;
  heads.forEach((h) => (h.y += shift));
  heads.sort((a, b) => a.depth - b.depth);
  return { heads, R, Rs, lift };
}

/* ---------- Текстуры бумаги ---------- */
function paperPaint(paper, P) {
  // возвращает {defs, fill} — заливка для листа бумаги
  const base = paper.color;
  if (paper.img) {
    const T = 34; // размер плитки текстуры, см
    return {
      defs: `<pattern id="${P}pp" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><rect width="${T}" height="${T}" fill="${base}"/><image href="${esc(paper.img)}" width="${T}" height="${T}" preserveAspectRatio="xMidYMid slice"/></pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  if (paper.texture === 'kraft') {
    const r = rng('kraft' + base);
    let fib = '';
    for (let i = 0; i < 26; i++) {
      const x = r() * 6, y = r() * 6, l = 0.5 + r() * 1.3, a = r() * 180;
      const col = r() > 0.5 ? mix(base, '#3A2414', 0.28) : mix(base, '#ffffff', 0.25);
      const [x2, y2] = [x + Math.cos(a * DEG) * l, y + Math.sin(a * DEG) * l];
      fib += `<line x1="${f2(x)}" y1="${f2(y)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${col}" stroke-width=".05" opacity=".7"/>`;
    }
    return {
      defs: `<pattern id="${P}pp" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${base}"/>${fib}</pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  if (paper.texture === 'newspaper') {
    const r = rng('news');
    let t = '';
    for (let col = 0; col < 3; col++) {
      let y = 0.6;
      if (col === 0) { t += `<rect x="0.4" y="0.4" width="8.5" height=".55" fill="#3A3836" opacity=".75"/>`; y = 1.4; }
      while (y < 9.4) {
        const w = 3.6 - r() * (r() > 0.85 ? 1.8 : 0.2);
        t += `<rect x="${f2(0.4 + col * 4.4)}" y="${f2(y)}" width="${f2(w)}" height=".14" fill="#4A4744" opacity=".55"/>`;
        y += 0.32;
      }
    }
    return {
      defs: `<pattern id="${P}pp" width="13.6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="13.6" height="10" fill="${base}"/>${t}</pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  return { defs: '', fill: base };
}

function sheetShade(P) {
  return (
    `<linearGradient id="${P}sb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1a0f0a" stop-opacity=".38"/><stop offset=".6" stop-color="#1a0f0a" stop-opacity=".14"/><stop offset="1" stop-color="#1a0f0a" stop-opacity=".02"/></linearGradient>` +
    `<linearGradient id="${P}sf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1a0f0a" stop-opacity=".16"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".22"/></linearGradient>`
  );
}

function filmPaint(film, P) {
  if (film.style === 'holo') {
    return {
      defs: `<linearGradient id="${P}fh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B8E0" stop-opacity=".34"/><stop offset=".35" stop-color="#B8E8F7" stop-opacity=".3"/><stop offset=".65" stop-color="#F7F0B0" stop-opacity=".3"/><stop offset="1" stop-color="#C9B8F7" stop-opacity=".34"/></linearGradient>`,
      fill: `url(#${P}fh)`, stroke: '#ffffff', sop: 0.85,
    };
  }
  if (film.style === 'frosted') return { defs: '', fill: 'rgba(255,255,255,.46)', stroke: '#ffffff', sop: 0.9 };
  return { defs: '', fill: 'rgba(255,255,255,.13)', stroke: '#ffffff', sop: 0.75 };
}

/* Вспомогательный лист «веером» за букетом. Лист смотрит вверх, основание в точке связки */
/* peak: -1..1 — где «уголок» листа (лист сложен по диагонали, как в корейской упаковке) */
function backSheetPath(L, wt, peak = 0) {
  const px = peak * wt * 0.3, lyL = -L * (0.9 - peak * 0.05), lyR = -L * (0.9 + peak * 0.05);
  return `M-2.4,1.2Q${f2(-wt * 0.66)},${f2(-L * 0.45)} ${f2(-wt * 0.5)},${f2(lyL)}Q${f2(px - wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(px)},${f2(-L - wt * 0.12)}Q${f2(px + wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(wt * 0.5)},${f2(lyR)}Q${f2(wt * 0.66)},${f2(-L * 0.45)} 2.4,1.2Z`;
}
function backLipPath(L, wt, peak = 0) {
  const h = clamp(L * 0.05, 0.8, 2);
  const px = peak * wt * 0.3, lyL = -L * (0.9 - peak * 0.05), lyR = -L * (0.9 + peak * 0.05);
  return `M${f2(-wt * 0.5)},${f2(lyL)}Q${f2(px - wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(px)},${f2(-L - wt * 0.12)}Q${f2(px + wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(wt * 0.5)},${f2(lyR)}L${f2(wt * 0.47)},${f2(lyR + h)}Q${f2(px + wt * 0.2)},${f2(-L - wt * 0.08 + h)} ${f2(px)},${f2(-L - wt * 0.12 + h)}Q${f2(px - wt * 0.2)},${f2(-L - wt * 0.08 + h)} ${f2(-wt * 0.47)},${f2(lyL + h)}Z`;
}

function rayToEllipse(a, cy, hw, hh) {
  const dx = Math.sin(a), dy = -Math.cos(a);
  const A = (dx * dx) / (hw * hw) + (dy * dy) / (hh * hh);
  const B = (-2 * dy * cy) / (hh * hh);
  const C = (cy * cy) / (hh * hh) - 1;
  const disc = B * B - 4 * A * C;
  if (disc < 0) return Math.hypot(hw, cy);
  return (-B + Math.sqrt(disc)) / (2 * A);
}

/* ---------- Главная функция: собрать букет ---------- */
function buildBouquet(sel, cat, P) {
  P = P || uid('b');
  const units = expandUnits(sel, cat);
  const paper = sel.paper ? cat.paperMap[sel.paper] : null;
  const film = sel.film ? cat.filmMap[sel.film] : null;
  const box = { x0: -6, y0: -6, x1: 6, y1: 6 };
  const grow = (x, y) => { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); };

  let defs = sheetShade(P);
  let back = '', mid = '', heads = '', front = '';

  /* бутоны */
  const lay = layoutHeads(units);
  const needed = {};
  let top = -10, bot = -4, hw = 6;
  lay.heads.forEach((h) => {
    const r = h.u.flower.headCm / 2;
    top = Math.min(top, h.y - r);
    bot = Math.max(bot, h.y + r * 0.6);
    hw = Math.max(hw, Math.abs(h.x) + r);
  });
  const cy = (top + bot) / 2, hh = Math.max(6, (bot - top) / 2);

  /* стебли выше связки (видны, если нет бумаги или в просветах) */
  const stemCol = GREEN.stem;
  lay.heads.forEach((h, i) => {
    if (i % (units.length > 60 ? 2 : 1)) return;
    mid += `<path d="M0,0L${f2(h.x * 0.92)},${f2(h.y * 0.92)}" stroke="${i % 3 ? stemCol : GREEN.stemDark}" stroke-width="${f2(h.u.flower.group === 'filler' ? 0.3 : 0.55)}" stroke-linecap="round"/>`;
  });

  defs += `<filter id="${P}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="0.5" stdDeviation="0.7" flood-color="#1b1410" flood-opacity=".38"/></filter>` +
    `<filter id="${P}dk"><feComponentTransfer><feFuncR type="linear" slope=".7"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".72"/></feComponentTransfer></filter>`;
  let photoHeads = '';
  lay.heads.forEach((h, i) => {
    const u = h.u;
    const art = flowerArt(u.flower.render);
    const ang = Math.atan2(h.ny, h.nx) / DEG; // направление нормали на экране
    const back = h.nz < 0.05;
    if (u.color.sprite) {
      /* фото бутона */
      const r = rng(P.length + u.flower.id + u.color.id + i);
      const S = u.flower.headCm * 1.12 * (0.9 + r() * 0.18);
      const flt = back ? ` filter="url(#${P}dk)"` : '';
      const tall = art.kind === 'side' || art.kind === 'sprig' || art.kind === 'cloud';
      if (!tall) {
        const fz = clamp(Math.abs(h.nz), 0.66, 1);
        const hasDir = Math.hypot(h.nx, h.ny) > 0.08;
        const spin = Math.round((r() - 0.5) * 70);
        photoHeads += `<g transform="translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(hasDir ? ang - 90 : 0)}) scale(1,${f2(fz)}) rotate(${f1(-(hasDir ? ang - 90 : 0) + spin)})"><image href="${esc(u.color.sprite)}" x="${f2(-S / 2)}" y="${f2(-S / 2)}" width="${f2(S)}" height="${f2(S)}"${flt}/></g>`;
      } else {
        const wdt = art.kind === 'side' ? S * 1.15 : S * 0.95, hgt = art.kind === 'side' ? S * 2.1 : S * 1.25;
        const dang = Math.atan2(h.dy, h.nx * 0.9) / DEG;
        photoHeads += `<g transform="translate(${f2(h.x)},${f2(h.y)}) rotate(${f1((dang + 90) * (art.kind === 'side' ? 0.8 : 1))})"><image href="${esc(u.color.sprite)}" x="${f2(-wdt / 2)}" y="${f2(-hgt * 0.78)}" width="${f2(wdt)}" height="${f2(hgt)}" preserveAspectRatio="xMidYMax meet"${flt}/></g>`;
      }
    } else {
      /* запасной вариант: рисунок */
      const variant = back ? 2 : (i % 2);
      const key = `${u.flower.id}__${u.color.id}__${variant}`;
      const defId = P + 'h' + hashStr(key).toString(36);
      if (!needed[defId]) { needed[defId] = true; defs += flowerDef(defId, u.flower, u.color, variant); }
      const s = (u.flower.headCm / 100) * (art.scaleK || 1);
      const spin = (hashStr(P.length + key + i) % 360);
      let tr;
      if (art.kind === 'face') {
        const fz = clamp(Math.abs(h.nz), 0.32, 1);
        const hasDir = Math.hypot(h.nx, h.ny) > 0.08;
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(hasDir ? ang - 90 : 0)}) scale(${f2(s)},${f2(s * fz)}) rotate(${spin})`;
      } else if (art.kind === 'cloud') {
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1((Math.atan2(h.dy, h.nx) / DEG + 90) * 0.6)}) scale(${f2(s)},${f2(s * 0.85)})`;
      } else {
        const sideK = art.kind === 'side' ? (art.aspect ? 1.55 : 1) : 1;
        const dang = Math.atan2(h.dy, h.nx * 0.9) / DEG;
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(dang + 90)}) scale(${f2(s * sideK)})`;
      }
      photoHeads += `<use href="#${defId}" transform="${tr}"/>`;
    }
    const rr = u.flower.headCm * 0.6;
    grow(h.x - rr, h.y - rr);
    grow(h.x + rr, h.y + rr);
  });
  heads = `<g filter="url(#${P}sh)">${photoHeads}</g>`;

  /* стебли ниже связки */
  const avgStem = units.length ? units.reduce((a, u) => a + u.flower.stemCm, 0) / units.length : 50;
  const below = clamp(avgStem - lay.lift - 4, 9, 30);
  const nStems = Math.min(units.length || 5, 34);
  const spread = clamp(1.2 + nStems * 0.22, 1.5, 7.5);
  defs += `<linearGradient id="${P}st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E6230"/><stop offset=".5" stop-color="#6E9A52"/><stop offset="1" stop-color="#3E6230"/></linearGradient>`;
  let stems = '';
  for (let i = 0; i < nStems; i++) {
    const t = nStems === 1 ? 0 : i / (nStems - 1) - 0.5;
    const r = rng(P + 's' + i);
    const ex = t * spread * 2 + (r() - 0.5) * 0.6, ey = below - r() * 2.2;
    stems += `<path d="M${f2(t * 1.4)},0L${f2(ex)},${f2(ey)}" stroke="${i % 4 ? (i % 2 ? '#5E8A46' : '#4F7A3B') : '#3F6531'}" stroke-width=".7" stroke-linecap="butt"/>`;
    stems += `<ellipse cx="${f2(ex)}" cy="${f2(ey)}" rx=".35" ry=".16" fill="#C9DCA4"/>`;
  }
  grow(-spread - 1, below + 1);
  grow(spread + 1, below + 1);

  /* бумага: задние листы веером */
  const big = hw > 26;
  if (paper) {
    const pp = paperPaint(paper, P);
    defs += pp.defs;
    const n = big ? 7 : 5;
    const sp = big ? 46 : 40;
    const angs = [];
    for (let i = 0; i < n; i++) angs.push(-sp + (i * 2 * sp) / (n - 1));
    angs.sort((a, b) => Math.abs(a) - Math.abs(b));
    angs.forEach((a, i) => {
      const r = rng(P + 'p' + i);
      const aa = (a + (r() - 0.5) * 6) * DEG;
      const L = rayToEllipse(aa, cy, hw, hh) + 0.5 + hw * 0.04 + r() * hw * 0.05;
      const wt = clamp(hw * 0.66, 8, 44);
      const peak = (r() - 0.5) * 1.6 + (a > 0 ? 0.35 : a < 0 ? -0.35 : 0);
      const lip = mix(paper.color, '#ffffff', 0.18);
      const d = backSheetPath(L, wt, peak);
      back += `<g transform="rotate(${f1(aa / DEG)})"><path d="${d}" fill="${pp.fill}" stroke="${mix(paper.color, '#000', 0.25)}" stroke-width=".12"/><path d="${d}" fill="url(#${P}sb)"/><path d="${backLipPath(L, wt, peak)}" fill="${lip}" opacity=".8"/></g>`;
      const tip = [Math.sin(aa) * (L + wt * 0.2), -Math.cos(aa) * (L + wt * 0.2)];
      grow(tip[0] - wt * 0.5 * Math.cos(aa), tip[1] - wt * 0.3);
      grow(tip[0] + wt * 0.5 * Math.cos(aa), tip[1] - wt * 0.3);
    });
  }

  /* плёнка: сзади */
  let filmBack = '', filmFront = '';
  if (film) {
    const fp = filmPaint(film, P);
    defs += fp.defs;
    const angs = [-34, 34, 0];
    angs.forEach((a, i) => {
      const aa = a * DEG;
      const L = (rayToEllipse(aa, cy, hw, hh) + 0.5 + hw * 0.04) * 1.04;
      const wt = clamp(hw * 0.85, 11, 54);
      filmBack += `<g transform="rotate(${a})"><path d="${backSheetPath(L, wt)}" fill="${fp.fill}" stroke="${fp.stroke}" stroke-opacity=".5" stroke-width=".12"/><path d="M${f2(-wt * 0.3)},${f2(-L * 0.85)}Q${f2(-wt * 0.36)},${f2(-L * 0.5)} -1.2,-2" stroke="#fff" stroke-width=".5" fill="none" opacity=".3" stroke-linecap="round"/></g>`;
      grow(Math.sin(aa) * L - wt * 0.5, -Math.cos(aa) * L - wt * 0.25);
      grow(Math.sin(aa) * L + wt * 0.5, -Math.cos(aa) * L - wt * 0.25);
    });
  }

  /* передние листы: «улыбка» — по бокам выше, в центре ниже */
  const frontSheets = (pad, ySide, yMid, paint, stroke, sw, shade, extra) => {
    let s = '';
    [-1, 1].forEach((side) => {
      const ox = side * (hw * 0.9 + pad), ix = -side * hw * 0.22;
      const d = `M${f2(side * -2.6)},1.4Q${f2(side * (hw * 0.42 + pad))},${f2(ySide * 0.5)} ${f2(ox)},${f2(ySide)}Q${f2(side * hw * 0.28)},${f2(yMid + hh * 0.12)} ${f2(ix)},${f2(yMid)}Q${f2(-side * hw * 0.08)},${f2(yMid * 0.45)} ${f2(side * 2.4)},1.4Z`;
      s += `<path d="${d}" fill="${paint}" stroke="${stroke}" stroke-width="${sw}"/>`;
      if (shade) s += `<path d="${d}" fill="url(#${shade})"/>`;
      if (extra) s += extra(side, ox, ySide, ix, yMid);
      grow(ox, ySide);
    });
    return s;
  };

  if (paper) {
    const pp = paperPaint(paper, P);
    const edge = mix(paper.color, '#000', 0.28);
    front += frontSheets(0.6, cy + hh * 0.38, cy + hh * 0.8, pp.fill, edge, 0.14, P + 'sf', (side, ox, ys) =>
      `<path d="M${f2(side * -1.2)},0.6Q${f2(side * hw * 0.45)},${f2(ys * 0.5)} ${f2(ox * 0.82)},${f2(ys * 0.92)}" stroke="${edge}" stroke-width=".1" fill="none" opacity=".55"/>`);
    // «юбка» под связкой
    front += `<path d="M-2.7,0.8L2.8,0.8Q3.8,4.5 5.4,8.6Q3.2,9.6 1.4,8.7Q0,9.8 -1.6,8.8Q-3.4,9.7 -5.3,8.5Q-3.9,4.5 -2.7,0.8Z" fill="${pp.fill}" stroke="${edge}" stroke-width=".12"/><path d="M-2.7,0.8L2.8,0.8Q3.8,4.5 5.4,8.6Q3.2,9.6 1.4,8.7Q0,9.8 -1.6,8.8Q-3.4,9.7 -5.3,8.5Q-3.9,4.5 -2.7,0.8Z" fill="url(#${P}sb)" opacity=".7"/>`;
  }
  if (film) {
    const fp = filmPaint(film, P);
    filmFront = frontSheets(2, cy + hh * 0.05, cy + hh * 0.55, fp.fill, fp.stroke, 0.1, null, (side, ox, ys) =>
      `<path d="M${f2(side * -1)},0Q${f2(side * hw * 0.5)},${f2(ys * 0.45)} ${f2(ox * 0.9)},${f2(ys * 0.95)}" stroke="#fff" stroke-width=".5" fill="none" opacity=".35" stroke-linecap="round"/>`);
  }

  /* лента */
  const ribbonCol = paper ? paper.ribbon : film ? '#E9E2D6' : '#C9B79A';
  const k = clamp(hw / 24, 0.65, 1.3);
  const rd = mix(ribbonCol, '#000', 0.22), rl = mix(ribbonCol, '#fff', 0.3);
  let bow;
  if (cat.ribbonImg) {
    const [rr, gg, bb] = hexToRgb(ribbonCol).map((v) => (v / 255).toFixed(3));
    defs += `<filter id="${P}rb" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${rr} 0 0 0 0 0 ${gg} 0 0 0 0 0 ${bb} 0 0 0 0 0 1 0"/><feDropShadow dx="0" dy=".3" stdDeviation=".35" flood-opacity=".3"/></filter>`;
    const BW = 17 * k, BH = BW * (cat.ribbonAspect || 1), kc = cat.ribbonKnot || [0.5, 0.42];
    bow = `<image href="${esc(cat.ribbonImg)}" x="${f2(-BW * kc[0])}" y="${f2(1 - BH * kc[1])}" width="${f2(BW)}" height="${f2(BH)}" preserveAspectRatio="none" filter="url(#${P}rb)"/>`;
  } else bow = `<g transform="translate(0,1.2) scale(${f2(k)})">
    <path d="M-0.6,0.6L-4.4,10.5L-3.1,9.6L-2.2,11.4L0.6,1Z" fill="${rd}"/>
    <path d="M0.6,0.6L3.8,11L4.6,9.3L6,10.3L1.2,0.4Z" fill="${ribbonCol}"/>
    <path d="M0,0C-5,-5.2 -10.5,-4.4 -10,0.4C-9.4,4.4 -4.2,3.6 0,0Z" fill="${ribbonCol}" stroke="${rd}" stroke-width=".18"/>
    <path d="M0,0C5,-5.2 10.5,-4.4 10,0.4C9.4,4.4 4.2,3.6 0,0Z" fill="${ribbonCol}" stroke="${rd}" stroke-width=".18"/>
    <path d="M-1.4,-0.6C-4.8,-3.4 -8.2,-2.6 -8.4,-0.2" stroke="${rl}" stroke-width=".45" fill="none" stroke-linecap="round"/>
    <path d="M1.4,-0.6C4.8,-3.4 8.2,-2.6 8.4,-0.2" stroke="${rl}" stroke-width=".45" fill="none" stroke-linecap="round"/>
    <ellipse rx="1.7" ry="2" fill="${rd}"/><ellipse rx="1.1" ry="1.4" fill="${ribbonCol}"/>
  </g>`;
  const band = `<rect x="${f2(-3.2)}" y="-0.6" width="6.4" height="2.4" rx=".6" fill="${ribbonCol}" stroke="${rd}" stroke-width=".12"/>`;
  grow(-11 * k, 12 * k);
  grow(11 * k, 12 * k);

  const body = `${filmBack}${back}${stems}${mid}${heads}${front}${filmFront}${units.length || paper ? band + bow : ''}`;
  const dims = { width: Math.round(box.x1 - box.x0), height: Math.round(box.y1 - box.y0) };
  return { defs, body, box, dims, units, hw, hh, cy, empty: units.length === 0 };
}

/* Отдельный SVG для витрины (с тенью на столе) */
function bouquetSVG(sel, cat, opts = {}) {
  const P = opts.prefix || uid('b');
  const b = buildBouquet(sel, cat, P);
  const pad = opts.pad != null ? opts.pad : 4;
  let { x0, y0, x1, y1 } = b.box;
  // симметричный кадр по X, чтобы букет стоял по центру
  const mx = Math.max(-x0, x1);
  x0 = -mx - pad; x1 = mx + pad; y0 -= pad; y1 += pad + 3;
  const w = x1 - x0, h = y1 - y0;
  const shadow = `<ellipse cx="0" cy="${f2(y1 - pad - 1)}" rx="${f2(Math.max(8, mx * 0.55))}" ry="${f2(Math.max(1.2, mx * 0.06))}" fill="#1F2B24" opacity=".10"/>`;
  return {
    svg: `<svg viewBox="${f2(x0)} ${f2(y0)} ${f2(w)} ${f2(h)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opts.label || '')}" preserveAspectRatio="xMidYMid meet"><defs>${b.defs}</defs>${opts.noShadow ? '' : shadow}${b.body}</svg>`,
    dims: b.dims,
    empty: b.empty,
  };
}

/* Образцы материалов для выбора */
function paperSwatchSVG(paper) {
  if (paper.img) return `<span class="bb-tex" style="background-image:url('${esc(paper.img)}');--rib:${paper.ribbon}"></span>`;
  const P = uid('sw');
  const pp = paperPaint(paper, P);
  const edge = mix(paper.color, '#000', 0.25);
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><defs>${pp.defs}${sheetShade(P)}</defs>
    <path d="M2,18L4,3L17,1.6L18,17Z" fill="${pp.fill}" stroke="${edge}" stroke-width=".15"/>
    <path d="M2,18L4,3L17,1.6L18,17Z" fill="url(#${P}sf)"/>
    <path d="M17,1.6L18,17L12.5,13.5Z" fill="${mix(paper.color, '#000', 0.12)}" opacity=".6"/>
    <path d="M7,19C9,14 11,14 13,19" stroke="${paper.ribbon}" stroke-width="1.2" fill="none"/></svg>`;
}
function filmSwatchSVG(film) {
  const P = uid('fs');
  const fp = filmPaint(film, P);
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><defs>${fp.defs}</defs>
    <circle cx="8" cy="9" r="4" fill="#E35D84"/><circle cx="13" cy="11" r="3.4" fill="#F2C14E"/><circle cx="9.5" cy="13.4" r="3" fill="#8FA89A"/>
    <path d="M1.5,18.5L3,2L17.5,1.5L18.5,18Z" fill="${fp.fill}" stroke="#ffffff" stroke-width=".35"/>
    <path d="M5,16L6,4M14,15L15.5,3.5" stroke="#fff" stroke-width=".4" opacity=".8"/></svg>`;
}
