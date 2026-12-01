import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json, sach, chuanSdt, tachSo, anSdt, docPH, kyDN, cookieDN, trangThaiPH, PH_TOI_DA, PH_HAN } from '../../chinh-sua/tep-chung.js';

/* Parent login by phone number (see tep-chung.js).
   GET                       { bat, dn: '0912 *** 678' | '' }   for the pages
   GET  + password header    { bat, ds, luc }                    for /quan-ly
   POST { viec: 'dang-nhap', sdt }   sets the cookie when the number is listed
   POST { viec: 'dang-xuat' }        clears it
   POST + password { viec: 'luu', ds: 'one number per line, note after it', bat } */
const ZALO = '0789 251 499';

export async function onRequestGet({ request, env }) {
  if (!env.TEP) return json({ bat: false, dn: '' });
  if (request.headers.get('X-Mat-Khau')) {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    return json(await docPH(env));
  }
  const t = await trangThaiPH(env, request);
  return json({ bat: t.bat, dn: anSdt(t.sdt), ghi: t.ghi, het: t.het });
}

/* "0912 345 678  Bé An lớp 3" → { s, g }. A line may hold several numbers.
   bo: lines (with their line number) that had a number-like part that is not a
   valid mobile, or no number at all; trung: numbers already listed above. */
function docDanhSach(text) {
  const ds = [], bo = [], trung = [], da = new Map();
  String(text || '').split(/\r?\n/).forEach((dong, n) => {
    const d = dong.trim();
    if (!d) return;
    const { so, sai } = tachSo(d);
    if (!so.length || sai.length) bo.push({ dong: n + 1, text: d.replace(/\t/g, ' ').slice(0, 80) });
    let g = d;
    so.forEach((x) => { g = g.replace(x.goc, ' '); });
    g = sach(g.replace(/\t/g, ' ').replace(/^[\s,;:\-–|/]+|[\s,;:\-–|/]+$/g, ''), 80);
    so.forEach((x) => {
      if (da.has(x.s)) { trung.push({ dong: n + 1, s: x.s, dau: da.get(x.s) }); return; }
      da.set(x.s, n + 1);
      ds.push({ s: x.s, g });
    });
  });
  return { ds, bo, trung };
}

export async function onRequestPost({ request, env }) {
  if (!env.TEP) return json({ loi: 'Chưa nối kho lưu.' }, 503);
  let b;
  try { b = await request.json(); } catch (e) { return json({ loi: 'Dữ liệu không đúng.' }, 400); }

  if (b.viec === 'dang-xuat') {
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': cookieDN('') } });
  }

  if (b.viec === 'dang-nhap') {
    /* stop anyone from trying number after number */
    const ip = request.headers.get('CF-Connecting-IP') || 'khong-ro';
    const khoa = 'rl-ph:' + ip;
    const sai = Number(await env.TEP.get(khoa)) || 0;
    if (sai >= 10) return json({ loi: 'Anh chị nhập sai nhiều lần. Vui lòng đợi 15 phút rồi thử lại, hoặc nhắn Zalo ' + ZALO + ' để Lino hỗ trợ.' }, 429);
    const s = chuanSdt(b.sdt);
    if (!s) return json({ loi: 'Số điện thoại chưa đúng. Anh chị nhập đủ 10 số, ví dụ 0912 345 678.' }, 400);
    const ph = await docPH(env);
    const muc = ph.ds.find((x) => x.s === s);
    if (!muc) {
      await env.TEP.put(khoa, String(sai + 1), { expirationTtl: 900 });
      return json({ loi: 'Số ' + s + ' chưa có trong danh sách phụ huynh của Lino. Anh chị nhắn Zalo ' + ZALO + ' để trung tâm thêm số nhé.' }, 403);
    }
    const het = Date.now() + PH_HAN;
    const ve = await kyDN(env, s, het);
    await env.TEP.delete(khoa);
    return new Response(JSON.stringify({ ok: true, dn: anSdt(s), ghi: muc.g || '', het }), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': cookieDN(ve) }
    });
  }

  if (b.viec === 'luu') {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    const { ds, bo, trung } = docDanhSach(b.ds);
    if (ds.length > PH_TOI_DA) return json({ loi: 'Danh sách tối đa ' + PH_TOI_DA + ' số.' }, 400);
    const d = { bat: !!b.bat && ds.length > 0, ds, luc: Date.now() };
    await env.TEP.put('phu-huynh', JSON.stringify(d));
    return json(Object.assign({ bo, trung }, d));
  }

  return json({ loi: 'Không có việc này.' }, 400);
}
