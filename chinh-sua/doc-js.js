/* Lino: reads the array written in data/tai-lieu.js ("window.LINO_DOCS = [ ... ];")
   without running it (Cloudflare Workers cannot eval). Understands what that
   file uses: comments, 'single' / "double" quoted strings, numbers, true /
   false / null, arrays and objects with plain or quoted keys and trailing
   commas. Returns null when the file holds something else, so the caller can
   fall back safely. */
export function docMangJS(src, ten) {
  const dau = src.indexOf(ten || 'LINO_DOCS');
  if (dau < 0) return null;
  let i = src.indexOf('[', dau);
  if (i < 0) return null;

  function trang() {
    for (;;) {
      const c = src[i];
      if (c === ' ' || c === '\n' || c === '\r' || c === '\t') { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { const n = src.indexOf('\n', i); i = n < 0 ? src.length : n + 1; continue; }
      if (c === '/' && src[i + 1] === '*') { const n = src.indexOf('*/', i + 2); if (n < 0) throw 0; i = n + 2; continue; }
      return;
    }
  }
  function chuoi() {
    const q = src[i++];
    let s = '';
    for (;;) {
      if (i >= src.length) throw 0;
      const c = src[i++];
      if (c === q) return s;
      if (c === '\\') {
        const d = src[i++];
        if (d === 'n') s += '\n';
        else if (d === 't') s += '\t';
        else if (d === 'u') { s += String.fromCharCode(parseInt(src.substr(i, 4), 16)); i += 4; }
        else if (d === '\n') { /* line continuation */ }
        else s += d;
      } else s += c;
    }
  }
  function giaTri() {
    trang();
    const c = src[i];
    if (c === '[') {
      i++;
      const a = [];
      for (;;) {
        trang();
        if (src[i] === ']') { i++; return a; }
        a.push(giaTri());
        trang();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === ']') { i++; return a; }
        throw 0;
      }
    }
    if (c === '{') {
      i++;
      const o = {};
      for (;;) {
        trang();
        if (src[i] === '}') { i++; return o; }
        let k;
        if (src[i] === "'" || src[i] === '"') k = chuoi();
        else { const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 64)); if (!m) throw 0; k = m[0]; i += k.length; }
        trang();
        if (src[i++] !== ':') throw 0;
        o[k] = giaTri();
        trang();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === '}') { i++; return o; }
        throw 0;
      }
    }
    if (c === "'" || c === '"') return chuoi();
    const m = /^(-?\d+(?:\.\d+)?|true|false|null)/.exec(src.slice(i, i + 32));
    if (!m) throw 0;
    i += m[0].length;
    return m[0] === 'true' ? true : m[0] === 'false' ? false : m[0] === 'null' ? null : Number(m[0]);
  }
  try {
    const a = giaTri();
    return Array.isArray(a) ? a : null;
  } catch (e) {
    return null;
  }
}
