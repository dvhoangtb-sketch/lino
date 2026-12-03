/* Lino editor: the "✨ Mẫu" (ready-made looks) and "🖼️ Ảnh" (swap and edit
   the site's photos) tabs. Loaded by editor.js, which passes in its helpers.

   Photos: every <img>, <source> and video poster that points at the site's own
   files (assets/…, video/…) can be replaced. The owner picks the photo in use,
   a new photo from the computer/phone, or one uploaded before; adjusts light,
   contrast, colour, adds a line of text or the Lino logo; the result is drawn
   on a canvas in the browser, uploaded to the file store (list "anh-web") and
   saved in the design as D.anh["assets/group.webp"] = { id, tep, w, h }.
   The Cloudflare function then swaps the address in every page it sends. */
import { MAU_WEB, KIEU, KIEU_GOC, khoaAnh, urlAnh } from './tao-css.js?v=202612031200';

const TEN_KIEU = { nut: 'Nút bấm', the: 'Khung, thẻ', nen: 'Nền trang', bong: 'Bóng đổ' };
const NEN_MAU = {
  phang: '',
  cham: 'radial-gradient(rgba(0,0,0,.14) 1px, transparent 1.4px) 0 0/9px 9px',
  luoi: 'linear-gradient(rgba(0,0,0,.07) 1px, transparent 1px) 0 0/10px 10px, linear-gradient(90deg, rgba(0,0,0,.07) 1px, transparent 1px) 0 0/10px 10px',
  loang: 'radial-gradient(80% 70% at 0 0, rgba(255,255,255,.0), transparent), radial-gradient(70% 60% at 100% 0, rgba(0,0,0,.06), transparent)'
};

/* ---------------------------------------------------------------- Mẫu --- */
export function veMauWeb(than, s, esc) {
  const dang = s.mauWeb || (!s.mau && !s.kieu && !(s.chu && (s.chu.tieuDe || s.chu.noiDung)) ? 'lino' : '');
  const k = Object.assign({}, KIEU_GOC, s.kieu || {});
  const the = (m) => {
    const mau = Object.assign({ chinh: '#CC0000', nen: '#FCFAF6', nenNhat: '#FBEDEA', chu: '#1C1114', chuPhu: '#66565A' }, m.mau);
    const kk = Object.assign({}, KIEU_GOC, m.kieu);
    const td = (m.chu && m.chu.tieuDe) || 'Bricolage Grotesque', nd = (m.chu && m.chu.noiDung) || 'Be Vietnam Pro';
    const r = kk.nut === 'tron' ? '99px' : kk.nut === 'bo' ? '6px' : '2px';
    const rt = kk.the === 'tron' ? '10px' : kk.the === 'vua' ? '6px' : '2px';
    return `<button type="button" class="gd-mw" data-mau-web="${m.k}" aria-pressed="${dang === m.k}">
      <span class="gd-mw__xem" style="background:${mau.nen};${NEN_MAU[kk.nen] ? 'background-image:' + NEN_MAU[kk.nen] + ';' : ''}">
        <i class="gd-mw__thanh" style="background:${mau.chinh}"></i>
        <b style="font-family:'${td}';color:${mau.chu}">Học ngôn ngữ</b>
        <small style="font-family:'${nd}';color:${mau.chuPhu}">chạm tương lai</small>
        <span class="gd-mw__o" style="background:${mau.nenNhat};border-radius:${rt}${kk.bong === 'noi' ? ';box-shadow:0 6px 10px -6px rgba(0,0,0,.45)' : ''}"></span>
        <em style="background:${mau.chinh};border-radius:${r};font-family:'${nd}'">Đăng ký</em>
      </span>
      <span class="gd-mw__ten">${esc(m.ten)}</span><small class="gd-mw__mo">${esc(m.mo)}</small></button>`;
  };
  than.innerHTML = `
    <p class="gd-ghi">Bấm một mẫu: cả web đổi màu, font chữ, kiểu nút, khung và nền. <b>Nội dung, ảnh, bố cục giữ nguyên.</b> Ưng thì bấm "Lưu lên web", chưa ưng bấm "Hoàn tác".</p>
    <div class="gd-mauweb">${MAU_WEB.map(the).join('')}</div>
    <p class="gd-muc">Chỉnh thêm kiểu dáng</p>
    ${Object.keys(KIEU).map((x) => `<div class="gd-kieu"><span>${TEN_KIEU[x]}</span><div>${KIEU[x].map(([v, t]) =>
      `<button type="button" data-kieu="${x}:${v}" aria-pressed="${k[x] === v}">${t}</button>`).join('')}</div></div>`).join('')}
    <p class="gd-ghi">Muốn đổi riêng màu hay font thì vào thẻ Màu, Chữ. Bấm vào một mẫu khác là đổi lại toàn bộ.</p>`;
}

