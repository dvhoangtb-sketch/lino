/* Lino · Luyện thi, phần Nói: ghi âm tại máy → /api/nghe-noi đổi thành chữ → so với câu mẫu.
   Cách ghi, cách so từ giống phần mic của /tieng-anh/js/app.js (sửa một bên thì xem lại bên kia).
   Máy chủ bận: vẫn trả đoạn ghi để bé nghe lại giọng mình. */
window.LTMic = (() => {
  const UN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const so = n => n < 20 ? UN[n] : n < 100 ? TEN[n / 10 | 0] + (n % 10 ? ' ' + UN[n % 10] : '') : [...String(n)].map(x => UN[x]).join(' ');
  const NGAN = { "i'm": 'i am', "let's": 'let us', "can't": 'can not', cannot: 'can not' };
  const norm = s => s.toLowerCase().replace(/’/g, "'").replace(/\d+/g, n => ' ' + so(+n) + ' ').replace(/[^a-z' ]/g, ' ').split(/\s+/).map(w => NGAN[w] || w.replace(/n't$/, ' not').replace(/'re$/, ' are').replace(/^(it|he|she|what|where|who|that|there|name)'s$/, '$1 is').replace(/'/g, '')).join(' ').split(' ').filter(Boolean);
  const khung = w => w.replace(/ph/g, 'f').replace(/ck|c(?![eih])|q/g, 'k').replace(/c(?=[ei])/g, 's').replace(/x/g, 'ks').replace(/z/g, 's').replace(/^kn/, 'n').replace(/r(?![aeiouy])/g, '').replace(/(.)\1/g, '$1').replace(/(?!^)[aeiouwyh]/g, '').replace(/^[aeiou]/, 'a');
  const cach = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return d[b.length]; };
  const HOM = [['two', 'to', 'too'], ['mike', 'mic'], ['anne', 'ann', 'an'], ['i', 'eye'], ['favourite', 'favorite']];
  const gan = (a, b) => a === b || HOM.some(h => h.includes(a) && h.includes(b)) ? 2 : (khung(a) === khung(b) && a.length > 3) || (Math.min(a.length, b.length) > 3 && cach(a, b) <= Math.ceil(a.length / 5)) ? 1 : 0;
  function cham(en, nghe) {
    const w = norm(en), h = norm(nghe), D = Array.from({ length: w.length + 1 }, () => new Array(h.length + 1).fill(0));
    for (let i = w.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], D[i + 1][j + 1] + gan(w[i], h[j]));
    const ok = w.map(() => 0); let i = 0, j = 0; while (i < w.length && j < h.length) { const g = gan(w[i], h[j]); if (g && D[i][j] === D[i + 1][j + 1] + g) { ok[i++] = g; j++; } else if (D[i][j] === D[i + 1][j]) i++; else j++; }
    return { r: ok.filter(Boolean).length / (w.length || 1), ok };
  }
  const toMau = (show, c, esc) => { let i = 0; return show.split(' ').map(t => { const n = norm(t).length, x = c.ok.slice(i, i + n); i += n; return n ? `<span class="${x.every(Boolean) ? 'g' : 'r'}">${esc(t)}</span>` : esc(t); }).join(' '); };
  const wav = (L, sr) => { /* gộp, hạ xuống 16 kHz, đóng gói WAV */
    const n = L.reduce((s, x) => s + x.length, 0), x = new Float32Array(n); let o = 0, top = 0; for (const y of L) { x.set(y, o); o += y.length; }
    const k = sr / 16000, m = Math.floor(n / k), z = new Float32Array(m); for (let i = 0; i < m; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b; j++) s += x[j]; z[i] = s / (b - a); top = Math.max(top, Math.abs(z[i])); }
    const g = top ? Math.min(.9 / top, 12) : 1, v = new DataView(new ArrayBuffer(44 + m * 2)), w = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + m * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, m * 2, true);
    for (let i = 0; i < m; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, z[i] * g)) * 32767, true); return new Blob([v.buffer], { type: 'audio/wav' });
  };
  let dang = null;
  async function thu(giay) { /* ghi tới khi bé ngừng nói khoảng 2 giây, hết giờ, hoặc bấm Xong */
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const C = new (window.AudioContext || window.webkitAudioContext)(); try { await C.resume(); } catch { }
    return new Promise(ok => {
      const src = C.createMediaStreamSource(st), p = C.createScriptProcessor(4096, 1, 1), L = []; let t = 0, im = 0, noi = 0, nen = .01, het = 0;
      const dong = kq => { if (het++) return; clearTimeout(hen); dang = null; p.onaudioprocess = null; src.disconnect(); p.disconnect(); st.getTracks().forEach(x => x.stop()); C.close().catch(() => { }); ok(kq); };
      const lay = () => noi > .08 ? wav(L, C.sampleRate) : null, hen = setTimeout(() => dong(lay()), (giay + 1.5) * 1000);
      dang = { xong: () => dong(lay()), huy: () => dong(null) };
      p.onaudioprocess = e => {
        const x = e.inputBuffer.getChannelData(0), d = x.length / C.sampleRate; let s = 0; for (const v of x) s += v * v; const r = Math.sqrt(s / x.length); L.push(new Float32Array(x)); t += d; if (t < .3) nen = Math.min(.02, Math.max(nen, r));
        if (r > Math.max(.012, nen * 1.8)) { noi += d; im = 0; } else if (noi) im += d; else if (L.length * d > 1.2) L.shift();
        if ((noi > .12 && im > 2) || t > giay) dong(lay());
      };
      src.connect(p); p.connect(C.destination);
    });
  }
  /* → { wav, chu } hoặc { wav?, loi } */
  async function nghe(giay, nghi) {
    if (!navigator.mediaDevices?.getUserMedia) return { loi: 'Máy này chưa dùng được micro. Mở trang bằng Chrome hay Safari nhé.' };
    let w; try { w = await thu(Math.min(12, giay)); } catch (e) { return { loi: e.name === 'NotFoundError' ? 'Máy này không thấy micro.' : 'Micro chưa dùng được. Bố mẹ bấm “Cho phép” micro nhé.' }; }
    if (!w) return { chu: '' }; nghi?.();
    const c = new AbortController(), h = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch('/api/nghe-noi', { method: 'POST', body: w, headers: { 'content-type': 'audio/wav' }, signal: c.signal }); if (r.ok) return { wav: w, chu: (await r.json()).chu || '' }; } catch { } finally { clearTimeout(h); }
    return { wav: w, loi: 'Bộ nghe đang bận. Con bấm “Nghe giọng con” rồi so với câu mẫu nhé.' };
  }
  return { nghe, cham, toMau, dung: () => dang?.xong(), huy: () => dang?.huy() };
})();
