/* Lino: the owner's design settings, shared by the Cloudflare function (which
   writes them into each page before it is sent) and the in-page editor (which
   previews them live). Everything that reaches the page passes lamSach first,
   so only known colours, fonts, numbers and element paths ever become CSS. */

export const PHAN_CACH = 860; /* px: at or below this width a visitor is on "điện thoại" */

export const MAU = [
  { k: 'chinh',   ten: 'Màu chủ đạo',        ghi: 'Nút bấm, chữ nhấn, biểu tượng',     vars: ['--red', '--sc-accent'], md: '#CC0000' },
  { k: 'dam',     ten: 'Màu chủ đạo đậm',    ghi: 'Nút khi rê chuột vào',               vars: ['--red-deep'],           md: '#A80000' },
  { k: 'nen',     ten: 'Màu nền trang',      ghi: 'Nền chính của cả trang',             vars: ['--paper', '--sc-canvas'], md: '#FCFAF6' },
  { k: 'nenNhat', ten: 'Màu nền nhạt',       ghi: 'Ô, thẻ, nút phụ',                    vars: ['--blush'],              md: '#FBEDEA' },
  { k: 'chu',     ten: 'Màu chữ chính',      ghi: 'Tiêu đề và nội dung',                vars: ['--sc-ink'],             md: '#1C1114' },
  { k: 'chuPhu',  ten: 'Màu chữ phụ',        ghi: 'Dòng mô tả, chú thích',              vars: ['--sc-ink-soft'],        md: '#66565A' },
  { k: 'toi',     ten: 'Màu nền phần tối',   ghi: 'Phần tiếng Nhật',                    vars: ['--night'],              md: '#170A0D' }
];

export const BO_MAU = [
  { ten: 'Đỏ Lino (gốc)', m: {} },
  { ten: 'Xanh biển',  m: { chinh: '#1E63D6', dam: '#154AA3', nen: '#F7FAFF', nenNhat: '#E6EEFC', chu: '#0F1A2E', chuPhu: '#556179', toi: '#0B1426' } },
  { ten: 'Xanh lá',    m: { chinh: '#1F9D55', dam: '#167A41', nen: '#F8FBF7', nenNhat: '#E4F4EA', chu: '#10201A', chuPhu: '#4F6157', toi: '#0B1A12' } },
  { ten: 'Cam vui tươi', m: { chinh: '#F2711C', dam: '#C95A10', nen: '#FFFBF5', nenNhat: '#FFEBD9', chu: '#2A1A0E', chuPhu: '#6D5848', toi: '#1E120A' } },
  { ten: 'Tím',        m: { chinh: '#7B3FE4', dam: '#5E2BB8', nen: '#FBF9FF', nenNhat: '#EEE6FD', chu: '#1B1230', chuPhu: '#61587A', toi: '#130B24' } },
  { ten: 'Hồng',       m: { chinh: '#E0457B', dam: '#B83360', nen: '#FFF9FB', nenNhat: '#FCE6EE', chu: '#2A0F19', chuPhu: '#765563', toi: '#1F0A12' } }
];

/* Every family here ships Vietnamese glyphs on Google Fonts. */
export const FONTS = [
  { ten: 'Be Vietnam Pro',      g: 'Be+Vietnam+Pro:wght@400;500;600;700;800', kieu: 'Hiện đại' },
  { ten: 'Bricolage Grotesque', g: 'Bricolage+Grotesque:opsz,wght@12..96,400..800', kieu: 'Hiện đại' },
  { ten: 'Montserrat',          g: 'Montserrat:wght@400;500;600;700;800', kieu: 'Hiện đại' },
  { ten: 'Inter',               g: 'Inter:wght@400;500;600;700;800', kieu: 'Hiện đại' },
  { ten: 'Roboto',              g: 'Roboto:wght@400;500;700;900', kieu: 'Hiện đại' },
  { ten: 'Lexend',              g: 'Lexend:wght@400;500;600;700;800', kieu: 'Dễ đọc' },
  { ten: 'Nunito',              g: 'Nunito:wght@400;600;700;800', kieu: 'Tròn, thân thiện' },
  { ten: 'Quicksand',           g: 'Quicksand:wght@400;500;600;700', kieu: 'Tròn, thân thiện' },
  { ten: 'Baloo 2',             g: 'Baloo+2:wght@400;500;600;700;800', kieu: 'Vui tươi' },
  { ten: 'Comfortaa',           g: 'Comfortaa:wght@400;500;600;700', kieu: 'Vui tươi' },
  { ten: 'Mali',                g: 'Mali:wght@400;500;600;700', kieu: 'Viết tay' },
  { ten: 'Pangolin',            g: 'Pangolin', kieu: 'Viết tay' },
  { ten: 'Lora',                g: 'Lora:wght@400;500;600;700', kieu: 'Có chân, sang trọng' },
  { ten: 'Playfair Display',    g: 'Playfair+Display:wght@400;600;700;800', kieu: 'Có chân, sang trọng' },
  { ten: 'Noto Serif',          g: 'Noto+Serif:wght@400;600;700;800', kieu: 'Có chân, sang trọng' },
  { ten: 'Merriweather',        g: 'Merriweather:wght@400;700;900', kieu: 'Có chân, sang trọng' }
];
export const FONT_GOC = { tieuDe: 'Bricolage Grotesque', noiDung: 'Be Vietnam Pro' };

