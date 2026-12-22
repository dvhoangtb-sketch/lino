/* Kiểm tra nội dung 5 lớp: node cong-cu/kiem-tra.js   (chạy trong thư mục tieng-anh) */
const fs = require('fs'), vm = require('vm');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['doc', 'lop1', 'lop2', 'lop3', 'lop3-tap2', 'lop4', 'lop5', 'mo-rong-1', 'mo-rong-2', 'lop12-cam', 'lop3-cam', 'lop4-cam', 'lop5-cam', 'tranh-tai-lieu', 'art', 'art2']) vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), ctx, { filename: f });
const { LOPS, ART } = ctx, loi = [], anh = new Set(), tong = {};
const tranh = (n, o) => { let s; try { s = ART.pic(n); } catch (e) { return loi.push(`${o}: tranh "${n}" hỏng (${e.message})`); } if (/undefined|NaN/.test(s)) loi.push(`${o}: tranh "${n}" có undefined/NaN`); for (const m of s.matchAll(/img\/i\/([\w-]+)\.webp/g)) anh.add(m[1]); };
for (const [k, L] of Object.entries(LOPS)) {
  tong[k] = { bai: L.units.length, tu: 0, cau: 0, truyen: L.stories.length };
  for (const u of L.units) {
    const o = `Lớp ${k} ${u.id}`; tranh(u.pic, o); tong[k].tu += u.w.length; tong[k].cau += u.s.length;
    const seen = {}; for (const [en, vi, ipa, p] of u.w) { if (!en || !vi || !/^\/.+\/$/.test(ipa) || !p) loi.push(`${o}: từ "${en}" thiếu phần`); tranh(p, `${o} ${en}`); if (seen[p]) loi.push(`${o}: "${en}" và "${seen[p]}" cùng tranh`); seen[p] = en; if (/[^\x20-\x7e’é]/.test(en)) loi.push(`${o}: ký tự lạ ở "${en}"`); }
    if (u.s.length < 4) loi.push(`${o}: chỉ có ${u.s.length} câu`);
    for (const [t, vi] of u.s) { if ((t.match(/\*/g) || []).length !== 2 || !vi) loi.push(`${o}: câu "${t}" sai dấu sao hoặc thiếu nghĩa`); }
  }
  for (const s of L.stories) {
    const o = `Lớp ${k} ${s.id}`; try { const h = ART.scene(s.scene); if (/undefined|NaN/.test(h)) loi.push(`${o}: cảnh có undefined/NaN`); for (const m of h.matchAll(/img\/i\/([\w-]+)\.webp/g)) anh.add(m[1]); } catch (e) { loi.push(`${o}: cảnh hỏng (${e.message})`); }
    if (s.q.length !== 3) loi.push(`${o}: ${s.q.length} câu hỏi`); for (const [q, a, i] of s.q) if (!a[i] || a.length < 2 || new Set(a).size !== a.length) loi.push(`${o}: câu hỏi "${q}" sai đáp án`);
    for (const [w, t, vi] of s.l) if (!w || !t || !vi) loi.push(`${o}: dòng "${w}: ${t}" thiếu phần`); for (const id of s.us) if (!L.units.some(u => u.id === id)) loi.push(`${o}: không có ${id}`);
  }
}
/* mục Mở rộng */
for (const [k, L] of Object.entries(LOPS)) { tong[k].morong = 0; for (const u of L.units) {
  const x = ctx.MORONG[k]?.[u.id], o = `Mở rộng lớp ${k} ${u.id}`; if (!x) { loi.push(o + ': chưa có'); continue; } tong[k].morong += x.q.length + x.a.length + x.x.length + x.o.length + x.d.length + x.p.length * 3 + x.s.length;
  for (const q of [...x.q, ...x.a]) if (q.o.length !== 3 || new Set(q.o).size !== 3 || q.o.some(t => !t)) loi.push(`${o}: "${q.s}" cần đúng 3 đáp án khác nhau`);
  for (const q of x.q) if (q.s.split('___').length !== 2) loi.push(`${o}: "${q.s}" thiếu ___`);
  for (const q of x.x) if (!q.s.split(' ')[q.at].startsWith(q.bad) || q.s.split(' ').filter(t => t.replace(/[.,?!]/g, '') === q.bad).length > 1) loi.push(`${o}: lỗi sai "${q.s}" không rõ vị trí`);
  for (const q of x.o) if (q.o.length !== 4 || new Set(q.o).size !== 4 || !q.why) loi.push(`${o}: từ khác loại "${q.o}"`); for (const q of x.d) if (q.length !== 4 || new Set(q).size !== 4) loi.push(`${o}: hội thoại cần 4 câu khác nhau`);
  for (const q of x.p) if (q.t.length !== 3) loi.push(`${o}: đọc hiểu cần 3 câu`); for (const q of x.s) if (!(q.n >= 1 && q.n <= q.p.length)) loi.push(`${o}: trọng âm ${q.w}`); if (!x.note.length) loi.push(`${o}: thiếu ghi nhớ`);
} for (const id of Object.keys(ctx.MORONG[k] || {})) if (!L.units.some(u => u.id === id)) loi.push(`Mở rộng lớp ${k}: thừa ${id}`); }
const thieu = [...anh].filter(n => !fs.existsSync(`img/i/${n}.webp`)); if (thieu.length) loi.push('Thiếu ảnh img/i: ' + thieu.join(' '));
for (const t of ctx.TRANH.thua || []) loi.push('tranh-tai-lieu.js: không có từ này ở ' + t);
console.table(tong); console.log(loi.length ? loi.join('\n') : 'Nội dung ổn, không thấy lỗi.'); process.exitCode = loi.length ? 1 : 0;
