// =====================================================================
//  Генерация реалистичного фото букета нейросетью (Supabase Edge Function)
//  СТАТУС: шаблон, подключим позже.
//
//  Как включить:
//    1) supabase functions deploy generate-bouquet
//    2) supabase secrets set OPENAI_API_KEY=sk-...        (ключ хранится только на сервере)
//       при желании: supabase secrets set IMAGE_MODEL=gpt-image-1
//    3) в настройках виджета: ai: { endpoint: 'https://<project>.supabase.co/functions/v1/generate-bouquet' }
//
//  Промпт собирается ЗДЕСЬ, на сервере, из состава и цен/названий в базе.
//  Текст промпта от браузера игнорируется — так никто не сможет «рисовать» за ваш счёт что угодно.
// =====================================================================

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type Item = { flower: string; color: string; qty: number };
type Selection = { items: Item[]; paper: string | null; film: string | null };

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

async function rest(path: string) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}

async function buildPrompt(sel: Selection) {
  const items = (sel.items || []).filter((i) => i && i.qty > 0).slice(0, 30);
  if (!items.length) throw new Error('empty bouquet');
  const ids = [...new Set(items.map((i) => i.flower))].map((x) => `"${x.replace(/"/g, '')}"`).join(',');
  const flowers = await rest(`flowers?select=id,grp,name_en,head_cm,flower_colors(color_key,name_en,hex)&id=in.(${ids})&active=eq.true`);
  const byId = Object.fromEntries(flowers.map((f: any) => [f.id, f]));
  const lines: string[] = [];
  let total = 0;
  let hasGreen = false;
  for (const it of items) {
    const f = byId[it.flower];
    if (!f) continue;
    const c = (f.flower_colors || []).find((x: any) => x.color_key === it.color) || f.flower_colors?.[0];
    const qty = Math.max(1, Math.min(301, Math.round(it.qty)));
    total += qty;
    if (f.grp === 'filler') hasGreen = true;
    const size = f.grp === 'filler' ? `each sprig about ${f.head_cm} cm` : `flower head about ${f.head_cm} cm across`;
    lines.push(`- exactly ${qty} stem${qty > 1 ? 's' : ''} of ${f.name_en}, color: ${c?.name_en ?? ''} (${c?.hex ?? ''}), ${size}`);
  }
  const paper = sel.paper ? (await rest(`papers?select=name_en,color,ribbon&id=eq.${encodeURIComponent(sel.paper)}`))[0] : null;
  const film = sel.film ? (await rest(`films?select=name_en&id=eq.${encodeURIComponent(sel.film)}`))[0] : null;

  const p = [
    'Photorealistic product photograph of ONE hand-tied florist bouquet, made by a real flower shop.',
    '',
    `FLOWERS — use ONLY the following, with exactly these counts (${total} stems in total):`,
    ...lines,
    'Do not add any other flower, bud, leaf, greenery, filler, berry, branch, feather or decoration that is not in this list.',
    hasGreen ? '' : 'There is NO greenery in this bouquet: only the listed flowers and their own stems.',
    '',
    paper
      ? `WRAPPING: ${paper.name_en} (${paper.color}), several sheets folded around the bouquet in Korean florist style, open at the top so the flower heads are fully visible.`
      : 'WRAPPING: no wrapping paper; the stems are visible and tied together.',
    film ? `OUTER LAYER: ${film.name_en} over the ${paper ? 'paper' : 'stems'}.` : 'OUTER LAYER: none, no cellophane or film.',
    `RIBBON: a satin ribbon bow at the binding point, color ${paper ? paper.ribbon : '#E9E2D6'}.`,
    '',
    'PHOTO: the bouquet stands upright, centered, front view from slightly above, whole bouquet in frame including the stem ends, plain light neutral studio background, soft daylight, natural true colors, sharp focus. All flowers are true to life size.',
    'No people, no hands, no vase, no text, no logo.',
    '',
    'Avoid: extra flowers, other flower species, greenery that is not listed, artificial flowers, illustration, cartoon, 3d render, text, watermark, people, hands, vase, several bouquets, deformed petals.',
  ];
  return p.filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  try {
    const { selection } = await req.json();
    const prompt = await buildPrompt(selection);
    const key = Deno.env.get('OPENAI_API_KEY');
    if (!key) return json({ error: 'OPENAI_API_KEY is not set' }, 500);
    const r = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: Deno.env.get('IMAGE_MODEL') ?? 'gpt-image-1', prompt, size: '1024x1536', n: 1 }),
    });
    const data = await r.json();
    if (!r.ok) return json({ error: data?.error?.message ?? 'generation failed' }, 502);
    const first = data?.data?.[0] ?? {};
    const image = first.b64_json ? `data:image/png;base64,${first.b64_json}` : first.url;
    return json({ image, prompt });
  } catch (e) {
    return json({ error: (e as Error).message }, 400);
  }
});
