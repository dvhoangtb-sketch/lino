import { lamSach, taoCss, linkFont, trangCua, khoaAnh, urlAnh } from '../chinh-sua/tao-css.js';
import { quyenPH, soMoThu } from '../chinh-sua/tep-chung.js';
import { docMangJS } from '../chinh-sua/doc-js.js';
import { anhChiaSe } from '../chinh-sua/anh-chia-se.js';

/* Lino: writes the owner's saved design (colours, fonts, brightness, moved or
   hidden elements) into each HTML page before it leaves Cloudflare, so a
   visitor never sees the old look flash first. If anything goes wrong the
   page is sent exactly as it is in GitHub. */
export async function onRequest(ctx) {
  var request = ctx.request, env = ctx.env;
  var url = new URL(request.url);
  var path = url.pathname.replace(/\/+/g, '/');
  /* files that only belong in the GitHub repo, not on the website */
  if (path === '/CLAUDE.md' || path.indexOf('/apps-script/') === 0 || path.indexOf('/luyen-thi/cong-cu/') === 0) {
    return new Response('Không tìm thấy trang.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  /* the Tài liệu library is for listed parents while the owner has login switched on */
  if (path === '/data/tai-lieu.js') {
    var quyen = '';
    try { quyen = await quyenPH(env, request); } catch (e) { quyen = ''; }
    var JS = { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' };
    if (!quyen) return new Response('window.LINO_DOCS=[];window.LINO_CAN_DN=true;', { headers: JS });
    var h0 = new Headers(request.headers);
    h0.delete('If-None-Match'); h0.delete('If-Modified-Since');
    var tl = await ctx.next(new Request(request, { headers: h0 }));
    if (quyen === 'thu') {
      /* trial: in each age group up to the first 50% come whole, the rest only by name */
      var ds = docMangJS(await tl.text()) || [];
      var tong = {}, dem = {};
      ds.forEach(function (d) { tong[d.nhom] = (tong[d.nhom] || 0) + 1; });
      ds = ds.map(function (d) {
        dem[d.nhom] = (dem[d.nhom] || 0) + 1;
        return dem[d.nhom] <= soMoThu(tong[d.nhom]) ? d : { id: d.id, nhom: d.nhom, kynang: d.kynang, ten: d.ten, khoa: true };
      });
      return new Response('window.LINO_DOCS=' + JSON.stringify(ds).replace(/</g, '\\u003c') + ';window.LINO_PH_THU=true;', { headers: JS });
    }
    var r0 = new Response(tl.body, tl);
    r0.headers.set('cache-control', 'no-store');
    return r0;
  }
  if (request.method !== 'GET' || url.pathname.indexOf('/api/') === 0 || url.pathname.indexOf('/tep/') === 0 || !env.GIAO_DIEN) return ctx.next();

  var raw = null;
  try { raw = await env.GIAO_DIEN.get('giao-dien', { cacheTtl: 60 }); } catch (e) { raw = null; }
  if (!raw) return ctx.next();

  /* always fetch a full page: a 304 would let the browser keep an old design */
  var h = new Headers(request.headers);
  h.delete('If-None-Match'); h.delete('If-Modified-Since');
  var res = await ctx.next(new Request(request, { headers: h }));
  if (!res.ok || (res.headers.get('content-type') || '').indexOf('text/html') < 0) return res;

  try {
    var d = lamSach(JSON.parse(raw));
    var css = taoCss(d, trangCua(url.pathname), false);
    var font = linkFont(d, false);
    var data = JSON.stringify(d).replace(/</g, '\u003c');
    var out = new HTMLRewriter()
      .on('head', { element: function (e) {
        e.append((font ? '<link rel="stylesheet" href="' + font + '">' : '') +
          '<style id="gd-style">' + css + '</style><script>window.LINO_GD=' + data + ';</script>', { html: true });
      } })
      .on('meta[name="theme-color"]', { element: function (e) { if (d.mau && d.mau.chinh) e.setAttribute('content', d.mau.chinh); } });
    /* photos the owner replaced: send the new address straight away (no flash of the old photo) */
    if (d.anh) {
      var doiAnh = function (at) {
        return { element: function (e) {
          var v = e.getAttribute(at);
          var k = v && khoaAnh(v.trim().split(/\s+/)[0]);
          if (!k || !d.anh[k]) return;
          e.setAttribute('data-anh-goc', v);
          e.setAttribute(at, urlAnh(d.anh[k]));
        } };
      };
      out = out.on('img[src]', doiAnh('src')).on('source[srcset]', doiAnh('srcset')).on('video[poster]', doiAnh('poster'))
        .on('link[rel="preload"][as="image"]', doiAnh('href'));
    }
    /* the picture Zalo and Facebook show for a sent link follows the photo at the top of the site */
    var cs = anhChiaSe(d);
    if (cs) {
      var ghiThe = function (v) { return { element: function (e) { if (v) e.setAttribute('content', String(v)); else e.remove(); } }; };
      out = out.on('meta[property="og:image"]', ghiThe(new URL(cs.url, 'https://linoedugroup.com').href))
        .on('meta[property="og:image:width"]', ghiThe(cs.w)).on('meta[property="og:image:height"]', ghiThe(cs.h));
    }
    out = out.transform(res);
    var r = new Response(out.body, out);
    r.headers.delete('etag'); r.headers.delete('last-modified');
    r.headers.set('cache-control', 'no-cache');
    return r;
  } catch (e) {
    return res;
  }
}
