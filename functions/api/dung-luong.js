import { kiemTra } from '../../chinh-sua/xac-thuc.js';
import { json } from '../../chinh-sua/tep-chung.js';

/* How full the file store is, for the meter in /quan-ly (password).
   R2 (binding KHO): every object is listed and its size added up, split into
   tep/ (files), nho/ (previews), thu/ (trial copies). The free plan gives
   10 GB; Cloudflare counts GB as 1,000,000,000 bytes, like its dashboard.
   GET → { r2, dung, so, theo: { tep: {dung, so}, ... }, toi_da } */
const TOI_DA = 10 * 1e9;

export async function onRequestGet({ request, env }) {
  const loi = await kiemTra(request, env);
  if (loi) return loi;
  if (!env.KHO) return json({ r2: false, dung: 0, so: 0, theo: {}, toi_da: TOI_DA });

  let dung = 0, so = 0, cursor, trang = 0;
  const theo = {};
  do {
    const r = await env.KHO.list({ cursor, limit: 1000 });
    for (const o of r.objects) {
      dung += o.size; so++;
      const t = o.key.split('/')[0];
      theo[t] = theo[t] || { dung: 0, so: 0 };
      theo[t].dung += o.size; theo[t].so++;
    }
    cursor = r.truncated ? r.cursor : null;
  } while (cursor && ++trang < 50);
  return json({ r2: true, dung, so, theo, toi_da: TOI_DA, du: !cursor });
}