export function apMauWeb(D, k) {
  const m = MAU_WEB.find((x) => x.k === k);
  if (!m) return;
  const co = D.chu && D.chu.co;
  D.mau = Object.assign({}, m.mau);
  D.chu = Object.assign({}, m.chu);
  if (co) D.chu.co = co;
  D.kieu = Object.assign({}, m.kieu);
  D.mauWeb = m.k;
}

/* ----------------------------------------------------------- Ảnh tab --- */
function nguonCua(e) {
  const at = e.tagName === 'IMG' ? 'src' : e.tagName === 'SOURCE' ? 'srcset' : 'poster';
  return e.getAttribute('data-anh-goc') || (e.getAttribute(at) || '').trim().split(/\s+/)[0];
}
export function anhTrenTrang(laUi) {
  const ds = new Map();
  document.querySelectorAll('img, source[srcset], video[poster]').forEach((e) => {
    if (laUi(e)) return;
    const k = khoaAnh(nguonCua(e));
    if (!k) return;
    const hien = e.tagName === 'SOURCE' ? (e.parentElement && e.parentElement.querySelector('img')) || e : e;
    if (!ds.has(k)) ds.set(k, { k, el: hien, ten: (hien.getAttribute && (hien.getAttribute('alt') || hien.getAttribute('aria-label'))) || '' });
  });
  return [...ds.values()];
}

export function veAnh(than, s, laUi, esc) {
  const ds = anhTrenTrang(laUi);
  const map = s.anh || {};
  const doi = ds.filter((a) => map[a.k]).length;
  than.innerHTML = `
    <p class="gd-ghi">Thay ảnh bằng ảnh mới, chỉnh sáng, màu, chèn chữ hoặc logo. Trang này có <b>${ds.length}</b> ảnh${doi ? `, đã thay <b>${doi}</b>` : ''}. Ảnh thay xong hiện ngay ở đây; bấm "Lưu lên web" để phụ huynh thấy.</p>
    <div class="gd-dsanh">${ds.map((a) => `<div class="gd-dsanh__d${map[a.k] ? ' is-doi' : ''}">
      <button type="button" class="gd-dsanh__hinh" data-anh-xem="${esc(a.k)}" title="Xem ảnh này trên trang"><img src="${map[a.k] ? urlAnh(map[a.k]) : '/' + esc(a.k)}" alt="" loading="lazy"></button>
      <div><b>${esc(a.ten || a.k.split('/').pop())}</b><small>${map[a.k] ? '✓ Đã thay ảnh' : esc(a.k)}</small>
        <div class="gd-hang"><button type="button" class="gd-nut gd-nut--chinh" data-anh-sua="${esc(a.k)}">✏️ Sửa / thay</button>${map[a.k] ? `<button type="button" class="gd-nut" data-anh-goc-ve="${esc(a.k)}">↺ Ảnh gốc</button>` : ''}</div></div></div>`).join('') ||
      '<p class="gd-ghi">Trang này chưa có ảnh nào thay được. Anh chọn trang khác ở ô phía trên.</p>'}</div>`;
}

/* -------------------------------------------------------- photo editor -- */
const LOC = [
  ['goc', 'Gốc', { sang: 100, tuong: 100, ruc: 100, am: 0, them: '' }],
  ['tuoi', 'Tươi sáng', { sang: 112, tuong: 106, ruc: 122, am: 4, them: '' }],
  ['am', 'Ấm áp', { sang: 104, tuong: 102, ruc: 110, am: 28, them: '' }],
  ['mat', 'Mát lạnh', { sang: 103, tuong: 104, ruc: 95, am: -26, them: '' }],
  ['ruc', 'Rực rỡ', { sang: 104, tuong: 114, ruc: 150, am: 6, them: '' }],
  ['den', 'Trắng đen', { sang: 102, tuong: 112, ruc: 100, am: 0, them: 'grayscale(100%)' }],
  ['xua', 'Cổ điển', { sang: 102, tuong: 94, ruc: 88, am: 14, them: 'sepia(40%)' }]
];

function taiAnh(src) {
  return new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = src; });
}

