import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json, doc, ghi, danhSach, sach, nhanDang, moiId, TOI_DA, gia, timMuc, loaiDung, luuTep } from '../../chinh-sua/tep-chung.js';

/* POST multipart (password): k, lop (homework), ten, ghi, w, h, file, nho */
export async function onRequestPost({ request, env }) {
  const loi = await kiemTra(request, env);
  if (loi) return loi;
  if (!env.TEP) return json({ loi: 'Chưa nối kho lưu file.' }, 503);
  if ((Number(request.headers.get('content-length')) || 0) > TOI_DA + 3 * 1024 * 1024) return json({ loi: 'File lớn quá 20 MB.' }, 413);

  let f;
  try { f = await request.formData(); } catch (e) { return json({ loi: 'Dữ liệu không đúng.' }, 400); }
  /* the trial copy of an uploaded PDF or photo, made in the owner's browser */
  const thuId = String(f.get('thu_cho') || '');
  if (thuId) {
    const d = await doc(env, 'bai-tap');
    const o = timMuc(d, thuId);
    if (!o || (o.m.kieu !== 'pdf' && o.m.kieu !== 'anh')) return json({ loi: 'Không tìm thấy bài này.' }, 404);
    const t = f.get('file');
    if (!t || typeof t === 'string' || t.size > TOI_DA) return json({ loi: 'Bản xem thử không đúng.' }, 400);
    const tb = await t.arrayBuffer();
    const tl = nhanDang(tb, t.name);
    if (!tl || (tl.kieu !== 'pdf' && tl.kieu !== 'anh')) return json({ loi: 'Bản xem thử không đúng.' }, 415);
    await luuTep(env, 'thu', thuId, tb, tl.mime, o.m.tep || thuId);
    o.m.thu = 50;
    const n = Math.round(Number(f.get('trang')));
    if (n > 0 && n < 1000) o.m.trang = n;
    await ghi(env, 'bai-tap', d);
    return json({ ok: true });
  }

  const k = f.get('k');
  if (!loaiDung(k)) return json({ loi: 'Không có mục này.' }, 400);
  const tep = f.get('file');
  if (!tep || typeof tep === 'string') return json({ loi: 'Chưa có file.' }, 400);
  if (tep.size > TOI_DA) return json({ loi: 'File lớn quá 20 MB.' }, 413);
  const buf = await tep.arrayBuffer();
  const loai = nhanDang(buf, tep.name);
  if (!loai) return json({ loi: 'Chỉ nhận ảnh (JPG, PNG, WebP), PDF, Word, Excel, PowerPoint.' }, 415);

  if ((k === 'anh-web' || k === 'phan-hoi') && loai.kieu !== 'anh') return json({ loi: 'Mục này chỉ nhận ảnh (JPG, PNG, WebP).' }, 415);
  const d = await doc(env, k);
  const ds = danhSach(d, k, f.get('lop'));
  if (!ds) return json({ loi: 'Chưa chọn lớp.' }, 400);

  const id = moiId();
  const tenTep = sach(tep.name, 100).replace(/[\\/:*?"|]/g, '-') || ('tep.' + loai.duoi);
  const kho = await luuTep(env, 'tep', id, buf, loai.mime, tenTep);

  let coNho = false;
  const nho = f.get('nho');
  if ((loai.kieu === 'anh' || loai.kieu === 'pdf') && nho && typeof nho !== 'string' && nho.size < 1024 * 1024) {
    const nb = await nho.arrayBuffer();
    const nl = nhanDang(nb, nho.name);
    if (nl && nl.kieu === 'anh') { await luuTep(env, 'nho', id, nb, nl.mime, tenTep); coNho = true; }
  }

  const muc = {
    id, kieu: loai.kieu, duoi: loai.duoi, tep: tenTep, co: buf.byteLength,
    ten: sach(f.get('ten'), 120) || tenTep.replace(/\.[a-z0-9]+$/i, ''),
    ghi: sach(f.get('ghi'), k === 'phan-hoi' ? 800 : 400), luc: Date.now()
  };
  if (k === 'phan-hoi') { muc.con = sach(f.get('con'), 80); muc.sao = Math.min(5, Math.max(1, Math.round(Number(f.get('sao')) || 5))); }
  const w = Math.round(Number(f.get('w'))), h = Math.round(Number(f.get('h')));
  if (w > 0 && h > 0 && w < 20000 && h < 20000) { muc.w = w; muc.h = h; }
  if (coNho) muc.nho = 1;
  if (kho === 'r2') muc.kho = 'r2';
  const g = k === 'bai-tap' ? gia(f.get('gia')) : 0;
  if (g > 0) { muc.gia = g; await env.TEP.put('tp:' + id, String(g)); }
  ds.unshift(muc);
  await ghi(env, k, d);
  return json({ ok: true, muc });
}
