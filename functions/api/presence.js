// عدّاد «الزائرون الآن» — Cloudflare Pages Function بلا KV وبلا أسرار.
// كل متصفح يرسل نبضة كل ~20 ثانية بمعرّف جلسة عشوائي مؤقت (لا بيانات شخصية،
// لا IP يُحفظ). الجلسات تعيش في ذاكرة الـ isolate الحالي فقط وتُنسى بعد
// 50 ثانية من آخر نبضة، لذا العدد تقريبي: قد يقلّ عن الحقيقي إذا توزّع
// الزوار على أكثر من isolate/مركز بيانات، ويصفّر عند إعادة تشغيل الـ isolate.
const TTL_MS = 50_000;
const MAX_SESSIONS = 10_000;

function store() {
  if (!globalThis.__last12hrsPresence) globalThis.__last12hrsPresence = new Map();
  return globalThis.__last12hrsPresence;
}

function prune(now) {
  const sessions = store();
  for (const [id, seen] of sessions) {
    if (now - seen > TTL_MS) sessions.delete(id);
  }
  return sessions;
}

function json(count) {
  return new Response(JSON.stringify({ online: count, approx: true }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export async function onRequestPost({ request }) {
  let id = '';
  try {
    const body = await request.json();
    id = typeof body?.id === 'string' ? body.id : '';
  } catch { /* جسم غير صالح: نرجع العدد الحالي فقط */ }
  const now = Date.now();
  const sessions = prune(now);
  if (/^[A-Za-z0-9-]{8,64}$/.test(id)) {
    if (sessions.size < MAX_SESSIONS || sessions.has(id)) sessions.set(id, now);
  }
  return json(sessions.size);
}

export async function onRequestGet() {
  return json(prune(Date.now()).size);
}
