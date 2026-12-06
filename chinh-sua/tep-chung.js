/* Lino: shared rules for the owner's uploaded files (certificates and
   homework). Cloudflare Functions only.
   The files themselves live in the R2 bucket bound as KHO (10 GB free):
     tep/<id>      the file itself (contentType; customMetadata.ten = name)
     nho/<id>      a small preview for images and PDFs
     thu/<id>      the trial copy (last 50% blurred) for trial parents
   Files uploaded before R2 sit in KV TEP as "tep:<id>" / "nho:<id>" / "thu:<id>" (metadata:
   mime, ten) and are still read from there until /quan-ly moves them.
   Lists and settings stay in KV namespace TEP:
     chung-nhan    { ds: [item] }                       newest first
     bai-tap       { ten: [9 class names], lop: { "1": [item], ... } }
   Only PDF, JPEG, PNG, WebP, GIF and Word/Excel/PowerPoint (.docx .xlsx .pptx)
   are accepted, checked by the bytes, never by what the browser claims. */
import { json } from './xac-thuc.js';
export { json };

export const SO_LOP = 9;
/* lists kept as { ds: [item] }: certificates, top picture, photos used on the website, parent reviews */
export const LOAI_DS = ['chung-nhan', 'trang-tri', 'anh-web', 'phan-hoi'];
export function loaiDung(k) { return k === 'bai-tap' || LOAI_DS.indexOf(k) >= 0; }
export const TOI_DA = 20 * 1024 * 1024;
export const ID = /^[a-z0-9]{8,24}$/;

const OFFICE = {
  docx: ['word', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  xlsx: ['excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  pptx: ['ppt', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
};

export function nhanDang(buf, tenTep) {
  const b = new Uint8Array(buf.slice(0, 16));
  const s = String.fromCharCode.apply(null, b);
  if (s.indexOf('%PDF') === 0) return { kieu: 'pdf', mime: 'application/pdf', duoi: 'pdf' };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { kieu: 'anh', mime: 'image/jpeg', duoi: 'jpg' };
  if (b[0] === 0x89 && s.slice(1, 4) === 'PNG') return { kieu: 'anh', mime: 'image/png', duoi: 'png' };
  if (s.slice(0, 4) === 'RIFF' && s.slice(8, 12) === 'WEBP') return { kieu: 'anh', mime: 'image/webp', duoi: 'webp' };
  if (s.slice(0, 4) === 'GIF8') return { kieu: 'anh', mime: 'image/gif', duoi: 'gif' };
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4) {
    const d = (String(tenTep || '').toLowerCase().match(/\.(docx|xlsx|pptx)$/) || [])[1];
    if (d) return { kieu: OFFICE[d][0], mime: OFFICE[d][1], duoi: d };
  }
  return null;
}

export function sach(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 160);
}

export function moiId() {
  const r = new Uint8Array(6);
  crypto.getRandomValues(r);
  return Date.now().toString(36) + Array.from(r, (x) => (x % 36).toString(36)).join('');
}

export function tenLopGoc() {
  return Array.from({ length: SO_LOP }, (_, i) => 'Lớp ' + (i + 1));
}

export async function doc(env, k) {
  let d = null;
  try { d = JSON.parse((await env.TEP.get(k)) || 'null'); } catch (e) { d = null; }
  if (LOAI_DS.indexOf(k) >= 0) return d && Array.isArray(d.ds) ? d : { ds: [] };
  d = d && typeof d === 'object' ? d : {};
  const ten = Array.isArray(d.ten) && d.ten.length === SO_LOP ? d.ten : tenLopGoc();
  const lop = {};
  for (let i = 1; i <= SO_LOP; i++) lop[i] = (d.lop && Array.isArray(d.lop[i])) ? d.lop[i] : [];
  return { ten, lop };
}

export async function ghi(env, k, d) {
  await env.TEP.put(k, JSON.stringify(d));
}

/* ------------------------------------------------------------------ file store
   loai is 'tep' (the file), 'nho' (its preview) or 'thu' (trial copy). Without the KHO binding the
   site keeps working on KV alone, as before. */
