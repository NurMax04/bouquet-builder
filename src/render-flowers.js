/* ---------- Отрисовка бутонов (SVG) ----------
 * Каждый бутон рисуется в своей системе координат: центр (0,0), диаметр ≈ 100.
 * 'face'  — вид спереди (сплющивается по нормали купола)
 * 'side'  — вид сбоку (тюльпан, калла): «верх» направлен наружу купола
 * 'sprig' — ветка (эвкалипт), 'cloud' — облако (гипсофила)
 */

function pBroad(L, W) {
  return `M0,0C${f1(W * 0.95)},${f1(-L * 0.12)} ${f1(W * 1.12)},${f1(-L * 0.86)} 0,${f1(-L)}C${f1(-W * 1.12)},${f1(-L * 0.86)} ${f1(-W * 0.95)},${f1(-L * 0.12)} 0,0Z`;
}
function pPoint(L, W) {
  return `M0,0C${f1(W)},${f1(-L * 0.22)} ${f1(W * 0.85)},${f1(-L * 0.68)} 0,${f1(-L)}C${f1(-W * 0.85)},${f1(-L * 0.68)} ${f1(-W)},${f1(-L * 0.22)} 0,0Z`;
}
function pNarrow(L, W) {
  return `M0,0C${f1(W)},${f1(-L * 0.1)} ${f1(W)},${f1(-L * 0.93)} 0,${f1(-L)}C${f1(-W)},${f1(-L * 0.93)} ${f1(-W)},${f1(-L * 0.1)} 0,0Z`;
}
function pRuffle(L, W, rnd, bumps = 4, depth = 0.07) {
  const pts = [[0, 0], [-W * 0.72, -L * 0.26], [-W, -L * 0.6]];
  const n = bumps * 2;
  for (let i = 1; i < n; i++) {
    const t = i / n, a = Math.PI * (1 - t);
    const k = i % 2 ? 1 + depth * (0.6 + rnd() * 0.8) : 1 - depth * 0.4;
    pts.push([Math.cos(a) * W * k, -L * 0.6 - Math.sin(a) * L * 0.4 * k]);
  }
  pts.push([W, -L * 0.6], [W * 0.72, -L * 0.26]);
  return smoothClosed(pts, 0.85);
}
function pathAt(d, ang, r0, fill, stroke, sw, extra) {
  return `<path d="${d}" transform="rotate(${f1(ang)})${r0 ? ` translate(0,${f1(-r0)})` : ''}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra || ''}/>`;
}
function radialGrad(id, stops, r = 50, cx = 0, cy = 0) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">${stops
    .map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`)
    .join('')}</radialGradient>`;
}
function leaf(len, w, ang, x, y, col) {
  const d = `M0,0C${f1(w)},${f1(-len * 0.3)} ${f1(w * 0.8)},${f1(-len * 0.75)} 0,${f1(-len)}C${f1(-w * 0.8)},${f1(-len * 0.75)} ${f1(-w)},${f1(-len * 0.3)} 0,0Z`;
  return `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})"><path d="${d}" fill="${col || GREEN.leaf}" stroke="${GREEN.leafDark}" stroke-width=".8"/><path d="M0,0L0,${f1(-len * 0.9)}" stroke="${GREEN.leafDark}" stroke-width=".6" opacity=".6"/></g>`;
}

