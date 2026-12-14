/* ---------- Манекен (женщина / мужчина) с букетом в руках ----------
 * Всё в сантиметрах: земля y = 0, вверх — отрицательный y. Пропорции — доли роста H.
 * Букет и манекен в одном масштабе, поэтому видно реальный размер букета относительно человека.
 */

const BODY = {
  f: {
    shoulderY: 0.818, shoulderX: 0.108, neckW: 0.05, chestX: 0.092, chestY: 0.735, waistX: 0.07, waistY: 0.615,
    hipX: 0.104, hipY: 0.52, crotchY: 0.468, hipJX: 0.054, kneeX: 0.042, ankleX: 0.034,
    headH: 0.128, headW: 0.09, armR0: 0.028, armR1: 0.019, armR2: 0.013, thighR: 0.056, kneeR: 0.029, ankleR: 0.014,
    skin: ['#D8CDC3', '#F4EEE8', '#F8F3EE', '#DCD2C8'], line: '#BCAFA2', hair: '#4E3D34',
  },
  m: {
    shoulderY: 0.822, shoulderX: 0.128, neckW: 0.062, chestX: 0.112, chestY: 0.735, waistX: 0.086, waistY: 0.61,
    hipX: 0.095, hipY: 0.52, crotchY: 0.47, hipJX: 0.056, kneeX: 0.05, ankleX: 0.044,
    headH: 0.125, headW: 0.094, armR0: 0.034, armR1: 0.024, armR2: 0.016, thighR: 0.056, kneeR: 0.033, ankleR: 0.017,
    skin: ['#CFC9C2', '#ECE8E3', '#F1EEEA', '#D4CEC7'], line: '#B2AAA0', hair: '#3A322D',
  },
};
const LIMB = { upper: 0.172, fore: 0.155, hand: 0.1 };
const BUILD_K = { slim: 0.9, regular: 1, plus: 1.2 };
const POSES = ['front', 'cradle', 'side', 'present'];

function capsule(p1, p2, r1, r2) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  const a = [p1[0] + nx * r1, p1[1] + ny * r1], b = [p2[0] + nx * r2, p2[1] + ny * r2];
  const c = [p2[0] - nx * r2, p2[1] - ny * r2], e = [p1[0] - nx * r1, p1[1] - ny * r1];
  return `M${f2(a[0])},${f2(a[1])}L${f2(b[0])},${f2(b[1])}A${f2(r2)},${f2(r2)} 0 0 0 ${f2(c[0])},${f2(c[1])}L${f2(e[0])},${f2(e[1])}A${f2(r1)},${f2(r1)} 0 0 0 ${f2(a[0])},${f2(a[1])}Z`;
}

function solveArm(S, T, a, b, prefer) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  const maxd = a + b - 0.01;
  if (d > maxd) { T = [S[0] + (dx / d) * maxd, S[1] + (dy / d) * maxd]; dx = T[0] - S[0]; dy = T[1] - S[1]; d = maxd; }
  const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const base = Math.atan2(dy, dx);
  const e1 = [S[0] + a * Math.cos(base + A), S[1] + a * Math.sin(base + A)];
  const e2 = [S[0] + a * Math.cos(base - A), S[1] + a * Math.sin(base - A)];
  let E;
  if (prefer === 'down') E = e1[1] > e2[1] ? e1 : e2;
  else E = Math.abs(e1[0]) > Math.abs(e2[0]) ? e1 : e2; // локоть наружу
  return { S, E, T };
}

function poseSpec(pose, H, B, k) {
  const sx = B.shoulderX * H * k, sy = -B.shoulderY * H;
  const SR = [-sx, sy], SL = [sx, sy];
  const up = LIMB.upper * H, fo = LIMB.fore * H;
  const hang = (S, side) => solveArm(S, [S[0] + side * 0.03 * H * k, S[1] + (up + fo) * 0.995], up, fo, 'out');
  switch (pose) {
    case 'cradle': {
      const R = solveArm(SR, [0.04 * H, -0.555 * H], up, fo * 0.92, 'down');
      return { arms: [hang(SL, 1)], hold: [R], grip: R.T, rot: -36, gripOffset: [0, 0] };
    }
    case 'side': {
      const Lh = solveArm(SL, [sx + 0.07 * H, -0.505 * H], up, fo, 'out');
      return { arms: [hang(SR, -1)], hold: [Lh], grip: Lh.T, rot: 12 };
    }
    case 'present': {
      const Lh = solveArm(SL, [sx + 0.28 * H, sy + 0.13 * H], up, fo, 'down');
      return { arms: [hang(SR, -1)], hold: [Lh], grip: Lh.T, rot: 6 };
    }
    default: {
      const R = solveArm(SR, [-0.012 * H, -0.6 * H], up, fo * 0.7, 'out');
      const Lf = solveArm(SL, [0.012 * H, -0.585 * H], up, fo * 0.7, 'out');
      return { arms: [], hold: [R, Lf], grip: [0, -0.597 * H], rot: 0 };
    }
  }
}

