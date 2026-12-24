import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json, sach } from '../../chinh-sua/tep-chung.js';

/* Lino: pupils who finish a practice test (/luyen-thi/) leave name + class to be
   listed for the center's reward.
   POST { viec: 'ghi', ten, lop, de, kn, dung, tong, diem, thang, lan }  → { ma }
   POST { viec: 'da-dang', ma }     older cached pages only: the family says the post is up (not a condition)
   GET  + password                  every entry, newest first
   POST + password { viec: 'trao' | 'bo-trao' | 'xoa', ma }
   Each entry is its own KV key "thi:<ma>" with the details in its metadata, so
   the owner's list needs no extra reads and two pupils never overwrite each other. */
const CHU = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const HAN = 365 * 86400;
const DAT = 0.8;                       /* same 80% line as js/ghi-danh.js */
const MA = /^[2-9A-HJKMNP-Z]{7}$/;

function maMoi() {
  const r = new Uint8Array(7);
  crypto.getRandomValues(r);
  return Array.from(r, (x) => CHU[x % CHU.length]).join('');
}
const so = (v, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n * 100) / 100)) : 0; };
const luu = (env, ma, m) => env.TEP.put('thi:' + ma, '1', { metadata: m, expirationTtl: HAN });
async function lay(env, ma) {
  if (!MA.test(ma)) return null;
  const r = await env.TEP.getWithMetadata('thi:' + ma);
  return r.value ? r.metadata : null;
}

export async function onRequestGet({ request, env }) {
  const loi = await kiemTra(request, env);
  if (loi) return loi;
  if (!env.TEP) return json({ loi: 'Chưa nối kho lưu.' }, 503);
  const ds = [];
  let cursor;
  do {
    const r = await env.TEP.list({ prefix: 'thi:', cursor });
    r.keys.forEach((k) => { if (k.metadata) ds.push(Object.assign({ ma: k.name.slice(4) }, k.metadata)); });
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && ds.length < 5000);
  return json({ ds: ds.sort((a, b) => b.luc - a.luc) });
}

export async function onRequestPost({ request, env }) {
  if (!env.TEP) return json({ loi: 'Chưa nối kho lưu.' }, 503);
  let b;
  try { b = await request.json(); } catch (e) { return json({ loi: 'Dữ liệu không đúng.' }, 400); }
  if (!b || typeof b !== 'object') return json({ loi: 'Dữ liệu không đúng.' }, 400);
  const ma = String(b.ma || '').toUpperCase();

  if (b.viec === 'ghi') {
    const ten = sach(b.ten, 50), lop = sach(b.lop, 20), de = sach(b.de, 80);
    const tong = so(b.tong, 200), dung = Math.min(tong, so(b.dung, 200)), thang = so(b.thang, 10), diem = Math.min(thang, so(b.diem, 10));
    if (ten.length < 2) return json({ loi: 'Con ghi họ và tên nhé.' }, 400);
    if (!lop) return json({ loi: 'Con chọn lớp nhé.' }, 400);
    if (!de || !tong) return json({ loi: 'Thiếu kết quả bài thi.' }, 400);
    /* a whole class may share one address at the center, so the limit is generous */
    const rl = 'rl-thi:' + (request.headers.get('CF-Connecting-IP') || 'khong-ro');
    const n = Number(await env.TEP.get(rl)) || 0;
    if (n >= 60) return json({ loi: 'Đang có nhiều bạn ghi danh quá. Con đợi một lúc rồi thử lại nhé.' }, 429);
    await env.TEP.put(rl, String(n + 1), { expirationTtl: 3600 });

    const moi = maMoi();
    const m = { ten, lop, de, kn: b.kn === 'doc' ? 'doc' : 'nghe', dung, tong, lan: Math.max(1, Math.round(so(b.lan, 99))), luc: Date.now(),
      dat: (thang ? diem / thang : dung / tong) >= DAT - 1e-9 };
    if (thang) { m.diem = diem; m.thang = thang; }
    await luu(env, moi, m);
    return json({ ma: moi });
  }

  if (b.viec === 'da-dang') {
    const m = await lay(env, ma);
    if (!m) return json({ loi: 'Không tìm thấy tên ghi danh. Con đợi một phút rồi bấm lại nhé.' }, 404);
    if (!m.dang) { m.dang = Date.now(); await luu(env, ma, m); }
    return json({ ok: true });
  }

  const loi = await kiemTra(request, env);
  if (loi) return loi;
  const m = await lay(env, ma);
  if (!m) return json({ loi: 'Không tìm thấy dòng này.' }, 404);
  if (b.viec === 'xoa') { await env.TEP.delete('thi:' + ma); return json({ ok: true }); }
  if (b.viec === 'trao') m.trao = Date.now();
  else if (b.viec === 'bo-trao') delete m.trao;
  else return json({ loi: 'Không có việc này.' }, 400);
  await luu(env, ma, m);
  return json({ ok: true });
}