/* draw the photo with every setting onto canvas c (longest side max px) */
function ve(c, goc, st, logo, max) {
  const w0 = goc.naturalWidth || goc.width, h0 = goc.naturalHeight || goc.height;
  const k = Math.min(1, max / Math.max(w0, h0));
  const W = c.width = Math.max(1, Math.round(w0 * k)), H = c.height = Math.max(1, Math.round(h0 * k));
  const g = c.getContext('2d');
  g.save();
  try { g.filter = `brightness(${st.sang}%) contrast(${st.tuong}%) saturate(${st.ruc}%) ${st.them || ''}`.trim(); } catch (e) {}
  g.drawImage(goc, 0, 0, W, H);
  g.restore();
  if (st.am) {
    g.save(); g.globalCompositeOperation = 'soft-light';
    g.fillStyle = st.am > 0 ? `rgba(255,140,20,${Math.min(0.6, st.am / 70)})` : `rgba(20,120,255,${Math.min(0.6, -st.am / 70)})`;
    g.fillRect(0, 0, W, H); g.restore();
  }
  if (st.chu && st.chu.trim()) {
    const px = Math.max(12, Math.round(W * st.co / 100));
    g.save();
    g.font = `800 ${px}px "Be Vietnam Pro", system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const tu = st.chu.trim().split(/\s+/), dong = [];
    let cur = '';
    tu.forEach((t) => { const thu = cur ? cur + ' ' + t : t; if (g.measureText(thu).width > W * 0.88 && cur) { dong.push(cur); cur = t; } else cur = thu; });
    if (cur) dong.push(cur);
    const lh = px * 1.2, cao = dong.length * lh;
    const y0 = st.viTri === 'tren' ? H * 0.06 + lh / 2 : st.viTri === 'giua' ? H / 2 - cao / 2 + lh / 2 : H - H * 0.06 - cao + lh / 2;
    if (st.dai) {
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(0, y0 - lh / 2 - px * 0.35, W, cao + px * 0.7);
    } else { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = px * 0.25; g.shadowOffsetY = px * 0.06; }
    g.fillStyle = st.mauChu;
    dong.forEach((d, i) => g.fillText(d, W / 2, y0 + i * lh, W * 0.94));
    g.restore();
  }
  if (st.logo && logo) {
    const lw = Math.round(W * st.coLogo / 100), lh2 = Math.round(lw * (logo.naturalHeight / logo.naturalWidth));
    const m = Math.round(Math.min(W, H) * 0.035);
    const x = st.gocLogo.indexOf('trai') >= 0 ? m : W - lw - m;
    const y = st.gocLogo.indexOf('tren') >= 0 ? m : H - lh2 - m;
    g.drawImage(logo, x, y, lw, lh2);
  }
}

/* opens the editor for photo key k; xong({id,tep,w,h}) when a new photo is in place */
export function moSuaAnh(k, ctx) {
  const { tao, esc, bao, mk, D } = ctx;
  const hienTai = D.anh && D.anh[k] ? urlAnh(D.anh[k]) : '/' + k;
  const st = { sang: 100, tuong: 100, ruc: 100, am: 0, them: '', loc: 'goc', chu: '', co: 7, mauChu: '#ffffff', viTri: 'duoi', dai: true, logo: false, gocLogo: 'duoi-phai', coLogo: 22, loaiLogo: 'trang' };
  let goc = null, nguon = 'dang', khoId = null, daChinh = false;
  const logos = {};
  const m = tao(`<div class="gd-mo gd-ui gd-mo--anh" data-lenis-prevent><div class="gd-hop gd-sa" role="dialog" aria-modal="true" aria-label="Sửa ảnh">
    <div class="gd-sa__xem"><canvas></canvas><p class="gd-ghi" data-sa-ghi>Đang mở ảnh…</p></div>
    <div class="gd-sa__bang">
      <p class="gd-muc">1. Chọn ảnh</p>
      <div class="gd-sa__nguon"><button type="button" class="gd-nut" data-sa="dang" aria-pressed="true">🖼 Ảnh đang dùng</button><button type="button" class="gd-nut" data-sa="may" aria-pressed="false">⬆ Chọn từ máy</button><button type="button" class="gd-nut" data-sa="kho" aria-pressed="false">🗂 Ảnh đã tải</button></div>
      <div class="gd-sa__kho" hidden></div>
      <input type="file" accept="image/*" hidden>
      <p class="gd-muc">2. Bộ lọc nhanh</p>
      <div class="gd-sa__loc">${LOC.map(([v, t]) => `<button type="button" data-loc="${v}" aria-pressed="${v === 'goc'}">${t}</button>`).join('')}</div>
      <p class="gd-muc">3. Chỉnh sáng và màu</p>
      ${[['sang', 'Độ sáng', 50, 160], ['tuong', 'Tương phản', 50, 160], ['ruc', 'Độ rực màu', 0, 200], ['am', 'Ấm ↔ lạnh', -50, 50]].map(([x, t, a, b]) =>
        `<label class="gd-keo gd-keo--nho"><span><b>${t}</b><output data-ra="${x}">${x === 'am' ? 0 : 100}</output></span><input type="range" data-st="${x}" min="${a}" max="${b}" value="${x === 'am' ? 0 : 100}"></label>`).join('')}
      <p class="gd-muc">4. Chữ trên ảnh</p>
      <input class="gd-o" data-st="chu" maxlength="80" placeholder="VD: Khai giảng khoá mới 2027">
      <div class="gd-sa__hai">
        <label>Cỡ chữ<input type="range" data-st="co" min="3" max="14" value="7"></label>
        <label>Màu chữ<input type="color" data-st="mauChu" value="#ffffff"></label>
      </div>
      <div class="gd-sa__hai">
        <label>Vị trí<select data-st="viTri"><option value="tren">Trên</option><option value="giua">Giữa</option><option value="duoi" selected>Dưới</option></select></label>
        <label class="gd-chk"><input type="checkbox" data-st="dai" checked> Dải nền tối sau chữ</label>
      </div>
      <p class="gd-muc">5. Logo trên ảnh</p>
      <label class="gd-chk"><input type="checkbox" data-st="logo"> Đóng logo Lino lên ảnh</label>
      <div class="gd-sa__hai">
        <label>Góc<select data-st="gocLogo"><option value="tren-trai">Trên trái</option><option value="tren-phai">Trên phải</option><option value="duoi-trai">Dưới trái</option><option value="duoi-phai" selected>Dưới phải</option></select></label>
        <label>Màu logo<select data-st="loaiLogo"><option value="trang">Trắng</option><option value="do">Đỏ</option></select></label>
      </div>
      <label class="gd-keo gd-keo--nho"><span><b>Cỡ logo</b><output data-ra="coLogo">22</output></span><input type="range" data-st="coLogo" min="8" max="45" value="22"></label>
      <div class="gd-hang gd-hang--phai gd-sa__nut"><button type="button" class="gd-nut" data-sa="thoi">Thôi</button><button type="button" class="gd-nut gd-nut--chinh" data-sa="dung">✓ Dùng ảnh này</button></div>
    </div></div></div>`);
  const c = m.querySelector('canvas'), ghi = m.querySelector('[data-sa-ghi]'), tep = m.querySelector('input[type=file]'), kho = m.querySelector('.gd-sa__kho');
  let henVe = 0;
  async function logoCua() {
    if (!st.logo) return null;
    const src = st.loaiLogo === 'trang' ? '/assets/logo-word-white.webp' : '/assets/logo-word.webp';
    if (!logos[src]) logos[src] = await taiAnh(src).catch(() => null);
    return logos[src];
  }
  function veXem() {
    clearTimeout(henVe);
    henVe = setTimeout(async () => {
      if (!goc) return;
      ve(c, goc, st, await logoCua(), 900);
      const w0 = goc.naturalWidth || goc.width, h0 = goc.naturalHeight || goc.height;
      ghi.textContent = (nguon === 'may' ? 'Ảnh mới từ máy' : nguon === 'kho' ? 'Ảnh đã tải lên trước đây' : 'Ảnh đang dùng trên web') + ' · ' + w0 + '×' + h0 + ' px';
    }, 30);
  }
  async function dat(src, loai, id) {
    ghi.textContent = 'Đang mở ảnh…';
    try { goc = await taiAnh(src); nguon = loai; khoId = id || null; m.querySelectorAll('[data-sa]').forEach((b) => { if (b.dataset.sa === 'dang' || b.dataset.sa === 'may' || b.dataset.sa === 'kho') b.setAttribute('aria-pressed', b.dataset.sa === loai); }); veXem(); }
    catch (e) { ghi.textContent = 'Không mở được ảnh này. Anh chọn ảnh khác (JPG, PNG, WebP).'; }
  }
  function dong() { m.remove(); }
  m.addEventListener('input', (e) => {
    const x = e.target.dataset.st; if (!x) return;
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? Number(e.target.value) : e.target.value;
    st[x] = v; daChinh = true;
    const o = m.querySelector(`[data-ra="${x}"]`); if (o) o.textContent = v;
    veXem();
  });
  m.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) { if (e.target === m) dong(); return; }
    if (b.dataset.loc) {
      const l = LOC.find((x) => x[0] === b.dataset.loc); Object.assign(st, l[2]); st.loc = l[0]; daChinh = l[0] !== 'goc' || daChinh;
      m.querySelectorAll('[data-loc]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      ['sang', 'tuong', 'ruc', 'am'].forEach((x) => { const r = m.querySelector(`[data-st="${x}"]`); r.value = st[x]; m.querySelector(`[data-ra="${x}"]`).textContent = st[x]; });
      veXem(); return;
    }
    if (b.dataset.khoId) { kho.hidden = true; dat('/tep/' + b.dataset.khoId + '/' + encodeURIComponent(b.dataset.khoTep), 'kho', { id: b.dataset.khoId, tep: b.dataset.khoTep, w: +b.dataset.w || 0, h: +b.dataset.h || 0 }); return; }
    const sa = b.dataset.sa;
    if (sa === 'thoi') { dong(); return; }
    if (sa === 'dang') { kho.hidden = true; dat(hienTai, 'dang'); return; }
    if (sa === 'may') { tep.click(); return; }
    if (sa === 'kho') {
      kho.hidden = !kho.hidden;
      if (!kho.hidden) {
        kho.innerHTML = '<p class="gd-ghi">Đang tải danh sách…</p>';
        try {
          const j = await (await fetch('/api/muc?k=anh-web', { cache: 'no-store' })).json();
          const ds = (j && j.ds) || [];
          kho.innerHTML = ds.length ? ds.map((a) => `<button type="button" data-kho-id="${a.id}" data-kho-tep="${esc(a.tep || 'anh')}" data-w="${a.w || ''}" data-h="${a.h || ''}" title="${esc(a.ten || '')}"><img src="/tep/${a.id}/${encodeURIComponent(a.tep || 'anh')}?nho=1" alt="" loading="lazy"></button>`).join('')
            : '<p class="gd-ghi">Chưa có ảnh nào được tải lên. Anh bấm "Chọn từ máy".</p>';
        } catch (er) { kho.innerHTML = '<p class="gd-ghi">Chưa tải được danh sách, anh thử lại.</p>'; }
      }
      return;
    }
    if (sa === 'dung') {
      if (!goc) return;
      /* nothing changed: reuse the photo as it is */
      if (!daChinh && nguon === 'dang') { dong(); return; }
      if (!daChinh && nguon === 'kho' && khoId) { dong(); ctx.xong(khoId); return; }
      b.disabled = true; b.textContent = 'Đang lưu ảnh…';
      try {
        const lon = document.createElement('canvas');
        ve(lon, goc, st, await logoCua(), 2000);
        const blob = await new Promise((ok) => lon.toBlob((x) => (x && x.type === 'image/webp' ? ok(x) : lon.toBlob(ok, 'image/jpeg', 0.86)), 'image/webp', 0.86));
        const duoi = blob.type === 'image/webp' ? 'webp' : 'jpg';
        const ten = k.split('/').pop().replace(/\.[^.]+$/, '') + '-' + Date.now().toString(36);
        const fd = new FormData();
        fd.append('k', 'anh-web'); fd.append('ten', ten); fd.append('file', blob, ten + '.' + duoi);
        fd.append('w', lon.width); fd.append('h', lon.height);
        const r = await fetch('/api/tai-len', { method: 'POST', headers: { 'X-Mat-Khau': encodeURIComponent(mk()) }, body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.loi || 'Chưa lưu được ảnh.');
        dong();
        ctx.xong({ id: j.muc.id, tep: j.muc.tep, w: j.muc.w || lon.width, h: j.muc.h || lon.height });
      } catch (er) { bao(er.message || 'Mất kết nối, chưa lưu được ảnh.', 5000); b.disabled = false; b.textContent = '✓ Dùng ảnh này'; }
    }
  });
  tep.addEventListener('change', () => {
    const f = tep.files && tep.files[0]; tep.value = '';
    if (!f) return;
    const u = URL.createObjectURL(f);
    daChinh = true;
    dat(u, 'may');
  });
  document.body.appendChild(m);
  dat(hienTai, 'dang');
}
