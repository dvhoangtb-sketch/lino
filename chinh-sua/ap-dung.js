/* Lino: applies the owner's saved layout before the scroll engine starts, and
   opens the design editor when the page is visited with ?sua.
   Runs after </main> and before scrollcraft.js on every page.

   Each element present in the HTML gets data-ed="<path>": the nearest ancestor
   id, then the child index at each level (for example "o-nha/2/1"). The path
   is taken before anything moves, so saved moves and hides keep pointing at
   the same element. Elements other scripts add later have no path. */
(function () {
  var D = window.LINO_GD || {};
  var key = (function (p) {
    p = p.replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '');
    return p === '' ? '/' : p;
  })(location.pathname);
  var T = (D.trang && D.trang[key]) || null;

  /* photos the owner replaced in ?sua (D.anh: "assets/group.webp" → uploaded file).
     The Cloudflare function already swaps them in the HTML; this also covers
     photos other scripts add later, and the editor's live preview. */
  var KHOA_ANH = /^(?:https?:\/\/[^/]+)?\/?((?:assets|video)\/[\w-]+?)(?:-m)?\.(webp|jpe?g|png|gif|avif)(?:[?#].*)?$/i;
  function khoaAnh(src) { var m = KHOA_ANH.exec(String(src || '').trim()); return m ? m[1] + '.' + m[2].toLowerCase() : null; }
  var mapCuoi = D.anh || {};
  /* map: the swaps to show (the editor passes its live copy); without it the last one is reused */
  window.LinoDoiAnh = function (map, goc) {
    if (map) mapCuoi = map;
    map = mapCuoi;
    [].forEach.call((goc || document).querySelectorAll('img, source[srcset], video[poster]'), function (e) {
      if (e.closest && e.closest('.gd-ui')) return;
      var at = e.tagName === 'IMG' ? 'src' : e.tagName === 'SOURCE' ? 'srcset' : 'poster';
      var cu = e.getAttribute('data-anh-goc') || e.getAttribute(at);
      var k = khoaAnh(String(cu || '').split(/\s+/)[0]);
      if (!k) return;
      if (!e.hasAttribute('data-anh-goc')) e.setAttribute('data-anh-goc', cu);
      var a = map[k];
      var moi = a ? '/tep/' + a.id + '/' + encodeURIComponent(a.tep || 'anh') : e.getAttribute('data-anh-goc');
      if (e.getAttribute(at) !== moi) e.setAttribute(at, moi);
    });
  };
  if (D.anh && Object.keys(D.anh).length) {
    var henAnh = 0;
    var doi = function () { window.LinoDoiAnh(); };
    doi();
    if (window.MutationObserver) new MutationObserver(function () { clearTimeout(henAnh); henAnh = setTimeout(doi, 120); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }

  var sua = /[?&]sua(=|&|$)/.test(location.search);
  try {
    if (sua) sessionStorage.setItem('gd-sua', '1');
    else sua = sessionStorage.getItem('gd-sua') === '1';
  } catch (e) {}

  if (!T && !sua) return;

  var ID = /^[A-Za-z][\w-]{0,40}$/;
  var BO = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, NOSCRIPT: 1, LINK: 1 };
  function danh(el, goc) {
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (BO[c.tagName]) continue;
      var p = c.id && ID.test(c.id) ? c.id : goc + '/' + (i + 1);
      c.setAttribute('data-ed', p);
      if (sua) c.setAttribute('data-edi', i);
      if (c.namespaceURI === 'http://www.w3.org/1999/xhtml') danh(c, p);
    }
  }
  danh(document.body, 'body');

  function sapXep(cha, ds) {
    var kids = [].filter.call(cha.children, function (c) { return ds.indexOf(c.getAttribute('data-ed')) >= 0; });
    var dung = kids.slice().sort(function (a, b) { return ds.indexOf(a.getAttribute('data-ed')) - ds.indexOf(b.getAttribute('data-ed')); });
    var moc = kids.map(function (k) { var m = document.createComment(''); cha.insertBefore(m, k); return m; });
    dung.forEach(function (k, i) { cha.insertBefore(k, moc[i]); });
    moc.forEach(function (m) { cha.removeChild(m); });
  }
  if (T && T.thuTu) {
    for (var p in T.thuTu) {
      var cha = document.querySelector('[data-ed="' + p + '"]');
      if (cha) sapXep(cha, T.thuTu[p]);
    }
  }
  window.LinoSapXep = sapXep;

  if (sua) {
    var me = document.currentScript && document.currentScript.src;
    var v = (me && me.split('?')[1]) || '';
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/chinh-sua/editor.css?' + v;
    document.head.appendChild(l);
    var start = function () { import('/chinh-sua/editor.js?' + v); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})();