/* ---- Роза ---- */
function drawRose(c, rnd, id) {
  let s = radialGrad(id + 'g', [[0, c.darker], [0.5, c.dark], [1, c.base]], 34);
  const rot = rnd() * 72;
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72 + (rnd() - 0.5) * 12;
    s += pathAt(pBroad(46 + rnd() * 5, 26), a, 1, c.base, c.line, 0.9);
    s += `<path d="M-15,-38Q0,-49 15,-38" transform="rotate(${f1(a)})" fill="none" stroke="${c.lighter}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = rot + 36 + i * 72 + (rnd() - 0.5) * 14;
    s += pathAt(pBroad(36 + rnd() * 4, 21), a, 1, c.mid, c.line, 0.8);
  }
  s += `<circle r="26" fill="url(#${id}g)"/>`;
  let r = 25, a = rot;
  for (let k = 0; k < 7; k++) {
    const off = r * 0.2;
    const [ox, oy] = polar(off, a);
    const col = mix(c.dark, c.darker, k / 6);
    s += `<circle cx="${f1(ox)}" cy="${f1(oy)}" r="${f1(r)}" fill="${col}" stroke="${c.light}" stroke-width="${f1(1.4 - k * 0.12)}" stroke-opacity=".55"/>`;
    // светлый загнутый край лепестка
    const p1 = polar(r * 0.96, a + 120, ox, oy), p2 = polar(r * 0.96, a + 240, ox, oy);
    s += `<path d="M${f1(p1[0])},${f1(p1[1])}A${f1(r)},${f1(r)} 0 0 1 ${f1(p2[0])},${f1(p2[1])}" fill="none" stroke="${c.lighter}" stroke-width="${f1(2 - k * 0.2)}" stroke-linecap="round" opacity=".45"/>`;
    r *= 0.76; a += 137;
  }
  return s;
}

function drawSprayRose(c, rnd, id) {
  let s = '';
  s += leaf(20, 8, -150, -10, 10) + leaf(18, 7, 140, 12, 12) + leaf(16, 6, 30, 24, -20);
  const heads = [[-14, 8, 0.48], [16, 4, 0.45], [0, -16, 0.5], [-26, -14, 0.36], [24, -24, 0.3]];
  heads.forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${drawRose(c, rnd, id + 'r' + i)}</g>`;
  });
  // бутон
  s += `<g transform="translate(-30,22) rotate(-35)"><ellipse rx="5" ry="8" fill="${c.dark}"/><path d="M-5,2Q0,10 5,2L3,9Q0,12 -3,9Z" fill="${GREEN.leaf}"/></g>`;
  return s;
}

/* ---- Пион ---- */
function drawPeony(c, rnd, id) {
  let s = radialGrad(id + 'g', [[0, c.dark], [0.6, c.mid], [1, c.base]], 40);
  const rot = rnd() * 40;
  for (let i = 0; i < 8; i++) s += pathAt(pRuffle(48 + rnd() * 3, 22, rnd, 4, 0.07), rot + i * 45 + rnd() * 8, 0, c.base, c.line, 0.7);
  s += `<circle r="34" fill="url(#${id}g)" opacity=".55"/>`;
  for (let i = 0; i < 10; i++) s += pathAt(pRuffle(38 + rnd() * 3, 16, rnd, 3, 0.09), rot + 18 + i * 36 + rnd() * 10, 0, c.light, c.line, 0.6);
  for (let i = 0; i < 12; i++) s += pathAt(pRuffle(27 + rnd() * 3, 11, rnd, 3, 0.1), rot + 7 + i * 30 + rnd() * 10, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 12; i++) s += pathAt(pRuffle(17 + rnd() * 3, 7, rnd, 2, 0.12), rot + i * 30 + rnd() * 14, 0, c.mid, c.line, 0.5);
  for (let i = 0; i < 7; i++) s += pathAt(pBroad(9 + rnd() * 2, 5), rot + i * 51, 0, c.dark, c.line, 0.4);
  // световые блики на краях
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60 + 20;
    s += `<path d="M-10,-41Q0,-47 10,-41" transform="rotate(${f1(a)})" stroke="${c.lighter}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>`;
  }
  return s;
}

/* ---- Ранункулюс ---- */
function drawRanunculus(c, rnd, id) {
  let s = `<circle r="49" fill="${c.mid}"/>`;
  const radii = [49, 43, 37, 31.5, 26.5, 22, 17.5, 13.5, 10, 7];
  radii.forEach((R, k) => {
    const L = R * 0.55, W = L * 0.78;
    const n = Math.max(5, Math.round((2 * Math.PI * (R - L * 0.5)) / (W * 1.55)));
    const off = rnd() * 360;
    const fill = k % 2 ? c.base : c.light;
    for (let i = 0; i < n; i++) s += pathAt(pBroad(L, W), off + (i * 360) / n, R - L, mix(fill, c.dark, k * 0.03), c.line, 0.55);
  });
  s += `<circle r="4.5" fill="${luminance(c.base) > 0.55 ? '#7E9B4F' : c.darker}"/>`;
  return s;
}

