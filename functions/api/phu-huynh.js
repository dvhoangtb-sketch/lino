import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json, sach, chuanSdt, anSdt, docPH, kyDN, cookieDN, trangThaiPH, PH_TOI_DA } from '../../chinh-sua/tep-chung.js';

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
    return json(await docPH(env, true));
  }
  const t = await trangThaiPH(env, request);
  return json({ bat: t.bat, dn: anSdt(t.sdt), ghi: t.ghi });
}

/* "0912 345 678  Bé An lớp 3" → { s, g }; lines without a valid number are returned as bo */
function docDanhSach(text) {
  const ds = [], bo = [], da = new Set();
  String(text || '').split(/\r?\n/).forEach((dong) => {
    const d = dong.replace(/\t/g, ' ').trim();
    if (!d) return;
    const m = d.match(/(?<!\d)((?:\+?84|0)?[\s.\-]?[35789](?:[\s.\-]?\d){8})(?!\d)/);
    const s = m ? chuanSdt(m[1]) : '';
    if (!s) { bo.push(d.slice(0, 80)); return; }
    if (da.has(s)) return;
    da.add(s);
    ds.push({ s, g: sach(d.replace(m[1], ' ').replace(/^[\s,;:\-–|]+|[\s,;:\-–|]+$/g, ''), 80) });
  });
  return { ds, bo };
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
    const ph = await docPH(env, true);
    const muc = ph.ds.find((x) => x.s === s);
    if (!muc) {
      await env.TEP.put(khoa, String(sai + 1), { expirationTtl: 900 });
      return json({ loi: 'Số ' + s + ' chưa có trong danh sách phụ huynh của Lino. Anh chị nhắn Zalo ' + ZALO + ' để trung tâm thêm số nhé.' }, 403);
    }
    const ve = await kyDN(env, s);
    return new Response(JSON.stringify({ ok: true, dn: anSdt(s), ghi: muc.g || '' }), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': cookieDN(ve) }
    });
  }

  if (b.viec === 'luu') {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    const { ds, bo } = docDanhSach(b.ds);
    if (ds.length > PH_TOI_DA) return json({ loi: 'Danh sách tối đa ' + PH_TOI_DA + ' số.' }, 400);
    const d = { bat: !!b.bat && ds.length > 0, ds, luc: Date.now() };
    await env.TEP.put('phu-huynh', JSON.stringify(d));
    return json(Object.assign({ bo }, d));
  }

  return json({ loi: 'Không có việc này.' }, 400);
}
