import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json } from '../../chinh-sua/tep-chung.js';

/* Moving the files uploaded before R2 out of KV TEP ("tep:<id>", "nho:<id>",
   "thu:<id>") into the R2 bucket KHO ("tep/<id>", ...), a few per call so one call
   stays inside the free plan's per-request limits. /quan-ly calls POST again
   and again until nothing is left. Each file is written to R2 before its KV
   copy is deleted, so a call that stops halfway loses nothing: the next call
   simply copies that file again.
   KV listings lag up to ~60 s behind deletes, so a key whose R2 copy already
   exists is skipped while that copy is fresh (the listing is just stale) and
   only cleaned up once the copy is older than 2 minutes (a delete that failed).
   At most MOI_LAN moves and XET keys looked at per call: about 40 storage
   operations, inside the free plan's per-request limit.
   GET  (password)  { r2: bool, con: files still in KV, het: bool }
   POST (password)  { chuyen: moved this call, con, het } */
const MOI_LAN = 6;
const XET = 20;
const LOAI = ['tep', 'nho', 'thu'];

async function demCon(env) {
  let con = 0, het = true;
  const khoa = [];
  for (const l of LOAI) {
    const r = await env.TEP.list({ prefix: l + ':', limit: 1000 });
    con += r.keys.length;
    if (!r.list_complete) het = false;
    for (const k of r.keys) khoa.push(k.name);
  }
  return { con, het, khoa };
}

export async function onRequestGet({ request, env }) {
  const loi = await kiemTra(request, env);
  if (loi) return loi;
  if (!env.TEP) return json({ r2: !!env.KHO, con: 0, het: true });
  const { con, het } = await demCon(env);
  return json({ r2: !!env.KHO, con, het });
}

export async function onRequestPost({ request, env }) {
  const loi = await kiemTra(request, env);
  if (loi) return loi;
  if (!env.KHO) return json({ loi: 'Web chưa nối kho R2 (tên KHO) trên Cloudflare.' }, 503);
  if (!env.TEP) return json({ chuyen: 0, con: 0, het: true });

  const { con, het, khoa } = await demCon(env);
  let chuyen = 0, cho = 0;
  try {
    for (const k of khoa.slice(0, XET)) {
      if (chuyen >= MOI_LAN) break;
      const dich = k.replace(':', '/');
      const co = await env.KHO.head(dich);
      if (co) {
        if (Date.now() - new Date(co.uploaded).getTime() < 120000) { cho++; continue; }
        await env.TEP.delete(k);
        chuyen++;
        continue;
      }
      const r = await env.TEP.getWithMetadata(k, { type: 'arrayBuffer' });
      if (r.value) {
        const m = r.metadata || {};
        await env.KHO.put(dich, r.value, {
          httpMetadata: { contentType: m.mime || 'application/octet-stream' },
          customMetadata: { ten: encodeURIComponent(m.ten || '') }
        });
        await env.TEP.delete(k);
        chuyen++;
      }
    }
  } catch (e) {
    return json({
      loi: 'Đã chuyển ' + chuyen + ' file thì dừng (' + String((e && e.message) || e).slice(0, 120) +
        '). Nếu là giới hạn trong ngày của Cloudflare thì sau 7 giờ sáng mai anh bấm tiếp, file không bị mất.'
    }, 500);
  }
  return json({ chuyen, cho, con: Math.max(0, con - chuyen - cho), het });
}