/* ---- Эустома ---- */
function eustomaBloom(c, rnd, id) {
  let s = '';
  const rot = rnd() * 72;
  for (let i = 0; i < 5; i++) s += pathAt(pBroad(46, 30), rot + i * 72, 0, i % 2 ? c.base : c.mid, c.line, 0.8);
  for (let i = 0; i < 5; i++) {
    s += `<path d="M-6,-12Q4,-30 -4,-44" transform="rotate(${f1(rot + i * 72 + 14)})" stroke="${c.dark}" stroke-width="1" fill="none" opacity=".5"/>`;
  }
  s += radialGrad(id + 'g', [[0, '#D8E6A8'], [0.6, c.light], [1, c.base, 0]], 22);
  s += `<circle r="22" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 5; i++) {
    const [x, y] = polar(7, rot + i * 72 + 36);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="#B8C56A" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#E6C64A"/>`;
  }
  s += `<circle r="3" fill="#9DB35A"/>`;
  return s;
}
function drawEustoma(c, rnd, id) {
  let s = leaf(22, 7, -140, -8, 14) + leaf(20, 6, 150, 10, 14);
  s += `<g transform="translate(-6,4) scale(.72)">${eustomaBloom(c, rnd, id + 'a')}</g>`;
  s += `<g transform="translate(24,-20) scale(.42)">${eustomaBloom(c, rnd, id + 'b')}</g>`;
  // закрученные бутоны
  [[-30, -22, -30], [10, -38, 15]].forEach(([x, y, a]) => {
    s += `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,10C6,4 5,-10 0,-16C-5,-10 -6,4 0,10Z" fill="${c.mid}" stroke="${c.line}" stroke-width=".7"/><path d="M-1,9C3,2 2,-8 0,-15" stroke="${c.dark}" stroke-width=".8" fill="none"/><path d="M-4,8Q0,14 4,8" fill="${GREEN.leaf}"/></g>`;
  });
  return s;
}

/* ---- Гвоздика ---- */
function drawCarnation(c, rnd, id) {
  let s = '';
  const layers = [50, 42, 34, 25, 16];
  layers.forEach((R, k) => {
    const n = 46 - k * 6, pts = [];
    const ph = rnd() * 6;
    for (let j = 0; j < n; j++) {
      const ang = (j / n) * 360;
      const lobe = 1 + 0.07 * Math.sin((ang * DEG) * 6 + ph);
      const rr = R * lobe * (j % 2 ? 0.9 : 1) * (1 + (rnd() - 0.5) * 0.08);
      pts.push(polar(rr, ang));
    }
    const d = 'M' + pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z';
    const fill = k % 2 ? c.mid : c.base;
    s += `<path d="${d}" fill="${mix(fill, c.dark, k * 0.05)}" stroke="${c.line}" stroke-width=".6" stroke-linejoin="round"/>`;
    for (let q = 0; q < 6; q++) {
      const a = rnd() * 360, r1 = R * 0.55, r2 = R * 0.92;
      const p1 = polar(r1, a), p2 = polar(r2, a + 10);
      s += `<path d="M${f1(p1[0])},${f1(p1[1])}L${f1(p2[0])},${f1(p2[1])}" stroke="${c.dark}" stroke-width=".7" opacity=".45"/>`;
    }
  });
  return s;
}

/* ---- Гортензия ---- */
function drawHydrangea(c, rnd, id) {
  let s = `<circle r="47" fill="${c.dark}"/>`;
  const N = 46, florets = [];
  for (let i = 0; i < N; i++) {
    const r = 44 * Math.sqrt((i + 0.5) / N), a = i * 137.508;
    const [x, y] = polar(r, a);
    florets.push([x, y, r]);
  }
  florets.sort((a, b) => b[2] - a[2]);
  florets.forEach(([x, y, r]) => {
    const k = 1 - (r / 44) * 0.25;
    const t = rnd();
    const fill = t < 0.33 ? c.base : t < 0.66 ? c.light : c.mid;
    const rot = rnd() * 90, sz = (8.5 + rnd() * 2) * k;
    s += `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})">`;
    for (let p = 0; p < 4; p++) s += pathAt(pBroad(sz, sz * 0.62), p * 90, 0, fill, c.line, 0.5);
    s += `<circle r="1.3" fill="${c.darker}"/></g>`;
  });
  return s;
}

