/* ---------- Общие утилиты: цвет, случайные числа, геометрия ---------- */

function hexToRgb(hex) {
  let h = String(hex || '#000').replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// Тени у цветов окрашены, а не серые: смешиваем с тёплым сливовым тоном
const SHADOW_TINT = '#3E2A36';

function palette(hex, center) {
  const light = luminance(hex) > 0.8;
  return {
    base: hex,
    light: mix(hex, '#ffffff', 0.35),
    lighter: mix(hex, '#ffffff', 0.62),
    mid: mix(hex, SHADOW_TINT, light ? 0.08 : 0.12),
    dark: mix(hex, SHADOW_TINT, light ? 0.2 : 0.3),
    darker: mix(hex, SHADOW_TINT, light ? 0.34 : 0.5),
    line: mix(hex, SHADOW_TINT, light ? 0.3 : 0.45),
    center: center || null,
  };
}

const GREEN = { leaf: '#5F8B4C', leafDark: '#3F6534', leafLight: '#86AD6E', stem: '#5A7F44', stemDark: '#3D5B2E' };

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = typeof seed === 'string' ? hashStr(seed) : seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n) => (Math.round(n * 10) / 10).toString();
const f2 = (n) => (Math.round(n * 100) / 100).toString();
const DEG = Math.PI / 180;

function polar(r, angDeg, cx = 0, cy = 0) {
  const a = (angDeg - 90) * DEG; // 0° = вверх
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// Сглаженный замкнутый контур через точки (Catmull-Rom -> Безье)
function smoothClosed(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f2(c1x)},${f2(c1y)} ${f2(c2x)},${f2(c2y)} ${f2(p2[0])},${f2(p2[1])}`;
  }
  return d + 'Z';
}

// Сглаженная открытая линия
function smoothOpen(pts, tension = 1) {
  let d = `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f2(c1x)},${f2(c1y)} ${f2(c2x)},${f2(c2y)} ${f2(p2[0])},${f2(p2[1])}`;
  }
  return d;
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fmtMoney(n, currency) {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return s + ' ' + (currency || '₸');
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function uid(prefix) { return (prefix || 'bb') + Math.random().toString(36).slice(2, 8); }
