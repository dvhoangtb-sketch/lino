import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json, sach, chuanSdt, tachSo, anSdt, docPH, kyDN, cookieDN, trangThaiPH, PH_TOI_DA, PH_HAN } from '../../chinh-sua/tep-chung.js';

/* Parent login by phone number (see tep-chung.js).
   GET                       { bat, dn: '0912 *** 678' | '' }   for the pages
   GET  + password header    { bat, ds, luc }                    for /quan-ly
   POST { viec: 'dang-nhap', sdt }   sets the cookie when the number is listed
   POST { viec: 'dang-xuat' }        clears it
   POST + password { viec: 'luu', ds: 'one number per line, note after it', bat } */
const ZALO = '0789 251 499';
/* Apps Script "Lino - Nhận đăng ký từ website" (same as data/cau-hinh.js) */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbxfE70H65zvqfCgl7QlueiK255sFWwlhfLSKCbbPvhAYLeih4AeEfDGlGCWbYsxbS7r/exec';
/* each request is its own KV key "ph-cho:<number>" with the details in its
   metadata, so two parents writing at the same moment never overwrite each other */
async function docCho(env) {
  const ds = [];
  let cursor;
  do {
    const r = await env.TEP.list({ prefix: 'ph-cho:', cursor });
    r.keys.forEach((k) => { if (k.metadata && k.metadata.s) ds.push(k.metadata); });
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && ds.length < 1000);
  return ds.sort((a, b) => b.luc - a.luc);
}
async function boCho(env, so) {
  await Promise.all(so.map((s) => env.TEP.delete('ph-cho:' + s)));
}

export async function onRequestGet({ request, env }) {
  if (!env.TEP) return json({ bat: false, dn: '' });
  if (request.headers.get('X-Mat-Khau')) {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    return json(Object.assign({ cho: await docCho(env) }, await docPH(env)));
  }
  const t = await trangThaiPH(env, request);
  return json({ bat: t.bat, dn: anSdt(t.sdt), ghi: t.ghi, het: t.het, thu: t.quyen === 'thu' });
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

/* a 2-hour login for number s; thu: the 60% trial of a registered, not yet listed parent */
async function vaoDN(env, s, them) {
  const het = Date.now() + PH_HAN;
  const ve = await kyDN(env, s, het);
  return new Response(JSON.stringify(Object.assign({ ok: true, dn: anSdt(s), het }, them)), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': cookieDN(ve) }
  });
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
      /* registered but not listed yet: the trial */
      if (await env.TEP.get('ph-cho:' + s)) return vaoDN(env, s, { thu: true });
      await env.TEP.put(khoa, String(sai + 1), { expirationTtl: 900 });
      return json({ loi: 'Số ' + s + ' chưa có trong danh sách phụ huynh của Lino.', chua_co: true, sdt: s }, 403);
    }
    await env.TEP.delete(khoa);
    return vaoDN(env, s, { ghi: muc.g || '' });
  }

  /* a parent whose number is not listed yet leaves name + child's school class:
     kept here for /quan-ly and sent to the Google Sheet, tab "phụ huynh đăng ký tài liệu học" */
  if (b.viec === 'dang-ky') {
    if (b.web) return json({ ok: true });                                  /* spam trap */
    const s = chuanSdt(b.sdt);
    const ten = sach(b.ten, 80), lop = sach(b.lop, 40);
    if (!s) return json({ loi: 'Số điện thoại chưa đúng. Anh chị nhập đủ 10 số, ví dụ 0912 345 678.' }, 400);
    if (ten.length < 2) return json({ loi: 'Anh chị ghi họ tên phụ huynh nhé.' }, 400);
    if (!lop) return json({ loi: 'Anh chị chọn con đang học lớp mấy ở trường nhé.' }, 400);
    const ph = await docPH(env);
    if (ph.ds.some((x) => x.s === s)) return json({ ok: true, da_co: true });
    /* already registered: log in again without a second Sheet row */
    if (await env.TEP.get('ph-cho:' + s)) return vaoDN(env, s, { thu: true, sheet: true });
    const ip = request.headers.get('CF-Connecting-IP') || 'khong-ro';
    const rl = 'rl-dk:' + ip, n = Number(await env.TEP.get(rl)) || 0;
    if (n >= 6) return json({ loi: 'Anh chị đã gửi nhiều lần. Lino sẽ liên hệ sớm, hoặc anh chị nhắn Zalo ' + ZALO + ' nhé.' }, 429);
    await env.TEP.put(rl, String(n + 1), { expirationTtl: 3600 });

    const moi = { s, ten, lop, luc: Date.now() };
    await env.TEP.put('ph-cho:' + s, '1', { metadata: moi, expirationTtl: 90 * 86400 });

    /* the owner's Apps Script; skipped on a local test server so no test rows reach the real Sheet */
    let sheet = false;
    if (!/^(localhost|127\.0\.0\.1)$/.test(new URL(request.url).hostname)) {
      try {
        const r = await fetch(SHEET_URL, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ loai: 'tai-lieu', ten, sdt: s, lop, trang: sach(b.trang, 60) || 'website' }) });
        const j = await r.json().catch(() => ({}));
        sheet = !!j.ok;
      } catch (e) { sheet = false; }
    }
    /* the parent may look at the trial right away */
    return vaoDN(env, s, { thu: true, sheet });
  }

  if (b.viec === 'xoa-cho') {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    const s = chuanSdt(b.sdt);
    await boCho(env, [s]);
    return json({ cho: (await docCho(env)).filter((x) => x.s !== s) });
  }

  if (b.viec === 'luu') {
    const loi = await kiemTra(request, env);
    if (loi) return loi;
    const { ds, bo, trung } = docDanhSach(b.ds);
    if (ds.length > PH_TOI_DA) return json({ loi: 'Danh sách tối đa ' + PH_TOI_DA + ' số.' }, 400);
    const d = { bat: !!b.bat && ds.length > 0, ds, luc: Date.now() };
    await env.TEP.put('phu-huynh', JSON.stringify(d));
    /* requests whose number is now on the list are done */
    const co = new Set(ds.map((x) => x.s));
    const tatCa = await docCho(env);
    await boCho(env, tatCa.filter((x) => co.has(x.s)).map((x) => x.s));
    return json(Object.assign({ bo, trung, cho: tatCa.filter((x) => !co.has(x.s)) }, d));
  }

  return json({ loi: 'Không có việc này.' }, 400);
}