/* style knobs a template sets (the owner can also change each one) */
export const KIEU = {
  nut: [['tron', 'Nút bo tròn hẳn'], ['bo', 'Nút bo góc vừa'], ['vuong', 'Nút góc vuông']],
  the: [['tron', 'Khung bo tròn nhiều'], ['vua', 'Khung bo vừa'], ['vuong', 'Khung góc vuông']],
  nen: [['phang', 'Nền trơn'], ['cham', 'Nền chấm bi nhẹ'], ['luoi', 'Nền kẻ ô vở'], ['loang', 'Nền loang màu']],
  bong: [['nhe', 'Bóng đổ nhẹ'], ['noi', 'Bóng đổ nổi khối']]
};
export const KIEU_GOC = { nut: 'tron', the: 'tron', nen: 'phang', bong: 'nhe' };

/* Ready-made looks, after styles common on language-centre websites in 2025–2026:
   bright playful sites for young children, clean minimal ones for test prep,
   classic academic ones, Japanese-style, pastel, nature, and bold teen/IELTS.
   Choosing one changes colours, fonts and the style knobs; text, photos and
   layout stay as they are. */
export const MAU_WEB = [
  { k: 'lino', ten: 'Lino gốc', mo: 'Đỏ trường học, ấm áp, tin cậy. Giao diện ban đầu.', mau: {}, chu: {}, kieu: {} },
  { k: 'vui-tuoi', ten: 'Vui tươi mầm non', mo: 'Cam vàng rực rỡ, chữ tròn mập, nền chấm bi. Hợp lớp 3–8 tuổi, Phonics.',
    mau: { chinh: '#F2711C', dam: '#C95A10', nen: '#FFFBF2', nenNhat: '#FFEFD6', chu: '#2A1A0E', chuPhu: '#6D5848', toi: '#1E120A' },
    chu: { tieuDe: 'Baloo 2', noiDung: 'Nunito' }, kieu: { nut: 'tron', the: 'tron', nen: 'cham', bong: 'noi' } },
  { k: 'toi-gian', ten: 'Hiện đại tối giản', mo: 'Trắng xanh, nhiều khoảng trống, chữ gọn. Kiểu web luyện thi IELTS, TOEIC.',
    mau: { chinh: '#2563EB', dam: '#1D4ED8', nen: '#FFFFFF', nenNhat: '#EEF3FF', chu: '#0F172A', chuPhu: '#475569', toi: '#0B1220' },
    chu: { tieuDe: 'Inter', noiDung: 'Inter' }, kieu: { nut: 'bo', the: 'vua', nen: 'phang', bong: 'nhe' } },
  { k: 'hoc-thuat', ten: 'Học thuật sang trọng', mo: 'Xanh navy, nền kem, chữ có chân. Hợp chứng chỉ Cambridge, học viện.',
    mau: { chinh: '#1F3A68', dam: '#142846', nen: '#FBF8F1', nenNhat: '#F1EAD8', chu: '#141B2D', chuPhu: '#5A6275', toi: '#0E1626' },
    chu: { tieuDe: 'Playfair Display', noiDung: 'Be Vietnam Pro' }, kieu: { nut: 'vuong', the: 'vuong', nen: 'phang', bong: 'nhe' } },
  { k: 'nhat-ban', ten: 'Phong cách Nhật Bản', mo: 'Đỏ son, nền giấy, kẻ ô vở. Hợp trung tâm tiếng Nhật, luyện JLPT.',
    mau: { chinh: '#C8102E', dam: '#9E0B23', nen: '#FFFCF8', nenNhat: '#FBECEC', chu: '#1D1416', chuPhu: '#6B5A5D', toi: '#16090C' },
    chu: { tieuDe: 'Noto Serif', noiDung: 'Be Vietnam Pro' }, kieu: { nut: 'bo', the: 'vua', nen: 'luoi', bong: 'nhe' } },
  { k: 'pastel', ten: 'Pastel dễ thương', mo: 'Tím hồng nhẹ, nền loang, chữ tròn. Mềm mại, thân thiện với phụ huynh.',
    mau: { chinh: '#8B5CF6', dam: '#6D3FD8', nen: '#FFF8FC', nenNhat: '#F6EAFE', chu: '#2A1838', chuPhu: '#6E5A7E', toi: '#1A0F24' },
    chu: { tieuDe: 'Quicksand', noiDung: 'Quicksand' }, kieu: { nut: 'tron', the: 'tron', nen: 'loang', bong: 'noi' } },
  { k: 'tu-nhien', ten: 'Xanh tự nhiên', mo: 'Xanh lá tươi, dễ đọc, nền chấm bi. Cảm giác lành mạnh, gần gũi.',
    mau: { chinh: '#16A34A', dam: '#15803D', nen: '#F7FCF8', nenNhat: '#E3F5E9', chu: '#0F2418', chuPhu: '#4B6355', toi: '#0A1A10' },
    chu: { tieuDe: 'Lexend', noiDung: 'Lexend' }, kieu: { nut: 'tron', the: 'vua', nen: 'cham', bong: 'nhe' } },
  { k: 'nang-dong', ten: 'Năng động tuổi teen', mo: 'Xanh điện, chữ đậm mạnh, góc vuông. Hợp học sinh cấp 2–3, luyện thi.',
    mau: { chinh: '#0B6BFF', dam: '#0050CC', nen: '#F5F8FF', nenNhat: '#E2ECFF', chu: '#0A1630', chuPhu: '#4A5876', toi: '#050C1C' },
    chu: { tieuDe: 'Montserrat', noiDung: 'Inter' }, kieu: { nut: 'vuong', the: 'vua', nen: 'luoi', bong: 'noi' } }
];

