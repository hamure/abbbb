// Cloudflare Pages Function: /api/sites
// KV 바인딩 이름: MOA_KV   /  환경변수(비밀): ADMIN_KEY
const KEY = 'sites';

function valid(list) {
  return Array.isArray(list) && list.length <= 100 && list.every(s =>
    s && typeof s.name === 'string' && s.name.length <= 120 &&
    typeof s.url === 'string' && s.url.length <= 2000 && /^https?:\/\//.test(s.url) &&
    s.url.includes('%keyword%') && typeof s.enabled === 'boolean');
}

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

export async function onRequestGet({ env }) {
  if (!env.MOA_KV) return json({ error: 'KV 바인딩(MOA_KV)이 없습니다.' }, 500);
  const sites = await env.MOA_KV.get(KEY, 'json');
  return json({ sites: sites || [] });
}

export async function onRequestPut({ request, env }) {
  if (!env.MOA_KV) return json({ error: 'KV 바인딩(MOA_KV)이 없습니다.' }, 500);
  if (!env.ADMIN_KEY || request.headers.get('X-Admin-Key') !== env.ADMIN_KEY)
    return json({ error: 'unauthorized' }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'JSON 형식 오류' }, 400); }
  const sites = body && body.sites;
  if (!valid(sites)) return json({ error: '목록 형식이 올바르지 않습니다.' }, 400);
  const clean = sites.map(s => ({ name: s.name, url: s.url, enabled: s.enabled }));
  await env.MOA_KV.put(KEY, JSON.stringify(clean));
  return json({ ok: true, count: clean.length });
}
