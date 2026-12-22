{
  /* ================= tiện ích ================= */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), dlg = $('#dlg');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('lino-ta-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('lino-ta-' + k, JSON.stringify(v)); } catch { } } };
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = a => a[Math.random() * a.length | 0];
  const ic = { play: '<path d="M7 4.500v15l12-7.500z"/>', spk: '<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.800 5.700a9 9 0 0 1 0 12.600" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>', mic: '<rect x="8.500" y="2" width="7" height="12" rx="3.500"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>', star: '<path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.600 7.100L12 17.700 5.600 21.300l1.600-7.100L1.800 9.400 9 8.600z"/>', back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>', next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>', x: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>', mix: '<path d="M3 7h4l9 10h5M3 17h4l3-3.300M13.500 10L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>' };
  const I = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;
  const btn = (a, t, c = '', x = '') => `<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
  const pic = ART.pic;

  /* ================= dữ liệu ================= */
  const BAI = {}; /* dữ liệu đã chuẩn bị của từng lớp */
  const chunks = t => (t.match(/[^.?!]+[.?!]*/g) || [t]).map(x => x.trim());
  for (const [k, L] of Object.entries(LOPS)) {
    const units = L.units.map(r => {
      const u = { ...r, no: r.no + (r.letter ? ' · ' + r.letter : '') };
      u.w = r.w.map(([en, vi, ipa, p, o = {}]) => ({ en, vi, ipa, p, u, x: !!o.x, say: o.say || en, id: u.id + '/' + en }));
      u.s = r.s.map(([t, vi]) => { const s = { t, vi, u, en: t.replace(/\*/g, ''), key: t.match(/\*(.+?)\*/)[1] }; /* trò xếp câu chỉ lấy vế có từ khoá cho vừa sức */
        const A1 = chunks(t), V = chunks(vi), i = A1.findIndex(x => x.includes('*')), b = (A1[i] || t).replace(/\*/g, ''), ok = A1.length > 1 && A1.length === V.length && t.match(/\*(.+?)\*/)[1].length && b.split(' ').length > 2; s.b = ok ? b : s.en; s.bvi = ok ? V[i] : vi; return s; });
      return u;
    });
    const words = units.flatMap(u => u.w); BAI[k] = { units, words, stories: L.stories, W: Object.fromEntries(words.map(w => [w.id, w])), U: Object.fromEntries(units.map(u => [u.id, u])) };
  }
  let K = 0, UNITS = [], STORIES = [], WORDS = [], W = {}, U = {}, known = {}, best = {}, sel = [];
  const SYN = [['play badminton', 'playing badminton', 'badminton'], ['play basketball', 'playing basketball'], ['painting', 'drawing', 'drawing a picture', 'writing'], ['cook', 'cooking'], ['singer', 'singing'], ['kite', 'flying a kite'], ['reading', 'book', 'open the book'], ['bird', 'parrot'], ['fish', 'goldfish'], ['table', 'desk'], ['room', 'bedroom', 'bed'], ['car', 'driver'], ['monkey', 'climbing', 'swinging'], ['face', 'family'], ['hello', 'hi'], ['goodbye', 'bye'], ['painting', 'drawing'], ['football', 'ball'], ['water', 'water bottle', 'wash'], ['ox', 'zebu'], ['sail', 'sea'], ['bike', 'riding'],
    ['cook', 'cook meals', 'help with the cooking'], ['do housework', 'clean the floor'], ['go to school', 'study at school'], ['city', 'town', 'street', 'building', 'flat', 'tower', 'visit the buildings'], ['street', 'road', 'busy'], ['big', 'tall'], ['campsite', 'putting up a tent', 'go camping'],
    ['shopping centre', 'supermarket', 'do the shopping', 'buy souvenirs'], ['sports shop', 'sports centre', 'play tennis', 'play sports'], ['cinema', 'watch films'], ['village', 'countryside', 'hills', 'farm', 'visit an eco-farm'], ['singer', 'singing songs', 'sing merrily'], ['house', 'stay at home', 'decorate the house'], ['swim', 'swimming pool', 'water park'],
    ['play sports', 'do morning exercise', 'active'], ['eat healthy food', 'eat vegetables'], ['listen to music', 'join a music club', 'music'], ['always', 'every day'], ['usually', 'often'], ['sometimes', 'twice a week'], ['fun', 'interesting', 'exciting', 'fantastic', 'useful'], ['go for a walk', 'walk around the lake', 'on foot', 'walk on the beach', 'run fast'], ['river', 'lake'],
    ['funfair', 'theme park', 'exciting'], ["Children's Day", 'friendly', 'New Year party', 'party'], ['jeans', 'trousers'], ['teach children', "Teachers' Day", 'class'], ['read books', 'write stories'], ['campsite', 'building a campfire'], ['hot', 'summer'], ['cold', 'winter'], ['farmer', 'farm'], ['nurse', 'doctor'], ['IT', 'computer room', 'surf the Internet'], ['art', 'painter', 'draw a picture'], ['PE', 'sports day'],
    /* thêm 22/12/2026 cùng các bài Cam: những cặp có hình chụp gần giống nhau */
    ['sit down', 'chair'], ['school', 'go to school', 'study at school', 'building'], ['bed', 'go to bed', 'sleep', 'have a rest'], ['talk', 'talk with friends', 'chat with friends', 'friend', 'speak English'], ['read', 'reading', 'read a book', 'read stories', 'read books', 'storybook', 'books', 'book', 'library', 'write stories'], ['music', 'music room', 'listening to music', 'listen to music', 'piano', 'play the piano', 'sing'],
    ['science', 'scientist', 'microscope'], ['English', 'speak English', 'English teacher'], ['maths', 'maths teacher', 'solve maths problems'], ['orange', 'oranges'], ['hat', 'party hat', 'cap'], ['cake', 'birthday cake', 'chocolate cake', 'cupcakes', 'birthday', 'party', 'party hat', 'New Year party'], ['present', 'gift shop'], ['drink milk', 'milk'], ['play football', 'football pitch', 'football', 'kick'],
    ['tennis', 'play tennis', 'tennis court'], ['go shopping', 'market', 'shopping centre', 'do the shopping', 'supermarket', 'buy souvenirs'], ['art', 'art room', 'painter', 'paints', 'painting', 'paint', 'draw', 'drawing', 'draw a picture', 'drawing a picture', 'crayons', 'picture'], ['dance', 'dancing', 'dancer', 'ballet', 'dance beautifully', 'dance around', 'dancing around the campfire'], ['sing', 'singer', 'singing', 'singing songs', 'sing beautifully', 'sing merrily'],
    ['run', 'running', 'run a race', 'run fast', 'run quickly', 'sports day'], ['swim', 'swimming', 'practise swimming', 'swimming pool'], ['gym', 'sports centre', 'PE', 'play sports'], ['village', 'cottage', 'countryside', 'house', 'farm'], ['mountain', 'mountains', 'hills', 'cable car'], ['tent', 'campsite', 'putting up a tent', 'go camping', 'campfire'], ['campfire', 'building a campfire', 'dance around', 'dancing around the campfire'], ['rain', 'rainy'],
    ['computer', 'computer room', 'laptop', 'IT', 'surf the Internet'], ['maps', 'world map', 'history and geography'], ['classroom', 'class', 'board', 'teacher', 'teach children', 'pupil'], ['bike', 'ride', 'riding', 'ride a bike', 'cycling', 'by bicycle'], ['guitar', 'play the guitar'], ['fly a kite', 'kite', 'flying a kite'], ['puzzle', 'do word puzzles', 'do a puzzle'], ['skip', 'skipping', 'jump'], ['skate', 'skating', 'roller skate'], ['doctor', 'hospital', 'nurse'], ['actor', 'theatre'],
    ['pencil', 'pen', 'pens', 'writing'], ['writing', 'writer', 'write stories', 'do homework'], ['toy', 'toys', 'doll', 'teddy bear'], ['flower', 'grow flowers', 'gardener', 'garden', 'water the flowers', 'plant trees'], ['uniform', 'shirt'], ['alarm clock', "o'clock", 'clock', 'clocks', 'get up'], ['weekend', 'Saturday', 'Sunday', 'timetable'], ['lake', 'bridge', 'walk around the lake'], ['cartoon', 'watch TV', 'watching TV'], ['fun', 'happy'], ['street', 'address', 'city'], ['bread', 'sandwich'],
    ['board game', 'play chess', 'play games', 'chess'], ['wave', 'hello', 'goodbye', 'bye'], ['truck', 'tractor'], ['notebook', 'book', 'books', 'storybook'], ['bag', 'school bag'], ['go for a walk', 'walk the dog', 'walking'], ['park', 'playground', 'garden'], ['bus', 'by bus', 'school bus'], ['table tennis', 'play table tennis'], ['volleyball', 'play volleyball'], ['basketball', 'play basketball', 'playing basketball'], ['bridge', 'river'], ['dentist', 'go to the dentist', 'toothache', 'teeth'], ['cook', 'chef', 'cooking', 'cook meals', 'cook well', 'help with the cooking'], ['sunny', 'sun', 'summer', 'hot']];
  const syn = (x, y) => { x = x.toLowerCase(); y = y.toLowerCase(); return SYN.some(g => { const G1 = g.map(t => t.toLowerCase()); return G1.includes(x) && G1.includes(y); }); };
  const clash = (p, q) => p === q || p.en.toLowerCase() === q.en.toLowerCase() || p.vi === q.vi || p.p === q.p || syn(p.en, q.en);
  let stars = LS.get('stars', 0), cfg = { voice: true, fx: true, rate: 1, ...LS.get('cfg', {}) };
  const save = (k, v) => LS.set(k + '-' + K, v);
  function setK(k) { /* đổi lớp: mỗi lớp giữ tiến độ riêng */
    if (k === K) return; K = k; LS.set('lop', k); ({ units: UNITS, stories: STORIES, words: WORDS, W, U } = BAI[k]);
    known = LS.get('known-' + k, {}); best = LS.get('best-' + k, {}); sel = LS.get('sel-' + k, []).filter(id => U[id]); if (!sel.length) sel = [UNITS[0].id]; paper = null;
    $('#nav').innerHTML = NAV.map(([h, t, p]) => `<a href="${hr(h)}">${pic(p)}${t}</a>`).join(''); $('#lop').hidden = false; $('#lop').textContent = 'Lớp ' + k;
  }
  const addStars = n => { if (!n) return; stars += n; LS.set('stars', stars); $('#stars').textContent = stars; const s = $('.stars'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };

  /* ================= âm thanh ================= */
  /* Giọng Anh-Anh tạo sẵn: am/<giọng>/<chữ>.mp3. "co" đọc từ và mẫu câu, mỗi nhân vật truyện một giọng. Chưa có file thì tạm dùng giọng của máy. */
  const VO = { Lino: ['lino', 1.35], Mia: ['mia', 1.2], Nam: ['nam', 1.02], Tom: ['tom', .95], 'Mr Long': ['thay', .75], Mum: ['me', 1.05] };
  const slug = t => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
  const file = (t, who) => `am/${who ? VO[who][0] : 'co'}/${slug(t)}.mp3`;
  const synth = window.speechSynthesis, player = new Audio(); player.preload = 'auto'; player.preservesPitch = true; let voices = [], talk = 0;
  const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)) : []; };
  loadVoices(); synth?.addEventListener?.('voiceschanged', loadVoices);
  const voice = () => { const gb = voices.filter(v => /en[-_]GB/i.test(v.lang)); return gb.find(v => /natural|google|premium|enhanced/i.test(v.name)) || gb[0] || voices[0]; };
  function speak(t, fin, who) { /* dự phòng: giọng có sẵn trong máy, ưu tiên Anh-Anh */
    if (!synth) return later(fin, 900); const u = new SpeechSynthesisUtterance(t), v = voice(); u.lang = v?.lang || 'en-GB'; if (v) u.voice = v; u.rate = cfg.rate * .85; u.pitch = who ? VO[who][1] : 1; u.onend = u.onerror = fin; later(fin, 2500 + t.length * 180 / cfg.rate); synth.speak(u);
  }
  function say(t, cb, who) {
    const id = ++talk; synth?.cancel(); player.pause();
    if (!cfg.voice) { if (cb) later(() => id === talk && cb(), 900); return; }
    let over = 0, alt = 0; const fin = () => { if (!over++ && id === talk) { $$('.spk.on').forEach(b => b.classList.remove('on')); cb?.(); } }, back = () => { if (!alt++ && id === talk) speak(t, fin, who); };
    player.onended = fin; player.onerror = back; player.src = kho.get(file(t, who)) || file(t, who); player.defaultPlaybackRate = player.playbackRate = cfg.rate; player.play()?.catch(e => e.name !== 'AbortError' && back());
    if (!player.src.startsWith('blob:')) lay(file(t, who)).then(u => { if (id !== talk || over || alt || player.currentTime > 0) return; if (!u) { player.pause(); return back(); } player.src = u; player.defaultPlaybackRate = player.playbackRate = cfg.rate; player.play()?.catch(e => e.name !== 'AbortError' && back()); });
  }
  const hush = () => { talk++; synth?.cancel(); player.pause(); $$('.spk.on').forEach(b => b.classList.remove('on')); };
  /* tải sẵn vào bộ nhớ để bấm là nghe ngay; mạng kẹt quá 2,5 giây thì bỏ, tải lại, tối đa 3 lần */
  const kho = new Map(), dang = new Map();
  const lay = f => kho.has(f) ? Promise.resolve(kho.get(f)) : dang.get(f) || (p => (dang.set(f, p), p.finally(() => dang.delete(f)), p))((async () => {
    for (let n = 0; n < 3; n++) { const c = new AbortController(), h = setTimeout(() => c.abort(), 2500); try { const r = await fetch(n ? f + '?l=' + n : f, { signal: c.signal }); if (r.status === 404) return ''; if (r.ok) { const u = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })); kho.set(f, u); return u; } } catch { } finally { clearTimeout(h); } }
    return '';
  })());
  const warm = async L => { const q = L.map(x => [].concat(x)); await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await lay(file(...q.shift())); })); };
  let ac; function fx(k) {
    if (!cfg.fx) return; try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const N = { ok: [[660, 0], [880, .1], [1320, .2]], no: [[240, 0], [190, .14]], tap: [[520, 0]], pop: [[900, 0], [300, .05]], win: [[523, 0], [659, .12], [784, .24], [1047, .36], [1319, .5]], spin: [[330, 0], [392, .08], [494, .16]] }[k];
      N.forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.type = k === 'no' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k === 'tap' ? .06 : .16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); });
    } catch { }
  }

  /* ================= khung trang ================= */
  let timers = [], rec = null, onAns = null, onKey = null, T = null;
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
  const clean = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; hush(); try { rec?.abort(); } catch { } rec = null; micStop(); onAns = onKey = T = null; };
  const NAV = [['hoc-tu', 'Học từ', 'letters'], ['tro-choi', 'Trò chơi', 'gamepad'], ['luyen-tap', 'Luyện tập', 'memo'], ['kiem-tra', 'Kiểm tra', 'trophy'], ['truyen', 'Truyện', 'open_book'], ['mo-rong', 'Mở rộng', 'puzzle_piece']];
  $('#defs').innerHTML = ART.defs;
  $('#stars').textContent = stars;
  function show(html, tab, keep) {
    if (!keep) clean(); main.innerHTML = html;
    $$('#nav a').forEach(a => K && a.hash === hr(tab) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo({ top: 0, behavior: 'instant' });
  }
  const hr = h => `#lop-${K}${h === 'trang-chu' ? '' : '/' + h}`;
  const go = h => { if (location.hash === hr(h)) route(); else location.hash = hr(h); };
  function route() {
    dlg.open && dlg.close(); const m = /^#lop-([1-5])(?:\/([\w-]+))?$/.exec(location.hash);
    document.title = m ? `Tiếng Anh ${m[1]} · Lino` : 'Tiếng Anh lớp 1 đến lớp 5 · Lino'; if (!m) return chooser(); setK(+m[1]); const h = m[2] || 'trang-chu';
    if (U[h]) return card(h); const st = STORIES.find(s => s.id === h); if (st) return story(st);
    ({ 'hoc-tu': learn, 'tro-choi': () => pickUnits('tro-choi'), 'luyen-tap': () => pickUnits('luyen-tap'), 'kiem-tra': () => pickUnits('kiem-tra'), 'mo-rong': () => pickUnits('mo-rong'), truyen: shelf }[h] || home)();
  }
  addEventListener('hashchange', route);
  const A = {};
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [f, ...a] = b.dataset.a.split('|'); A[f]?.(...a, b); });
  document.addEventListener('keydown', e => { if (!dlg.open && !e.ctrlKey && !e.metaKey && !e.altKey) onKey?.(e); });
  $('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  A.go = h => go(h);
  A.say = (id, b) => { b?.classList?.contains('spk') && b.classList.add('on'); say(W[id].say, () => { }); };
  A.sayt = (t, b) => { b?.classList?.contains('spk') && b.classList.add('on'); say(t, () => { }); };
  const spk = (w, l = '') => `<button class="spk" data-a="say|${esc(w.id)}" aria-label="Nghe từ ${esc(w.en)}">${I('spk')}</button>`;

  /* ================= trang chủ và học từ ================= */
  const unitTile = (u, i) => { const k = u.w.filter(w => known[w.id]).length; return `<a class="tile" href="${hr(u.id)}">${pic(u.pic)}<span class="no">${u.no}</span><b>${u.vi}</b><small>${k ? `Đã nhớ ${k}/${u.w.length} từ` : `${u.w.length} từ`}</small><span class="bar"><i style="width:${k / u.w.length * 100}%"></i></span></a>`; };
  const unitGrid = () => `<div class="units">${UNITS.map((u, i) => (i && u.id === 'cam-1' ? `<h3 class="camhd">Bài Cam <small>Từ vựng và mẫu câu theo bài thi Cambridge ${K < 4 ? 'Starters' : K < 5 ? 'Movers' : 'Flyers'}</small></h3>` : '') + unitTile(u, i)).join('')}<button class="tile k4" data-a="reviewAll">${pic('trophy')}<b>Ôn tất cả</b><small>Làm bài kiểm tra gồm từ của cả ${UNITS.length} bài</small></button></div>`;
  A.reviewAll = () => { sel = UNITS.map(u => u.id); save('sel', sel); go('kiem-tra'); };
  const hero = (tag, p, row) => `<section class="hero"><div class="hero-in"><div><span class="tag">${tag}</span><h1>Chào em!</h1><p>${p}</p><div class="row">${row}</div></div>${ART.hero()}</div>
      <svg class="clouds" viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 64V40Q50 10 110 34Q160 2 230 30Q300 6 350 36Q420 14 480 38Q550 8 620 34Q690 10 750 36Q820 12 880 34Q950 4 1010 32Q1080 8 1130 34Q1170 18 1200 34V64Z" fill="#FFF9EA"/></svg></section>`;
  const hi = `<button class="btn big white" data-a="hello">${I('spk')} Nghe Lino chào</button>`;
  const LOPVE = { 1: ['letters', 'Làm quen chữ cái và từ đầu tiên'], 2: ['e:🪁', 'Thêm từ mới, câu ngắn'], 3: ['backpack', 'Chào hỏi, bạn bè, trường lớp'], 4: ['e:🌏', 'Giờ giấc, nghề nghiệp, thành phố'], 5: ['e:🚀', 'Kể chuyện, du lịch, tương lai'] };
  function chooser() { /* trang đầu: chọn lớp */
    const cu = LS.get('lop', 0), gb = k => { const n = BAI[k].words.length, m = Object.keys(LS.get('known-' + k, {})).length; return `<a class="tile lop k${k}" href="#lop-${k}"><span class="solop">${k}</span>${pic(LOPVE[k][0])}<b>Lớp ${k}</b><small>${LOPVE[k][1]}</small><small class="dem">${m ? `Đã nhớ ${m}/${n} từ` : `${BAI[k].units.length} bài, ${n} từ`}</small></a>`; };
    if (!K) { $('#nav').innerHTML = ''; $('#lop').hidden = true; }
    show(`${hero('Tiếng Anh lớp 1 đến lớp 5', 'Mình cùng học tiếng Anh với Lino nhé!', (BAI[cu] ? `<a class="btn big" href="#lop-${cu}">Học tiếp lớp ${cu} ${I('next')}</a>` : btn('chon', 'Chọn lớp ' + I('next'), 'big')) + hi)}
      <div class="wrap"><div class="sec first" id="chonlop"><h2>Em học lớp mấy?</h2><p>Chọn lớp của em để bắt đầu.</p></div><div class="lops">${Object.keys(BAI).map(gb).join('')}</div>
      <p class="lead bome">Bố mẹ có thể lưu thẳng trang lớp của con. Số từ đã nhớ và số sao được giữ trên máy này.</p></div>`, '');
  }
  A.chon = () => $('#chonlop').scrollIntoView({ behavior: 'smooth' });
  function home() {
    show(`${hero('Tiếng Anh ' + K, 'Hôm nay mình học gì nào?', `<a class="btn big" href="${hr('hoc-tu')}">Bắt đầu học ${I('next')}</a>` + hi)}
      <div class="wrap"><div class="five">${NAV.map(([h, t, p], i) => `<a class="tile k${i}" href="${hr(h)}">${pic(p)}<b>${h === 'truyen' ? 'Truyện tranh' : t}</b></a>`).join('')}</div>
      <div class="sec"><h2>Hôm nay em học bài nào?</h2><p>Chọn một bài để mở thẻ từ.</p></div>${unitGrid()}</div>`, 'trang-chu');
  }
  A.hello = () => say("Hello! I'm Lino. Let's learn English!", null, 'Lino');
  function learn() { show(`<div class="wrap page"><h1>Học từ</h1><p class="lead">Chọn một bài để mở thẻ từ. Thanh xanh cho biết em đã nhớ bao nhiêu từ.</p><div style="height:18px"></div>${unitGrid()}</div>`, 'hoc-tu'); }

  /* ----- thẻ từ ----- */
  let fc = {};
  function card(id) { const u = U[id]; sel = [id]; save('sel', sel); fc = { u, tab: 'card', mode: 0, i: 0, list: [...u.w], flip: 0 }; show(`<div class="wrap page slim"><div class="head2"><a class="btn white" href="${hr('hoc-tu')}">${I('back')} Đổi bài</a><span class="chip">${u.no}: ${u.en}</span></div><div class="panel" id="fc"></div></div>`, 'hoc-tu'); onKey = fcKey; fcDraw(); warm([...u.w.map(w => w.say), ...u.s.map(s => s.en)]); }
  const fcKey = e => { if (fc.tab !== 'card' || e.target.closest('input,select')) return; if (e.key === 'ArrowRight') A.fcGo('1'); else if (e.key === 'ArrowLeft') A.fcGo('-1'); else if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); A.flip(); } };
  function fcDraw() {
    const { u, tab, mode, list, i } = fc, w = list[i], k = u.w.filter(x => known[x.id]).length;
    const tabs = `<div class="tabs">${[['card', 'Thẻ từ'], ['words', 'Từ vựng'], ['sents', 'Mẫu câu']].map(([a, t]) => btn('fcTab|' + a, t, tab === a ? 'on' : 'white', `aria-pressed="${tab === a}"`)).join('')}</div>`;
    const next = `<div class="next"><p class="ask" style="text-align:center;margin-bottom:14px">Học xong rồi, làm gì tiếp?</p><div class="row mid">${btn('go|tro-choi', 'Chơi trò chơi', 'sun')}${btn('go|luyen-tap', 'Luyện tập', 'sun')}${btn('go|kiem-tra', 'Kiểm tra', 'sun')}${STORIES.some(s => s.us.includes(u.id)) ? btn('go|' + STORIES.find(s => s.us.includes(u.id)).id, 'Đọc truyện', 'sun') : ''}</div></div>`;
    let h;
    if (tab === 'card') {
      const word = `<span class="w ${w.en.length > 13 ? 'dai' : ''}">${esc(w.en)}</span><span class="ipa">${w.ipa}</span>`, P = pic(w.p), flip = t => `<span class="hint">${t}</span>`;
      const S = [[P + word + flip('Chạm để xem nghĩa'), `<span class="vi">${w.vi}</span>` + word], [P + `<span class="q" style="font-size:64px">?</span>` + flip('Đây là từ gì? Chạm để xem'), word + `<span class="vi">${w.vi}</span>`], [word + flip('Từ này nghĩa là gì? Chạm để xem'), P + `<span class="vi">${w.vi}</span>`]][mode];
      h = `<div class="tabs sub">${['Từ và tranh', 'Đoán từ', 'Đoán nghĩa'].map((t, n) => btn('fcMode|' + n, t, mode === n ? 'on' : 'white', `aria-pressed="${mode === n}"`)).join('')}</div>
        <div class="meta"><span>Thẻ ${i + 1} / ${list.length}</span><span>Đã nhớ ${k} / ${u.w.length}</span></div><div class="bar"><i style="width:${(i + 1) / list.length * 100}%"></i></div>
        <button class="card" data-a="flip" aria-label="Lật thẻ"><span><span class="side">${S[0]}</span><span class="side back" aria-hidden="true">${S[1]}</span></span></button>
        <div class="ctrl">${btn('fcGo|-1', I('back') + ' Trước', 'white')}${btn('say|' + esc(w.id), I('spk') + ' Nghe')}${btn('fcGo|1', 'Tiếp ' + I('next'), 'white')}</div>
        <div class="row mid">${btn('know', I('star') + (known[w.id] ? ' Em đã nhớ từ này' : ' Đánh dấu đã nhớ'), known[w.id] ? 'sun' : 'white', `aria-pressed="${!!known[w.id]}"`)}${btn('cardMic', I('mic') + ' Em đọc từ này', 'sun')}${btn('mix', I('mix') + ' Trộn thẻ', 'white')}</div>`;
    } else if (tab === 'words') h = `<div class="words">${u.w.map((w, n) => `<div class="wd"><button class="o" data-a="fcOpen|${n}" aria-label="Mở thẻ ${esc(w.en)}"><span class="p">${pic(w.p)}</span><span><b>${esc(w.en)}</b><span class="ipa">${w.ipa}</span><small>${w.vi}</small></span></button>${spk(w)}</div>`).join('')}</div>`;
    else h = `<div class="sents">${u.s.map(s => `<div class="sent"><button class="spk" data-a="sayt|${esc(s.en)}" aria-label="Nghe câu">${I('spk')}</button><div><b>${s.t.replace(/\*(.+?)\*/, '<mark>$1</mark>')}</b><small>${s.vi}</small></div></div>`).join('')}</div><div class="row mid" style="margin-top:20px">${btn('shadowU|' + u.id, I('mic') + ' Đọc theo mẫu')}</div>`;
    $('#fc').innerHTML = tabs + h + next;
  }
  A.fcTab = t => { hush(); fc.tab = t; fcDraw(); }; A.fcMode = m => { fc.mode = +m; fcDraw(); };
  A.fcGo = d => { const n = fc.list.length; fc.i = (fc.i + +d + n) % n; fcDraw(); if (fc.mode !== 1) say(fc.list[fc.i].say); };
  A.flip = () => { const c = $('.card'), f = c.classList.toggle('flip'); $$('.side', c).forEach((s, n) => s.setAttribute('aria-hidden', f ? n === 0 : n === 1)); fx('tap'); if (f && fc.mode === 1) say(fc.list[fc.i].say); };
  A.fcOpen = n => { fc.list = [...fc.u.w]; fc.i = +n; fc.tab = 'card'; fc.mode = 0; fcDraw(); say(fc.list[fc.i].say); };
  A.know = () => { const w = fc.list[fc.i]; if (known[w.id]) delete known[w.id]; else { known[w.id] = 1; fx('ok'); } save('known', known); fcDraw(); };
  A.cardMic = () => { const w = fc.list[fc.i]; shadow([{ en: w.say, show: w.en, vi: w.vi }]); };
  A.mix = () => { fc.list = shuf(fc.list); fc.i = 0; fcDraw(); fx('spin'); };

  /* ================= chọn bài ================= */
  const MODE = { 'tro-choi': ['Chơi cùng Lino', 'Em muốn chơi với từ của bài nào? Chọn được nhiều bài một lúc.'], 'luyen-tap': ['Cùng luyện tập', 'Em muốn luyện bài nào? Chọn được nhiều bài một lúc.'], 'mo-rong': ['Hoạt động mở rộng', 'Ngữ pháp, hỏi đáp, đọc hiểu và luyện nói. Em chọn bài nào?'], 'kiem-tra': ['Thử sức nào!', 'Em muốn kiểm tra bài nào? Chọn được nhiều bài một lúc.'] };
  let mode = 'tro-choi', paper = null;
  function pickUnits(m) {
    mode = m; const go1 = paper && !paper.done && m === 'kiem-tra';
    show(`<div class="wrap page">${go1 ? `<div class="banner">${pic('trophy')}<div style="flex:1"><h1>Em đang làm dở một bài</h1><p>Đã trả lời ${paper.a.filter(x => x != null).length} / ${paper.qs.length} câu.</p></div>${btn('paperGo', 'Làm tiếp')}</div>` : ''}<h1>${MODE[m][0]}</h1><p class="lead">${MODE[m][1]}</p>
      <div class="row" style="margin-top:16px">${btn('selAll', 'Chọn tất cả', 'white')}${btn('selNone', 'Bỏ chọn', 'white')}</div>
      <div class="pick">${UNITS.map(u => `<button class="tile" data-a="sel|${u.id}" aria-pressed="${sel.includes(u.id)}">${pic(u.pic)}<span><span class="no">${u.no}</span>${u.vi}</span></button>`).join('')}</div>
      <div class="goon"><b id="cnt"></b>${btn('cont', 'Tiếp tục ' + I('next'), '', 'id="cont"')}</div></div>`, m); selUI();
  }
  const selUI = () => { save('sel', sel); $$('.pick .tile').forEach(b => b.setAttribute('aria-pressed', sel.includes(b.dataset.a.split('|')[1]))); $('#cnt').textContent = sel.length ? `Đã chọn ${sel.length} bài` : 'Em chọn ít nhất một bài nhé'; $('#cont').disabled = !sel.length; };
  A.sel = id => { sel = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id]; fx('tap'); selUI(); };
  A.selAll = () => { sel = UNITS.map(u => u.id); selUI(); }; A.selNone = () => { sel = []; selUI(); };
  A.cont = () => ({ 'tro-choi': games, 'luyen-tap': drills, 'kiem-tra': testIntro, 'mo-rong': extend })[mode]();
  A.menu = () => A.cont(); A.units = () => pickUnits(mode);
  const picked = () => UNITS.filter(u => sel.includes(u.id));
  const chip = () => { const p = picked(); return p.length === 1 ? `${p[0].no}: ${p[0].vi}` : p.length === UNITS.length ? 'Tất cả các bài' : `${p.length} bài`; };
  const top2 = () => `<div class="head2">${btn('units', I('back') + ' Đổi bài', 'white')}<span class="chip">${chip()}</span></div>`;
  const menuTiles = L => `<div class="menu">${L.map(([a, en, vi, p], i) => `<button class="tile k${(i + (i / 4 | 0)) % 6}" data-a="${a}">${pic(p)}<b>${en}</b><small>${vi}</small></button>`).join('')}</div>`;
  const GAMES = [['g|box', 'Mystery Boxes', 'Hộp quà bí mật', 'wrapped_gift'], ['g|wheel', 'Lucky Wheel', 'Vòng quay may mắn', 'wheel'], ['g|mole', 'Tap the Mole', 'Chạm chuột chũi', 'mole'], ['g|bingo', 'Sound Bingo', 'Bingo nghe từ', 'bingo'], ['g|meaning', 'Word Match', 'Chọn nghĩa đúng', 'bullseye'], ['g|listen', 'Listen & Pick', 'Nghe và chọn từ', 'listen'], ['g|letters', 'Letter Mix', 'Xếp chữ thành từ', 'letters'], ['g|build', 'Sentence Builder', 'Xếp từ thành câu', 'sentence'], ['g|memory', 'Memory Pairs', 'Lật thẻ tìm cặp', 'cards'], ['g|missing', "What's Missing?", 'Tranh nào biến mất?', 'missing'], ['g|yesno', 'Yes or No?', 'Đúng hay sai?', 'yesno'], ['g|balloon', 'Balloon Pop', 'Bắn bóng bay', 'balloon'], ['g|noi', 'Say It!', 'Nhìn tranh nói từ', 'mic']];
  const DRILLS = [['shadow', 'Shadowing', 'Nghe và đọc theo mẫu', 'mic'], ['g|noi', 'Say the Word', 'Nhìn tranh nói từ', 'speech_balloon'], ['g|noicau', 'Say the Sentence', 'Đọc to cả câu', 'loudspeaker'], ['g|listen', 'Listen & Choose', 'Nghe chọn từ', 'listen'], ['g|pairs', 'Match the Pairs', 'Nối tranh với từ', 'pairs'], ['g|mletter', 'Missing Letter', 'Điền chữ cái còn thiếu', 'letters'], ['g|build', 'Build a Sentence', 'Xếp câu', 'sentence'], ['g|mword', 'Missing Word', 'Điền từ còn thiếu', 'fillword'], ['g|yesno', 'Yes or No?', 'Đúng hay sai?', 'yesno'], ['g|lfind', 'Listen & Find', 'Nghe chọn tranh', 'speaking_head'], ['g|rfind', 'Read & Find', 'Đọc chọn tranh', 'readfind']];
  const games = () => show(`<div class="wrap page">${top2()}<div class="banner">${pic('gamepad')}<div><h1>Em chơi trò nào?</h1><p>Trả lời đúng là được thêm sao.</p></div></div>${menuTiles(GAMES)}</div>`, 'tro-choi');
  const drills = () => show(`<div class="wrap page">${top2()}<div class="banner">${pic('memo')}<div><h1>Em luyện phần nào?</h1><p>Làm chậm thôi, đúng là được.</p></div></div>${menuTiles(DRILLS)}</div>`, 'luyen-tap');

  /* ================= tạo câu hỏi ================= */
  const poolW = concrete => { const p = shuf(picked().flatMap(u => u.w)).filter((w, i, L) => L.findIndex(x => x.en === w.en) === i); if (!concrete) return p; const c = p.filter(w => !w.x); return c.length >= 3 ? c : p; };
  const poolS = () => picked().flatMap(u => u.s);
  const fill = (p, n) => { const o = []; for (const w of [...shuf(p), ...shuf(WORDS.filter(x => !x.x))]) if (o.length < n && !o.some(x => clash(x, w))) o.push(w); return o; }; /* không để hai từ giống nghĩa hoặc giống tranh trong một ván */
  const take = (p, n) => { let o = []; while (o.length < n) o = o.concat(shuf(p)); return o.slice(0, n).filter((x, i, a) => p.length >= n || i < Math.max(p.length * 2, 6)); };
  function others(w, n, vis) {
    const bad = x => clash(x, w) || (vis && x.x); const out = [];
    for (const src of [shuf(w.u.w), shuf(poolW()), shuf(WORDS)]) for (const x of src) if (out.length < n && !bad(x) && !out.some(o => clash(o, x))) out.push(x);
    return out;
  }
  const choice = (w, n, vis, f) => { const L = shuf([w, ...others(w, n - 1, vis)]); return { opts: L.map(f), a: L.indexOf(w) }; };
  const tx = w => ({ t: w.en }), pi = w => ({ p: w.p, t: w.en }), note = w => `${w.en} = ${w.vi}`;
  const Q = {
    listen: w => ({ ask: 'Nghe rồi chọn từ đúng', en: 'Listen and choose the word.', audio: w.say, w, ...choice(w, 4, 0, tx), note: note(w) }),
    lfind: w => ({ ask: 'Nghe rồi chọn tranh đúng', en: 'Listen and find the picture.', audio: w.say, w, pics: 1, ...choice(w, 4, 1, pi), note: note(w) }),
    meaning: w => ({ ask: 'Từ này nghĩa là gì?', en: 'Choose the meaning.', text: w.en, w, ...choice(w, 4, 0, x => ({ t: x.vi })), note: note(w) }),
    look: w => ({ ask: 'Nhìn tranh rồi chọn từ', en: 'Look and choose the word.', pic: w.p, w, ...choice(w, 4, 0, tx), note: note(w) }),
    rfind: w => ({ ask: 'Đọc rồi chọn tranh đúng', en: 'Read and find the picture.', text: w.en, w, pics: 1, ...choice(w, 4, 1, pi), note: note(w) }),
    yesno: w => { const yes = Math.random() < .5, x = yes ? w : others(w, 1)[0]; return { ask: 'Từ này có đúng với tranh không?', en: 'Yes or no?', pic: w.p, text: x.en + '?', w, opts: [{ t: 'Yes' }, { t: 'No' }], a: yes ? 0 : 1, note: note(w) }; },
    mletter: w => { const i = one([...w.en].map((c, i) => /[a-z]/i.test(c) ? i : -1).filter((i) => i > 0 || (w.en.length < 3 && i >= 0))), c = w.en[i].toLowerCase(), L = shuf([c, ...shuf([...(/[aeiou]/.test(c) ? 'aeiou' : 'bcdfghklmnprstw')].filter(x => x !== c)).slice(0, 3)]); return { ask: 'Chữ cái nào còn thiếu?', en: 'Choose the missing letter.', pic: w.p, html: `<p class="big dashes">${esc(w.en.slice(0, i))}<i>&nbsp;</i>${esc(w.en.slice(i + 1))}</p><p class="mean">${w.vi}</p>`, w, opts: L.map(t => ({ t })), a: L.indexOf(c), note: note(w) }; },
    mword: s => { const pool = [...shuf(s.u.w), ...shuf(WORDS.filter(w => !w.x))].map(w => w.en).filter((e, i, L) => L.indexOf(e) === i && !syn(e, s.key) && !s.en.toLowerCase().includes(e.toLowerCase())), cap = /^[A-Z]/.test(s.key) && s.en.startsWith(s.key), f = e => cap ? e[0].toUpperCase() + e.slice(1) : e, L = shuf([s.key, ...pool.slice(0, 3).map(f)]); return { ask: 'Chọn từ còn thiếu', en: 'Choose the missing word.', html: `<p class="big dashes">${s.t.replace(/\*(.+?)\*/, '<i>&nbsp;&nbsp;&nbsp;</i>')}</p><p class="mean">${s.vi}</p>`, s, opts: L.map(t => ({ t })), a: L.indexOf(s.key), note: s.en }; },
    letters: w => { const part = w.en.split(' ').sort((a, b) => b.length - a.length)[0], at = w.en.indexOf(part), b = w.en.slice(0, at), a = w.en.slice(at + part.length); return { ask: 'Xếp các chữ cái thành từ', en: 'Put the letters in order.', pic: w.p, html: `<p class="mean">${w.vi}</p>`, w, tiles: [...part], goal: part, sep: '', pre: b, post: a, note: note(w) }; },
    noi: w => ({ ask: 'Nhìn tranh rồi nói từ tiếng Anh', en: 'Look and say the word.', pic: w.p, html: `<p class="mean">${w.vi}</p>`, w, mic: w.say, show: w.en, note: note(w) }),
    noicau: s => ({ ask: 'Đọc to câu này', en: 'Read the sentence aloud.', s, mic: s.en, show: s.en, html: `<p class="mean">${s.vi}</p>`, note: `${s.en} = ${s.vi}` }),
    viet: w => ({ ask: 'Nhìn tranh rồi viết từ', en: 'Look and write the word.', pic: w.p, html: `<p class="mean">${w.vi}</p><p class="goi">${esc(w.en.replace(/[A-Za-zé]+/g, x => x[0] + ' _'.repeat(x.length - 1)).replace(/ (?=[^_ ])/g, ' \u00a0 '))}</p>`, w, write: w.en, note: note(w) }),
    build: s => ({ ask: 'Xếp các từ thành câu', en: 'Put the words in order.', html: `<p class="mean">${s.bvi}</p>`, s, tiles: s.b.split(' '), goal: s.b, sep: ' ', note: s.en })
  };
  const speakOf = q => q.say || (q.w ? q.w.say : q.s ? q.s.en : '');
  /* thân câu hỏi dùng chung cho luyện tập, trò chơi và bài kiểm tra */
  const qBody = (q, chosen) => `<div class="q"><h2 class="ask">${q.ask}</h2><small>${q.en}</small>${q.pic ? `<div class="pict">${pic(q.pic)}</div>` : ''}${q.text ? `<p class="big">${esc(q.text)}</p>` : ''}${q.html || ''}${q.audio || q.lis ? `<button class="btn lis" data-a="sayt|${esc(q.audio || q.lis)}">${I('spk')} Nghe</button>` : ''}
    ${q.mic ? micBox(q) : q.write ? `<form class="viet" id="viet"><input id="vw" aria-label="Viết từ tiếng Anh" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40"><button class="btn">Kiểm tra</button></form>` : q.tiles ? `<div id="tiles" class="${q.cot ? 'cot' : ''}"></div>` : `<div class="opts ${q.pics ? 'pics' : ''} ${q.cls || ''}">${q.opts.map((o, i) => `<button class="opt ${chosen === i ? 'sel' : ''}" data-a="ans|${i}" aria-label="${q.pics ? 'Tranh ' + (i + 1) : esc(o.t)}" ${chosen != null ? `aria-pressed="${chosen === i}"` : ''}>${o.p ? pic(o.p) : esc(o.t)}</button>`).join('')}</div>`}</div>`;
  A.ans = (i, b) => onAns?.(+i, b);
  const numKey = e => { const n = +e.key; if (n >= 1 && n <= 9) { const b = $$('.opts .opt', main)[n - 1]; if (b && !b.disabled) b.click(); } };
  /* ô xếp chữ / xếp từ */
  function tilesInit(q, cb) { let a; do a = shuf(q.tiles.map((t, i) => ({ t, i }))); while (q.tiles.length > 2 && a.map(x => x.t).join(q.sep) === q.goal); T = { q, a, p: [], cb, lock: 0 }; tilesDraw(); }
  function tilesDraw(c = '') {
    const q = T.q; $('#tiles').innerHTML = `<div class="slots ${c}">${q.pre ? `<span class="big" style="font-size:28px">${esc(q.pre.trim())}</span>` : ''}${T.p.map((k, i) => `<button class="tl" data-a="tOff|${i}">${esc(T.a[k].t)}</button>`).join('') || '<small>Chạm vào từng ô bên dưới</small>'}${q.post ? `<span class="big" style="font-size:28px">${esc(q.post.trim())}</span>` : ''}</div>
    <div class="bank">${T.a.map((x, k) => `<button class="tl ${T.p.includes(k) ? 'used' : ''}" data-a="tOn|${k}" ${T.p.includes(k) ? 'tabindex="-1"' : ''}>${esc(x.t)}</button>`).join('')}</div><div class="row mid" ${T.lock ? 'hidden' : ''}>${btn('tClear', 'Xếp lại', 'white', T.p.length ? '' : 'disabled')}${btn('tCheck', 'Kiểm tra', '', T.p.length === T.a.length ? '' : 'disabled')}</div>`;
  }
  A.tOn = k => { if (T.lock || T.p.includes(+k)) return; T.p.push(+k); fx('tap'); tilesDraw(); }; A.tOff = i => { if (T.lock) return; T.p.splice(+i, 1); tilesDraw(); }; A.tClear = () => { T.p = []; tilesDraw(); };
  A.tCheck = () => { const ok = T.p.map(k => T.a[k].t).join(T.q.sep) === T.q.goal; T.lock = 1; tilesDraw(ok ? 'ok' : 'bad'); T.cb(ok); };
  function ask(q, cb) { /* gắn cách chấm cho câu đang hiện */
    if (q.mic) { micInit(q.mic, cb, q.show); M.hoi = 1; } else if (q.write) { let lock = 0; const f = $('#viet'), v = $('#vw'), nw = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[.\s]+/g, ' ').trim(); f.onsubmit = e => { e.preventDefault(); if (lock || !v.value.trim()) return; lock = 1; v.disabled = true; $('button', f).hidden = true; const ok = nw(v.value) === nw(q.write); v.classList.add(ok ? 'ok' : 'bad'); cb(ok); }; if (matchMedia('(hover:hover)').matches) v.focus({ preventScroll: true }); } else if (q.tiles) tilesInit(q, cb); else { let lock = 0; onAns = (i) => { if (lock++) return; $$('.opts .opt').forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); }); cb(i === q.a, i); }; onKey = numKey; }
    if (q.audio) later(() => say(q.audio), 350);
  }
  const PRAISE = ['Đúng rồi!', 'Giỏi lắm!', 'Tuyệt vời!', 'Chính xác!', 'Hay quá!'];
  let FQ = null; A.fbMic = () => { hush(); shadow(FQ); };
  const fb = (ok, q, a, t) => { const en = speakOf(q); FQ = q.mic ? null : q.lines || (en ? [{ en, show: q.w && !q.say ? q.w.en : en, vi: q.vi || (q.w ? q.w.vi : q.s ? q.s.vi : '') }] : null); return `<div class="fb ${ok ? 'ok' : 'bad'}" role="status"><div>${ART.lino({ pose: ok ? 'cheer' : 'book', mouth: ok })}<span><b>${ok ? one(PRAISE) : 'Chưa đúng, không sao!'}</b>${esc(q.note)}</span></div>${FQ ? btn('fbMic', I('mic') + ' Em đọc', 'white') : ''}${btn(a, t, '', 'id="nx"')}</div>`; };

  /* ================= chạy một lượt câu hỏi ================= */
  let R = null;
  function run(title, qs) { warm(qs.slice(0, 12).flatMap(q => [q.audio, q.lines ? '' : speakOf(q)]).filter(Boolean)); R = { title, qs, i: 0, ok: 0, wrong: [] }; step(); }
  function step() {
    const q = R.qs[R.i]; clean();
    show(`<div class="wrap page slim"><div class="ghead">${btn('menu', I('back') + '<span>Thoát</span>', 'white', 'aria-label="Thoát"')}<h1>${R.title}</h1><span class="chip">Câu ${R.i + 1} / ${R.qs.length}</span></div><div class="panel"><div class="bar"><i style="width:${R.i / R.qs.length * 100}%"></i></div>${qBody(q)}<div id="fb"></div></div></div>`, mode);
    ask(q, (ok) => {
      fx(ok ? 'ok' : 'no'); if (ok) { R.ok++; addStars(1); } else R.wrong.push(q); if (q.lines) later(() => sayAll(q.lines), 350); else if (q.say || ((!q.audio || !ok) && !(q.mic && ok))) later(() => say(speakOf(q)), 350);
      $('#fb').innerHTML = fb(ok, q, 'stepN', R.i + 1 < R.qs.length ? 'Câu tiếp ' + I('next') : 'Xem kết quả'); $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  A.stepN = () => { if (++R.i < R.qs.length) step(); else finish(R.title, R.ok, R.qs.length, R.wrong); };
  const rank = p => p >= .85 ? 3 : p >= .6 ? 2 : p > 0 ? 1 : 0;
  const stars3 = n => `<div class="three-s" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => I('star').replace('<svg', `<svg class="${i <= n ? 'y' : ''}"`)).join('')}</div>`;
  const revItem = (q, extra = '', c = 'bad') => `<div class="${c}"><span class="p">${pic(q.w ? q.w.p : q.icon || 'sentence')}</span><span><b>${esc(q.note)}</b>${extra}</span></div>`;
  function confetti() { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const d = document.createElement('div'); d.className = 'conf'; d.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#CC0000', '#FFD23F', '#1E9E5A', '#1B78D6', '#F0668C'][i % 5]};animation-delay:${Math.random() * .9}s"></i>`).join(''); document.body.append(d); setTimeout(() => d.remove(), 3800); }
  let again = null;
  function finish(title, ok, n, wrong = []) {
    const s = rank(ok / n), redo = again; clean(); show(`<div class="wrap page slim"><div class="panel done">${ART.lino({ pose: s > 1 ? 'cheer' : 'book' })}<h1>${['Mình thử lại nhé!', 'Cố thêm chút nữa nào!', 'Em làm tốt lắm!', 'Em giỏi quá!'][s]}</h1>${stars3(s)}<p class="ask">${title}: đúng ${ok} / ${n}</p>
      ${wrong.length ? `<h2 class="ask" style="margin-top:22px">Em ôn lại nhé</h2><div class="rev">${wrong.map(q => revItem(q)).join('')}</div>` : ''}<div class="row mid" style="margin-top:22px">${wrong.length ? btn('redo', 'Làm lại câu sai') : ''}${btn('again', 'Chơi lại', wrong.length ? 'white' : '')}${btn('menu', 'Chọn trò khác', 'white')}</div></div></div>`, mode);
    again = redo; A._wrong = wrong; A._title = title; fx('win'); if (s === 3) confetti();
  }
  A.redo = () => run(A._title, shuf(A._wrong)); A.again = () => again?.();

  /* ================= trò chơi ================= */
  const QUIZ = { listen: ['Nghe và chọn từ', 0], meaning: ['Chọn nghĩa đúng', 0], yesno: ['Đúng hay sai?', 1], lfind: ['Nghe chọn tranh', 1], rfind: ['Đọc chọn tranh', 1], mletter: ['Điền chữ cái', 0], letters: ['Xếp chữ', 0] };
  A.g = k => {
    again = () => A.g(k); fx('tap');
    if (QUIZ[k]) return run(QUIZ[k][0], take(poolW(QUIZ[k][1]).filter(w => !/letter/.test(k) || w.en.length > 1), 10).map(Q[k]));
    if (k === 'noi' || k === 'viet') return run(k === 'noi' ? 'Nhìn tranh nói từ' : 'Nhìn tranh viết từ', shuf(poolW(1)).slice(0, 10).map(Q[k]));
    if (k === 'noicau') return run('Đọc to cả câu', shuf(poolS()).slice(0, 8).map(Q.noicau));
    if (k === 'kiemnoi') return run('Kiểm tra nói', [...shuf(poolW(1)).slice(0, 5).map(Q.noi), ...shuf(poolS()).slice(0, 5).map(Q.noicau)]);
    if (k === 'build') return run('Xếp câu', take(poolS().filter(s => s.b.split(' ').length > 2), 8).map(Q.build));
    if (k === 'mword') return run('Điền từ còn thiếu', take(poolS(), 8).map(Q.mword));
    GAME[k]();
  };
  let G = null;
  const frame = (t, body) => { show(`<div class="wrap page slim"><div class="ghead">${btn('menu', I('back') + '<span>Thoát</span>', 'white', 'aria-label="Thoát"')}<h1>${t}</h1><span class="chip" id="gs">0 điểm</span></div><div class="panel" id="g">${body || ''}</div></div>`, mode); };
  const pts = () => { const s = $('#gs'); if (s) s.textContent = G.ok + ' điểm'; };
  const randQ = () => { const w = one(poolW(1)); return Q[one(['look', 'meaning', 'listen', 'rfind'])](w); };
  const GAME = {
    box() { G = { ok: 0, open: 0, wrong: [], b: Array.from({ length: 8 }, () => ({ v: 1 + (Math.random() * 3 | 0), st: 0 })) }; const ws = fill(poolW(1), 8); G.b.forEach((b, i) => b.q = Q[one(['look', 'meaning', 'listen', 'rfind'])](ws[i])); frame('Hộp quà bí mật'); boxDraw(); },
    wheel() { G = { ok: 0, n: 0, turn: 0, wrong: [] }; frame('Vòng quay may mắn'); wheelDraw(); },
    mole() { G = { ok: 0, i: 0, wrong: [], ws: fill(poolW(), 8) }; frame('Chạm chuột chũi', `<div class="q"><h2 class="ask">Nghe rồi chạm vào bạn chuột mang từ đúng</h2><small>Listen and tap the right word.</small></div><div class="row mid"><button class="btn" id="ml">${I('spk')} Nghe lại</button><span class="chip" id="mv" style="background:#FFF1CC"></span></div><div class="field">${'<button class="hole" data-a="mole"><span></span></button>'.repeat(6)}</div>`); $('#ml').onclick = () => say(G.ws[G.i].say); moleRound(); },
    bingo() { const ws = fill(poolW(1), 9); G = { ok: 0, ws, hit: [], call: shuf(ws), c: 0, miss: 0 }; frame('Bingo nghe từ', `<div class="q"><h2 class="ask">Nghe từ rồi chạm vào đúng tranh</h2><small>Đủ 3 tranh thẳng hàng là Bingo!</small></div><div class="row mid" style="margin-top:12px"><button class="btn lis" id="bl" style="margin:0">${I('spk')} Nghe lại</button></div><div class="grid3">${ws.map((w, i) => `<button class="opt" data-a="bing|${i}" aria-label="${esc(w.en)}">${pic(w.p)}</button>`).join('')}</div><div id="fb"></div>`); $('#bl').onclick = () => say(G.call[G.c].say); later(() => say(G.call[0].say), 500); },
    memory() { const ws = fill(poolW(1), 6); G = { ok: 0, tries: 0, up: [], c: shuf(ws.flatMap(w => [{ w, k: 'p' }, { w, k: 't' }])).map(x => ({ ...x, on: 0 })) }; frame('Lật thẻ tìm cặp', `<div class="q"><h2 class="ask">Lật hai thẻ để ghép tranh với từ</h2><small>Find the matching pairs.</small></div><div class="mem" style="margin-top:16px"></div>`); memDraw(); },
    missing() { G = { ok: 0, i: 0, n: 6, wrong: [], ws: fill(poolW(1), 6) }; frame('Tranh nào biến mất?'); missShow(); },
    balloon() { G = { ok: 0, i: 0, wrong: [], ws: fill(poolW(1), 8) }; frame('Bắn bóng bay'); balRound(); },
    pairs() { const ws = fill(poolW(1), 6); G = { ok: 0, miss: 0, a: null, L: ws, R: shuf(ws) }; frame('Nối tranh với từ', `<div class="q"><h2 class="ask">Chạm vào tranh, rồi chạm vào từ đúng</h2><small>Match the pairs.</small></div><div class="pair"><div>${G.L.map((w, i) => `<button class="opt" data-a="pr|L|${i}" aria-label="Tranh ${i + 1}">${pic(w.p)}</button>`).join('')}</div><div>${G.R.map((w, i) => `<button class="opt" data-a="pr|R|${i}">${esc(w.en)}</button>`).join('')}</div></div>`); }
  };
  /* hộp quà */
  function boxDraw() { onAns = onKey = null; pts(); if (G.open === 8) return finish('Hộp quà bí mật', G.b.filter(b => b.st === 1).length, 8, G.wrong); $('#g').innerHTML = `<div class="q" style="margin-bottom:16px"><h2 class="ask">Chọn một hộp quà</h2><small>Trả lời đúng để mở quà. Trong hộp có 1, 2 hoặc 3 ngôi sao.</small></div><div class="boxes">${G.b.map((b, i) => `<button class="tile k${i % 6}" data-a="box|${i}" ${b.st ? 'disabled' : ''} aria-label="Hộp số ${i + 1}"><span class="num">${i + 1}</span>${b.st ? (b.st === 1 ? `<img src="img/i/glowing_star.webp" alt=""><b>+${b.v}</b>` : '<b>Hết quà</b>') : '<img src="img/i/wrapped_gift.webp" alt="">'}</button>`).join('')}</div>`; }
  A.box = i => { const b = G.b[i]; fx('spin'); $('#g').innerHTML = qBody(b.q) + '<div id="fb"></div>'; $('#g').scrollIntoView({ block: 'nearest' }); ask(b.q, ok => { b.st = ok ? 1 : 2; G.open++; if (ok) { G.ok += b.v; addStars(b.v); } else G.wrong.push(b.q); fx(ok ? 'ok' : 'no'); pts(); $('#fb').innerHTML = fb(ok, { w: b.q.w, s: b.q.s, note: b.q.note + (ok ? `. Em được ${b.v} sao!` : '') }, 'boxN', 'Hộp tiếp ' + I('next')); $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); };
  A.boxN = () => { hush(); boxDraw(); };
  /* vòng quay */
  const SEG = [['look', 'Nhìn tranh', '#FF8A80', 'eyes'], ['listen', 'Nghe', '#FFD23F', 'ear'], ['mletter', 'Điền chữ', '#8FE0A4', 'letters'], ['rfind', 'Tìm tranh', '#8FD2FF', 'magnifying_glass_tilted_left'], ['meaning', 'Chọn nghĩa', '#C9B6FF', 'speech_balloon'], ['gift', 'Quà!', '#FFBE7A', 'wrapped_gift']];
  function wheelDraw() { onAns = onKey = null; pts(); if (G.n === 8) return finish('Vòng quay may mắn', 8 - G.wrong.length, 8, G.wrong); $('#g').innerHTML = `<div class="q"><h2 class="ask">Quay vòng xem em gặp thử thách gì!</h2><small>Lượt ${G.n + 1} / 8</small></div><div class="wheelbox"><div class="wheel" style="transform:rotate(${G.turn}deg);background:conic-gradient(${SEG.map((s, i) => `${s[2]} ${i * 60}deg ${i * 60 + 60}deg`).join(',')})">${SEG.map((s, i) => `<span style="transform:rotate(${i * 60 + 210}deg)"><em>${pic(s[3])}</em><em>${s[1]}</em></span>`).join('')}</div></div><div class="row mid">${btn('spin', 'Quay', 'big', 'id="sp"')}</div>`; }
  A.spin = b => { b.disabled = true; fx('spin'); const k = Math.random() * 6 | 0, base = G.turn - G.turn % 360, w = $('.wheel'); G.turn = base + 360 * 5 + 360 - (k * 60 + 30) + (Math.random() * 30 - 15); w.style.transform = `rotate(${G.turn}deg)`; const slow = matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : 3100; later(() => {
    G.n++; if (SEG[k][0] === 'gift') { G.ok += 2; addStars(2); fx('win'); pts(); $('#g').innerHTML = `<div class="done">${pic('wrapped_gift').replace('<img', '<img style="width:180px;height:180px"')}<h2 class="ask">Em trúng quà: thêm 2 sao!</h2><div class="row mid" style="margin-top:18px">${btn('whN', 'Quay tiếp ' + I('next'), '', 'id="nx"')}</div></div>`; $('#nx').focus(); return; }
    const pool = poolW(1).filter(w => w.en.length > 1), q = Q[SEG[k][0]](one(pool)); $('#g').innerHTML = qBody(q) + '<div id="fb"></div>'; ask(q, ok => { if (ok) { G.ok++; addStars(1); } else G.wrong.push(q); fx(ok ? 'ok' : 'no'); pts(); $('#fb').innerHTML = fb(ok, q, 'whN', 'Quay tiếp ' + I('next')); $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); }, slow); };
  A.whN = () => { hush(); wheelDraw(); };
  /* chuột chũi */
  function moleRound() {
    timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; pts(); if (G.i === G.ws.length) return finish('Chạm chuột chũi', G.ok, G.ws.length, G.wrong);
    const w = G.ws[G.i]; G.lock = 0; G.bad = 0; $('#mv').textContent = w.vi; const L = [w, ...others(w, 3)];
    const pop = () => { const H = $$('.hole'); H.forEach(h => h.className = 'hole'); later(() => { const at = shuf([0, 1, 2, 3, 4, 5]); H.forEach(h => { h.dataset.w = ''; h.firstElementChild.innerHTML = ''; h.setAttribute('aria-label', 'Hang trống'); h.disabled = true; }); shuf(L).forEach((x, i) => { const h = H[at[i]]; h.dataset.w = x.id; h.disabled = false; h.setAttribute('aria-label', x.en); h.firstElementChild.innerHTML = `<em ${x.en.length > 11 ? 'class="dai"' : ''}>${esc(x.en)}</em>${ART.mole()}`; h.classList.add('up'); }); }, 360); };
    pop(); every(() => G.lock || pop(), 5200); later(() => say(w.say), 600);
  }
  A.mole = h => { const w = G.ws[G.i]; if (G.lock || !h.dataset.w) return; if (h.dataset.w === w.id) { G.lock = 1; h.classList.add('ok'); fx('ok'); if (!G.bad) { G.ok++; addStars(1); } pts(); later(() => { G.i++; moleRound(); }, 1100); } else { if (!G.bad++) G.wrong.push({ w, note: note(w), ...Q.listen(w) }); h.classList.add('bad'); fx('no'); h.disabled = true; later(() => say(w.say), 300); } };
  /* bingo */
  A.bing = (i, b) => { if (G.over) return; i = +i; const w = G.call[G.c]; if (G.ws[i] !== w) { G.miss++; fx('no'); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); later(() => b.classList.remove('bad'), 450); later(() => say(w.say), 350); return; }
    G.hit.push(i); b.disabled = true; b.classList.add('hit'); b.insertAdjacentHTML('beforeend', `<span>${esc(w.en)}</span>`); fx('ok'); G.ok++; addStars(1); pts(); G.c++;
    const line = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].find(L => L.every(x => G.hit.includes(x)));
    if (line) { G.over = 1; line.forEach(x => $$('.grid3 .opt')[x].classList.add('line')); confetti(); fx('win'); addStars(3); G.ok += 3; pts(); later(() => say('Bingo!'), 300); $('#bl').disabled = true; $('#fb').innerHTML = `<div class="fb ok" role="status"><div>${ART.lino({ pose: 'cheer' })}<span><b>Bingo!</b>${G.miss ? `Em chạm nhầm ${G.miss} lần. Thử ván nữa nhé!` : 'Không nhầm lần nào, giỏi quá!'}</span></div>${btn('again', 'Ván mới', '', 'id="nx"')}</div>`; $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else later(() => say(G.call[G.c].say), 900); };
  /* lật thẻ */
  function memDraw() { $('.mem').innerHTML = G.c.map((c, i) => `<button class="opt ${c.on ? '' : 'down'} ${c.on === 2 ? 'ok' : ''}" data-a="mem|${i}" aria-label="${c.on ? esc(c.w.en) : 'Thẻ úp ' + (i + 1)}" ${c.on ? 'disabled' : ''}>${c.on ? (c.k === 'p' ? pic(c.w.p) : esc(c.w.en)) : '<img src="img/logo-word-white.webp" alt="">'}</button>`).join(''); }
  A.mem = i => { if (G.up.length === 2) return; const c = G.c[i]; c.on = 1; G.up.push(c); fx('tap'); if (c.k === 't') say(c.w.say); memDraw(); if (G.up.length < 2) return; G.tries++; const [a, b] = G.up;
    if (a.w === b.w) { a.on = b.on = 2; G.up = []; G.ok++; addStars(1); fx('ok'); pts(); later(memDraw, 250); later(() => say(a.w.say), 200); if (G.ok === 6) later(() => { const t = G.tries; finish('Lật thẻ tìm cặp', 6, 6); $('.done .ask').textContent = `Em tìm đủ 6 cặp sau ${t} lượt lật`; }, 1300); } else later(() => { a.on = b.on = 0; G.up = []; memDraw(); }, 1250); };
  /* tranh biến mất */
  function missShow() { onAns = onKey = null; pts(); if (G.i === G.n) return finish('Tranh nào biến mất?', G.ok, G.n, G.wrong); const w = G.ws[G.i]; G.set = shuf([w, ...others(w, 4, 1)]); $('#g').innerHTML = `<div class="q"><h2 class="ask">Nhớ thật kỹ 5 tranh này nhé!</h2><small>Lượt ${G.i + 1} / ${G.n}</small></div><div class="show">${G.set.map(x => `<div>${pic(x.p)}${esc(x.en)}</div>`).join('')}</div><div class="row mid">${btn('missGo', 'Em nhớ rồi', 'big')}</div>`; }
  A.missGo = () => { const w = G.ws[G.i], q = { w, note: note(w), a: 0, ask: 'Tranh nào vừa biến mất?', en: "What's missing?", html: `<div class="show">${shuf(G.set).map(x => x === w ? '<div class="gone">?</div>' : `<div>${pic(x.p)}</div>`).join('')}</div>`, ...choice(w, 4, 1, tx) }; /* ba từ sai lấy ngoài các tranh còn hiện */
    const out = shuf(WORDS.filter(x => !x.x && !G.set.some(y => clash(x, y)))), near = out.filter(x => sel.includes(x.u.id)), L = shuf([w, ...[...near, ...out.filter(x => !near.includes(x))].slice(0, 3)]); q.opts = L.map(tx); q.a = L.indexOf(w);
    fx('spin'); $('#g').innerHTML = qBody(q) + '<div id="fb"></div>'; ask(q, ok => { if (ok) { G.ok++; addStars(1); } else G.wrong.push(q); fx(ok ? 'ok' : 'no'); later(() => say(w.say), 350); pts(); $('#fb').innerHTML = fb(ok, q, 'missN', 'Tiếp ' + I('next')); $('#nx').focus({ preventScroll: true }); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); };
  A.missN = () => { hush(); G.i++; missShow(); };
  /* bóng bay */
  function balRound() { pts(); if (G.i === G.ws.length) return finish('Bắn bóng bay', G.ok, G.ws.length, G.wrong); const w = G.ws[G.i], L = shuf([w, ...others(w, 3)]), C = shuf(['#D4141A', '#1B78D6', '#1B8A4C', '#6E4BD8', '#C2500F']); G.bad = G.lock = 0; $('#g').innerHTML = `<div class="q"><h2 class="ask">Chạm vào quả bóng có từ đúng với tranh</h2><small>${w.vi}. Lượt ${G.i + 1} / ${G.ws.length}</small></div><div class="pict bp">${pic(w.p)}</div><div class="sky">${L.map((x, i) => `<button class="bal" data-a="bal|${esc(x.id)}" style="left:${.5 + i * 24.700}%;animation-delay:${-[1.600, 3.400, 2.200, 4.200][i]}s;animation-duration:${[9, 10.500, 9.600, 11][i]}s"><span class="${x.en.length > 9 ? 'dai' : ''}" style="background:${C[i]}">${esc(x.en)}</span></button>`).join('')}</div>`; }
  A.bal = (id, b) => { if (G.lock) return; const w = G.ws[G.i]; if (id === w.id) { G.lock = 1; b.classList.add('pop'); fx('pop'); fx('ok'); if (!G.bad) { G.ok++; addStars(1); } pts(); say(w.say); later(() => { G.i++; balRound(); }, 1200); } else { if (!G.bad++) G.wrong.push({ w, note: note(w), ...Q.look(w) }); b.classList.add('no'); fx('no'); } };
  /* nối cặp */
  A.pr = (s, i, b) => { $$('.pair .sel').forEach(x => x.classList.remove('sel')); const w = G[s][i]; if (s === 'R') say(w.say); if (!G.a || G.a.s === s) { G.a = { s, w, b }; b.classList.add('sel'); fx('tap'); return; } const a = G.a; G.a = null; if (a.w === w) { [a.b, b].forEach(x => { x.classList.add('ok'); x.disabled = true; }); G.ok++; addStars(1); fx('ok'); pts(); if (G.ok === 6) later(() => { const m = G.miss; finish('Nối tranh với từ', 6, 6); if (m) $('.done .ask').textContent = `Em nối đủ 6 cặp, nhầm ${m} lần`; }, 1000); } else { G.miss++; fx('no');[a.b, b].forEach(x => { x.classList.add('bad'); later(() => x.classList.remove('bad'), 500); }); } };

  /* ================= đọc theo mẫu ================= */
  let S = null; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const UN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const numW = n => n < 20 ? UN[n] : n < 100 ? TEN[n / 10 | 0] + (n % 10 ? ' ' + UN[n % 10] : '') : n < 1000 ? UN[n / 100 | 0] + ' hundred' + (n % 100 ? ' and ' + numW(n % 100) : '') : numW(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + numW(n % 1000) : '');
  const NGAN = { "i'm": 'i am', "let's": 'let us', "can't": 'can not', cannot: 'can not', "won't": 'will not' };
  const norm = s => s.toLowerCase().replace(/[’]/g, "'").replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1').replace(/(\d{1,2}):(\d\d)/g, (m, h, p) => h + (p === '00' ? " o'clock" : ' ' + p)).replace(/(\d),(?=\d{3})/g, '$1').replace(/\d+/g, n => +n < 1e6 ? ' ' + numW(+n) + ' ' : n).replace(/[^a-z0-9' ]/g, ' ').replace(/viet nam/g, 'vietnam').split(/\s+/).map(w => NGAN[w] || w.replace(/n't$/, ' not').replace(/'re$/, ' are').replace(/'ll$/, ' will').replace(/'d$/, ' would').replace(/^(it|he|she|what|where|who|when|that|there|how|name)'s$/, '$1 is').replace(/'/g, '')).join(' ').split(' ').filter(Boolean);
  /* ----- mic dùng chung: ghi âm tại máy → /api/nghe-noi đổi thành chữ → so với câu mẫu.
     Máy chủ bận thì dùng bộ nghe của trình duyệt (SR); không có nữa thì em nghe lại giọng mình rồi tự chấm. ----- */
  let M = null, thuam = null, mau = null, boNghe = 'may';
  const micStop = () => { const t = thuam; thuam = null; t?.huy(); mau?.pause(); try { rec?.abort(); } catch { } rec = null; };
  const micBox = q => `<div class="micbox">${q.show ? `<p class="mline" id="ml" ${q.pic ? 'hidden' : ''}>${esc(q.show)}</p>` : ''}<button class="micb" data-a="mic" id="mb" aria-label="Bấm rồi đọc">${I('mic')}</button><p class="msg" role="status" id="mm">Bấm nút mic rồi đọc to.</p><div class="row mid" id="mr">${btn('micHear', I('spk') + ' Nghe mẫu', 'white')}${q.mic ? btn('micSkip', 'Bỏ qua', 'white') : ''}</div><small>Máy nghe xem em đọc ra từ nào, chưa chấm kỹ từng âm. Đoạn ghi âm chỉ gửi đi để đổi thành chữ, Lino không lưu lại.</small></div>`;
  const micInit = (en, cb, show, who) => { micStop(); M = { en, cb, show: show || en, who, n: 0, tu: 0 }; };
  const micSay = (t, html) => { const m = $('#mm'); if (m) m.textContent = t; if (html != null && $('#ml')) { $('#ml').innerHTML = html; $('#ml').hidden = false; } };
  const micBtn = (c = '') => { const b = $('#mb'); if (b) { b.className = 'micb ' + c; b.style.setProperty('--lv', 0); } };
  const wav = (L, sr) => { /* gộp, hạ xuống 16 kHz, đóng gói WAV */
    const n = L.reduce((s, x) => s + x.length, 0), x = new Float32Array(n); let o = 0, top = 0; for (const y of L) { x.set(y, o); o += y.length; }
    const k = sr / 16000, m = Math.floor(n / k), z = new Float32Array(m); for (let i = 0; i < m; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b; j++) s += x[j]; z[i] = s / (b - a); top = Math.max(top, Math.abs(z[i])); }
    const g = top ? Math.min(.9 / top, 12) : 1, v = new DataView(new ArrayBuffer(44 + m * 2)), w = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + m * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, m * 2, true);
    for (let i = 0; i < m; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, z[i] * g)) * 32767, true); return new Blob([v.buffer], { type: 'audio/wav' });
  };
  async function thu(giay) { /* ghi tới khi em ngừng đọc khoảng 1,1 giây, hoặc bấm mic lần nữa */
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const C = new (window.AudioContext || window.webkitAudioContext)(); try { await C.resume(); } catch { }
    return new Promise(ok => {
      const src = C.createMediaStreamSource(st), p = C.createScriptProcessor(4096, 1, 1), L = []; let t = 0, im = 0, noi = 0, nen = .01, het = 0;
      const dong = kq => { if (het++) return; clearTimeout(hen); p.onaudioprocess = null; src.disconnect(); p.disconnect(); st.getTracks().forEach(x => x.stop()); C.close().catch(() => { }); ok(kq); };
      const hen = window.setTimeout(() => dong(noi ? wav(L, C.sampleRate) : null), (giay + 1.5) * 1000);
      thuam = { huy: () => dong('huy'), xong: () => dong(noi > .08 ? wav(L, C.sampleRate) : null) };
      p.onaudioprocess = e => {
        const x = e.inputBuffer.getChannelData(0), d = x.length / C.sampleRate; let s = 0; for (const v of x) s += v * v; const r = Math.sqrt(s / x.length); L.push(new Float32Array(x)); t += d; if (t < .3) nen = Math.min(.02, Math.max(nen, r));
        $('#mb')?.style.setProperty('--lv', Math.min(1, r * 9).toFixed(2)); if (r > Math.max(.012, nen * 1.8)) { noi += d; im = 0; } else if (noi) im += d; else if (L.length * d > 1.2) L.shift();
        if ((noi > .12 && im > 1.1) || t > giay) dong(noi > .08 ? wav(L, C.sampleRate) : null);
      };
      src.connect(p); p.connect(C.destination);
    });
  }
  /* chấm: từng từ đúng, gần đúng (cùng khung phụ âm, máy hay nhầm nguyên âm ở từ ngắn) */
  const khung = w => w.replace(/ph/g, 'f').replace(/tion/g, 'shn').replace(/ck|c(?![eih])|q/g, 'k').replace(/c(?=[ei])/g, 's').replace(/x/g, 'ks').replace(/z/g, 's').replace(/^(wr)/, 'r').replace(/^kn/, 'n').replace(/r(?![aeiouy])/g, '').replace(/(.)\1/g, '$1').replace(/(?!^)[aeiouwyh]/g, '').replace(/^[aeiou]/, 'a');
  const cach = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return d[b.length]; };
  const HOM = [['eye', 'i'], ['ear', 'yeah', 'year', 'e'], ['i', 'eye'], ['son', 'sun'], ['to', 'two', 'too'], ['for', 'four'], ['ate', 'eight'], ['by', 'bye', 'buy'], ['see', 'sea'], ['write', 'right'], ['red', 'read'], ['meet', 'meat'], ['hi', 'high'], ['know', 'no'], ['flour', 'flower'], ['there', 'their'], ['hour', 'our'], ['wear', 'where'], ['one', 'won'], ['mum', 'mom'], ['colour', 'color'], ['ok', 'okay'], ['mr', 'mister'], ['mrs', 'missis'], ['grey', 'gray'], ['centre', 'center'], ['aunt', 'ant'], ['math', 'maths'], ['favourite', 'favorite'], ['theatre', 'theater'], ['jumper', 'jumpa'], ['pyjamas', 'pajamas']];
  const gan = (a, b) => a === b || HOM.some(h => h.includes(a) && h.includes(b)) ? 2 : (khung(a) === khung(b) && (a.length > 3 || khung(a).length > 1)) || (Math.min(a.length, b.length) > 3 && cach(a, b) <= Math.ceil(a.length / 5)) ? 1 : 0;
  function cham(en, nghe) {
    const w = norm(en), h = norm(nghe); if (w.length === 1 && h.length > 1) { const g = h.join(''); if (gan(w[0], g) === 2) return { r: 1, ok: [2], w }; }
    /* dóng hai câu theo thứ tự */
    const D = Array.from({ length: w.length + 1 }, () => new Array(h.length + 1).fill(0)); for (let i = w.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], D[i + 1][j + 1] + gan(w[i], h[j]));
    const ok = w.map(() => 0); let i = 0, j = 0; while (i < w.length && j < h.length) { const g = gan(w[i], h[j]); if (g && D[i][j] === D[i + 1][j + 1] + g) { ok[i++] = g; j++; } else if (D[i][j] === D[i + 1][j]) i++; else j++; }
    return { r: ok.filter(Boolean).length / (w.length || 1), ok, w };
  }
  const toMau = (show, c) => { let i = 0; return show.split(' ').map(t => { const n = norm(t).length, x = c.ok.slice(i, i + n); i += n; return n ? `<span class="${x.every(Boolean) ? 'g' : 'r'}">${esc(t)}</span>` : esc(t); }).join(' '); };
  const LOIMIC = 'Micro chưa dùng được. Bố mẹ bấm “Cho phép” micro, hoặc mở trang bằng Chrome hay Safari nhé.';
  function micTu(t) { if (!M) return; M.tu = 1; micSay(t); const r = $('#mr'); if (r) r.innerHTML = btn('micHear', I('spk') + ' Nghe mẫu', 'white') + (mau ? btn('micMe', I('play') + ' Nghe giọng em', 'white') : '') + btn('micOk', 'Em đọc được rồi'); }
  /* từ đứng một mình dễ nghe nhầm: gửi kèm các từ của bài (đã trộn, không nói đáp án) */
  const goiY = en => { if (norm(en).length > 2) return ''; const w = WORDS.find(x => x.say === en || x.en === en), L = shuf([en, ...(w ? shuf(w.u.w.filter(x => x !== w)).slice(0, 7).map(x => x.en) : []), ...shuf(WORDS).slice(0, 4).map(x => x.en)].filter((x, i, A) => A.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i)); return '?tu=' + encodeURIComponent(L.join(', ')); };
  function micKq(nghe) {
    if (!M) return; if (norm(M.en).length < 3 && WORDS.filter(w => nghe.toLowerCase().split(/[,.]\s*/).includes(w.en.toLowerCase())).length > 2) nghe = ''; /* máy chép lại danh sách gợi ý vì không nghe ra gì */
    const c = cham(M.en, nghe), pass = c.r >= (c.w.length > 2 ? .7 : 1); M.n++; fx(pass ? 'ok' : 'no'); const tron = c.ok.every(x => x === 2);
    const r = $('#mr'), me = mau ? btn('micMe', I('play') + ' Nghe giọng em', 'white') : '';
    micSay(pass ? (tron ? 'Tuyệt vời! Lino nghe rõ từng từ.' : 'Tốt lắm! Em đọc gần giống mẫu rồi.') : nghe ? `Lino nghe ra: “${nghe.slice(0, 80)}”. Em nghe mẫu rồi đọc lại nhé!` : 'Lino chưa nghe thấy gì. Em đọc to hơn nhé!', toMau(M.show, M.show === M.en || norm(M.show).length === c.w.length ? c : { ok: norm(M.show).map(() => pass) }));
    if (r) r.innerHTML = btn('micHear', I('spk') + ' Nghe mẫu', 'white') + me + (pass || !M.hoi ? '' : btn('micSkip', 'Bỏ qua', 'white')); if (pass) { const f = M.cb; if (M.hoi) M = { ...M, cb: () => { } }; f?.(true); }
  }
  A.micHear = () => { if (!M) return; micStop(); micBtn(); say(M.en, null, M.who); };
  A.micMe = () => { hush(); mau?.pause(); if (mau) { mau.currentTime = 0; mau.play().catch(() => { }); } };
  A.micOk = () => { const f = M?.cb; if (M?.hoi) M.cb = () => { }; $('#mr').innerHTML = ''; fx('ok'); micSay('Giỏi lắm!'); f?.(true); };
  A.micSkip = () => { micStop(); micBtn(); const f = M?.cb; M && (M.cb = () => { }); $('#mr').innerHTML = ''; f?.(false); };
  A.mic = async () => {
    if (!M || M.ban) return; if (thuam) return thuam.xong(); hush(); mau?.pause(); const m = M;
    if (boNghe === 'sr') return micSR(m);
    if (!navigator.mediaDevices?.getUserMedia) { if (SR) { boNghe = 'sr'; return micSR(m); } return micTu(LOIMIC); }
    m.ban = 1; micBtn('on'); micSay('Lino đang nghe. Em đọc đi nào!'); let w; const cho = thu(Math.min(12, 4 + norm(m.en).length * .7)); later(() => m.ban = 0, 500);
    try { w = await cho; } catch (e) { m.ban = 0; thuam = null; if (m !== M) return; micBtn(); return micTu(e.name === 'NotFoundError' ? 'Máy này không thấy micro.' : LOIMIC); }
    thuam = null; m.ban = 0; if (m !== M || w === 'huy') return; micBtn(w ? 'cho' : ''); if (!w) return micKq('');
    if (mau) URL.revokeObjectURL(mau.src); mau = new Audio(URL.createObjectURL(w)); micSay('Lino đang nghĩ…'); m.ban = 1; const c = new AbortController(), h = window.setTimeout(() => c.abort(), 15000); let chu = null;
    try { const r = await fetch('/api/nghe-noi' + goiY(m.en), { method: 'POST', body: w, headers: { 'content-type': 'audio/wav' }, signal: c.signal }); if (r.ok) chu = (await r.json()).chu || ''; } catch { } finally { clearTimeout(h); m.ban = 0; }
    if (m !== M) return; micBtn(); if (chu != null) return micKq(chu);
    if (SR) { boNghe = 'sr'; return micSay('Bộ nghe đang bận. Em bấm mic đọc lại một lần nữa nhé!'); } micTu('Bộ nghe đang bận. Em nghe lại giọng mình rồi tự chấm nhé.');
  };
  function micSR(m) {
    try { rec = new SR(); } catch { boNghe = 'may'; return micTu(LOIMIC); } rec.lang = 'en-GB'; rec.maxAlternatives = 3; let got = 0; mau = null; m.ban = 1; micBtn('on'); micSay('Lino đang nghe. Em đọc đi nào!'); const xong = f => { if (got++) return; m.ban = 0; if (m !== M) return; micBtn(); f(); };
    rec.onresult = e => { const L = [...e.results[0]].map(a => a.transcript).sort((x, y) => cham(m.en, y).r - cham(m.en, x).r); xong(() => micKq(L[0] || '')); }; rec.onerror = e => xong(() => ['no-speech', 'aborted'].includes(e.error) ? micKq('') : micTu(LOIMIC)); rec.onend = () => xong(() => micKq(''));
    try { rec.start(); } catch { xong(() => micTu(LOIMIC)); }
  }
  function shadow(lines) { hush(); micStop(); S = { lines, i: 0, ok: 0 }; shDraw(); if (!dlg.open) dlg.showModal(); later(() => sv(lines[0]), 400); }
  function shDraw() {
    const l = S.lines[S.i]; if (!l) { M = null; dlg.innerHTML = `<div class="shw">${ART.lino({ pose: 'cheer' }).replace('<svg', '<svg style="width:150px"')}<h2 id="dlgT">Em đọc xong rồi!</h2><p>Đọc được ${S.ok} / ${S.lines.length} câu.</p><div class="row mid">${btn('shAgain', 'Đọc lại', 'white')}${btn('close', 'Xong')}</div></div>`; fx('win'); return; }
    dlg.innerHTML = `<div class="dhead"><h2 id="dlgT">Em đọc theo mẫu</h2>${btn('close', I('x') + ' Đóng', 'white')}</div><div class="shw">${S.lines.length > 1 ? `<p>Câu ${S.i + 1} / ${S.lines.length}</p>` : ''}${l.vi ? `<p class="mean">${l.vi}</p>` : ''}${micBox({ show: l.show || l.en })}<div class="row mid">${S.lines.length > 1 ? btn('shNext', (S.i + 1 < S.lines.length ? 'Câu tiếp ' : 'Kết thúc ') + I('next'), 'sun') : btn('close', 'Xong', 'sun')}</div></div>`;
    micInit(l.en, () => { if (!l.done) { l.done = 1; S.ok++; addStars(1); } }, l.show, l.who);
  }
  const sv = l => l && say(l.en, null, l.who);
  A.shAgain = () => { S.i = S.ok = 0; S.lines.forEach(l => l.done = 0); shDraw(); sv(S.lines[0]); };
  A.shNext = () => { micStop(); S.i++; shDraw(); sv(S.lines[S.i]); };
  const sh = s => ({ en: s.en, vi: s.vi }); A.shadow = () => shadow(take(poolS(), 6).slice(0, Math.min(6, poolS().length)).map(sh), ''); A.shadowU = id => shadow(U[id].s.map(sh), ''); A.close = () => dlg.close(); dlg.addEventListener('close', () => { hush(); micStop(); M = null; });

  /* ================= mở rộng: ngữ pháp, hỏi đáp, đọc hiểu (js/mo-rong-*.js) ================= */
  const EXT = [['note', 'Grammar Notes', 'Ghi nhớ mẫu câu', 'light_bulb'], ['q', 'Grammar Quiz', 'Chọn từ đúng', 'bullseye'], ['a', 'Ask & Answer', 'Hỏi và đáp', 'speech_balloon'], ['x', 'Find the Mistake', 'Tìm lỗi sai', 'magnifying_glass_tilted_left'], ['o', 'Odd One Out', 'Tìm từ khác loại', 'eyes'], ['d', 'Order the Talk', 'Xếp hội thoại', 'busts_in_silhouette'], ['p', 'Read & Check', 'Đọc hiểu đúng hay sai', 'books'], ['s', 'Word Stress', 'Trọng âm của từ', 'loudspeaker']];
  const tach = x => x.replace(/\s*\([^)]*\)/g, ''), dien = (s, w) => tach(s).replace('___', w);
  const mr = k => picked().flatMap(u => ((MORONG[K]?.[u.id] || {})[k] || []).map(x => ({ x, u })));
  const trac = (L, f = t => ({ t })) => { const o = shuf(L); return { opts: o.map(f), a: o.indexOf(L[0]) }; };
  const X = {
    q: ({ x }) => { const en = dien(x.s, x.o[0]); return { ask: 'Chọn từ đúng điền vào chỗ trống', en: 'Choose the correct word.', html: `<p class="big dashes cau">${esc(x.s).replace('___', '<i>&nbsp;&nbsp;&nbsp;</i>')}</p>`, cls: 'ba', ...trac(x.o), say: en, note: en, icon: 'bullseye' }; },
    a: ({ x }) => ({ ask: 'Nghe câu hỏi rồi chọn câu trả lời', en: 'Choose the best answer.', html: `<p class="bong">${esc(x.s)}</p>`, audio: x.s, cls: 'mot', ...trac(x.o), say: x.o[0], note: `${x.s} ${x.o[0]}`, icon: 'speech_balloon' }),
    x: ({ x }) => ({ ask: 'Từ nào viết sai? Chạm vào từ đó', en: 'Tap the wrong word.', cls: 'tung', opts: x.s.split(' ').map(t => ({ t })), a: x.at, say: x.ok, note: `${x.bad} sửa thành ${x.good}: ${x.ok}`, icon: 'magnifying_glass_tilted_left' }),
    o: ({ x }) => ({ ask: 'Từ nào khác loại với ba từ kia?', en: 'Find the odd one out.', ...trac(x.o), say: x.o[0], note: x.why, icon: 'eyes' }),
    d: ({ x }) => ({ ask: 'Xếp các câu thành đoạn hội thoại', en: 'Put the sentences in order.', tiles: x, goal: x.join('\n'), sep: '\n', cot: 1, lines: x.map((en, i) => ({ en, vi: '', who: i % 2 ? 'Nam' : 'Mia' })), note: x.map((t, i) => (i % 2 ? 'Nam: ' : 'Mia: ') + t).join(' '), icon: 'busts_in_silhouette' }),
    p: ({ x }) => x.t.map(([s, dung]) => ({ ask: 'Đọc đoạn văn. Câu bên dưới đúng hay sai?', en: 'Read and check: true or false?', html: `<p class="doan">${esc(x.s)}</p><p class="cauhoi">${esc(s)}</p>`, lis: x.s, opts: [{ t: 'Đúng' }, { t: 'Sai' }], a: dung ? 0 : 1, note: `Câu “${s}” là ${dung ? 'đúng' : 'sai'}.`, icon: 'books' })),
    s: ({ x }) => ({ ask: 'Âm tiết nào đọc mạnh nhất?', en: 'Which part is the strongest?', audio: x.w, cls: 'tung', opts: x.p.map(t => ({ t })), a: x.n - 1, say: x.w, note: `${x.w}: nhấn vào “${x.p[x.n - 1]}”`, icon: 'loudspeaker' })
  };
  const sayAll = (L, i = 0) => { if (L[i]) say(L[i].en, () => later(() => sayAll(L, i + 1), 250), L[i].who); };
  function extend() {
    const co = EXT.filter(([k]) => mr(k).length).map(([k, ...r]) => ['m|' + k, ...r]);
    show(`<div class="wrap page">${top2()}<div class="banner">${pic('puzzle_piece')}<div><h1>Em thử hoạt động nào?</h1><p>Hiểu thêm ngữ pháp, đọc, viết và nói.</p></div></div>${menuTiles([...co, ['g|viet', 'Write the Word', 'Nhìn tranh viết từ', 'memo'], ['g|noi', 'Say the Word', 'Nhìn tranh nói từ', 'mic'], ['g|noicau', 'Say the Sentence', 'Đọc to cả câu', 'speaking_head'], ['m|mix', 'Mixed Challenge', 'Thử thách tổng hợp', 'star-struck']])}</div>`, 'mo-rong');
  }
  A.m = k => {
    fx('tap'); again = () => A.m(k);
    if (k === 'note') return show(`<div class="wrap page slim"><div class="ghead">${btn('menu', I('back') + '<span>Thoát</span>', 'white', 'aria-label="Thoát"')}<h1>Ghi nhớ mẫu câu</h1></div><div class="ghi">${mr('note').map(({ x: [t, v], u }) => `<div class="panel"><span class="no">${u.no}: ${u.vi}</span><p>${esc(t)}</p><div class="vd"><button class="spk" data-a="sayt|${esc(v)}" aria-label="Nghe câu">${I('spk')}</button><span>${esc(v)}</span><button class="spk" data-a="noteMic|${esc(v)}" aria-label="Em đọc câu này">${I('mic')}</button></div></div>`).join('')}</div></div>`, 'mo-rong');
    if (k === 'mix') { const L = ['q', 'q', 'a', 'x', 'o', 's'].flatMap((t, i) => shuf(mr(t)).slice(0, i > 1 ? 2 : 1).map(X[t])); return run('Thử thách tổng hợp', shuf([...L, ...shuf(poolW(1)).slice(0, 2).map(Q.viet)])); }
    const L = shuf(mr(k)); run(EXT.find(e => e[0] === k)[2], k === 'p' ? L.slice(0, 3).flatMap(X.p) : L.slice(0, k === 'd' ? 5 : 10).map(X[k]));
  };
  A.noteMic = t => shadow([{ en: t, vi: '' }]);

  /* ================= kiểm tra ================= */
  function testIntro() { show(`<div class="wrap page slim">${top2()}<div class="banner">${pic('trophy')}<div><h1>Em sẵn sàng chưa?</h1><p>Bài có 20 câu. Em làm xong rồi nộp bài để xem điểm.</p></div></div><div class="two"><div class="tile k0">${pic('listen')}<b>Phần nghe: 8 câu</b><small>Nghe rồi chọn từ hoặc tranh đúng.</small></div><div class="tile k4">${pic('open_book')}<b>Phần đọc: 12 câu</b><small>Đọc rồi chọn đáp án đúng.</small></div></div>
    <div class="panel q"><h2 class="ask">Thử loa trước nhé!</h2><small>Nghe thấy Lino nói thì mình bắt đầu.</small><div class="row mid" style="margin-top:8px">${btn("sayt|Hello! Are you ready?", I('spk') + ' Nghe thử', 'white')}${btn('paperNew', 'Làm bài ' + I('next'))}</div></div><div class="panel q" style="margin-top:18px"><h2 class="ask">Kiểm tra nói</h2><small>10 câu: nhìn tranh nói từ và đọc to cả câu. Cần dùng micro.</small><div class="row mid" style="margin-top:8px">${btn('g|kiemnoi', I('mic') + ' Thi nói', 'sun')}</div></div></div>`, 'kiem-tra'); }
  A.paperNew = () => { const w = take(poolW(), 99), c = poolW(1), pick = (p, n) => { let o = []; while (o.length < n) o = o.concat(shuf(p)); return o.slice(0, n); }; const s = pick(poolS(), 3); paper = { i: 0, a: Array(20).fill(null), done: 0, name: `Tiếng Anh ${K} · ${chip()}`, key: [...sel].sort().join(), sel: [...sel], qs: [...pick(poolW(), 4).map(Q.listen), ...pick(c, 4).map(Q.lfind), ...pick(c, 3).map(Q.look), ...pick(poolW(), 3).map(Q.meaning), ...pick(c, 3).map(Q.rfind), ...s.map(Q.mword)] }; A.paperGo(); };
  A.paperGo = () => {
    const p = paper, q = p.qs[p.i], n = p.a.filter(x => x != null).length; clean(); show(`<div class="wrap page slim"><div class="ghead">${btn('units', I('back') + '<span>Tạm dừng</span>', 'white', 'aria-label="Tạm dừng"')}<h1>${p.i < 8 ? 'Phần nghe' : 'Phần đọc'}</h1><span class="chip">Câu ${p.i + 1} / 20</span></div><div class="panel"><div class="bar"><i style="width:${n / 20 * 100}%"></i></div>${qBody(q, p.a[p.i] ?? -1)}<div class="ctrl" style="grid-template-columns:1fr 1fr">${btn('pMove|-1', I('back') + ' Câu trước', 'white', p.i ? '' : 'disabled')}${p.i < 19 ? btn('pMove|1', 'Câu sau ' + I('next'), p.a[p.i] == null ? 'white' : '', 'id="nx"') : btn('pSend', 'Nộp bài', '', 'id="nx"')}</div></div>
      <div class="nums" role="group" aria-label="Danh sách câu">${p.qs.map((_, i) => `<button class="${p.a[i] != null ? 'a' : ''}" data-a="pAt|${i}" ${i === p.i ? 'aria-current="true"' : ''} aria-label="Câu ${i + 1}${p.a[i] != null ? ', đã trả lời' : ''}">${i + 1}</button>`).join('')}</div><p style="text-align:center;margin-top:12px">Đã trả lời ${n} / 20 câu. ${p.i < 19 ? '<button data-a="pSend" style="text-decoration:underline;min-height:44px;color:var(--red)">Nộp bài</button>' : ''}</p></div>`, 'kiem-tra');
    onKey = numKey; onAns = i => { p.a[p.i] = i; fx('tap'); $$('.opts .opt').forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-pressed', k === i); }); $$('.nums button')[p.i].classList.add('a'); $('#nx').classList.remove('white'); $('.panel > .bar i').style.width = p.a.filter(x => x != null).length / 20 * 100 + '%'; }; if (q.audio) later(() => say(q.audio), 450);
  };
  A.pMove = d => { paper.i += +d; A.paperGo(); }; A.pAt = i => { paper.i = +i; A.paperGo(); };
  A.pSend = () => { hush(); const left = paper.a.filter(x => x == null).length; dlg.innerHTML = `<h2 id="dlgT">${left ? `Còn ${left} câu em chưa làm` : 'Em nộp bài nhé?'}</h2><p>${left ? 'Câu chưa làm sẽ tính là sai. Em muốn làm nốt không?' : 'Nộp rồi thì không sửa đáp án được nữa.'}</p><div class="row" style="margin-top:20px">${btn('close', left ? 'Làm nốt' : 'Xem lại', left ? '' : 'white')}${btn('pDone', 'Nộp bài', left ? 'white' : '')}</div>`; dlg.showModal(); };
  A.pDone = () => {
    dlg.close(); const p = paper; p.done = 1; const ok = p.qs.map((q, i) => p.a[i] === q.a), n = ok.filter(Boolean).length, L = ok.slice(0, 8).filter(Boolean).length, s = rank(n / 20), sc = (n / 2).toLocaleString('vi-VN'), old = best[p.key]; if (old == null || n > old) { best[p.key] = n; save('best', best); } addStars(n); const d = new Date(), ans = q => q.opts[q.a].t; clean();
    show(`<div class="wrap page slim"><div class="cert done"><img src="img/logo-full.webp" width="900" height="463" alt="Lino"><h1 style="margin-top:8px">${['Mình ôn rồi thử lại nhé!', 'Em cố thêm chút nữa nào!', 'Em làm tốt lắm!', 'Em giỏi quá!'][s]}</h1>${stars3(s)}<p class="score">${sc}<span style="font-size:.45em"> / 10 điểm</span></p><p>${p.name}<br>Ngày ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}</p><dl><div><dt>Phần nghe</dt><dd>${L} / 8</dd></div><div><dt>Phần đọc</dt><dd>${n - L} / 12</dd></div><div><dt>Cao nhất</dt><dd>${(best[p.key] / 2).toLocaleString('vi-VN')}</dd></div></dl></div>
      <p style="text-align:center;margin-bottom:18px">Bố mẹ chụp màn hình phiếu này để gửi cô giáo nhé.</p><div class="row mid">${n < 20 ? btn('pWrong', 'Luyện lại câu sai') : ''}${btn('paperNew', 'Làm bài mới', n < 20 ? 'white' : '')}${btn('units', 'Đổi bài', 'white')}</div><div class="sec"><h2>Xem lại bài làm</h2></div><div class="rev all">${p.qs.map((q, i) => `<div class="${ok[i] ? 'ok' : 'bad'}"><span class="p">${pic(q.w ? q.w.p : 'fillword')}</span><span><b>Câu ${i + 1}. ${esc(q.note)}</b><small>${ok[i] ? 'Em trả lời đúng.' : `Em chọn: ${p.a[i] == null ? 'chưa làm' : esc(q.opts[p.a[i]].t)}. Đáp án đúng: ${esc(ans(q))}.`}</small></span></div>`).join('')}</div></div>`, 'kiem-tra');
    p.wrong = p.qs.filter((_, i) => !ok[i]); fx('win'); if (s === 3) confetti();
  };
  A.pWrong = () => { again = () => A.pWrong(); run('Luyện lại câu sai', shuf(paper.wrong)); };

  /* ================= truyện ================= */
  let B = null;
  function shelf() { show(`<div class="wrap page"><h1>Truyện tranh</h1><p class="lead">Những truyện ngắn vui kể về Lino, Mia và Nam.</p><div class="books" style="margin-top:20px">${STORIES.map(s => `<a class="tile" href="${hr(s.id)}">${ART.scene(s.scene)}<span><span class="no">${s.unit}</span><b>${s.t}</b></span></a>`).join('')}</div></div>`, 'truyen'); }
  function story(s) {
    B = { s, q: 0, ok: 0 }; warm(s.l.map(([w, t]) => [t, w])); const i = STORIES.indexOf(s), nx = STORIES[i + 1];
    show(`<div class="wrap page"><div class="head2"><a class="btn white" href="${hr('truyen')}">${I('back')} Tủ truyện</a><span class="chip">${s.unit}</span></div><div class="read"><div class="l">${ART.scene(s.scene)}<h1>${s.t}</h1><div class="row">${btn('bPlay', I('play') + ' Nghe cả truyện', '', 'id="bp"')}${btn('bVi', 'Xem nghĩa', 'white', 'aria-pressed="false" id="bv"')}${btn('bSh', I('mic') + ' Đọc theo', 'sun')}</div></div>
      <div><div class="lines">${s.l.map(([w, t, vi], k) => `<button class="ln" data-a="bLine|${k}"><span class="who">${s.ten[w] || w}</span><span><b>${esc(t)}</b><small>${vi}</small></span></button>`).join('')}</div><div class="panel quiz3" id="bq"></div>${nx ? `<div class="row" style="margin-top:20px">${btn('go|' + nx.id, 'Truyện tiếp: ' + nx.t + ' ' + I('next'), 'white')}</div>` : ''}</div></div></div>`, 'truyen'); bQ();
  }
  const mark = k => $$('.ln').forEach((l, i) => l.classList.toggle('now', i === k)), read = (k, cb) => { const [w, t] = B.s.l[k]; mark(k); say(t, () => { mark(-1); cb?.(); }, w); };
  const bpUI = on => { const b = $('#bp'); if (b) b.innerHTML = on ? I('stop') + ' Dừng lại' : I('play') + ' Nghe cả truyện'; };
  A.bLine = k => { B.on = 0; bpUI(0); read(+k); };
  A.bPlay = () => { if (B.on) { B.on = 0; hush(); mark(-1); return bpUI(0); } B.on = 1; bpUI(1); const b = B, nextL = k => { if (b !== B || !B.on) return; if (k === B.s.l.length) { B.on = 0; return bpUI(0); } read(k, () => later(() => nextL(k + 1), 350)); const l = $$('.ln')[k]; const r = l.getBoundingClientRect(); if (r.bottom > innerHeight - 90 || r.top < 80) l.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; nextL(0); };
  A.bVi = b => { const on = $('.lines').classList.toggle('vi'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Ẩn nghĩa' : 'Xem nghĩa'; }; A.bSh = () => { B.on = 0; bpUI(0); mark(-1); shadow(B.s.l.map(([who, en, vi]) => ({ who, en, vi }))); };
  function bQ() { const q = B.s.q[B.q], el = $('#bq'); if (!q) { el.innerHTML = `<div class="done">${stars3(B.ok)}<p class="ask">Em trả lời đúng ${B.ok} / 3 câu</p><div class="row mid" style="margin-top:14px">${btn('bqRe', 'Làm lại', 'white')}</div></div>`; return; } el.innerHTML = `<div class="meta"><span>Em hiểu truyện chưa?</span><span>Câu ${B.q + 1} / 3</span></div><div class="q" style="margin-top:8px"><p class="ask">${esc(q[0])}</p><div class="opts">${q[1].map((t, i) => `<button class="opt" data-a="bAns|${i}">${esc(t)}</button>`).join('')}</div></div><div id="fb"></div>`; }
  A.bAns = i => { const q = B.s.q[B.q], ok = +i === q[2]; $$('#bq .opt').forEach((b, k) => { b.disabled = true; if (k === q[2]) b.classList.add('ok'); else if (k === +i) b.classList.add('bad'); }); if (ok) { B.ok++; addStars(1); } fx(ok ? 'ok' : 'no'); $('#fb').innerHTML = fb(ok, { note: 'Đáp án: ' + q[1][q[2]] }, 'bqN', B.q < 2 ? 'Câu tiếp ' + I('next') : 'Xem kết quả'); $('#nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  A.bqN = () => { B.q++; bQ(); }; A.bqRe = () => { B.q = B.ok = 0; bQ(); };

  /* ================= cài đặt âm thanh ================= */
  A.sound = () => {
    dlg.innerHTML = `<div class="dhead"><h2 id="dlgT">Cài đặt âm thanh</h2>${btn('close', I('x') + ' Đóng', 'white')}</div><label class="set">Đọc tiếng Anh<input type="checkbox" id="sv" ${cfg.voice ? 'checked' : ''}></label><label class="set">Tiếng hiệu ứng<input type="checkbox" id="sf" ${cfg.fx ? 'checked' : ''}></label>
      <label class="set">Tốc độ đọc<select id="sr">${[[.75, 'Chậm'], [1, 'Vừa'], [1.150, 'Nhanh']].map(([n, t]) => `<option value="${n}" ${n === cfg.rate ? 'selected' : ''}>${t}</option>`).join('')}</select></label><p class="warn">Giọng đọc Anh-Anh do máy tính tạo, nghe giống nhau trên mọi điện thoại và máy tính.</p><div class="row" style="margin-top:20px">${btn('sayt|Hello! I like English.', I('spk') + ' Nghe thử')}</div>`;
    const ghi = () => { cfg = { voice: $('#sv').checked, fx: $('#sf').checked, rate: +$('#sr').value }; LS.set('cfg', cfg); }; $$('input,select', dlg).forEach(x => x.onchange = ghi); dlg.showModal();
  };
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  /* từ dài quá ô (grandmother, celebrate...) thì thu nhỏ chữ cho vừa */
  const FIT = '.mem .opt, .grid3 .opt, .pair .opt, .opts .opt';
  const fit = () => $$(FIT).forEach(b => { const s = b.textContent.trim(); if (!s || b.dataset.fit === s) return; b.style.fontSize = ''; let n = parseFloat(getComputedStyle(b).fontSize); while (b.scrollWidth > b.clientWidth + 1 && n > 10) b.style.fontSize = --n + 'px'; b.dataset.fit = s; });
  new MutationObserver(fit).observe($('#main'), { childList: true, subtree: true });
  route();
}
