/* Lino: the picture Zalo, Facebook and Messenger show when someone sends a
   link to the site (og:image, 1200×630 JPEG). Left: logo and contact on a plain
   panel. Right: the photo at the top of the home page, nothing drawn over it.

   editor.js draws a new one whenever the owner saves with a new top photo and
   keeps it in the design as D.chiaSe = { id, tep, goc } (goc = id of the photo
   it was made from). _middleware.js then writes its address into every page. */
export const ANH_DAU = 'assets/group.webp';
export const RONG = 1200, CAO = 630;
/* ready-made picture for the photo that was already in use before this existed */
export const CO_SAN = { mxxwom4vvkkiq3: '/assets/chia-se-le-tan.jpg' };

/* the address to use for design d; null = keep the one written in the page */
export function anhChiaSe(d) {
  const a = d && d.anh && d.anh[ANH_DAU];
  if (!a) return null;
  const tep = (x) => '/tep/' + x.id + '/' + encodeURIComponent(x.tep || 'anh');
  if (d.chiaSe && d.chiaSe.goc === a.id) return { url: tep(d.chiaSe), w: RONG, h: CAO };
  if (CO_SAN[a.id]) return { url: CO_SAN[a.id], w: RONG, h: CAO };
  return { url: tep(a), w: a.w, h: a.h };
}
export function canVeLai(d) {
  const a = d && d.anh && d.anh[ANH_DAU];
  return !!a && !CO_SAN[a.id] && !(d.chiaSe && d.chiaSe.goc === a.id);
}

const mo = (src) => new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = src; });

/* browser only: draws the card from a photo address, returns a JPEG blob */
export async function veChiaSe(srcAnh) {
  const F = '"Be Vietnam Pro", system-ui, sans-serif';
  const [anh, logo] = await Promise.all([mo(srcAnh), mo('/assets/logo-word.webp'),
    ...['800', '700', '500'].map((n) => document.fonts.load(n + ' 30px "Be Vietnam Pro"', 'Tiếng Việt ọ ữ ế').catch(() => null))]);
  const c = document.createElement('canvas'); c.width = RONG; c.height = CAO;
  const g = c.getContext('2d');
  const P = 420, X = 44;
  g.fillStyle = '#fff'; g.fillRect(0, 0, RONG, CAO);

  /* photo: fills the right side, cropped evenly, a little more kept at the top (faces) */
  const w = RONG - P, k = Math.max(w / anh.naturalWidth, CAO / anh.naturalHeight);
  const sw = w / k, sh = CAO / k;
  g.imageSmoothingQuality = 'high';
  g.drawImage(anh, (anh.naturalWidth - sw) / 2, (anh.naturalHeight - sh) * 0.35, sw, sh, P, 0, w, CAO);
  g.fillStyle = '#CC0000'; g.fillRect(P - 8, 0, 8, CAO);

  const lw = 290;
  g.drawImage(logo, X, 72, lw, lw * logo.naturalHeight / logo.naturalWidth);
  g.textBaseline = 'alphabetic';
  const chu = (t, y, co, dam, mau) => { g.font = `${dam} ${co}px ${F}`; g.fillStyle = mau; g.fillText(t, X, y, P - X - 28); };
  chu('Học ngôn ngữ,', 268, 38, 800, '#CC0000');
  chu('chạm tương lai!', 316, 38, 800, '#CC0000');
  chu('Tiếng Anh 3–15 tuổi', 398, 31, 700, '#1C1114');
  chu('Tiếng Nhật N5–N3', 442, 31, 700, '#1C1114');
  chu('Như Quỳnh, Hưng Yên', 514, 26, 500, '#66565A');
  chu('0789 251 499', 560, 34, 800, '#1C1114');
  return new Promise((ok, hong) => c.toBlob((b) => (b ? ok(b) : hong(new Error('Chưa vẽ được ảnh gửi link.'))), 'image/jpeg', 0.88));
}