/* ---- Ромашковые: гербера, подсолнух, ромашка, анемона ---- */
function drawGerbera(c, rnd, id) {
  const ctr = c.center || '#3B2615';
  let s = '';
  const rot = rnd() * 15;
  for (let i = 0; i < 24; i++) s += pathAt(pNarrow(48 + rnd() * 2, 5.6), rot + i * 15, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 22; i++) s += pathAt(pNarrow(36, 4.4), rot + 7 + i * (360 / 22), 0, c.mid, c.line, 0.5);
  s += radialGrad(id + 'g', [[0, mix(ctr, '#ffffff', 0.25)], [0.7, ctr], [1, mix(ctr, '#000', 0.3)]], 16);
  s += `<circle r="16" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 30; i++) {
    const [x, y] = polar(17, i * 12);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.5" fill="${mix(c.base, '#F7D24A', 0.6)}"/>`;
  }
  return s;
}
function drawSunflower(c, rnd, id) {
  const ctr = c.center || '#4A2D14';
  let s = '';
  const rot = rnd() * 16;
  for (let i = 0; i < 22; i++) s += pathAt(pPoint(49, 8.5), rot + i * (360 / 22), 12, c.mid, c.line, 0.6);
  for (let i = 0; i < 22; i++) s += pathAt(pPoint(42, 8), rot + 8 + i * (360 / 22), 12, c.base, c.line, 0.6);
  s += `<circle r="25" fill="${mix(ctr, '#8A5A1E', 0.3)}"/>`;
  s += `<circle r="21" fill="${ctr}"/>`;
  for (let i = 0; i < 90; i++) {
    const r = 20 * Math.sqrt((i + 0.5) / 90), [x, y] = polar(r, i * 137.508);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="${mix(ctr, '#A0702E', 0.45)}"/>`;
  }
  return s;
}
function daisy(c, rnd, id, rays = 18) {
  const ctr = c.center || '#F2C230';
  let s = '';
  const rot = rnd() * 20;
  for (let i = 0; i < rays; i++) s += pathAt(pNarrow(46 + rnd() * 4, 6), rot + (i * 360) / rays + rnd() * 4, 6, c.base, c.line, 0.7);
  s += radialGrad(id + 'g', [[0, mix(ctr, '#ffffff', 0.35)], [0.65, ctr], [1, mix(ctr, '#8A5A10', 0.45)]], 18, -4, -4);
  s += `<circle r="16" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 26; i++) {
    const r = 14 * Math.sqrt((i + 0.5) / 26), [x, y] = polar(r, i * 137.5);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="${mix(ctr, '#B07818', 0.4)}" opacity=".7"/>`;
  }
  return s;
}
function drawChamomile(c, rnd, id) {
  let s = '';
  s += `<path d="M0,40C-4,20 -18,6 -24,-6M0,40C2,18 18,4 22,-10M0,40C0,20 2,0 0,-20" stroke="${GREEN.stem}" stroke-width="1.6" fill="none"/>`;
  [[-22, 2, 0.42], [20, -6, 0.4], [-2, -22, 0.44], [-26, -28, 0.3], [24, -34, 0.28], [4, 6, 0.34]].forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${daisy(c, rnd, id + 'd' + i, 16)}</g>`;
  });
  return s;
}
function drawAnemone(c, rnd, id) {
  const ctr = c.center || '#1E1A2B';
  let s = '';
  const rot = rnd() * 60;
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60 + (rnd() - 0.5) * 8;
    s += pathAt(pBroad(47, 27), a, 0, i % 2 ? c.base : c.mid, c.line, 0.8);
    for (let v = -2; v <= 2; v++) s += `<path d="M0,-14Q${v * 4},-30 ${v * 6},-42" transform="rotate(${f1(a)})" stroke="${c.dark}" stroke-width=".6" fill="none" opacity=".35"/>`;
  }
  s += `<circle r="13" fill="${ctr}"/>`;
  s += `<circle r="7" fill="${mix(ctr, '#3A4A7A', 0.35)}"/>`;
  for (let i = 0; i < 34; i++) {
    const r = 14 + rnd() * 5, [x, y] = polar(r, i * 10.6 + rnd() * 4);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + rnd() * 0.8)}" fill="${ctr}"/>`;
  }
  return s;
}

