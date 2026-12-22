// Identifies a plant photo with Pl@ntNet, then asks Brazil's official plant list
// (Flora do Brasil, read through the GBIF API) whether the top species is native.
// The Pl@ntNet key is a server secret (PLANTNET_API_KEY), never sent to phones.
// Only signed-in players can call it (verify_jwt = true).
//
// Request:  POST { image: "data:image/jpeg;base64,...", lang: "en" | "pt" }
// Response: { results: [{ name, score, common }], native: { name, native, inSP, atlantic } | null, remaining }
//           or { error: "no_key" | "bad_image" | "not_plant" | "plantnet_down" | "quota" }

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const FLORA_DO_BRASIL = 'aacd816d-662c-49d2-ad1a-97e66e2a2908'; // GBIF dataset key

async function nativeStatus(name: string) {
  try {
    const q = new URLSearchParams({ datasetKey: FLORA_DO_BRASIL, q: name, limit: '10' });
    const r = await fetch('https://api.gbif.org/v1/species/search?' + q, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const hits = ((await r.json()).results || []).filter((h: any) => h.canonicalName === name);
    if (!hits.length) return { name, native: false, inSP: false, atlantic: false, listed: false };
    const h = hits.find((x: any) => x.taxonomicStatus === 'ACCEPTED') || hits[0];
    const key = h.taxonomicStatus === 'ACCEPTED' ? h.key : (h.acceptedKey || h.key);
    const d = await fetch(`https://api.gbif.org/v1/species/${key}/distributions?limit=60`, { signal: AbortSignal.timeout(8000) });
    if (!d.ok) return null;
    const dist = (await d.json()).results || [];
    const nat = dist.filter((x: any) => x.establishmentMeans === 'NATIVE');
    return {
      name, listed: true,
      native: nat.length > 0,
      inSP: nat.some((x: any) => x.locationId === 'BR-SP'),
      atlantic: nat.some((x: any) => (x.remarks || '').includes('Mata Atl'))
    };
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const key = Deno.env.get('PLANTNET_API_KEY');
  if (!key) return json({ error: 'no_key' }, 503);

  let body: { image?: string; lang?: string };
  try { body = await req.json(); } catch { return json({ error: 'bad_image' }, 400); }
  const m = /^data:image\/(jpeg|png);base64,(.+)$/.exec(body.image || '');
  if (!m || m[2].length > 8_000_000) return json({ error: 'bad_image' }, 400);
  const bytes = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
  const lang = body.lang === 'pt' ? 'pt' : 'en';

  const form = new FormData();
  form.append('images', new Blob([bytes], { type: 'image/' + m[1] }), 'photo.' + (m[1] === 'png' ? 'png' : 'jpg'));
  form.append('organs', 'auto');
  const url = `https://my-api.plantnet.org/v2/identify/all?nb-results=5&lang=${lang}&api-key=${encodeURIComponent(key)}`;
  let r: Response;
  try { r = await fetch(url, { method: 'POST', body: form, signal: AbortSignal.timeout(20000) }); }
  catch { return json({ error: 'plantnet_down' }, 502); }
  if (r.status === 404) return json({ error: 'not_plant' }, 200);
  if (r.status === 429) return json({ error: 'quota' }, 429);
  if (!r.ok) { console.error('plantnet', r.status, await r.text()); return json({ error: 'plantnet_down' }, 502); }
  const data = await r.json();
  const results = (data.results || []).map((x: any) => ({
    name: x.species?.scientificNameWithoutAuthor,
    score: Math.round((x.score || 0) * 1000) / 1000,
    common: (x.species?.commonNames || [])[0] || null
  })).filter((x: any) => x.name);
  if (!results.length) return json({ error: 'not_plant' }, 200);
  const native = await nativeStatus(results[0].name);
  const organ = data.predictedOrgans?.[0]?.organ ?? null;   // leaf, flower, fruit or bark: fills the season stamp
  return json({ results, organ, native, remaining: data.remainingIdentificationRequests ?? null });
});
