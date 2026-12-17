/* In ra (JSON) mọi câu, từ cần tiếng đọc: [giọng, tên file, câu]. Dùng cho lam-giong-doc.py. Chạy trong thư mục tieng-anh. */
const fs = require('fs'), vm = require('vm');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['doc', 'lop1', 'lop2', 'lop3', 'lop3-tap2', 'lop4', 'lop5']) vm.runInContext(fs.readFileSync(`js/${f}.js`, 'utf8'), ctx, { filename: f });
const GIONG = { Lino: 'lino', Mia: 'mia', Nam: 'nam', Tom: 'tom', 'Mr Long': 'thay', Mum: 'me' }; /* khớp với VO trong app.js */
const slug = t => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
const ra = new Map(), them = (g, t) => { if (!g) throw Error('Chưa có giọng cho: ' + t); const k = g + '/' + slug(t); if (!ra.has(k)) ra.set(k, [g, slug(t), t]); else if (ra.get(k)[2].toLowerCase().replace(/[^a-z0-9]/g, '') !== t.toLowerCase().replace(/[^a-z0-9]/g, '')) throw Error('Trùng tên file: ' + t); };
for (const L of Object.values(ctx.LOPS)) {
  for (const u of L.units) { for (const [en, , , , o = {}] of u.w) them('co', o.say || en); for (const [t] of u.s) them('co', t.replace(/\*/g, '')); }
  for (const s of L.stories) for (const [w, t] of s.l) them(GIONG[w], t);
}
them('lino', "Hello! I'm Lino. Let's learn English!");
for (const t of ['Hello! Are you ready?', 'Hello! I like English.', 'Bingo!']) them('co', t);
console.log(JSON.stringify([...ra.values()]));