/* ---- Хризантема (помпон) ---- */
function pompon(c, rnd, id) {
  let s = `<circle r="44" fill="${c.dark}"/>`;
  const rings = [[48, 22, 7], [38, 18, 6], [28, 14, 5], [18, 9, 4]];
  rings.forEach(([R, n, W], k) => {
    const off = rnd() * 30;
    for (let i = 0; i < n; i++) s += pathAt(pBroad(R * 0.6, W), off + (i * 360) / n, R * 0.4, k % 2 ? c.base : c.light, c.line, 0.5);
  });
  s += `<circle r="6" fill="${c.center || mix(c.base, '#9DB35A', 0.4)}"/>`;
  return s;
}
function drawChrysanthemum(c, rnd, id) {
  let s = leaf(20, 9, -130, -18, 20) + leaf(18, 8, 135, 18, 20);
  [[-18, 4, 0.42], [18, 0, 0.4], [0, -22, 0.42], [-28, -26, 0.3], [26, -30, 0.28]].forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${pompon(c, rnd, id + 'p' + i)}</g>`;
  });
  return s;
}

/* ---- Лилия ---- */
function drawLily(c, rnd, id) {
  let s = '';
  const rot = rnd() * 60;
  const spots = luminance(c.base) < 0.75;
  for (let i = 0; i < 3; i++) s += pathAt(pPoint(50, 15), rot + i * 120, 0, c.mid, c.line, 0.8);
  for (let i = 0; i < 3; i++) s += pathAt(pPoint(48, 13), rot + 60 + i * 120, 0, c.base, c.line, 0.8);
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60;
    s += `<path d="M0,-6L0,-40" transform="rotate(${f1(a)})" stroke="${c.lighter}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    if (spots) for (let q = 0; q < 6; q++) {
      const [x, y] = polar(10 + rnd() * 20, a + (rnd() - 0.5) * 18);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.8 + rnd() * 0.9)}" fill="${c.darker}"/>`;
    }
  }
  s += radialGrad(id + 'g', [[0, '#DDE8A0'], [1, '#DDE8A0', 0]], 14);
  s += `<circle r="14" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 6; i++) {
    const a = rot + 30 + i * 60, [x, y] = polar(24, a);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="#C8D28A" stroke-width="1.1"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2" ry="4.2" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="#8E4A1E"/>`;
  }
  s += `<circle r="2.4" fill="#9DB35A"/>`;
  return s;
}

/* ---- Альстромерия ---- */
function alstroBloom(c, rnd) {
  let s = '';
  const rot = rnd() * 60;
  for (let i = 0; i < 3; i++) s += pathAt(pBroad(24, 11), rot + i * 120, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 3; i++) {
    const a = rot + 60 + i * 120;
    s += pathAt(pPoint(21, 7.5), a, 0, i === 0 ? mix(c.base, '#F4C542', 0.55) : c.mid, c.line, 0.6);
    for (let q = 0; q < 4; q++) s += `<path d="M${(q - 1.5) * 1.6},-6L${(q - 1.5) * 2},-${f1(11 + rnd() * 4)}" transform="rotate(${f1(a)})" stroke="#4A2030" stroke-width=".7" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const [x, y] = polar(9, rot + i * 72);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="${c.dark}" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="#7A4A2A"/>`;
  }
  return s;
}
function drawAlstroemeria(c, rnd, id) {
  let s = leaf(22, 6, -150, -12, 18) + leaf(20, 6, 155, 12, 18);
  [[-18, 8], [18, 6], [0, -18], [-22, -28], [22, -26]].forEach(([x, y], i) => {
    s += `<g transform="translate(${x},${y}) scale(${i > 2 ? 0.8 : 1})">${alstroBloom(c, rnd)}</g>`;
  });
  return s;
}

/* ---- Орхидея ---- */
function orchidBloom(c, rnd) {
  let s = '';
  s += pathAt(pPoint(22, 9), 0, 0, c.mid, c.line, 0.6);
  s += pathAt(pPoint(20, 8), 145, 0, c.mid, c.line, 0.6);
  s += pathAt(pPoint(20, 8), -145, 0, c.mid, c.line, 0.6);
  s += pathAt(pBroad(23, 16), 72, 0, c.base, c.line, 0.6);
  s += pathAt(pBroad(23, 16), -72, 0, c.base, c.line, 0.6);
  s += `<path d="M-6,3C-9,10 -5,17 0,18C5,17 9,10 6,3Z" fill="${c.darker}"/><ellipse cx="0" cy="5" rx="4" ry="3" fill="#F1C84B"/><circle r="2.6" fill="${c.lighter}"/>`;
  return s;
}
function drawOrchid(c, rnd, id) {
  let s = `<path d="M-40,30C-20,10 0,-8 30,-30" stroke="${GREEN.stem}" stroke-width="1.8" fill="none"/>`;
  s += `<g transform="translate(-22,16)">${orchidBloom(c, rnd)}</g>`;
  s += `<g transform="translate(4,-2) scale(.95)">${orchidBloom(c, rnd)}</g>`;
  s += `<g transform="translate(24,-24) scale(.78)">${orchidBloom(c, rnd)}</g>`;
  s += `<ellipse cx="36" cy="-36" rx="4" ry="5" fill="${c.mid}" stroke="${c.line}" stroke-width=".5"/><ellipse cx="42" cy="-42" rx="2.8" ry="3.4" fill="${mix(c.mid, GREEN.leafLight, 0.4)}"/>`;
  return s;
}

