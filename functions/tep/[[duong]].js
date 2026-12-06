import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { ID, docVe, timMuc, docPH, quyenPH, layTep, laQL } from '../../chinh-sua/tep-chung.js';

/* /tep/<id>/<any-name>          the file (inline for PDF and images)
   /tep/<id>/<name>?tai=1        download
   /tep/<id>/<name>?nho=1        small preview of an image */
export async function onRequestGet(ctx) {
  const { request, env, params } = ctx;
  const id = (params.duong || [])[0] || '';
  if (!ID.test(id) || !env.TEP) return new Response('Không tìm thấy file.', { status: 404 });
  const url = new URL(request.url);
  const nho = url.searchParams.get('nho') === '1', tai = url.searchParams.get('tai') === '1';
  const khoa = url.origin + '/tep/' + id + (nho ? '?nho=1' : tai ? '?tai=1' : '');

  /* the owner sees every file: /quan-ly's own fetches send the password,
     its <img> and links carry the owner pass cookie (worked out only when needed) */
  let ql = null;
  const laQuanLy = async () => {
    if (ql === null) ql = request.headers.get('X-Mat-Khau') ? !(await kiemTra(request, env)) : await laQL(env, request);
    return ql;
  };

  /* homework files need a parent login while the owner has it switched on */
  let rieng = false, thuNho = false;
  let phBat = false;
  try { phBat = (await docPH(env)).bat; } catch (e) {
    return new Response('Hệ thống đang bận, anh chị thử lại sau ít phút nhé.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  if (phBat) {
    let ds = null;
    try { ds = JSON.parse((await env.TEP.get('bai-tap')) || 'null'); } catch (e) { ds = null; }
    const o = ds && ds.lop ? timMuc({ lop: ds.lop }, id) : null;
    if (o) {
      rieng = true;
      let quyen = '';
      try { quyen = (await laQuanLy()) ? 'du' : await quyenPH(env, request); } catch (e) { quyen = ''; }
      const chu = (t) => new Response(t, { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
      if (!quyen) return chu('Bài tập này dành cho phụ huynh học viên Lino. Anh chị vào trang Bài tập về nhà và đăng nhập bằng số điện thoại nhé.');
      /* trial parents get the copy with the last 50% blurred; a paid item keeps its own lock below */
      if (quyen === 'thu' && !(o.m.gia > 0)) {
        if (o.m.kieu !== 'pdf' && o.m.kieu !== 'anh') return chu('Bài tập này mở khi con đăng ký học trải nghiệm tại Lino. Anh chị gọi hoặc nhắn Zalo 0789 251 499 nhé.');
        if (nho && o.m.kieu === 'pdf' && o.m.trang > 1 && o.m.nho) thuNho = true;
        else {
          const t = await layTep(env, 'thu', id);
          if (!t) return chu('Bản xem thử của bài này đang được chuẩn bị. Anh chị quay lại sau ít phút nhé.');
          return new Response(t.body, { headers: {
            'content-type': t.mime || 'application/octet-stream',
            'content-disposition': (tai ? 'attachment' : 'inline') + "; filename*=UTF-8''" + encodeURIComponent('xem-thu-' + (t.ten || id)),
            'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer'
          } });
        }
      }
    }
  }

  /* paid file: only the preview is public; the file needs an unlock cookie */
  const tra = await env.TEP.get('tp:' + id, { cacheTtl: 60 });
  if (tra && !nho) {
    const mo = await docVe(env, request);
    if (!mo.has(id) && !(await laQuanLy())) {
      return new Response('Tài liệu này cần mở khoá. Anh chị vào trang Bài tập về nhà để mở khoá nhé.', {
        status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
      });
    }
  }

  const co = tra || rieng ? null : await caches.default.match(khoa);
  if (co) return co;

  let r = await layTep(env, nho ? 'nho' : 'tep', id);
  if (!r && nho && !tra && !thuNho) r = await layTep(env, 'tep', id);
  if (!r) return new Response('File này không còn nữa.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });

  const mime = r.mime || 'application/octet-stream';
  const xem = !tai && (mime === 'application/pdf' || mime.indexOf('image/') === 0);
  const h = new Headers({
    'content-type': mime,
    'content-disposition': (xem ? 'inline' : 'attachment') + "; filename*=UTF-8''" + encodeURIComponent(r.ten || id),
    'cache-control': rieng ? 'private, no-store' : tra && !nho ? 'private, no-store' : 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer'
  });
  if (mime.indexOf('image/') === 0) h.set('content-security-policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'");
  const res = new Response(r.body, { headers: h });
  if (!rieng && (!tra || nho)) ctx.waitUntil(caches.default.put(khoa, res.clone()));
  return res;
}
