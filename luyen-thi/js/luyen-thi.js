/* Lino · Luyện thi: Cambridge thiếu nhi (Starters, Movers, Flyers) và đề học kỳ ở trường (lớp 1 đến lớp 5).
   Mỗi đề là một file de/<id>.json (soạn bằng cong-cu/dung-de.py). Trang này hiện đề,
   cho bé làm từng phần, tự chấm, tính khiên và chữa câu sai. Kết quả lưu trên máy (localStorage). */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('lino-lt-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('lino-lt-' + k, JSON.stringify(v)); } catch { } } };
  const DS = window.LT_DS || [];
  const CAP = {
    starters: { ten: 'Pre A1 Starters', ngan: 'Starters', tuoi: 'Khoảng 6 – 8 tuổi', mo: 'Làm quen từ vựng, nghe và nhận ra tranh, viết từ đơn giản.', mau: 'k0' },
    movers: { ten: 'A1 Movers', ngan: 'Movers', tuoi: 'Khoảng 8 – 10 tuổi', mo: 'Hội thoại đơn giản, đọc hiểu đoạn ngắn, viết hoàn chỉnh câu.', mau: 'k1' },
    flyers: { ten: 'A2 Flyers', ngan: 'Flyers', tuoi: 'Khoảng 9 – 12 tuổi', mo: 'Bậc cao nhất của YLE: viết đoạn văn, câu chuyện ngắn theo tranh.', mau: 'k4' },
    /* đề học kỳ ở trường: tính điểm thang 10 (mỗi phần có `thang`), không tính khiên */
    lop1: { hk: true, ten: 'Học kỳ lớp 1', ngan: 'học kỳ lớp 1', tuoi: 'Tiếng Anh 1', mo: 'Nghe chọn tranh, chọn chữ còn thiếu, nhìn tranh viết từ.', mau: 'k1' },
    lop2: { hk: true, ten: 'Học kỳ lớp 2', ngan: 'học kỳ lớp 2', tuoi: 'Tiếng Anh 2', mo: 'Nghe chọn tranh, đọc ghép tranh, viết chữ còn thiếu.', mau: 'k2' },
    lop3: { hk: true, ten: 'Học kỳ lớp 3', ngan: 'học kỳ lớp 3', tuoi: 'Tiếng Anh 3', mo: 'Nghe chọn tranh, đọc và ghép câu, xếp từ thành câu.', mau: 'k3' },
    lop4: { hk: true, ten: 'Học kỳ lớp 4', ngan: 'học kỳ lớp 4', tuoi: 'Tiếng Anh 4', mo: 'Nghe điền từ, đọc hiểu đúng sai, viết câu hỏi và câu trả lời.', mau: 'k0' },
    lop5: { hk: true, ten: 'Học kỳ lớp 5', ngan: 'học kỳ lớp 5', tuoi: 'Tiếng Anh 5', mo: 'Nghe hiểu, đọc hiểu, viết câu và luyện nói với micro.', mau: 'k4' }
  };
  const laHK = D => !!CAP[D.cap]?.hk;
  const so = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const diemHK = kq => `${so(kq.diem)}/${so(kq.thang)} điểm`;
  const tenTrang = c => c.hk ? `Đề ${c.ngan} · Lino` : `${c.ten} · Luyện thi Cambridge · Lino`;
  const KN = { nghe: 'Nghe (Listening)', doc: 'Đọc và viết (Reading & Writing)', noi: 'Nói (Speaking)' };
  const MAU = { red: ['đỏ', '#E53935'], blue: ['xanh dương', '#1E6FE0'], green: ['xanh lá', '#2E9E44'], yellow: ['vàng', '#FFD320'], orange: ['cam', '#FF8A1F'], purple: ['tím', '#8E44C9'], pink: ['hồng', '#FF7EB6'], brown: ['nâu', '#8B5A2B'], black: ['đen', '#222'], grey: ['xám', '#9A9A9A'], white: ['trắng', '#fff'] };
  const icon = { play: '<path d="M7 4.500v15l12-7.500z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>', next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>', shield: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/>' };
  const I = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon[n]}</svg>`;
  const khienHtml = (n, to = 5) => `<span class="khien" aria-label="${n} trên ${to} khiên">${Array.from({ length: to }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'co' : ''}" aria-hidden="true">${icon.shield}</svg>`).join('')}</span>`;
  /* quy đổi điểm ra khiên: ước tính theo tỉ lệ câu đúng (Cambridge không công bố bảng quy đổi cố định) */
  const soKhien = (d, t) => { const p = t ? d / t : 0; return p >= .9 ? 5 : p >= .75 ? 4 : p >= .55 ? 3 : p >= .35 ? 2 : 1; };

  /* ---------- so đáp án viết ---------- */
  const SO = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const chuan = s => String(s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/colour/g, 'color').replace(/grey/g, 'gray').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()
    .split(' ').map(w => { const i = SO.indexOf(w); return i >= 0 ? String(i) : w; }).filter(w => !['a', 'an', 'the'].includes(w)).join(' ');
  const dungViet = (v, dap) => { const x = chuan(v); return !!x && [].concat(dap).some(d => chuan(d) === x); };

  /* câu xếp từ các thẻ: giữ nguyên a, an, the; chỉ bỏ dấu câu và chữ hoa */
  const chuanCau = s => String(s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const ghepThe = (c, v) => (v || []).map(k => c.tu[k]).join(' ');

  /* ---------- âm thanh ---------- */
  const player = new Audio(); player.preload = 'auto'; let dangPhat = null;
  function phat(src, nut) {
    if (dangPhat === nut && !player.paused) { player.pause(); return; }
    $$('.nghe.on').forEach(b => b.classList.remove('on'));
    if (player.src.indexOf(src) < 0) { player.src = src; }
    dangPhat = nut; nut?.classList.add('on'); player.play().catch(() => { nut?.classList.remove('on'); toast('Máy chưa phát được tiếng. Bấm lại nút nghe nhé.'); });
  }
  player.addEventListener('ended', () => { $$('.nghe.on').forEach(b => b.classList.remove('on')); });
  player.addEventListener('pause', () => { $$('.nghe.on').forEach(b => b.classList.remove('on')); });
  player.addEventListener('timeupdate', () => { const b = dangPhat?.closest('.amthanh')?.querySelector('.thanh i'); if (b && player.duration) b.style.width = (player.currentTime / player.duration * 100) + '%'; });
  /* phần không có file nghe: đọc lời bằng giọng của máy, mỗi người một giọng */
  function docLoi(loi, nut) {
    const sy = window.speechSynthesis; if (!sy) return toast('Máy này chưa đọc được tiếng Anh.');
    if (sy.speaking) { sy.cancel(); nut.classList.remove('on'); return; }
    const vs = sy.getVoices().filter(v => /^en[-_]GB/i.test(v.lang)); const vv = vs.length ? vs : sy.getVoices().filter(v => /^en/i.test(v.lang));
    const ai = {}; nut.classList.add('on');
    loi.forEach((l, i) => { const m = /^([^:]{1,14}):\s*(.*)$/.exec(l); const ai1 = m ? m[1] : '_', t = m ? m[2] : l; if (!(ai1 in ai)) ai[ai1] = Object.keys(ai).length;
      const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; const v = vv[ai[ai1] % Math.max(1, vv.length)]; if (v) u.voice = v; u.rate = .85; u.pitch = [1, 1.3, .8, 1.15][ai[ai1] % 4]; if (i === loi.length - 1) u.onend = () => nut.classList.remove('on'); sy.speak(u); });
  }
  const amThanh = (src, nhan = 'Nghe') => `<div class="amthanh"><button class="nghe" data-a="nghe|${esc(src)}">${I('play')}<span>${nhan}</span></button><span class="thanh"><i></i></span></div>`;
  let tt; function toast(t) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); }

  /* ---------- tải đề ---------- */
  const kho = {};
  async function layDe(id) {
    if (kho[id]) return kho[id];
    const m = DS.find(d => d.id === id); if (!m) return null;
    const r = await fetch(`de/${id}.json?v=${m.v || 1}`); if (!r.ok) return null;
    const d = await r.json(); d.goc = `de/${m.thu}/`; kho[id] = d; return d;
  }
  const f = (D, ten) => D.goc + ten;

  /* ---------- trang ---------- */
  const A = {}; let S = null; /* S: bài đang làm */
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, ...x] = b.dataset.a.split('|'); A[k]?.(...x, b, e); });
  function show(html, cap) { player.pause(); window.speechSynthesis?.cancel(); main.innerHTML = html; $$('#nav a').forEach(a => a.hash === '#' + (CAP[cap]?.hk ? 'hoc-ky' : cap) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo({ top: 0, behavior: 'instant' }); }
  const ketQua = id => LS.get('kq-' + id, null);

  const the = hk => Object.entries(CAP).filter(([, c]) => !!c.hk === hk).map(([k, c]) => { const n = DS.filter(d => d.cap === k).length; return `<a class="tile cap ${c.mau}" href="#${k}"><b>${c.ten}</b><small>${c.tuoi}</small><small>${c.mo}</small><span class="dem">${n ? n + ' đề luyện' : 'Sắp có đề'}</span></a>`; }).join('');
  function trangHK() {
    document.title = 'Đề học kỳ lớp 1 đến lớp 5 · Lino';
    show(`<div class="wrap page"><a class="btn white" href="#">${I('back')} Các cấp</a><h1 style="margin-top:16px">Thi học kỳ ở trường</h1><p class="lead">Con học lớp mấy? Chọn lớp để xem đề.</p><div class="caps bon" style="margin-top:20px">${the(true)}</div></div>`, 'hoc-ky');
  }
  function trangDau() {
    document.title = 'Luyện thi Cambridge và học kỳ · Lino';
    show(`<section class="hero lt"><div class="hero-in one"><div><span class="tag">Cambridge và học kỳ</span><h1>Luyện thi cùng Lino</h1><p>Làm đề đúng dạng thi thật. Nộp bài là có kết quả ngay và được chữa từng câu sai.</p></div></div></section>
      <div class="wrap"><div class="sec first"><h2>Thi học kỳ ở trường</h2><p>Đề nghe, đọc, viết. Chấm theo thang điểm 10.</p></div>
      <div class="caps bon">${the(true)}</div>
      <div class="sec"><h2>Thi Cambridge thiếu nhi (YLE)</h2><p>Mỗi kỹ năng tối đa 5 khiên. Không có đậu hay rớt.</p></div>
      <div class="caps">${the(false)}</div>
      <div class="sec"><h2>Cách làm bài</h2></div>
      <ol class="cach"><li><b>Chọn đề</b>, rồi chọn phần Nghe hoặc Đọc và viết.</li><li><b>Làm từng phần</b> giống đề thật: nghe rồi nối, tô màu, chọn tranh, điền từ.</li><li><b>Nộp bài</b>: máy chấm ngay, cho số khiên hoặc số điểm và chỉ rõ câu sai, kèm lời bài nghe để con hiểu vì sao sai.</li><li><b>Làm lại câu sai</b> cho đến khi đúng hết.</li></ol></div>`, '');
  }

  function trangCap(k) {
    const c = CAP[k]; const ds = DS.filter(d => d.cap === k); document.title = tenTrang(c);
    show(`<div class="wrap page"><a class="btn white" href="#">${I('back')} Các cấp</a><h1 style="margin-top:16px">${c.ten}</h1><p class="lead">${c.tuoi}. ${c.mo}</p>
      ${ds.length ? `<div class="des">${ds.map(d => { const kq = ketQua(d.id); return `<a class="tile de" href="#${d.id}"><span class="no">${esc(d.sach)}</span><b>${esc(d.ten)}</b><small>${esc(d.chu || '')}</small>${kq ? `<span class="kqnho">${['nghe', 'doc'].map(x => kq[x] ? `<span>${x === 'nghe' ? 'Nghe' : 'Đọc viết'} ${c.hk ? diemHK(kq[x]) : khienHtml(kq[x].khien)}</span>` : '').join('')}</span>` : '<small class="chua">Chưa làm</small>'}</a>`; }).join('')}</div>`
        : `<div class="trong"><p>Đề ${c.ngan} đang được Lino soạn. Bố mẹ quay lại sau nhé!</p></div>`}</div>`, k);
  }

  async function trangDe(id) {
    const D = await layDe(id); if (!D) return trangDau(); const kq = ketQua(id) || {};
    document.title = `${D.ten} · ${CAP[D.cap].ngan} · Lino`;
    const dem = k => (D.kn[k] || []).reduce((s, p) => s + p.cau.length, 0);
    show(`<div class="wrap page slim"><a class="btn white" href="#${D.cap}">${I('back')} Các đề ${CAP[D.cap].ngan}</a>
      <h1 style="margin-top:16px">${esc(D.ten)} <small class="nho2">${esc(D.sach)} · ${esc(D.chu || '')}</small></h1>
      <div class="two kn">${['nghe', 'doc', 'noi'].filter(k => D.kn[k]?.length).map(k => k === 'noi' ? `<div class="tile k3"><b>${KN.noi}</b><small>${D.kn.noi.length} phần, ${dem(k)} câu. Có micro và câu trả lời mẫu, không tính điểm.</small>${kq.noi ? `<p>Đã luyện ${kq.noi.xong}/${kq.noi.tong} câu</p>` : ''}<a class="btn" href="#${id}/noi">${kq.noi ? 'Luyện tiếp' : 'Bắt đầu'} ${I('next')}</a></div>` : `<div class="tile ${k === 'nghe' ? 'k0' : 'k4'}"><b>${KN[k]}</b><small>${D.kn[k].length} phần, ${dem(k)} câu</small>${kq[k] ? `<p>Lần trước: ${kq[k].dung}/${kq[k].tong} câu${laHK(D) ? `, ${diemHK(kq[k])}` : ' ' + khienHtml(kq[k].khien)}</p>` : ''}<a class="btn" href="#${id}/${k}">${kq[k] ? 'Làm lại' : 'Bắt đầu'} ${I('next')}</a></div>`).join('')}</div>
      ${laHK(D) && kq.nghe && kq.doc ? `<p class="ca-de">Điểm cả đề: <b>${so(kq.nghe.diem + kq.doc.diem)}/${so(kq.nghe.thang + kq.doc.thang)}</b></p>` : ''}
      <p class="lead" style="margin-top:20px">Phần nghe: bấm nút nghe, có thể nghe lại nhiều lần. Làm xong tất cả các phần rồi bấm <b>Nộp bài</b>.</p></div>`, D.cap);
  }

  /* ---------- hướng dẫn mỗi phần ----------
     Viết theo thao tác trên web (bấm, gõ), không theo đề giấy (circle, tick, draw lines): tự chọn theo dạng bài,
     câu "There is one example" theo đúng số ví dụ đang có. Chữ in trên đề giấy vẫn nằm ở pt.de, không hiện ra. */
  const HINH_HD = { nghe: 'ear', nhin: 'eyes', doc: 'open_book', bam: 'backhand_index_pointing_down', go: 'pencil' };
  function chiDan(pt, kn) {
    const c = pt.cau[0], ng = ['nghe', c.am ? 'Bấm nút <b>Nghe</b> ở từng câu' : 'Bấm nút <b>Nghe bài</b>'], nghe = kn === 'nghe';
    if (pt.kieu === 'ghep' && nghe) return pt.the || c.hoi ? ['Listen. Choose a card, then choose the matching picture.', ng, ['bam', 'Bấm vào một <b>thẻ chữ</b>'], ['bam', 'Bấm vào <b>tranh</b> đúng với bài nghe']]
      : ['Listen. Choose a number, then choose the correct picture.', ng, ['bam', 'Bấm vào <b>số thứ tự</b> của câu vừa nghe'], ['bam', 'Bấm vào <b>tranh</b> đúng']];
    if (pt.kieu === 'ghep' && pt.the) return ['Read. Choose a sentence, then choose the matching card.', ['doc', 'Đọc rồi bấm vào một <b>câu</b>'], ['bam', 'Bấm vào <b>thẻ chữ</b> hợp với câu đó']];
    if (pt.kieu === 'dien' && !pt.hop.length) return ['Read and look at the pictures. Type the missing words.', ['doc', 'Đọc đoạn văn, nhìn tranh'], ['go', 'Gõ <b>từ còn thiếu</b> vào ô trống. Chữ cái đầu đã cho sẵn, mỗi gạch là một chữ cái']];
    if (pt.kieu === 'viet' && c.kieuTu) return nghe ? ['Listen. Type the missing words.', ng, ['go', 'Gõ <b>từ nghe được</b> vào ô trống']]
      : ['Look and read. Type the missing words.', ['nhin', 'Nhìn tranh, đọc câu'], ['go', 'Gõ <b>từ còn thiếu</b>. Mỗi gạch là một chữ cái']];
    if (pt.khac) return ['Read. Choose the word that is different.', ['doc', 'Đọc bốn từ'], ['bam', 'Bấm vào <b>từ khác nhóm</b> với ba từ còn lại']];
    switch (pt.kieu) {
      case 'cau': return [c.dapLai ? 'Read the answer. Choose the words in order to make the question.' : 'Choose the words in order to make a sentence.', ...(c.dapLai ? [['doc', 'Đọc <b>câu trả lời</b>']] : []), ['bam', `Bấm lần lượt các <b>từ</b> để xếp thành ${c.dapLai ? 'câu hỏi' : 'câu'}`], ['bam', 'Bấm nhầm thì bấm vào từ đó để <b>bỏ ra</b>']];
      case 'noi': return ['Listen. Choose a name, then choose the right person.', ng, ['bam', 'Bấm vào một <b>tên</b>'], ['bam', 'Bấm vào <b>người đó</b> trong tranh']];
      case 'to': return ['Listen. Choose a letter in the picture, then choose a colour.', ng, ['bam', 'Bấm vào <b>chữ cái</b> trên tranh'], ['bam', 'Bấm chọn <b>màu</b>']];
      case 'ghep': return ['Read. Choose a sentence, then choose the matching picture.', ['doc', 'Đọc rồi bấm vào một <b>câu</b>'], ['bam', 'Bấm vào <b>tranh</b> hợp với câu đó']];
      case 'xep': return ['Look at the picture. Choose the letters to make the word.', ['nhin', 'Nhìn <b>tranh</b>'], ['bam', 'Bấm lần lượt các <b>chữ cái</b> để xếp thành từ'], ['bam', 'Bấm nhầm thì bấm <b>⌫</b> để xoá']];
      case 'dien': return ['Read. Choose a gap, then choose a word from the box.', ['doc', 'Đọc đoạn văn'], ['bam', 'Bấm vào <b>ô trống</b>'], ['bam', 'Bấm một <b>từ</b> trong khung']];
      case 'chu': return ['Look at the picture. Type the missing letter.', ['nhin', 'Nhìn <b>tranh</b>'], ['go', 'Gõ <b>một chữ cái</b> còn thiếu vào ô trống']];
      case 'viet': return nghe ? ['Read the question. Listen, then type a name or a number.', ['doc', 'Đọc câu hỏi'], ng, ['go', 'Gõ <b>tên</b> hoặc <b>số</b> vào ô trống']]
        : c.chu ? ['Look and read. Type the missing word.', ['nhin', 'Nhìn tranh, đọc câu'], ['go', 'Gõ <b>từ còn thiếu</b> vào ô trống (mỗi gạch là một chữ cái)']]
          : ['Look and read. Type one word.', ['nhin', 'Nhìn tranh, đọc câu hỏi'], ['go', 'Gõ <b>một từ</b> vào ô trống']];
    }
    if (c.chon.includes('True')) return ['Read the text. Choose True or False.', ['doc', 'Đọc <b>đoạn văn</b>'], ['bam', 'Câu đúng với đoạn văn: bấm <b>True</b>. Câu sai: bấm <b>False</b>']];
    if (c.chon.includes('✔')) return ['Look and read. Choose ✔ (right) or ✘ (wrong).', ['nhin', 'Nhìn tranh, đọc câu'], ['bam', 'Câu đúng với tranh: bấm <b>✔</b>. Câu sai: bấm <b>✘</b>']];
    if (c.chon.includes('yes')) return ['Look and read. Choose yes or no.', ['nhin', 'Nhìn tranh, đọc câu'], ['bam', 'Câu đúng với tranh: bấm <b>yes</b>. Câu sai: bấm <b>no</b>']];
    if (!nghe && c.hoi?.includes('_')) return ['Read. Choose the missing letters.', ['doc', 'Đọc <b>từ</b> và nghĩa tiếng Việt'], ['bam', 'Bấm vào <b>chữ còn thiếu</b>']];
    const tranh = /\.webp$/.test(c.chon[0]), gi = tranh ? ['picture', 'tranh đúng'] : c.chon.every(x => x.length === 1) ? ['letter', 'chữ cái đúng'] : nghe && !c.hoi ? (c.chon.some(x => /[.?!]$/.test(x)) ? ['sentence', 'câu nghe được'] : ['word', 'từ nghe được']) : ['answer', 'đáp án đúng'], nhin = !nghe && c.anh;
    return [`${nghe ? 'Listen' : nhin ? 'Look, read' : 'Read'} and choose the correct ${gi[0]}.`, nghe ? ng : nhin ? ['nhin', 'Nhìn tranh, đọc câu'] : pt.van ? ['doc', 'Đọc <b>đoạn văn</b>, rồi đọc câu'] : ['doc', 'Đọc câu'], ['bam', `Bấm vào <b>${gi[1]}</b>`]];
  }
  function huongDan(pt, kn) {
    const [en, ...buoc] = chiDan(pt, kn), n = pt.vd ? [].concat(pt.vd).length : 0;
    return `<p class="de-bai">${en}${n ? ` <span>${n > 1 ? 'There are two examples.' : 'There is one example.'}</span>` : ''}</p>
      ${S.nop && !S.sai ? '' : `<ol class="cach-lam" aria-label="Cách làm">${buoc.map(([h, t]) => `<li><img src="/tieng-anh/img/i/${HINH_HD[h]}.webp" alt="" width="34" height="34"><span>${t}</span></li>`).join('')}</ol>`}`;
  }

  /* ---------- làm bài ---------- */
  async function lamBai(id, kn, p = 0) {
    const D = await layDe(id); if (!D || !D.kn[kn]) return trangDau();
    if (!S || S.id !== id || S.kn !== kn) S = { id, kn, D, tl: D.kn[kn].map(pt => pt.cau.map(() => null)), nop: false, sai: null };
    S.p = Math.max(0, Math.min(+p || 0, D.kn[kn].length - 1)); veBai();
  }
  function veBai() {
    const { D, kn, p } = S, P = D.kn[kn], pt = P[p];
    document.title = `${D.ten} · ${kn === 'nghe' ? 'Nghe' : 'Đọc viết'} Phần ${pt.so} · Lino`;
    show(`<div class="wrap page lam"><div class="dau"><a class="btn white" href="#${D.id}">${I('back')} ${esc(D.ten)}</a><div class="buoc">${P.map((x, i) => `<a href="#${D.id}/${kn}/${i}" class="${i === p ? 'on' : ''} ${S.tl[i].every(v => v !== null && v !== '') ? 'xong' : ''}" aria-label="Phần ${x.so}">${x.so}</a>`).join('')}</div></div>
      ${S.nop ? `<div class="bao ${S.sai ? 'lai' : ''}">${S.sai ? 'Đang làm lại câu sai. Câu đúng đã khoá.' : 'Đã nộp bài. Xem đáp án và lời chữa ngay dưới mỗi câu.'}</div>` : ''}
      <section class="phan" aria-labelledby="ph"><h2 id="ph"><span class="nhan">${kn === 'nghe' ? 'Listening' : 'Reading & Writing'}</span> Part ${pt.so}</h2>
      ${huongDan(pt, kn)}
      ${pt.am ? amThanh(f(D, pt.am), 'Nghe bài') : pt.loi ? `<div class="amthanh"><button class="nghe" data-a="docLoi">${I('play')}<span>Nghe bài (giọng máy)</span></button></div>` : ''}
      <div id="noi-dung">${VE[pt.kieu](pt, p)}</div></section>
      <div class="row mid cuoi">${p > 0 ? `<a class="btn white" href="#${D.id}/${kn}/${p - 1}">${I('back')} Phần trước</a>` : ''}${p < P.length - 1 ? `<a class="btn" href="#${D.id}/${kn}/${p + 1}">Phần tiếp ${I('next')}</a>` : ''}
      ${!S.nop || S.sai ? `<button class="btn sun big" data-a="nop">Nộp bài</button>` : `<a class="btn sun" href="#${D.id}/${kn}/ket-qua">Xem kết quả</a>`}</div></div>`, D.cap);
    sau();
  }
  A.nghe = (src, b) => phat(src, b);
  A.docLoi = (b) => docLoi(S.D.kn[S.kn][S.p].loi, b);
  A.ngheCau = (i, b) => { const pt = S.D.kn[S.kn][S.p]; phat(f(S.D, pt.cau[i].am), b); };

  const khoa = (p, i) => S.nop && (!S.sai || !S.sai[p]?.includes(i));
  const ketCau = (pt, p, i) => S.nop && khoa(p, i) ? chua(pt, p, i) : '';
  const dungCau = (pt, i, v) => { const c = pt.cau[i]; if (v === null || v === undefined || v === '') return false; return pt.kieu === 'chon' ? +v === c.dap : ['noi', 'to', 'ghep'].includes(pt.kieu) ? v === c.dap : pt.kieu === 'cau' ? c.dap.some(d => chuanCau(d) === chuanCau(ghepThe(c, v))) : dungViet(v, c.dap); };
  function chua(pt, p, i) {
    const c = pt.cau[i], v = S.tl[p][i], ok = dungCau(pt, i, v);
    const dap = pt.kieu === 'chon' ? (c.chon[c.dap].endsWith?.('.webp') ? 'Tranh ' + 'ABCDEFGH'[c.dap] : c.chon[c.dap]) : pt.kieu === 'to' ? `${MAU[c.dap]?.[0] || c.dap} (${c.dap})` : pt.kieu === 'noi' ? 'người ' + c.dap : pt.kieu === 'ghep' ? (pt.the ? `${c.dap}. ${pt.the[c.dap]}` : 'Tranh ' + c.dap) : pt.kieu === 'chu' ? c.dap[0] + ' (' + c.tu.replace('_', c.dap[0]) + ')' : [].concat(c.dap)[0];
    return `<div class="chua ${ok ? 'dung' : 'sai'}"><b>${ok ? 'Đúng rồi!' : 'Chưa đúng.'}</b> ${ok ? '' : `Đáp án: <b>${esc(dap)}</b>.`}${c.giai ? ` <span>${esc(c.giai)}</span>` : ''}${!ok && c.loi?.length ? `<details open><summary>Lời bài nghe</summary>${c.loi.map(l => `<p>${esc(l)}</p>`).join('')}</details>` : ''}</div>`;
  }

  /* số thứ tự câu: đề cương đánh số liền từ phần này sang phần khác (pt.dau), khớp với số đọc trong bài nghe */
  const stt = (pt, i) => i + (pt.dau || 1);

  /* các dạng bài: mỗi hàm vẽ phần bài, trả lời lưu vào S.tl[p][i] */
  const VE = {};
  /* nối tên với người trong tranh */
  VE.noi = (pt, p) => {
    const t = S.tl[p], dt = Object.keys(pt.diem);
    return `<div class="tranh-noi" style="--n:${pt.ten.length}"><div class="ten-tren">${pt.ten.map(n => `<span data-ten="${esc(n)}">${esc(n)}</span>`).join('')}</div>
      <div class="khung"><img src="${f(S.D, pt.anh)}" alt="Tranh phần nối" draggable="false"><svg class="day" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
      ${dt.map(k => `<button class="diem" data-a="chamDiem|${k}" style="left:${pt.diem[k][0]}%;top:${pt.diem[k][1]}%" aria-label="Người ${k}">${k}</button>`).join('')}</div></div>
      <div class="cau-ds">${pt.vd ? `<div class="cau vd"><span class="so">Ví dụ</span><b class="ten">${esc(pt.vd.ten)}</b><span class="chon">${dt.map(k => `<button class="o ${k === pt.vd.diem ? 'on' : ''}" disabled>${k}</button>`).join('')}</span></div>` : ''}
      ${pt.cau.map((c, i) => `<div class="cau ${S.chonTen === i ? 'dang' : ''}" data-i="${i}"><span class="so">${i + 1}</span><button class="ten" data-a="chonTen|${i}" ${khoa(p, i) ? 'disabled' : ''}>${esc(c.ten)}</button><span class="chon">${dt.map(k => `<button class="o ${t[i] === k ? 'on' : ''}" data-a="noiO|${i}|${k}" ${khoa(p, i) ? 'disabled' : ''}>${k}</button>`).join('')}</span>${ketCau(pt, p, i)}</div>`).join('')}</div>`;
  };
  A.chonTen = i => { S.chonTen = +i; $$('.cau-ds .cau').forEach(e => e.classList.toggle('dang', +e.dataset.i === +i)); };
  A.chamDiem = k => { if (S.chonTen === undefined || S.chonTen === null) { const i = S.tl[S.p].findIndex((v, j) => v === null && !khoa(S.p, j)); if (i < 0) return toast(S.D.kn[S.kn][S.p].kieu === 'ghep' ? 'Bấm vào câu trước, rồi bấm vào tranh nhé.' : 'Bấm vào tên trước, rồi bấm vào người trong tranh nhé.'); S.chonTen = i; } A.noiO(S.chonTen, k); };
  A.noiO = (i, k) => { i = +i; if (khoa(S.p, i)) return; S.tl[S.p][i] = k; const nx = S.tl[S.p].findIndex((v, j) => v === null && !khoa(S.p, j)); S.chonTen = nx < 0 ? null : nx; veLai(); };
  function veDay() {
    const pt = S.D.kn[S.kn][S.p]; if (pt.kieu !== 'noi') return; const svg = $('.day'); if (!svg) return;
    const tenX = n => (pt.ten.indexOf(n) + .5) / pt.ten.length * 100;
    const L = [...pt.cau.map((c, i) => [c.ten, S.tl[S.p][i], S.nop && khoa(S.p, i) ? (S.tl[S.p][i] === c.dap ? 'dung' : 'sai') : ''])].filter(x => x[1]);
    svg.innerHTML = L.map(([n, k, c]) => `<line x1="${tenX(n)}" y1="0" x2="${pt.diem[k][0]}" y2="${pt.diem[k][1]}" class="${c}"/>`).join('');
  }
  /* đọc câu rồi ghép với tranh A–E */
  VE.ghep = (pt, p) => {
    const t = S.tl[p], dt = Object.keys(pt.the || pt.hinh), ten = c => (c.anh ? `<img src="${f(S.D, c.anh)}" alt="">` : '') + esc(c.hoi || 'Bấm để chọn tranh'), hep = !pt.the && S.kn === 'nghe' ? ' hep' : '', cua = k => pt.vd?.dap === k ? 'VD' : t.map((v, i) => v === k ? i + 1 : 0).filter(Boolean).join(', ');
    const o = (c, i) => dt.map(k => `<button class="o ${(i < 0 ? c.dap : t[i]) === k ? 'on' : ''}" ${i < 0 ? 'disabled' : `data-a="noiO|${i}|${k}" ${khoa(p, i) ? 'disabled' : ''}`} aria-label="${pt.the ? 'Thẻ' : 'Tranh'} ${k}">${k}</button>`).join('');
    return `<div class="ghep-tranh${pt.the ? ' the' : ''}" style="--n:${dt.length}">${dt.map(k => `<button class="opt" data-a="chamDiem|${k}" ${pt.vd?.dap === k ? 'disabled' : ''}>${pt.the ? `<span class="chu">${k}</span><span class="nd">${esc(pt.the[k])}</span>` : `<img src="${f(S.D, pt.hinh[k])}" alt="Tranh ${k}"><span class="chu">${k}</span>`}${cua(k) ? `<span class="cua">${cua(k)}</span>` : ''}</button>`).join('')}</div>
      <div class="cau-ds">${pt.vd ? `<div class="cau vd"><span class="so">Ví dụ</span><b class="ten cau-dai${hep}">${esc(pt.vd.hoi)}</b><span class="chon">${o(pt.vd, -1)}</span></div>` : ''}
      ${pt.cau.map((c, i) => `<div class="cau ${S.chonTen === i ? 'dang' : ''}" data-i="${i}"><span class="so">${i + 1}</span><button class="ten cau-dai${hep}" data-a="chonTen|${i}" ${khoa(p, i) ? 'disabled' : ''}>${ten(c)}</button><span class="chon">${o(c, i)}</span>${ketCau(pt, p, i)}</div>`).join('')}</div>`;
  };
  /* nhìn tranh, điền một chữ cái còn thiếu */
  VE.chu = (pt, p) => {
    const the = (c, i) => { const [a, b] = c.tu.split('_'), vd = i < 0;
      return `<div class="cau tu-chu ${vd ? 'vd' : ''}"><span class="so">${vd ? 'Ví dụ' : i + 1}</span><img src="${f(S.D, c.anh)}" alt=""><div class="tu-o">${esc(a)}${vd ? `<u>${esc(c.dap)}</u>` : `<input id="v${i}" class="o-viet mot" data-i="${i}" maxlength="1" aria-label="Câu ${i + 1}: chữ cái còn thiếu trong ${esc(c.tu.replace('_', '…'))}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(S.tl[p][i] ?? '')}" ${khoa(p, i) ? 'disabled' : ''}>`}${esc(b)}</div>${vd ? '' : ketCau(pt, p, i)}</div>`; };
    return `<div class="cau-ds chu-ds">${pt.vd ? the(pt.vd, -1) : ''}${pt.cau.map(the).join('')}</div>`;
  };
  /* chọn: tranh A/B/C, ✔/✘, yes/no, chữ */
  VE.chon = (pt, p) => `${pt.van ? `<div class="doan-van">${esc(pt.van)}</div>` : ''}${pt.anh ? `<img class="tranh-lon" src="${f(S.D, pt.anh)}" alt="Tranh của phần này">` : ''}<div class="cau-ds chon-ds">${pt.vd ? cauChon(pt, pt.vd, 'vd', p) : ''}${pt.cau.map((c, i) => cauChon(pt, c, i, p)).join('')}</div>`;
  function cauChon(pt, c, i, p) {
    const vd = i === 'vd', anh = c.chon.every(x => /\.webp$/.test(x)), v = vd ? c.dap : S.tl[p][i] ?? -1, kh = vd || khoa(p, i);
    return `<div class="cau ${vd ? 'vd' : ''} ${anh ? 'anh3' : ''}"><div class="hoi"><span class="so">${vd ? 'Ví dụ' : stt(pt, i)}</span>${c.hoi ? `<b>${esc(c.hoi)}</b>` : ''}${c.am && !vd ? `<button class="nghe nho" data-a="ngheCau|${i}">${I('play')}<span>Nghe</span></button>` : ''}</div>
      ${c.anh ? `<img class="tranh-cau" src="${f(S.D, c.anh)}" alt="">` : ''}
      <div class="opts ${anh ? 'tranh' : ''} ${anh && c.chon.length === 2 ? 'hai' : ''}">${c.chon.map((x, j) => `<button class="opt ${+v === j ? 'on' : ''} ${vd && j === c.dap ? 'mauvd' : ''}" data-a="chonO|${i}|${j}" ${kh ? 'disabled' : ''} aria-pressed="${+v === j}">${anh ? `<img src="${f(S.D, x)}" alt="Tranh ${'ABCDEFGH'[j]}"><span class="chu">${'ABCDEFGH'[j]}</span>` : esc(x)}</button>`).join('')}</div>${vd ? '' : ketCau(pt, p, i)}</div>`;
  }
  A.chonO = (i, j) => { if (khoa(S.p, +i)) return; S.tl[S.p][+i] = +j; veLai(); };
  /* viết từ hoặc số */
  VE.viet = (pt, p) => `${pt.anh ? `<img class="tranh-lon" src="${f(S.D, pt.anh)}" alt="Tranh của phần này">` : ''}<div class="cau-ds">${pt.vd ? [].concat(pt.vd).map(v => `<div class="cau vd viet"><span class="so">Ví dụ</span><label>${esc(v.hoi)}</label><span class="dong">${v.truoc ? `<span>${esc(v.truoc)}</span>` : ''}<span class="o-viet mau">${esc(v.dap)}</span></span></div>`).join('') : ''}
    ${pt.cau.map((c, i) => `<div class="cau viet">${c.anh ? `<img class="tranh-cau" src="${f(S.D, c.anh)}" alt="">` : ''}<span class="so">${stt(pt, i)}</span>${c.chu ? cauThieu(c, i, p) : `${c.hoi ? `<label for="v${i}">${esc(c.hoi)}</label>` : ''}<span class="dong${c.kieuTu ? ' dai' : ''}${c.kieuTu && c.hoi ? ' duoi' : ''}">${c.truoc ? `<span>${esc(c.truoc)}</span>` : ''}<input id="v${i}" class="o-viet" data-i="${i}" aria-label="Câu ${stt(pt, i)}" placeholder="${esc(c.goi || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(S.tl[p][i] ?? '')}" ${khoa(p, i) ? 'disabled' : ''}>${c.sau ? `<span>${esc(c.sau)}</span>` : ''}</span>`}${ketCau(pt, p, i)}</div>`).join('')}</div>`;
  /* câu hội thoại có một từ còn thiếu (biết trước số chữ cái: c.chu) */
  const cauThieu = (c, i, p) => `<div class="cau-dai hoi-thoai">${c.hoi ? esc(c.hoi) + '\n' : ''}${esc(c.truoc || '')} <input id="v${i}" class="o-viet" data-i="${i}" maxlength="${c.chu}" style="width:${c.chu * 20 + 26}px" placeholder="${'_ '.repeat(c.chu).trim()}" aria-label="Câu ${i + 1}: từ còn thiếu, ${c.chu} chữ cái" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(S.tl[p][i] ?? '')}" ${khoa(p, i) ? 'disabled' : ''}>${esc(c.sau || '')}</div>`;
  /* xếp chữ cái thành từ */
  VE.xep = (pt, p) => `<div class="cau-ds xep-ds">${pt.vd ? `<div class="cau vd xep"><img src="${f(S.D, pt.vd.anh)}" alt=""><div><span class="so">Ví dụ</span><div class="o-chu">${[...pt.vd.dap].map(x => `<span>${x}</span>`).join('')}</div></div></div>` : ''}
    ${pt.cau.map((c, i) => { const v = S.tl[p][i] || '', dung = [...v]; let con = [...c.chu]; dung.forEach(ch => { const k = con.indexOf(ch); if (k >= 0) con.splice(k, 1); });
      return `<div class="cau xep"><img src="${f(S.D, c.anh)}" alt=""><div><span class="so">${i + 1}</span><div class="o-chu">${Array.from({ length: c.dap.length }, (_, k) => `<span class="${dung[k] ? 'co' : ''}">${dung[k] || ''}</span>`).join('')}</div>
      <div class="chu-cai">${con.map(ch => `<button data-a="xepChu|${i}|${ch}" ${khoa(p, i) ? 'disabled' : ''}>${ch}</button>`).join('')}${v && !khoa(p, i) ? `<button class="xoa" data-a="xepXoa|${i}" aria-label="Xoá chữ cuối">⌫</button>` : ''}</div>${ketCau(pt, p, i)}</div></div>`; }).join('')}</div>`;
  A.xepChu = (i, ch) => { i = +i; const c = S.D.kn[S.kn][S.p].cau[i]; const v = S.tl[S.p][i] || ''; if (v.length < c.dap.length) S.tl[S.p][i] = v + ch; veLai(); };
  A.xepXoa = i => { i = +i; const v = S.tl[S.p][i] || ''; S.tl[S.p][i] = v.slice(0, -1) || null; veLai(); };
  /* đọc đoạn văn, chọn từ trong khung điền vào chỗ trống */
  VE.dien = (pt, p) => {
    const t = S.tl[p]; let n = 0;
    const doan = esc(pt.doan).replace(/\[(\d|vd)\]/g, (m, k) => { if (k === 'vd') return `<span class="cho vd">${esc(pt.vd)}</span>`; const i = +k - 1; const g = pt.cau[i].goi || '', a = pt.cau[i].anh; return `<span class="cho">${a ? `<img src="${f(S.D, a)}" alt="Tranh gợi ý chỗ trống ${k}">` : ''}<span class="so">${k}</span><input class="o-viet" ${g ? `style="width:${g.length * 11 + 34}px" placeholder="${esc(g)}"` : ''} data-i="${i}" aria-label="Chỗ trống ${k}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(t[i] ?? '')}" ${khoa(p, i) ? 'disabled' : ''}></span>`; });
    return `${pt.tieu ? `<h3 class="tieu">${esc(pt.tieu)}</h3>` : ''}<div class="hop-tu" ${pt.hop.length ? '' : 'hidden'}>${pt.hop.map(w => `<button class="tu ${w.dung ? 'dung' : ''}" data-a="dienTu|${esc(w.t)}">${w.anh ? `<img src="${f(S.D, w.anh)}" alt="">` : ''}<span>${esc(w.t)}</span></button>`).join('')}</div>
      <div class="doan">${doan}</div><div class="cau-ds">${S.nop ? pt.cau.map((c, i) => khoa(p, i) ? `<div class="cau"><span class="so">${i + 1}</span>${chua(pt, p, i)}</div>` : '').join('') : ''}</div>`;
  };
  A.dienTu = w => { let o = document.activeElement?.classList?.contains('o-viet') ? document.activeElement : S.oCuoi; if (!o || o.disabled) o = $$('.doan .o-viet').find(x => !x.value && !x.disabled); if (!o) return; o.value = w; S.tl[S.p][+o.dataset.i] = w; const nx = $$('.doan .o-viet').find(x => !x.value && !x.disabled); (nx || o).focus(); };
  /* xếp các thẻ từ thành câu: trả lời là mảng số thứ tự thẻ */
  VE.cau = (pt, p) => `<div class="cau-ds">${pt.vd ? `<div class="cau vd xc"><span class="so">Ví dụ</span><div class="xc-nd">${pt.vd.tu ? `<div class="the-tu mo">${pt.vd.tu.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}<p class="cau-mau">${esc(pt.vd.dap)}</p></div></div>` : ''}
    ${pt.cau.map((c, i) => { const v = S.tl[p][i] || [], kh = khoa(p, i);
      return `<div class="cau xc">${c.anh ? `<img class="tranh-cau" src="${f(S.D, c.anh)}" alt="">` : ''}<span class="so">${stt(pt, i)}</span><div class="xc-nd">
        <div class="dong-cau" aria-live="polite">${v.length ? v.map((k, j) => `<button data-a="boThe|${i}|${j}" ${kh ? 'disabled' : ''} aria-label="Bỏ từ ${esc(c.tu[k])}">${esc(c.tu[k])}</button>`).join('') : '<i>Bấm các từ bên dưới</i>'}</div>
        ${kh ? '' : `<div class="the-tu">${c.tu.map((w, k) => `<button data-a="themThe|${i}|${k}" ${v.includes(k) ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>`}
        ${c.dapLai ? `<p class="dap-lai">– ${esc(c.dapLai)}</p>` : ''}</div>${ketCau(pt, p, i)}</div>`; }).join('')}</div>`;
  A.themThe = (i, k) => { i = +i; if (khoa(S.p, i)) return; S.tl[S.p][i] = [...(S.tl[S.p][i] || []), +k]; veLai(); };
  A.boThe = (i, j) => { i = +i; if (khoa(S.p, i)) return; const v = S.tl[S.p][i].filter((_, n) => n !== +j); S.tl[S.p][i] = v.length ? v : null; veLai(); };
  /* nghe và tô màu */
  VE.to = (pt, p) => {
    const t = S.tl[p], dt = Object.keys(pt.diem), mauCua = k => { if (pt.vd?.diem === k) return pt.vd.mau; const i = pt.cau.findIndex(c => c.diem === k); return i >= 0 ? t[i] : t[`x${k}`]; };
    return `<div class="tranh-to"><div class="khung"><img src="${f(S.D, pt.anh)}" alt="Tranh để tô màu" draggable="false">${dt.map(k => { const m = S.toMau?.[k] ?? mauCua(k); return `<button class="diem ${S.diemTo === k ? 'dang' : ''}" data-a="chonDiem|${k}" style="left:${pt.diem[k][0]}%;top:${pt.diem[k][1]}%;${m ? `--m:${MAU[m]?.[1]}` : ''}" ${pt.vd?.diem === k ? 'disabled' : ''} aria-label="Đồ vật ${k}${m ? ', màu ' + MAU[m]?.[0] : ''}">${k}</button>`; }).join('')}</div>
      <div class="bang-mau ${S.diemTo ? '' : 'mo'}" role="group" aria-label="Bảng màu"><span>${S.diemTo ? `Tô đồ vật <b>${S.diemTo}</b> màu:` : 'Bấm vào chữ cái trên tranh trước, rồi chọn màu.'}</span>${pt.mau.map(m => `<button class="mau" data-a="toMau|${m}" style="--m:${MAU[m][1]}" ${S.diemTo ? '' : 'disabled'}><i></i>${MAU[m][0]}</button>`).join('')}</div></div>
      ${pt.vd ? `<p class="goi">Ví dụ: đồ vật ${pt.vd.diem} tô màu ${MAU[pt.vd.mau][0]}.</p>` : ''}
      <div class="cau-ds">${pt.cau.map((c, i) => `<div class="cau to"><span class="so">${i + 1}</span><span>Câu ${i + 1}: ${S.tlTo?.[i] ? '' : ''}${esc(c.hoi || '')}</span>${ketCau(pt, p, i)}</div>`).join('')}</div>`;
  };
  A.chonDiem = k => { S.diemTo = k; veLai(); };
  A.toMau = m => {
    const pt = S.D.kn[S.kn][S.p], k = S.diemTo; if (!k) return; const i = pt.cau.findIndex(c => c.diem === k);
    if (i >= 0) { if (khoa(S.p, i)) return; S.tl[S.p][i] = m; } else { S.tl[S.p]['x' + k] = m; }
    S.diemTo = null; veLai();
  };

  function veLai() { const pt = S.D.kn[S.kn][S.p], y = scrollY, act = document.activeElement?.id; $('#noi-dung').innerHTML = VE[pt.kieu](pt, S.p); sau(); scrollTo({ top: y, behavior: 'instant' }); if (act) document.getElementById(act)?.focus(); $$('.buoc a').forEach((a, i) => a.classList.toggle('xong', S.tl[i].every(v => v !== null && v !== ''))); }
  function sau() {
    veDay();
    $$('#noi-dung .o-viet').forEach(o => { o.addEventListener('input', () => { S.tl[S.p][+o.dataset.i] = o.value.trim() || null; $$('.buoc a')[S.p]?.classList.toggle('xong', S.tl[S.p].every(v => v !== null && v !== '')); }); o.addEventListener('focus', () => { S.oCuoi = o; }); });
  }

  A.nop = () => {
    const P = S.D.kn[S.kn]; const thieu = P.reduce((s, pt, p) => s + pt.cau.filter((c, i) => !khoa(p, i) && (S.tl[p][i] === null || S.tl[p][i] === '')).length, 0);
    if (thieu && !confirm(`Còn ${thieu} câu chưa làm. Con vẫn nộp bài chứ?`)) return;
    const lamLai = !!S.sai; S.nop = true; S.sai = null;
    let dung = 0, tong = 0; P.forEach((pt, p) => pt.cau.forEach((c, i) => { tong++; if (dungCau(pt, i, S.tl[p][i])) dung++; }));
    const kq = ketQua(S.id) || {}; kq[S.kn] = { dung, tong, khien: soKhien(dung, tong), ngay: Date.now(), ...(laHK(S.D) ? tinhDiem() : {}) }; LS.set('kq-' + S.id, kq);
    /* thành tích để ghi danh: chỉ tính lần nộp cả bài, không tính lần sửa lại câu sai (đã thấy đáp án) */
    if (!lamLai) { const lan = LS.get('lan-' + S.id + S.kn, 0) + 1; LS.set('lan-' + S.id + S.kn, lan); S.tich = { ...kq[S.kn], kn: S.kn, lan, luc: Date.now(), de: `${S.D.ten} ${CAP[S.D.cap].ngan}`, buoc: 'ten' }; }
    location.hash = `#${S.id}/${S.kn}/ket-qua`;
  };
  /* đề học kỳ: điểm mỗi phần chia đều cho các câu của phần đó */
  const tinhDiem = () => { const P = S.D.kn[S.kn]; return { thang: P.reduce((s, pt) => s + pt.thang, 0), diem: P.reduce((s, pt, p) => s + pt.thang * pt.cau.filter((c, i) => dungCau(pt, i, S.tl[p][i])).length / pt.cau.length, 0) }; };
  function trangKQ(id, kn) {
    if (!S || S.id !== id || S.kn !== kn || !S.nop) return lamBai(id, kn, 0);
    const T = S.tich, G = window.LTGhiDanh;
    if (T && G && T.buoc === 'ten') { show(G.nhapTen(T), S.D.cap); G.ganForm(T, () => { T.buoc = 'mung'; trangKQ(id, kn); }); return; }
    if (T && G && T.buoc === 'mung') { show(G.chucMung(T, khienHtml(T.khien), '<button class="btn white" data-a="gdBo">Xem bảng điểm và chữa bài</button>'), S.D.cap); G.mung(T); return; }
    const P = S.D.kn[kn]; let dung = 0, tong = 0; const theoPhan = P.map((pt, p) => { const d = pt.cau.filter((c, i) => dungCau(pt, i, S.tl[p][i])).length; dung += d; tong += pt.cau.length; return [pt.so, d, pt.cau.length]; });
    const kh = soKhien(dung, tong), loi = ['Cố lên con nhé!', 'Con cần luyện thêm một chút.', 'Khá lắm!', 'Giỏi quá!', 'Xuất sắc!'][kh - 1], hk = laHK(S.D) && tinhDiem(), kq = ketQua(id) || {}, ca = hk && kq.nghe && kq.doc ? `${so(kq.nghe.diem + kq.doc.diem)}/${so(kq.nghe.thang + kq.doc.thang)}` : '';
    show(`<div class="wrap page slim ketqua"><div class="banner"><div><p class="tag">${esc(S.D.ten)} · ${KN[kn]}</p><h1>${loi}</h1><p class="diemso">Đúng ${dung} / ${tong} câu</p>${hk ? `<p class="diem-hk">${diemHK(hk)}</p><p class="ghi">${!S.D.kn.doc ? 'Đề này chỉ có phần Nghe được tính điểm.' : ca ? `Điểm cả đề (Nghe + Đọc viết): <b>${ca}</b>` : `Làm thêm phần ${kn === 'nghe' ? 'Đọc và viết' : 'Nghe'} để có điểm cả đề trên thang 10.`}</p>` : `${khienHtml(kh)}<p class="ghi">Số khiên là ước tính theo tỉ lệ câu đúng, để con tự luyện.</p>`}</div></div>
      <div class="bang-phan">${theoPhan.map(([so, d, t], p) => `<a href="#${id}/${kn}/${p}" class="${d === t ? 'het' : ''}"><b>Part ${so}</b><span>${d}/${t}</span></a>`).join('')}</div>
      <div class="row mid" style="margin-top:22px">${T && G?.dat(T) ? `<button class="btn big" data-a="gdXem">${T.ten ? 'Ảnh thành tích và nhận thưởng' : 'Ghi danh nhận thưởng'}</button>` : ''}${dung < tong ? `<button class="btn big" data-a="lamSai">Làm lại câu sai</button>` : ''}<a class="btn white" href="#${id}/${kn}/${P.findIndex((pt, p) => pt.cau.some((c, i) => !dungCau(pt, i, S.tl[p][i]))) >= 0 ? P.findIndex((pt, p) => pt.cau.some((c, i) => !dungCau(pt, i, S.tl[p][i]))) : 0}">Xem chữa bài</a><button class="btn white" data-a="lamMoi">Làm lại từ đầu</button>${kn === 'nghe' && S.D.kn.doc ? `<a class="btn sun" href="#${id}/doc">Sang phần Đọc viết ${I('next')}</a>` : S.D.kn.noi ? `<a class="btn sun" href="#${id}/noi">Sang phần Nói ${I('next')}</a>` : ''}</div></div>`, S.D.cap);
  }
  A.gdBo = () => { S.tich.buoc = 'xong'; trangKQ(S.id, S.kn); };
  A.gdXem = () => { S.tich.buoc = S.tich.ten ? 'mung' : 'ten'; trangKQ(S.id, S.kn); };
  A.gdMoi = () => LTGhiDanh.moi(S.tich);
  A.lamSai = () => { const P = S.D.kn[S.kn]; S.sai = P.map((pt, p) => pt.cau.map((c, i) => i).filter(i => !dungCau(pt, i, S.tl[p][i]))); S.sai.forEach((L, p) => L.forEach(i => { S.tl[p][i] = null; })); const p = S.sai.findIndex(L => L.length); location.hash = `#${S.id}/${S.kn}/${Math.max(0, p)}`; if (+location.hash.split('/')[2] === p) veBai(); };
  A.lamMoi = () => { const { id, kn } = S; S = null; location.hash = `#${id}/${kn}/0`; lamBai(id, kn, 0); };

  /* ---------- phần Nói: nghe câu hỏi, trả lời bằng micro, nghe lại giọng mình, xem câu mẫu. Không tính điểm.
     Ghi âm và đổi thành chữ nằm ở js/mic.js (cùng máy nghe /api/nghe-noi với trang Tiếng Anh). ---------- */
  let N = null;
  async function trangNoi(id) {
    const D = await layDe(id); if (!D?.kn.noi) return trangDau(); N = { D, id, xong: new Set(ketQua(id)?.noi?.ds || []), giong: {}, ban: null };
    document.title = `${D.ten} · Nói · Lino`;
    show(`<div class="wrap page lam"><div class="dau"><a class="btn white" href="#${id}">${I('back')} ${esc(D.ten)}</a></div>
      ${D.kn.noi.map((pt, p) => `<section class="phan"><h2><span class="nhan">Speaking</span> Part ${pt.so}</h2><p class="de-bai">${esc(pt.de)}</p>
        <ol class="cach-lam" aria-label="Cách làm">${(pt.kieu === 'doc' ? [['nghe', 'Bấm <b>Nghe mẫu</b>'], ['bam', 'Bấm <b>Nói</b> rồi đọc to câu đó'], ['nghe', 'Từ đọc rõ hiện <b>màu xanh</b>, từ cần đọc lại hiện <b>màu đỏ</b>']] : [['nghe', 'Bấm <b>Nghe câu hỏi</b>'], ['bam', 'Bấm <b>Nói</b> rồi trả lời bằng tiếng Anh'], ['doc', 'Xem <b>câu mẫu</b> và so với câu của con']]).map(([h, t]) => `<li><img src="/tieng-anh/img/i/${HINH_HD[h]}.webp" alt="" width="34" height="34"><span>${t}</span></li>`).join('')}</ol>
        ${pt.anh ? `<img class="tranh-lon noi-anh" src="${f(D, pt.anh)}" alt="Tranh của phần này">` : ''}
        <div class="cau-ds">${pt.cau.map((c, i) => `<div class="cau noi-cau" id="n${p}-${i}"><span class="so">${i + 1}</span><b class="noi-hoi">${esc(c.hoi)}</b><span class="noi-tt">${N.xong.has(p + '-' + i) ? '✔ Đã luyện' : ''}</span>
          <div class="row noi-nut"><button class="nghe nho" data-a="nghe|${esc(f(D, c.am))}">${I('play')}<span>${pt.kieu === 'doc' ? 'Nghe mẫu' : 'Nghe câu hỏi'}</span></button><button class="btn sun nho" data-a="noi|${p}|${i}">🎤 <span>Nói</span></button><button class="btn white nho" data-a="nghelai|${p}|${i}" hidden>Nghe giọng con</button>${c.mau ? `<button class="btn white nho" data-a="xemMau|${p}|${i}" aria-expanded="false">Xem câu mẫu</button>` : ''}</div>
          <p class="noi-kq" role="status"></p>${c.mau ? `<div class="noi-mau" hidden><p>${esc(c.mau)}</p>${c.vi ? `<small>${esc(c.vi)}</small>` : ''}<button class="nghe nho" data-a="nghe|${esc(f(D, c.amMau))}">${I('play')}<span>Nghe câu mẫu</span></button></div>` : ''}</div>`).join('')}</div></section>`).join('')}
      <p class="goi">Máy chỉ nghe xem con nói ra từ nào, chưa chấm kỹ phát âm. Đoạn ghi âm chỉ gửi đi để đổi thành chữ, Lino không lưu lại.</p></div>`, D.cap);
  }
  const oNoi = (p, i) => $(`#n${p}-${i}`);
  A.xemMau = (p, i, b) => { const m = $('.noi-mau', oNoi(p, i)); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); b.textContent = m.hidden ? 'Xem câu mẫu' : 'Ẩn câu mẫu'; };
  A.nghelai = (p, i, b) => { const u = N.giong[p + '-' + i]; if (u) phat(u, b); };
  A.noi = async (p, i, b) => {
    if (N.ban) { if (N.ban === b) LTMic.dung(); return; }
    const n = N, o = oNoi(p, i), k = $('.noi-kq', o), c = n.D.kn.noi[p].cau[i], doc = n.D.kn.noi[p].kieu === 'doc', nhan = $('span', b), id = p + '-' + i;
    player.pause(); n.ban = b; b.classList.add('ghi'); nhan.textContent = 'Xong'; k.textContent = 'Lino đang nghe. Con nói đi nào!';
    const kq = await LTMic.nghe(doc ? 6 + c.hoi.length / 12 : 12, () => { nhan.textContent = 'Đợi chút'; k.textContent = 'Lino đang nghĩ…'; });
    n.ban = null; if (n !== N || !o.isConnected) return; b.classList.remove('ghi'); nhan.textContent = 'Nói lại';
    if (kq.wav) { if (n.giong[id]) URL.revokeObjectURL(n.giong[id]); n.giong[id] = URL.createObjectURL(kq.wav); $('[data-a^="nghelai"]', o).hidden = false; }
    if (kq.loi) { k.textContent = kq.loi; if (!kq.wav) return; }
    else if (!kq.chu) { k.textContent = 'Lino chưa nghe thấy gì. Con nói to hơn nhé!'; return; }
    else if (doc) { const d = LTMic.cham(c.hoi, kq.chu); k.innerHTML = `${LTMic.toMau(c.hoi, d, esc)}<br>${d.r >= .9 ? 'Tuyệt vời! Con đọc rất rõ.' : d.r >= .7 ? 'Tốt lắm! Con đọc lại các từ màu đỏ nhé.' : 'Con nghe mẫu rồi đọc lại chậm hơn nhé.'}`; if (d.r < .7) return; }
    else k.textContent = `Lino nghe được: “${kq.chu}”. Con xem câu mẫu để so nhé.`;
    n.xong.add(id); $('.noi-tt', o).textContent = '✔ Đã luyện';
    const tong = n.D.kn.noi.reduce((s, x) => s + x.cau.length, 0), cu = ketQua(n.id) || {}; cu.noi = { ds: [...n.xong], xong: n.xong.size, tong }; LS.set('kq-' + n.id, cu);
  };

  function route() {
    window.LTMic?.huy();
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return trangDau(); if (h === 'hoc-ky') return trangHK(); if (CAP[h]) return trangCap(h);
    const [id, kn, p] = h.split('/'); if (!DS.find(d => d.id === id)) return trangDau();
    if (!kn) return trangDe(id); if (kn === 'noi') return trangNoi(id); if (p === 'ket-qua') return trangKQ(id, kn); return lamBai(id, kn, p || 0);
  }
  addEventListener('hashchange', route); route();
  $('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
}
