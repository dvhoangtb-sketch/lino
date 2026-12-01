import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { ID, docVe, timMuc, docPH, quyenPH } from '../../chinh-sua/tep-chung.js';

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

  /* homework files need a parent login while the owner has it switched on */
  let rieng = false, thuNho = false;
  if ((await docPH(env)).bat) {
    let ds = null;
    try { ds = JSON.parse((await env.TEP.get('bai-tap')) || 'null'); } catch (e) { ds = null; }
    const o = ds && ds.lop ? timMuc({ lop: ds.lop }, id) : null;
    if (o) {
      rieng = true;
      /* the owner's /quan-ly fetches files with the password (to make trial copies) */
      const quanLy = request.headers.get('X-Mat-Khau') ? !(await kiemTra(request, env)) : false;
      const quyen = quanLy ? 'du' : await quyenPH(env, request);
      const chu = (t) => new Response(t, { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
      if (!quyen) return chu('Bài tập này dành cho phụ huynh học viên Lino. Anh chị vào trang Bài tập về nhà và đăng nhập bằng số điện thoại nhé.');
      /* trial parents get the copy with the last 40% blurred; a paid item keeps its own lock below */
      if (quyen === 'thu' && !(o.m.gia > 0)) {
        if (o.m.kieu !== 'pdf' && o.m.kieu !== 'anh') return chu('Bài tập này mở khi con đăng ký học trải nghiệm tại Lino. Anh chị gọi hoặc nhắn Zalo 0789 251 499 nhé.');
        if (nho && o.m.kieu === 'pdf' && o.m.trang > 1 && o.m.nho) thuNho = true;
        else {
          const t = await env.TEP.getWithMetadata('thu:' + id, { type: 'arrayBuffer' });
          if (!t.value) return chu('Bản xem thử của bài này đang được chuẩn bị. Anh chị quay lại sau ít phút nhé.');
          const tm = t.metadata || {};
          return new Response(t.value, { headers: {
            'content-type': tm.mime || 'application/octet-stream',
            'content-disposition': (tai ? 'attachment' : 'inline') + "; filename*=UTF-8''" + encodeURIComponent('xem-thu-' + (tm.ten || id)),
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
    if (!mo.has(id)) {
      return new Response('Tài liệu này cần mở khoá. Anh chị vào trang Bài tập về nhà để mở khoá nhé.', {
        status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
      });
    }
  }

  const co = tra || rieng ? null : await caches.default.match(khoa);
  if (co) return co;

  let r = await env.TEP.getWithMetadata((nho ? 'nho:' : 'tep:') + id, { type: 'arrayBuffer' });
  if (!r.value && nho && !tra && !thuNho) r = await env.TEP.getWithMetadata('tep:' + id, { type: 'arrayBuffer' });
  if (!r.value) return new Response('File này không còn nữa.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });

  const m = r.metadata || {};
  const mime = m.mime || 'application/octet-stream';
  const xem = !tai && (mime === 'application/pdf' || mime.indexOf('image/') === 0);
  const h = new Headers({
    'content-type': mime,
    'content-disposition': (xem ? 'inline' : 'attachment') + "; filename*=UTF-8''" + encodeURIComponent(m.ten || id),
    'cache-control': rieng ? 'private, no-store' : tra && !nho ? 'private, no-store' : 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer'
  });
  if (mime.indexOf('image/') === 0) h.set('content-security-policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'");
  const res = new Response(r.value, { headers: h });
  if (!rieng && (!tra || nho)) ctx.waitUntil(caches.default.put(khoa, res.clone()));
  return res;
}