/* ---- Ирис ---- */
function drawIris(c, rnd, id) {
  let s = '';
  const falls = [180, 60, -60];
  falls.forEach((a) => {
    s += pathAt(pBroad(46, 21), a, 0, c.mid, c.line, 0.8);
    s += `<g transform="rotate(${a})"><path d="M0,-4L0,-26" stroke="#F2C13A" stroke-width="4" stroke-linecap="round"/><path d="M0,-5L0,-24" stroke="#F7E08A" stroke-width="1.6" stroke-dasharray="1.5 1.5"/>`;
    for (let q = 0; q < 6; q++) s += `<path d="M${q % 2 ? 3 : -3},-${8 + q * 3}L${q % 2 ? 9 : -9},-${12 + q * 4}" stroke="${c.darker}" stroke-width=".7" opacity=".6"/>`;
    s += '</g>';
  });
  [0, 120, -120].forEach((a) => (s += pathAt(pBroad(36, 16), a, 0, c.light, c.line, 0.7)));
  [0, 120, -120].forEach((a) => (s += pathAt(pPoint(22, 6), a + 180, 0, c.base, c.line, 0.6)));
  s += `<circle r="5" fill="${c.dark}"/>`;
  return s;
}

/* ---- Тюльпан (вид сбоку) ---- */
function drawTulip(c, rnd, id) {
  const lean = (rnd() - 0.5) * 10;
  let s = `<g transform="rotate(${f1(lean)})">`;
  s += `<path d="M0,48L0,30" stroke="${GREEN.stem}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M0,34C-22,32 -30,6 -24,-26C-18,-36 -10,-42 -2,-46C2,-30 4,-10 0,34Z" fill="${c.dark}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M0,34C22,32 30,6 24,-26C18,-36 10,-42 2,-46C-2,-30 -4,-10 0,34Z" fill="${c.mid}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M0,36C-17,33 -20,8 -15,-20C-9,-34 -2,-40 4,-44C11,-36 17,-22 17,-4C17,18 12,32 0,36Z" fill="${c.base}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M-8,-24C-11,-8 -10,12 -6,26" stroke="${c.lighter}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M2,-38C6,-20 6,10 2,30" stroke="${c.dark}" stroke-width=".9" fill="none" opacity=".5"/>`;
  return s + '</g>';
}

/* ---- Калла (вид сбоку) ---- */
function drawCalla(c, rnd, id) {
  const lean = (rnd() - 0.5) * 10;
  let s = `<g transform="rotate(${f1(lean)})">`;
  s += `<path d="M0,50C-1,40 -2,30 -3,22" stroke="${GREEN.stem}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M-3,24C-10,8 -24,-14 -20,-32C-12,-46 10,-50 26,-44C20,-36 18,-30 14,-20C10,-6 6,10 3,24Z" fill="${c.base}" stroke="${c.line}" stroke-width=".9"/>`;
  s += `<path d="M-18,-31C-10,-42 10,-46 24,-43C14,-38 4,-34 -4,-28C-10,-24 -16,-26 -18,-31Z" fill="${c.dark}" opacity=".55"/>`;
  s += `<path d="M-4,-22C-6,-28 -4,-34 0,-36C3,-33 3,-26 1,-20Z" fill="#F0C430"/>`;
  s += `<path d="M-12,-20C-10,-4 -6,10 -2,20" stroke="${c.lighter}" stroke-width="2.5" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += `<path d="M24,-44C30,-50 34,-54 38,-60" stroke="${c.base}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  return s + '</g>';
}

