import { json, kiemTra } from '../../chinh-sua/xac-thuc.js';
import { kyQL, cookieQL } from '../../chinh-sua/tep-chung.js';

/* POST (password): checks the password and hands the browser the owner pass
   for /tep/ (see cookieQL). DELETE: logging out removes the pass. */
export async function onRequestPost({ request, env }) {
  var loi = await kiemTra(request, env);
  if (loi) return loi;
  var res = json({ ok: true });
  if (env.TEP) res.headers.append('Set-Cookie', cookieQL(await kyQL(env)));
  return res;
}

export async function onRequestDelete() {
  var res = json({ ok: true });
  res.headers.append('Set-Cookie', cookieQL(''));
  return res;
}