export async function luuTep(env, loai, id, buf, mime, ten) {
  if (env.KHO) {
    await env.KHO.put(loai + '/' + id, buf, {
      httpMetadata: { contentType: mime },
      customMetadata: { ten: encodeURIComponent(ten) }
    });
    return 'r2';
  }
  await env.TEP.put(loai + ':' + id, buf, { metadata: { mime, ten } });
  return 'kv';
}

/* { body, mime, ten } or null; R2 first, then the old KV copy */
export async function layTep(env, loai, id) {
  if (env.KHO) {
    const o = await env.KHO.get(loai + '/' + id);
    if (o) {
      let ten = '';
      try { ten = decodeURIComponent((o.customMetadata || {}).ten || ''); } catch (e) { ten = ''; }
      return { body: o.body, mime: (o.httpMetadata || {}).contentType, ten };
    }
  }
  if (!env.TEP) return null;
  const r = await env.TEP.getWithMetadata(loai + ':' + id, { type: 'arrayBuffer' });
  if (!r.value) return null;
  const m = r.metadata || {};
  return { body: r.value, mime: m.mime, ten: m.ten };
}

/* removes an item's file and preview wherever they are. Items uploaded
   straight to R2 carry kho: 'r2', so no KV delete is spent on them
   (the free plan allows 1,000 KV deletes a day). */
export async function xoaTep(env, m) {
  if (env.KHO) await env.KHO.delete(['tep/' + m.id, 'nho/' + m.id, 'thu/' + m.id]);
  if (m.kho !== 'r2') {
    await env.TEP.delete('tep:' + m.id);
    if (m.nho) await env.TEP.delete('nho:' + m.id);
    if (m.thu) await env.TEP.delete('thu:' + m.id);
  }
}

/* the list an item lives in; lop is 1..9 for homework */
export function danhSach(d, k, lop) {
  if (LOAI_DS.indexOf(k) >= 0) return d.ds;
  const n = Number(lop);
  return n >= 1 && n <= SO_LOP ? d.lop[n] : null;
}

/* ------------------------------------------------------------------ paid content
   An item with gia > 0 is locked. Files: KV "tp:<id>" holds the price so
   /tep/<id> can refuse without reading the lists. Videos: the YouTube id (yt)
   is never sent until the item is unlocked.
   Unlocking: a parent's approved orders give a cookie "lino_ve", signed with a
   random key kept in KV "khoa-ky", listing the unlocked item ids. */