/* ---- Гипсофила ---- */
function drawGypsophila(c, rnd, id) {
  let s = '';
  const tips = [];
  for (let i = 0; i < 24; i++) {
    const a = -95 + rnd() * 190, r = 14 + rnd() * 34;
    tips.push(polar(r, a, 0, 0));
  }
  tips.forEach(([x, y]) => (s += `<path d="M0,40Q${f1(x * 0.4)},${f1(10)} ${f1(x)},${f1(y)}" stroke="${GREEN.stem}" stroke-width=".7" fill="none" opacity=".8"/>`));
  tips.forEach(([x, y]) => {
    const n = 7 + Math.floor(rnd() * 5);
    for (let k = 0; k < n; k++) {
      const dx = (rnd() - 0.5) * 16, dy = (rnd() - 0.5) * 13;
      s += `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${f1(2.2 + rnd() * 1.6)}" fill="${c.base}" stroke="${c.dark}" stroke-width=".45"/>`;
    }
  });
  return s;
}

/* ---- Эвкалипт ---- */
function drawEucalyptus(c, rnd, id) {
  const bend = (rnd() - 0.5) * 20;
  let s = `<path d="M0,50Q${f1(bend)},0 ${f1(bend * 0.4)},-50" stroke="#6E7E6A" stroke-width="1.6" fill="none"/>`;
  for (let i = 0; i < 9; i++) {
    const t = i / 9, y = 40 - t * 88, x = bend * (2 * t * (1 - t)) * 1.1 + bend * 0.4 * t * t;
    const side = i % 2 ? 1 : -1, r = 12 - t * 6;
    const lx = x + side * r * 0.85, ly = y - 2;
    s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(lx)}" y2="${f1(ly)}" stroke="#6E7E6A" stroke-width=".8"/>`;
    s += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1(r)}" ry="${f1(r * 0.88)}" fill="${i % 3 === 0 ? c.light : c.base}" stroke="${c.dark}" stroke-width=".7"/>`;
    s += `<ellipse cx="${f1(lx - r * 0.25)}" cy="${f1(ly - r * 0.25)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.3)}" fill="${c.lighter}" opacity=".45"/>`;
  }
  return s;
}

const FLOWER_ART = {
  rose: { kind: 'face', draw: drawRose },
  sprayRose: { kind: 'face', draw: drawSprayRose },
  peony: { kind: 'face', draw: drawPeony },
  tulip: { kind: 'side', draw: drawTulip, aspect: 1.5 },
  chrysanthemum: { kind: 'face', draw: drawChrysanthemum },
  gerbera: { kind: 'face', draw: drawGerbera },
  chamomile: { kind: 'face', draw: drawChamomile },
  sunflower: { kind: 'face', draw: drawSunflower },
  lily: { kind: 'face', draw: drawLily },
  carnation: { kind: 'face', draw: drawCarnation },
  hydrangea: { kind: 'face', draw: drawHydrangea },
  orchid: { kind: 'face', draw: drawOrchid },
  iris: { kind: 'face', draw: drawIris },
  ranunculus: { kind: 'face', draw: drawRanunculus },
  eustoma: { kind: 'face', draw: drawEustoma },
  alstroemeria: { kind: 'face', draw: drawAlstroemeria },
  gypsophila: { kind: 'cloud', draw: drawGypsophila },
  calla: { kind: 'side', draw: drawCalla, aspect: 1.6 },
  anemone: { kind: 'face', draw: drawAnemone },
  eucalyptus: { kind: 'sprig', draw: drawEucalyptus, aspect: 1.4 },
};

function flowerArt(renderKey) {
  return FLOWER_ART[renderKey] || FLOWER_ART.rose;
}

/* Определение бутона для <defs>: variant 0..1 — обычные, 2 — затенённый (обратная сторона купола) */
function flowerDef(defId, flower, color, variant) {
  const art = flowerArt(flower.render);
  let hex = color.hex;
  if (variant === 2) hex = mix(hex, SHADOW_TINT, 0.28);
  const c = palette(hex, color.center);
  const rnd = rng(flower.id + '|' + color.id + '|' + variant);
  return `<g id="${defId}">${art.draw(c, rnd, defId)}</g>`;
}

/* Маленькая иконка цветка для интерфейса (одиночный бутон, без купола) */
function flowerIconSVG(flower, color, size = 40) {
  const id = uid('fi');
  const art = flowerArt(flower.render);
  return `<svg viewBox="-56 -56 112 112" width="${size}" height="${size}" aria-hidden="true">${flowerDef(id, flower, color, 0).replace(`<g id="${id}">`, '<g>')}</svg>`;
}