function drawArm(arm, B, H, k, P, withHand) {
  const r0 = B.armR0 * H * k, r1 = B.armR1 * H * k, r2 = B.armR2 * H * k;
  let s = `<path d="${capsule(arm.S, arm.E, r0, r1)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  s += `<path d="${capsule(arm.E, arm.T, r1, r2)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  if (withHand) s += drawHand(arm, B, H, k);
  return s;
}
function drawHand(arm, B, H, k) {
  const dx = arm.T[0] - arm.E[0], dy = arm.T[1] - arm.E[1], ang = Math.atan2(dy, dx) / DEG - 90;
  const hl = LIMB.hand * H * 0.3, hw = B.armR2 * H * k * 1.5;
  return `<g transform="translate(${f2(arm.T[0])},${f2(arm.T[1])}) rotate(${f1(ang)})"><ellipse cx="0" cy="${f2(hl * 0.25)}" rx="${f2(hw)}" ry="${f2(hl)}" fill="${B.skin[2]}" stroke="${B.line}" stroke-width=".25"/><ellipse cx="${f2(hw * 0.7)}" cy="${f2(-hl * 0.15)}" rx="${f2(hw * 0.4)}" ry="${f2(hl * 0.45)}" transform="rotate(-25 ${f2(hw * 0.7)} ${f2(-hl * 0.15)})" fill="${B.skin[1]}" stroke="${B.line}" stroke-width=".2"/></g>`;
}

function drawBody(gender, H, k, P) {
  const B = BODY[gender];
  const X = (v) => v * H * k, Y = (v) => -v * H;
  const right = [
    [X(B.neckW / 2), Y(B.shoulderY + 0.028)],
    [X(B.shoulderX * 0.72), Y(B.shoulderY + 0.012)],
    [X(B.shoulderX + B.armR0 * 0.5), Y(B.shoulderY - 0.012)],
    [X(B.chestX * 1.02), Y(B.shoulderY - 0.06)],
    [X(B.chestX * (gender === 'f' ? 1.04 : 1)), Y(B.chestY)],
    [X(B.waistX + (B.chestX - B.waistX) * 0.45), Y((B.chestY + B.waistY) / 2)],
    [X(B.waistX), Y(B.waistY)],
    [X(B.hipX), Y(B.hipY)],
    [X(B.hipX * 0.88), Y(B.crotchY + 0.012)],
    [X(0.012), Y(B.crotchY)],
  ];
  const left = right.slice().reverse().map(([x, y]) => [-x, y]);
  const torso = smoothClosed(right.concat(left), 0.9);
  let s = '';
  // ноги
  [-1, 1].forEach((sd) => {
    const hip = [sd * X(B.hipJX), Y(0.505)], knee = [sd * X(B.kneeX), Y(0.285)], ank = [sd * X(B.ankleX), Y(0.045)];
    s += `<path d="${capsule(hip, knee, B.thighR * H * k, B.kneeR * H * k)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="${capsule(knee, ank, B.kneeR * H * k, B.ankleR * H * k)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<ellipse cx="${f2(ank[0] + sd * 0.012 * H)}" cy="${f2(-0.014 * H)}" rx="${f2(0.034 * H)}" ry="${f2(0.014 * H)}" fill="${B.skin[3]}" stroke="${B.line}" stroke-width=".25"/>`;
  });
  s += `<path d="${torso}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  // шея и голова
  const headCy = Y(1 - B.headH / 2), hw = (B.headW * H) / 2, hh = (B.headH * H) / 2;
  s += `<path d="${capsule([0, Y(B.shoulderY + 0.02)], [0, Y(1 - B.headH * 0.8)], X(B.neckW / 2), X(B.neckW / 2) * 0.9)}" fill="url(#${P}sk)"/>`;
  const head = smoothClosed([[0, headCy - hh], [hw, headCy - hh * 0.35], [hw * 0.82, headCy + hh * 0.45], [0, headCy + hh], [-hw * 0.82, headCy + hh * 0.45], [-hw, headCy - hh * 0.35]], 1);
  if (gender === 'f') {
    // каре + пучок
    s += `<ellipse cx="0" cy="${f2(headCy - hh * 0.95)}" rx="${f2(hw * 0.5)}" ry="${f2(hh * 0.32)}" fill="${B.hair}"/>`;
    s += `<path d="${head}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="M${f2(-hw * 1.06)},${f2(headCy + hh * 0.25)}C${f2(-hw * 1.2)},${f2(headCy - hh * 0.9)} ${f2(-hw * 0.4)},${f2(headCy - hh * 1.18)} ${f2(hw * 0.2)},${f2(headCy - hh * 1.08)}C${f2(hw * 0.9)},${f2(headCy - hh)} ${f2(hw * 1.22)},${f2(headCy - hh * 0.4)} ${f2(hw * 1.06)},${f2(headCy + hh * 0.25)}C${f2(hw * 0.9)},${f2(headCy - hh * 0.3)} ${f2(hw * 0.4)},${f2(headCy - hh * 0.62)} ${f2(-hw * 0.2)},${f2(headCy - hh * 0.6)}C${f2(-hw * 0.7)},${f2(headCy - hh * 0.5)} ${f2(-hw * 0.95)},${f2(headCy - hh * 0.2)} ${f2(-hw * 1.06)},${f2(headCy + hh * 0.25)}Z" fill="${B.hair}"/>`;
  } else {
    s += `<path d="${head}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="M${f2(-hw * 1.02)},${f2(headCy - hh * 0.05)}C${f2(-hw * 1.1)},${f2(headCy - hh * 1.05)} ${f2(hw * 1.1)},${f2(headCy - hh * 1.12)} ${f2(hw * 1.02)},${f2(headCy - hh * 0.05)}C${f2(hw * 0.9)},${f2(headCy - hh * 0.5)} ${f2(-hw * 0.5)},${f2(headCy - hh * 0.62)} ${f2(-hw * 1.02)},${f2(headCy - hh * 0.05)}Z" fill="${B.hair}"/>`;
  }
  return s;
}