export const GIA_TOI_DA = 50000000;
export function gia(v) {
  const n = Math.round(Number(String(v == null ? '' : v).replace(/[^\d]/g, '')) || 0);
  return Math.min(GIA_TOI_DA, Math.max(0, n));
}
export function ytId(s) {
  s = String(s || '').trim();
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

const enc = new TextEncoder();
function b64u(buf) {
  let s = '';
  new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function tuB64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function khoaKy(env) {
  let k = await env.TEP.get('khoa-ky', { cacheTtl: 300 });
  if (!k) {
    const r = new Uint8Array(32);
    crypto.getRandomValues(r);
    k = b64u(r);
    await env.TEP.put('khoa-ky', k);
  }
  return crypto.subtle.importKey('raw', tuB64u(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function kyVe(env, muc) {
  const body = b64u(enc.encode(JSON.stringify({ m: muc.slice(0, 400), e: Date.now() + 400 * 864e5 })));
  const sig = await crypto.subtle.sign('HMAC', await khoaKy(env), enc.encode(body));
  return body + '.' + b64u(sig);
}
export async function docVe(env, request) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(/(?:^|;\s*)lino_ve=([\w-]+\.[\w-]+)/);
  if (!m) return new Set();
  try {
    const [body, sig] = m[1].split('.');
    const ok = await crypto.subtle.verify('HMAC', await khoaKy(env), tuB64u(sig), enc.encode(body));
    if (!ok) return new Set();
    const d = JSON.parse(new TextDecoder().decode(tuB64u(body)));
    if (!d || d.e < Date.now() || !Array.isArray(d.m)) return new Set();
    return new Set(d.m);
  } catch (e) {
    return new Set();
  }
}
export function cookieVe(ve) {
  return 'lino_ve=' + ve + '; Path=/; Max-Age=' + 400 * 86400 + '; HttpOnly; Secure; SameSite=Lax';
}

/* the bank account parents transfer to (owner can change it in /quan-ly) */
export const TK_GOC = { stk: '0451000487707', bin: '970436', nh: 'Vietcombank', ten: '' };
export async function taiKhoan(env) {
  try { return Object.assign({}, TK_GOC, JSON.parse((await env.TEP.get('tai-khoan')) || '{}')); } catch (e) { return Object.assign({}, TK_GOC); }
}

/* every homework item, wherever it sits */
export function timMuc(d, id) {
  for (let i = 1; i <= SO_LOP; i++) {
    const m = (d.lop[i] || []).find((x) => x.id === id);
    if (m) return { m, lop: i };
  }
  return null;
}

/* ------------------------------------------------------------------ parent login
   The owner keeps a list of parents' phone numbers in KV "phu-huynh":
     { bat: true|false, ds: [{ s: '0912345678', g: 'note' }], luc }
   While bat is on, homework (list and files) and the Tài liệu library need a
   login. A parent types their phone; if it is on the list the browser gets a
   signed cookie "lino_ph" (same key as lino_ve). Every check also looks the
   number up again, so taking a number off the list logs that parent out. */
export const PH_TOI_DA = 3000;
/* old 11-digit mobile prefixes, renumbered in 2018 */
const SO_CU = { '0162': '032', '0163': '033', '0164': '034', '0165': '035', '0166': '036', '0167': '037', '0168': '038', '0169': '039',
  '0120': '070', '0121': '079', '0122': '077', '0126': '076', '0128': '078', '0123': '083', '0124': '084', '0125': '085', '0127': '081', '0129': '082',
  '0186': '056', '0188': '058', '0199': '059' };
export function chuanSdt(v) {
  let s = String(v == null ? '' : v).replace(/\D/g, '');
  if (s.indexOf('84') === 0 && (s.length === 11 || s.length === 12)) s = '0' + s.slice(2);
  if ((s.length === 9 && s[0] !== '0') || (s.length === 10 && s[0] === '1')) s = '0' + s; /* Excel drops the leading 0 */
  if (s.length === 11 && SO_CU[s.slice(0, 4)]) s = SO_CU[s.slice(0, 4)] + s.slice(4);
  return /^0[35789]\d{8}$/.test(s) ? s : '';
}
/* every phone number in one line of the owner's list (a line may hold the
   father's and the mother's numbers). sai: digit groups that look like a
   phone number but are not one (too short, too long, landline...). */
export function tachSo(dong) {
  const so = [], sai = [];
  (String(dong || '').match(/\+?\d+(?:[ .\-]\d+)*/g) || []).forEach((run) => {
    const p = run.split(/([ .\-])/); /* groups at even places, separators between */
    const g = p.filter((x, k) => k % 2 === 0);
    let i = 0, thua = [];
    const xa = () => { if (thua.join('').replace(/\D/g, '').length >= 7) sai.push(thua.join(' ')); thua = []; };
    while (i < g.length) {
      let d = '', ok = '', j = i;
      for (; j < g.length; j++) {
        d += g[j].replace(/\D/g, '');
        if (d.length > 12) break;
        if (d.length >= 9) { ok = chuanSdt(d); if (ok) break; }
      }
      if (ok) { xa(); so.push({ s: ok, goc: p.slice(2 * i, 2 * j + 1).join('') }); i = j + 1; }
      else { thua.push(g[i]); i++; }
    }
    xa();
  });
  return { so, sai };
}
export function anSdt(s) { return s ? s.slice(0, 4) + ' *** ' + s.slice(-3) : ''; }
export async function docPH(env) {
  const raw = await env.TEP.get('phu-huynh');
  let d = null;
  try { d = JSON.parse(raw || 'null'); } catch (e) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  return { bat: !!d.bat, ds: Array.isArray(d.ds) ? d.ds : [], luc: d.luc || 0 };
}
/* a login lasts 2 hours, then the parent types the number again */
export const PH_HAN = 2 * 3600 * 1000;
export async function kyDN(env, sdt, het) {
  const body = b64u(enc.encode(JSON.stringify({ p: sdt, e: het })));
  const sig = await crypto.subtle.sign('HMAC', await khoaKy(env), enc.encode(body));
  return body + '.' + b64u(sig);
}
export function cookieDN(v) {
  return 'lino_ph=' + (v || '') + '; Path=/; Max-Age=' + (v ? PH_HAN / 1000 : 0) + '; HttpOnly; Secure; SameSite=Lax';
}
/* ------------------------------------------------------------------ owner pass
   /quan-ly shows the owner's homework through plain <img> and <a> links, which
   cannot carry the password header, so with parent login on (or a paid item)
   /tep refused the owner too. Logging in (/api/dang-nhap) now also gives a
   signed 12-hour cookie "lino_ql", sent only to /tep/, that /tep accepts as
   the owner. It opens files and nothing else: every change still needs the
   password. A hash of the password is signed in, so a new password ends
   every old pass. */
export const QL_HAN = 12 * 3600 * 1000;
async function dauMK(env) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('lino-ql:' + (env.MAT_KHAU_CHINH_SUA || ''))));
  return b64u(h.slice(0, 9));
}
export async function kyQL(env) {
  const body = b64u(enc.encode(JSON.stringify({ q: await dauMK(env), e: Date.now() + QL_HAN })));
  const sig = await crypto.subtle.sign('HMAC', await khoaKy(env), enc.encode(body));
  return body + '.' + b64u(sig);
}
export function cookieQL(v) {
  return 'lino_ql=' + (v || '') + '; Path=/tep/; Max-Age=' + (v ? QL_HAN / 1000 : 0) + '; HttpOnly; Secure; SameSite=Strict';
}
export async function laQL(env, request) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(/(?:^|;\s*)lino_ql=([\w-]+\.[\w-]+)/);
  if (!m || !env.MAT_KHAU_CHINH_SUA) return false;
  try {
    const [body, sig] = m[1].split('.');
    if (!(await crypto.subtle.verify('HMAC', await khoaKy(env), tuB64u(sig), enc.encode(body)))) return false;
    const d = JSON.parse(new TextDecoder().decode(tuB64u(body)));
    const now = Date.now();
    return !!d && d.e > now && d.e <= now + QL_HAN + 60000 && d.q === (await dauMK(env));
  } catch (e) {
    return false;
  }
}

