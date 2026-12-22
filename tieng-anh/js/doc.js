/* ĐỌC NỘI DUNG BÀI HỌC. Mỗi lớp một file lop1.js … lop5.js. Cách viết trong lop1, lop2, lop4, lop5:

   # unit-1 | Bb | tên bài tiếng Việt | tên bài tiếng Anh | tranh        (Bb = chữ cái của bài, bỏ trống cũng được)
   từ|nghĩa|phiên âm Anh-Anh|tranh|x|say=cách đọc                        (x = từ trừu tượng, không dùng trong trò đoán tranh; x và say có thể bỏ)
   - câu có *từ để trống* giữa hai dấu sao|nghĩa

   @ 1,2 | tên truyện | cảnh; nhân vật x dáng; tranh x y rộng            (1,2 = truyện của Unit 1 và 2)
   Mia: câu nói|nghĩa
   ? câu hỏi|đáp án;đáp án;đáp án|số thứ tự đáp án đúng, đếm từ 0
   = Tom: Ken                                                           (đổi tên hiện trên màn hình của nhân vật Tom thành Ken)

   Tranh: tên trong js/art.js, js/art2.js, tên ảnh trong img/i, hoặc e:🍎. Ghép hai tranh bằng dấu +.
   Sửa hoặc thêm câu, từ thì chạy lại cong-cu/lam-giong-doc.py để có tiếng đọc; chưa chạy thì web tạm dùng giọng của máy. */
window.LOPS = {};
window.LOP = (n, text) => { /* gọi lần nữa cho cùng một lớp thì nối thêm bài (lớp 3: Tập 2) */
  const { units = [], stories = [] } = LOPS[n] || {}; let u = null, s = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim(); if (!line) continue;
    const cut = (t, c = '|') => t.split(c).map(x => x.trim());
    if (line.startsWith('# ')) { const [id, letter, vi, en, pic] = cut(line.slice(2)); s = null; units.push(u = { id, no: id.startsWith('cam-') ? 'Cam ' + id.slice(4) : 'Unit ' + id.slice(5), letter, vi, en, pic, w: [], s: [] }); }
    else if (line.startsWith('@ ')) { const [us, t, scene] = cut(line.slice(2)), n2 = us.split(','); stories.push(s = { id: 'truyen-' + (stories.length + 1), unit: 'Unit ' + n2.join(' và '), us: n2.map(x => 'unit-' + x), t, scene, l: [], q: [], ten: {} }); }
    else if (line.startsWith('- ')) u.s.push(cut(line.slice(2)));
    else if (line.startsWith('? ')) { const [q, o, a] = cut(line.slice(2)); s.q.push([q, cut(o, ';'), +a]); }
    else if (line.startsWith('= ')) { const [a, b] = cut(line.slice(2), ':'); s.ten[a] = b; }
    else if (s) { const i = line.indexOf(':'), [en, vi] = cut(line.slice(i + 1)); s.l.push([line.slice(0, i), en, vi]); }
    else { const [en, vi, ipa, pic, ...o] = cut(line), say = o.find(x => x.startsWith('say=')); u.w.push([en, vi, `/${ipa}/`, pic, { x: +o.includes('x'), say: say && say.slice(4) }]); }
  }
  LOPS[n] = { units, stories };
};