/* "assets/group-m.webp" (phone copy) and "/assets/group.webp?v=2" both mean the
   photo "assets/group.webp"; only the site's own photos can be swapped. */
export function khoaAnh(src) {
  var m = /^(?:https?:\/\/[^/]+)?\/?((?:assets|video)\/[\w-]+?)(?:-m)?\.(webp|jpe?g|png|gif|avif)(?:[?#].*)?$/i.exec(String(src || '').trim());
  return m ? m[1] + '.' + m[2].toLowerCase() : null;
}
export function urlAnh(a) { return '/tep/' + a.id + '/' + encodeURIComponent(a.tep || 'anh'); }

export const TRANG = [
  { k: '/', ten: 'Trang chủ' },
  { k: '/tai-lieu', ten: 'Tài liệu' },
  { k: '/phat-am', ten: 'Luyện phát âm' },
  { k: '/video-hoc', ten: 'Video học' },
  { k: '/bai-tap', ten: 'Bài tập về nhà' },
  { k: '/chung-nhan', ten: 'Chứng nhận' },
  { k: '/lo-trinh', ten: 'Lộ trình chứng chỉ' }
];

export function trangCua(path) {
  var p = String(path || '/').replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '');
  if (p === '') return '/';
  for (var i = 0; i < TRANG.length; i++) if (TRANG[i].k === p) return p;
  return null;
}

/* ------------------------------------------------------------- cleaning -- */
var HEX = /^#[0-9a-fA-F]{6}$/;
var DUONG = /^[A-Za-z][\w-]{0,40}(\/\d{1,3}){0,14}$/;

function so(v, min, max, md) {
  v = Number(v);
  if (!isFinite(v)) return md;
  return Math.round(Math.min(max, Math.max(min, v)) * 100) / 100;
}
function font(t) {
  for (var i = 0; i < FONTS.length; i++) if (FONTS[i].ten === t) return t;
  return undefined;
}
function viTri(src) {
  var out = {}, n = 0;
  if (!src || typeof src !== 'object') return out;
  for (var p in src) {
    if (n >= 400) break;
    if (!DUONG.test(p) || !Array.isArray(src[p])) continue;
    var a = src[p];
    var x = so(a[0], -4000, 4000, 0), y = so(a[1], -4000, 4000, 0), s = so(a[2], 0.2, 4, 1);
    if (x === 0 && y === 0 && s === 1) continue;
    out[p] = [x, y, s]; n++;
  }
  return out;
}

/* festive decorations and the top picture (drawn by /trang-tri.js) */
export var CHU_DE = ['noel', 'nam-moi', 'tet', 'trung-thu', 'khai-giang', 'halloween'];
function chu(s, max) {
  return typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
}
function lamSachTrangTri(t) {
  if (!t || typeof t !== 'object') return null;
  var o = {};
  if (CHU_DE.indexOf(t.chuDe) >= 0) o.chuDe = t.chuDe;
  var nam = Math.round(Number(t.nam));
  if (nam >= 2000 && nam <= 2100) o.nam = nam;
  var lc = chu(t.loiChuc, 90);
  if (lc) o.loiChuc = lc;
  ['bang', 'treo', 'goc', 'roi'].forEach(function (k) { if (t[k] === false) o[k] = false; });
  if (t.mat === 'it' || t.mat === 'nhieu') o.mat = t.mat;
  var NGAY = /^\d{4}-\d\d-\d\d$/;
  if (NGAY.test(t.tu || '')) o.tu = t.tu;
  if (NGAY.test(t.den || '')) o.den = t.den;
  var a = t.anh;
  if (a && typeof a === 'object' && /^[a-z0-9]{8,24}$/.test(a.id || '')) {
    var x = { id: a.id, tep: String(a.tep || 'anh').replace(/[^\w.\- ()À-ỹ]/g, '').slice(0, 100) || 'anh' };
    var w = Math.round(Number(a.w)), h = Math.round(Number(a.h));
    if (w > 0 && h > 0 && w < 20000 && h < 20000) { x.w = w; x.h = h; }
    x.khung = ['khong', 'tron', 'polaroid', 'vang', 'le-hoi'].indexOf(a.khung) >= 0 ? a.khung : 'tron';
    x.boCuc = ['canh', 'rong', 'chi'].indexOf(a.boCuc) >= 0 ? a.boCuc : 'canh';
    x.tieuDe = chu(a.tieuDe, 120); x.phuDe = chu(a.phuDe, 240); x.nut = chu(a.nut, 40);
    var l = String(a.link || '').trim();
    x.link = /^(\/[^\s"'<>]*|#[\w-]*|https:\/\/[^\s"'<>]+)$/.test(l) ? l.slice(0, 300) : '/#dang-ky';
    x.trang = a.trang === 'tat-ca' ? 'tat-ca' : 'chu';
    if (a.bat === false) x.bat = false;
    o.anh = x;
  }
  return Object.keys(o).length ? o : null;
}

export function lamSach(d) {
  var o = {};
  if (!d || typeof d !== 'object') return o;

  if (d.mau && typeof d.mau === 'object') {
    var m = {};
    MAU.forEach(function (c) { if (HEX.test(d.mau[c.k] || '') && d.mau[c.k].toUpperCase() !== c.md) m[c.k] = d.mau[c.k].toUpperCase(); });
    if (Object.keys(m).length) o.mau = m;
  }
  if (d.sang && typeof d.sang === 'object') {
    var s = { trang: so(d.sang.trang, 70, 130, 100), anh: so(d.sang.anh, 60, 140, 100) };
    if (s.trang !== 100 || s.anh !== 100) o.sang = s;
  }
  if (d.chu && typeof d.chu === 'object') {
    var c = {};
    var td = font(d.chu.tieuDe), nd = font(d.chu.noiDung), co = so(d.chu.co, 80, 130, 100);
    if (td && td !== FONT_GOC.tieuDe) c.tieuDe = td;
    if (nd && nd !== FONT_GOC.noiDung) c.noiDung = nd;
    if (co !== 100) c.co = co;
    if (Object.keys(c).length) o.chu = c;
  }
  if (d.trang && typeof d.trang === 'object') {
    var tr = {};
    TRANG.forEach(function (t) {
      var src = d.trang[t.k];
      if (!src || typeof src !== 'object') return;
      var x = {};
      if (src.thuTu && typeof src.thuTu === 'object') {
        var tt = {}, n = 0;
        for (var p in src.thuTu) {
          if (n >= 200) break;
          if (!DUONG.test(p) || !Array.isArray(src.thuTu[p])) continue;
          var list = src.thuTu[p].filter(function (q) { return typeof q === 'string' && DUONG.test(q); }).slice(0, 300);
          if (list.length > 1) { tt[p] = list; n++; }
        }
        if (Object.keys(tt).length) x.thuTu = tt;
      }
      if (Array.isArray(src.an)) {
        var an = src.an.filter(function (q) { return typeof q === 'string' && DUONG.test(q); }).slice(0, 400);
        if (an.length) x.an = an.filter(function (q, i, a) { return a.indexOf(q) === i; });
      }
      var pc = viTri(src.pc), dt = viTri(src.dt);
      if (Object.keys(pc).length) x.pc = pc;
      if (Object.keys(dt).length) x.dt = dt;
      if (Object.keys(x).length) tr[t.k] = x;
    });
    if (Object.keys(tr).length) o.trang = tr;
  }
  var tt = lamSachTrangTri(d.trangTri);
  if (tt) o.trangTri = tt;
  if (d.kieu && typeof d.kieu === 'object') {
    var kq = {};
    Object.keys(KIEU).forEach(function (k) {
      var v = d.kieu[k];
      if (KIEU[k].some(function (x) { return x[0] === v; }) && v !== KIEU_GOC[k]) kq[k] = v;
    });
    if (Object.keys(kq).length) o.kieu = kq;
  }
  if (MAU_WEB.some(function (m) { return m.k === d.mauWeb; }) && d.mauWeb !== 'lino') o.mauWeb = d.mauWeb;
  if (d.anh && typeof d.anh === 'object') {
    var an2 = {}, n2 = 0;
    for (var ka in d.anh) {
      if (n2 >= 80) break;
      var v2 = d.anh[ka];
      if (khoaAnh(ka) !== ka || !v2 || !/^[a-z0-9]{8,24}$/.test(v2.id || '')) continue;
      var x2 = { id: v2.id, tep: String(v2.tep || 'anh').replace(/[^\w.\- ()À-ỹ]/g, '').slice(0, 100) || 'anh' };
      var w2 = Math.round(Number(v2.w)), h2 = Math.round(Number(v2.h));
      if (w2 > 0 && h2 > 0 && w2 < 20000 && h2 < 20000) { x2.w = w2; x2.h = h2; }
      an2[ka] = x2; n2++;
    }
    if (n2) o.anh = an2;
  }
  /* picture shown when the link is sent, made from the top photo (anh-chia-se.js) */
  var cs = d.chiaSe;
  if (cs && typeof cs === 'object' && /^[a-z0-9]{8,24}$/.test(cs.id || '') && /^[a-z0-9]{8,24}$/.test(cs.goc || '')) {
    o.chiaSe = { id: cs.id, tep: String(cs.tep || 'anh').replace(/[^\w.\- ()À-ỹ]/g, '').slice(0, 100) || 'anh', goc: cs.goc };
  }
  if (typeof d.luc === 'number' && isFinite(d.luc)) o.luc = d.luc;
  return o;
}

/* ----------------------------------------------------------------- CSS -- */
/* card-like blocks on the pages; a template's "khung" and "bóng" restyle them */
var THE = '.bai,.bang,.card-am,.cert__the,.chang__the,.cn__the,.cta__box,.doc,.ex,.kq,.man,.moi,.note,.ph-hop,.steps li,.tepc,.ticket,.tile,.tinh__o,.trong,.vid,.vid__frame,.w__pic,.ytc__anh,.ytn,.hoi,.ask,.nx__the,.lb img,.the__anh';
function cssKieu(k) {
  var c = '';
  if (k.nut === 'bo') c += '.btn,.dock__ph,.dock__dich,.seg button{border-radius:14px!important}.dock{border-radius:20px!important}';
  if (k.nut === 'vuong') c += '.btn,.dock__ph,.dock__dich,.seg button{border-radius:6px!important}.dock{border-radius:10px!important}';
  if (k.the === 'vua') c += ':is(' + THE + '){border-radius:12px!important}';
  if (k.the === 'vuong') c += ':is(' + THE + '){border-radius:4px!important}';
  if (k.bong === 'noi') c += ':is(' + THE + '){box-shadow:0 22px 44px -26px color-mix(in srgb,var(--sc-ink) 55%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--sc-ink) 7%,transparent)!important}';
  if (k.nen === 'cham') c += 'body{background-image:radial-gradient(color-mix(in srgb,var(--red) 16%,transparent) 1.3px,transparent 1.6px);background-size:24px 24px}';
  if (k.nen === 'luoi') c += 'body{background-image:linear-gradient(color-mix(in srgb,var(--sc-ink) 6%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--sc-ink) 6%,transparent) 1px,transparent 1px);background-size:28px 28px}';
  if (k.nen === 'loang') c += 'body{background-image:radial-gradient(60vw 50vh at 0% 0%,color-mix(in srgb,var(--red) 12%,transparent),transparent 70%),radial-gradient(50vw 50vh at 100% 30%,color-mix(in srgb,var(--blush) 80%,transparent),transparent 70%);background-attachment:fixed}';
  return c;
}

function q(p) { return '[data-ed="' + p + '"]'; }

/* sua = true inside the editor: hidden things stay faintly visible so they
   can be picked and shown again. */
export function taoCss(d, trang, sua) {
  d = d || {};
  var css = '', v = [];
  if (d.mau) MAU.forEach(function (c) { if (d.mau[c.k]) c.vars.forEach(function (x) { v.push(x + ':' + d.mau[c.k]); }); });
  if (d.chu && d.chu.tieuDe) v.push('--sc-font-display:"' + d.chu.tieuDe + '","Be Vietnam Pro",system-ui,sans-serif');
  if (d.chu && d.chu.noiDung) v.push('--sc-font-text:"' + d.chu.noiDung + '",system-ui,sans-serif');
  if (v.length) css += ':root:root{' + v.join(';') + '}';
  if (d.chu && d.chu.noiDung) css += 'body{font-family:var(--sc-font-text)}';
  if (d.chu && d.chu.co) css += 'html{font-size:' + d.chu.co + '%}';
  if (d.sang && d.sang.trang !== 100) css += 'main{filter:brightness(' + d.sang.trang / 100 + ')}';
  if (d.sang && d.sang.anh !== 100) css += 'main img,main video{filter:brightness(' + d.sang.anh / 100 + ')}';
  if (d.kieu) css += cssKieu(d.kieu);

  var t = trang && d.trang && d.trang[trang];
  if (t) {
    if (t.an && t.an.length) css += t.an.map(q).join(',') + (sua
      ? '{opacity:.28!important;outline:2px dashed #888!important;outline-offset:2px}'
      : '{display:none!important}');
    var khoi = function (src) {
      var s = '';
      for (var p in src) {
        var a = src[p];
        s += q(p) + '{' + ((a[0] || a[1]) ? 'translate:' + a[0] + 'px ' + a[1] + 'px;' : '') + (a[2] !== 1 ? 'scale:' + a[2] + ';' : '') + '}';
      }
      return s;
    };
    if (t.pc) css += '@media (min-width:' + (PHAN_CACH + 1) + 'px){' + khoi(t.pc) + '}';
    if (t.dt) css += '@media (max-width:' + PHAN_CACH + 'px){' + khoi(t.dt) + '}';
  }
  return css;
}

export function linkFont(d, tatCa) {
  var fam = [];
  if (tatCa) fam = FONTS.map(function (f) { return f.g; });
  else if (d && d.chu) {
    [d.chu.tieuDe, d.chu.noiDung].forEach(function (t) {
      if (!t || t === FONT_GOC.tieuDe || t === FONT_GOC.noiDung) return;
      var f = FONTS.filter(function (x) { return x.ten === t; })[0];
      if (f && fam.indexOf(f.g) < 0) fam.push(f.g);
    });
  }
  if (!fam.length) return '';
  return 'https://fonts.googleapis.com/css2?family=' + fam.join('&family=') + '&display=swap';
}