async function sdtTuCookie(env, request) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(/(?:^|;\s*)lino_ph=([\w-]+\.[\w-]+)/);
  if (!m) return null;
  try {
    const [body, sig] = m[1].split('.');
    if (!(await crypto.subtle.verify('HMAC', await khoaKy(env), tuB64u(sig), enc.encode(body)))) return null;
    const d = JSON.parse(new TextDecoder().decode(tuB64u(body)));
    const now = Date.now();
    /* older 6-month logins (e far ahead) no longer count */
    return d && typeof d.p === 'string' && d.e > now && d.e <= now + PH_HAN + 60000 ? d : null;
  } catch (e) {
    return null;
  }
}
/* { bat, sdt, ghi, het, quyen }: sdt is the logged-in parent's number ('' when not), het when the login ends.
   quyen: 'du'  number is on the owner's list: everything
          'thu' number is not on the list but the parent registered (KV "ph-cho:<number>"): a 50% trial
          ''    not logged in */
export async function trangThaiPH(env, request, ph) {
  ph = ph || await docPH(env);
  const v = await sdtTuCookie(env, request);
  if (!v) return { bat: ph.bat, sdt: '', ghi: '', het: 0, quyen: '' };
  const muc = ph.ds.find((x) => x.s === v.p);
  if (muc) return { bat: ph.bat, sdt: v.p, ghi: muc.g || '', het: v.e, quyen: 'du' };
  if (await env.TEP.get('ph-cho:' + v.p)) return { bat: ph.bat, sdt: v.p, ghi: '', het: v.e, quyen: 'thu' };
  return { bat: ph.bat, sdt: '', ghi: '', het: 0, quyen: '' };
}
/* what this request may see of homework / the library:
   'mo' login switched off, 'du' everything, 'thu' the 50% trial, '' nothing */
export async function quyenPH(env, request) {
  if (!env.TEP) return 'mo';
  const ph = await docPH(env);
  if (!ph.bat) return 'mo';
  return (await trangThaiPH(env, request, ph)).quyen;
}
/* the trial share: in each list (a class, an age group) at most the first 50% stay open */
export const PH_THU = 0.5;
export function soMoThu(n) { return n <= 1 ? n : Math.max(1, Math.floor(n * PH_THU)); }