function rotPt([x, y], deg) {
  const a = deg * DEG;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}

/* Фото-манекен: всё пересчитывается из пикселей картинки в сантиметры */
function photoPose(cat, gender, pose, H, kx) {
  const m = cat && cat.mannequins && cat.mannequins[gender + '-' + pose];
  if (!m) return null;
  const s = H / (m.bottom - m.top);
  const X = (px) => (px - m.cx) * s * kx, Y = (py) => (py - m.bottom) * s;
  return {
    m, s,
    img: { x: X(0), y: Y(0), w: m.w * s * kx, h: m.h * s },
    grip: [X(m.grip[0]), Y(m.grip[1])],
    rot: m.rot,
    hand: { cx: X(m.hand[0]), cy: Y(m.hand[1]), rx: m.hand[2] * s * kx, ry: m.hand[3] * s },
  };
}

/* Рамка сцены. poses — какие позы учитывать (для миниатюр — все, чтобы масштаб совпадал) */
function stageBox(person, bq, poses, cat) {
  const H = person.height, B = BODY[person.gender], k = BUILD_K[person.build] || 1;
  let x0 = -0.2 * H, x1 = 0.2 * H, y0 = -H - 8, y1 = 4;
  (poses || POSES).forEach((p) => {
    const ph = photoPose(cat, person.gender, p, H, k);
    if (ph) { x0 = Math.min(x0, ph.img.x); x1 = Math.max(x1, ph.img.x + ph.img.w); }
    const sp = ph ? { grip: ph.grip, rot: ph.rot } : poseSpec(p, H, B, k);
    const g = [sp.grip[0], sp.grip[1]];
    const b = bq.box;
    [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach((pt) => {
      const [rx, ry] = rotPt(pt, sp.rot);
      x0 = Math.min(x0, g[0] + rx); x1 = Math.max(x1, g[0] + rx);
      y0 = Math.min(y0, g[1] + ry); y1 = Math.max(y1, g[1] + ry);
    });
  });
  return { x0: x0 - 30, x1: x1 + 8, y0: Math.min(y0, -H - 12) - 6, y1: Math.max(y1, 0) + 6 };
}

function mannequinSVG(person, sel, cat, opts = {}) {
  const P = uid('m');
  const H = clamp(+person.height || 165, 100, 220);
  const gender = person.gender === 'm' ? 'm' : 'f';
  const B = BODY[gender], k = BUILD_K[person.build] || 1;
  const bq = buildBouquet(sel, cat, P + 'q');
  const box = opts.box || stageBox({ ...person, height: H, gender }, bq, [person.pose || 'front'], cat);
  const ph = photoPose(cat, gender, person.pose || 'front', H, k);
  const sp = ph ? { grip: ph.grip, rot: ph.rot } : poseSpec(person.pose || 'front', H, B, k);
  const sk = B.skin;
  let defs = `<linearGradient id="${P}sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${sk[0]}"/><stop offset=".42" stop-color="${sk[1]}"/><stop offset=".6" stop-color="${sk[2]}"/><stop offset="1" stop-color="${sk[3]}"/></linearGradient>`;
  defs += bq.defs;

  let s = '';
  // линейка роста
  if (!opts.mini) {
    const rx = box.x0 + 12;
    s += `<g class="ruler" font-family="Arial, Helvetica, sans-serif" font-size="${f1(Math.max(3.2, H * 0.022))}" fill="#6B7A71">`;
    s += `<line x1="${f1(rx)}" y1="0" x2="${f1(rx)}" y2="${f1(-Math.ceil((H + 5) / 10) * 10)}" stroke="#A9B8AE" stroke-width=".3"/>`;
    for (let c = 0; c <= H + 5; c += 10) {
      const big = c % 50 === 0;
      s += `<line x1="${f1(rx)}" y1="${-c}" x2="${f1(rx + (big ? 4 : 2))}" y2="${-c}" stroke="#A9B8AE" stroke-width=".3"/>`;
      if (big && c) s += `<text x="${f1(rx - 1.5)}" y="${-c + 1.2}" text-anchor="end">${c}</text>`;
    }
    s += `<line x1="${f1(rx + 4)}" y1="${f1(-H)}" x2="${f1(-B.headW * H * 0.6)}" y2="${f1(-H)}" stroke="#7F9486" stroke-width=".3" stroke-dasharray="1.6 1.4"/>`;
    s += `<text x="${f1(rx + 5)}" y="${f1(-H - 2)}" fill="#33473C" font-weight="600">${Math.round(H)} см</text>`;
    s += '</g>';
  }
  s += `<ellipse cx="0" cy="0" rx="${f1(0.17 * H)}" ry="${f1(0.016 * H)}" fill="#1F2B24" opacity=".10"/>`;
  const bqG = bq.empty ? '' : `<g transform="translate(${f2(sp.grip[0])},${f2(sp.grip[1])}) rotate(${sp.rot})">${bq.body}</g>`;
  if (ph) {
    const im = ph.img, hd = ph.hand;
    const img = `<image href="${esc(ph.m.src)}" x="${f2(im.x)}" y="${f2(im.y)}" width="${f2(im.w)}" height="${f2(im.h)}" preserveAspectRatio="none"`;
    defs += `<clipPath id="${P}hc"><ellipse cx="${f2(hd.cx)}" cy="${f2(hd.cy)}" rx="${f2(hd.rx)}" ry="${f2(hd.ry)}"/></clipPath>`;
    s += `${img}/>${bqG}`;
    // кисть поверх стеблей: пальцы обхватывают букет
    if (!bq.empty) s += `${img} clip-path="url(#${P}hc)"/>`;
  } else {
    sp.arms.forEach((a) => (s += drawArm(a, B, H, k, P, true)));
    s += drawBody(gender, H, k, P);
    sp.hold.forEach((a) => (s += drawArm(a, B, H, k, P, false)));
    s += bqG;
    sp.hold.forEach((a) => (s += drawHand(a, B, H, k)));
  }

  const w = box.x1 - box.x0, h = box.y1 - box.y0;
  return `<svg viewBox="${f1(box.x0)} ${f1(box.y0)} ${f1(w)} ${f1(h)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(opts.label || '')}"><defs>${defs}</defs>${s}</svg>`;
}

function mannequinBox(person, sel, cat, poses) {
  const H = clamp(+person.height || 165, 100, 220);
  const gender = person.gender === 'm' ? 'm' : 'f';
  return stageBox({ ...person, height: H, gender }, buildBouquet(sel, cat, 'tmp'), poses, cat);
}
