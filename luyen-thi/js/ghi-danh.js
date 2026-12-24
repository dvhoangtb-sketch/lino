/* Lino · Luyện thi: màn hình sau khi nộp bài.
   Nhập họ tên + lớp → chúc mừng kèm ảnh thành tích, điểm cao là được ghi danh nhận thưởng luôn → lời mời chia sẻ Facebook.
   Chia sẻ là tuỳ thích, KHÔNG phải điều kiện nhận thưởng (quy định khuyến mãi của Facebook).
   Tên và điểm gửi tới /api/ghi-danh, chủ trung tâm xem ở /quan-ly thẻ "Ghi danh thi". */
window.LTGhiDanh = (() => {
  const DAT = .8;                      /* từ 80% (8/10 điểm) là điểm cao; đổi thì đổi cả ở functions/api/ghi-danh.js */
  const WEB = 'https://linoedugroup.com/luyen-thi/';
  const TRANG = 'Ngoại ngữ Lino Edu', LINK_TRANG = 'https://www.facebook.com/609653045570181';
  const LOP = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'];
  const KN = { nghe: 'Nghe', doc: 'Đọc và viết' };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const so = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const hinh = n => `/tieng-anh/img/i/${n}.webp`;
  const nho = { get() { try { return JSON.parse(localStorage.getItem('lino-lt-hs')) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem('lino-lt-hs', JSON.stringify(v)); } catch { } } };
  const dat = t => (t.thang ? t.diem / t.thang : t.dung / t.tong) >= DAT - 1e-9;
  const diemChu = t => t.thang ? `${so(t.diem)}/${so(t.thang)} điểm` : `Đúng ${t.dung}/${t.tong} câu`;
  const loiDang = t => `Con ${t.ten} (${t.lop}) vừa đạt ${t.thang ? diemChu(t) : `${t.dung}/${t.tong} câu đúng, ${t.khien}/5 khiên`} phần ${KN[t.kn]}, ${t.de} khi luyện thi tiếng Anh cùng @${TRANG}!\nCả nhà cho con luyện thử miễn phí ở đây nhé: ${WEB}\nRủ 3 bạn cùng luyện: @ @ @`;
  const goi = b => fetch('/api/ghi-danh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.loi || 'Chưa gửi được. Con thử lại nhé.'); return j; }, () => { throw new Error('Mất kết nối mạng. Con thử lại nhé.'); });

  /* ---------- 1. nhập họ tên, lớp ---------- */
  function nhapTen(t) {
    const cu = nho.get();
    return `<div class="wrap page slim gd"><form class="gd-the" id="gd-form" novalidate>
      <img src="${hinh('trophy')}" width="110" height="110" alt="">
      <h1>Con làm xong bài rồi!</h1><p class="lead">Con ghi tên và lớp để xem điểm nhé.</p>
      <label for="gd-ten">Họ và tên học sinh</label>
      <input id="gd-ten" maxlength="50" autocomplete="name" autocapitalize="words" value="${esc(cu.ten || '')}" placeholder="Ví dụ: Nguyễn Bảo An">
      <fieldset><legend>Con học lớp mấy?</legend><div class="gd-lop">${LOP.map((l, i) => `<label><input type="radio" name="gd-lop" value="${l}" ${cu.lop === l ? 'checked' : ''} aria-label="${l}"><span>${i + 1}</span></label>`).join('')}</div></fieldset>
      <p class="gd-loi" role="alert"></p>
      <button class="btn big">Xem kết quả</button>
      <button class="gd-bo" type="button" data-a="gdBo">Bỏ qua, chỉ xem điểm</button>
      <small>Lino lưu tên, lớp và điểm của con để ghi danh trao thưởng.</small></form></div>`;
  }
  /* xong(t): gọi khi đã lưu; hỏng mạng thì vẫn cho xem điểm, hộp mời chia sẻ có nút gửi lại */
  const ghi = t => goi({ viec: 'ghi', ten: t.ten, lop: t.lop, de: t.de, kn: t.kn, dung: t.dung, tong: t.tong, diem: t.diem, thang: t.thang, lan: t.lan }).then(j => { t.ma = j.ma; });
  function ganForm(t, xong) {
    const f = $('#gd-form');
    f.addEventListener('submit', async e => {
      e.preventDefault(); const ten = $('#gd-ten').value.replace(/\s+/g, ' ').trim(), lop = $('[name="gd-lop"]:checked', f)?.value, loi = $('.gd-loi', f), nut = $('.btn', f);
      if (ten.length < 2) { loi.textContent = 'Con ghi họ và tên nhé.'; $('#gd-ten').focus(); return; }
      if (!lop) { loi.textContent = 'Con chọn lớp nhé.'; $('[name="gd-lop"]', f).focus(); return; }
      loi.textContent = ''; nut.disabled = true; nut.textContent = 'Đợi một chút…'; t.ten = ten; t.lop = lop; nho.set({ ten, lop });
      await ghi(t).catch(() => { });
      if (f.isConnected) xong();
    });
  }

  /* ---------- 2. chúc mừng ---------- */
  function chucMung(t, loiKhen, duoi) {
    const cao = dat(t);
    return `<div class="wrap page slim gd"><section class="gd-mung ${cao ? 'cao' : ''}">
      <img class="gd-cup" src="${hinh(cao ? 'trophy' : 'glowing_star')}" width="${cao ? 150 : 110}" height="${cao ? 150 : 110}" alt="">
      <h1>${cao ? `Chúc mừng ${esc(t.ten)}!` : `${esc(t.ten)} ơi, cố lên nhé!`}</h1>
      <p class="gd-diem">${diemChu(t)}</p>${t.thang ? `<p>Đúng ${t.dung} / ${t.tong} câu</p>` : loiKhen}
      <p class="gd-loi-khen">${cao ? `Con đạt điểm cao phần ${KN[t.kn]}, ${esc(t.de)}. Lino tự hào về con!` : `Con xem lại câu sai rồi làm lại từ đầu. Đạt từ ${t.thang ? `${so(t.thang * DAT)}/${so(t.thang)} điểm` : `${Math.ceil(t.tong * DAT - 1e-9)}/${t.tong} câu`} là con được ghi danh nhận thưởng.`}</p></section>
      ${cao ? `<div class="gd-anh"><img id="gd-anh" alt="Ảnh thành tích của ${esc(t.ten)}: ${diemChu(t)}, ${esc(t.de)}" width="1080" height="1350" hidden><p id="gd-cho">Lino đang vẽ ảnh thành tích…</p></div>
      <div class="row mid"><button class="btn big" data-a="gdMoi">Nhận thưởng và chia sẻ</button><a class="btn white big" id="gd-tai" hidden>Lưu ảnh thành tích</a></div>` : ''}
      <div class="row mid gd-duoi">${duoi}</div></div>`;
  }

  /* ---------- ảnh thành tích 1080 x 1350 (khổ dọc của Facebook) ---------- */
  const napAnh = src => new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = src; });
  async function veAnh(t) {
    const W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
    const H1 = '"Baloo 2", "Nunito", sans-serif', T = '"Nunito", sans-serif', chu = `${t.ten}${t.lop}${t.de}Chúc mừngđãạtểốớ0123456789`;
    const [logo, cup, sao, hop] = await Promise.all([napAnh('/tieng-anh/img/logo-full.webp'), napAnh(hinh('trophy')), napAnh(hinh('glowing_star')), napAnh(hinh('party_popper')),
      ...['800 80px "Baloo 2"', '700 40px "Baloo 2"', '700 40px "Nunito"'].map(p => document.fonts.load(p, chu).catch(() => { }))]);
    const nen = g.createLinearGradient(0, 0, 0, H); nen.addColorStop(0, '#FFC928'); nen.addColorStop(1, '#FFE99C'); g.fillStyle = nen; g.fillRect(0, 0, W, H);
    /* tia nắng sau cúp */
    g.save(); g.translate(W / 2, 430); g.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1200); g.lineTo(90, -1200); g.fill(); } g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(60, 60, W - 120, H - 120, 56); g.fill();
    const giua = (s, y, co, mau, font = H1, dam = 800, rong = W - 220) => { do { g.font = `${dam} ${co}px ${font}`; co -= 2; } while (g.measureText(s).width > rong && co > 24); g.fillStyle = mau; g.textAlign = 'center'; g.fillText(s, W / 2, y); };
    const lr = 330, lc = lr * logo.height / logo.width; g.drawImage(logo, (W - lr) / 2, 96, lr, lc);
    g.drawImage(cup, W / 2 - 125, 290, 250, 250); g.drawImage(sao, 190, 350, 120, 120); g.drawImage(hop, W - 310, 350, 120, 120);
    giua('CHÚC MỪNG', 630, 62, '#7A4C46', H1, 700); giua(t.ten, 730, 92, '#CC0000'); giua(t.lop, 794, 46, '#3A1418', H1, 700);
    g.fillStyle = '#FFF1C2'; g.beginPath(); g.roundRect(150, 838, W - 300, 220, 40); g.fill();
    giua(t.thang ? diemChu(t) : `${t.dung}/${t.tong} câu đúng`, 942, 92, '#CC0000', H1, 800, W - 380);
    if (t.thang) giua(`Đúng ${t.dung}/${t.tong} câu`, 1018, 42, '#3A1418', T, 700);
    else for (let i = 0; i < 5; i++) { g.save(); g.translate(W / 2 - 160 + i * 66, 974); g.scale(2.35, 2.35); g.fillStyle = i < t.khien ? '#F0A800' : '#E2D3AE'; g.fill(new Path2D('M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z')); g.restore(); }
    giua(`Phần ${KN[t.kn]} · ${t.de}`, 1118, 40, '#3A1418', T, 700);
    giua(`linoedugroup.com/luyen-thi`, 1192, 46, '#1257A8', H1, 700);
    giua(`${new Date(t.luc).toLocaleDateString('vi-VN')}${t.ma ? `  ·  Mã ghi danh ${t.ma}` : ''}`, 1246, 30, '#7A4C46', T, 700);
    return new Promise((ok, hong) => c.toBlob(b => b ? ok(b) : hong(new Error('toBlob')), 'image/jpeg', .92));
  }

  /* pháo giấy: vài giây rồi tự dọn; máy để chế độ giảm chuyển động thì không bắn */
  function phaoGiay() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const k = document.createElement('div'); k.className = 'gd-phao'; k.setAttribute('aria-hidden', 'true');
    const mau = ['#CC0000', '#FFD23F', '#1B78D6', '#2E9E44', '#FF7EB6', '#8E44C9'];
    k.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${mau[i % 6]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.4 + Math.random() * 1.8}s;--x:${Math.random() * 160 - 80}px"></i>`).join('');
    document.body.append(k); setTimeout(() => k.remove(), 5600);
  }

  /* gắn vào trang chúc mừng: vẽ ảnh, bắn pháo giấy, rồi hiện thông báo mời chia sẻ */
  function mung(t) {
    if (!dat(t)) return; const o = $('#gd-anh'); if (!o) return;
    const xong = b => {
      if (t.url) URL.revokeObjectURL(t.url); t.anh = b; t.url = URL.createObjectURL(b); if (!o.isConnected) return;
      o.src = t.url; o.hidden = false; $('#gd-cho').hidden = true; const a = $('#gd-tai'); a.href = t.url; a.download = tenTep(t); a.hidden = false;
    };
    (t.anh ? Promise.resolve(t.anh) : veAnh(t)).then(xong, () => { if (o.isConnected) $('#gd-cho').textContent = 'Máy này chưa vẽ được ảnh. Bố mẹ chụp màn hình phần điểm ở trên nhé.'; });
    if (t.daMung) return; t.daMung = true; phaoGiay();
    setTimeout(() => { if (o.isConnected && !$('.gd-hop')) moi(t); }, 3200);
  }
  const tenTep = t => 'lino-thanh-tich-' + t.ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg';

  /* ---------- 3. thông báo chia sẻ Facebook ---------- */
  const tepAnh = t => t.anh && new File([t.anh], tenTep(t), { type: 'image/jpeg' });
  const chepDuoc = async s => {
    try { await navigator.clipboard.writeText(s); return true; } catch { }
    const o = document.createElement('textarea'); o.value = s; o.style.cssText = 'position:fixed;opacity:0'; ($('.gd-hop') || document.body).append(o); o.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { } o.remove(); return ok;
  };
  function moi(t) {
    const d = document.createElement('dialog'); d.className = 'gd-hop'; d.setAttribute('aria-labelledby', 'gd-hop-t');
    d.innerHTML = `<button class="gd-dong" type="button" aria-label="Đóng">✕</button>
      <img src="${hinh('wrapped_gift')}" width="56" height="56" alt=""><h2 id="gd-hop-t"></h2><p class="gd-ds"></p>
      <button class="btn sun big gd-lai" type="button" hidden>Ghi danh lại</button>
      <p class="gd-moi"><b>Mời bố mẹ khoe thành tích của con trên Facebook</b>, nếu bố mẹ thích:</p>
      <ol><li><b>Chia sẻ website này</b> lên Facebook cá nhân, kèm <b>ảnh thành tích</b> (hoặc ảnh chụp màn hình) của con.</li>
        <li>Tag trang <a href="${LINK_TRANG}" target="_blank" rel="noopener"><b>${TRANG}</b></a>.</li><li>Rủ <b>3 người bạn</b> cùng luyện thi bằng cách tag tên.</li></ol>
      <button class="btn big gd-fb" type="button">Chia sẻ lên Facebook</button>
      <p class="gd-tb" role="status"></p>
      <details><summary>Lời đăng viết sẵn</summary><p class="gd-loi-dang">${esc(loiDang(t))}</p><button class="btn white nho gd-chep" type="button">Chép lời đăng</button></details>
      <p class="gd-nho">Chia sẻ hay không, con vẫn được nhận thưởng.</p>
      <button class="gd-bo gd-dong2" type="button">Để sau</button>`;
    document.body.append(d); const tb = $('.gd-tb', d);
    const dong = () => { d.close(); d.remove(); };
    d.addEventListener('close', () => d.remove()); $('.gd-dong', d).onclick = $('.gd-dong2', d).onclick = dong; d.addEventListener('click', e => { if (e.target === d) dong(); });
    addEventListener('hashchange', dong, { once: true });
    $('.gd-chep', d).onclick = async () => { tb.textContent = await chepDuoc(loiDang(t)) ? 'Đã chép lời đăng.' : 'Máy chưa chép được. Bố mẹ giữ vào lời đăng để chép nhé.'; };
    $('.gd-fb', d).onclick = async () => {
      const tep = tepAnh(t), chep = chepDuoc(loiDang(t));
      /* điện thoại: mở bảng chia sẻ của máy, gửi thẳng ảnh sang ứng dụng Facebook */
      if (tep && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [tep] })) {
        chep.then(ok => { tb.innerHTML = `Chọn <b>Facebook</b>. ${ok ? 'Lời đăng đã chép sẵn, bố mẹ dán vào bài' : 'Bố mẹ chép lời đăng viết sẵn ở dưới'} rồi tag trang Lino và 3 người bạn nhé.`; });
        try { await navigator.share({ files: [tep] }); } catch (e) { if (e.name !== 'AbortError') moFb(t, tb, await chep); }
        return;
      }
      moFb(t, tb, chep);
    };
    /* tên đã lưu từ lúc nhập; chưa lưu được (rớt mạng) thì cho gửi lại */
    const nut = $('.gd-lai', d), veDs = loi => {
      $('#gd-hop-t', d).textContent = t.ma ? 'Con đã được ghi danh nhận thưởng!' : 'Chưa ghi danh được cho con';
      $('.gd-ds', d).innerHTML = t.ma ? `${TRANG} đã lưu tên ${esc(t.ten)}. Mã của con: <b class="gd-ma">${t.ma}</b>` : esc(loi || 'Mạng vừa bị rớt. Con bấm nút dưới để gửi lại nhé.');
      nut.hidden = !!t.ma; nut.disabled = false;
    };
    nut.onclick = async () => { nut.disabled = true; try { await ghi(t); veDs(); t.anh = null; mung(t); /* vẽ lại ảnh có mã */ } catch (e) { veDs(e.message); } };
    veDs();
    d.showModal(); d.scrollTop = 0;
  }
  /* máy tính (hoặc máy không chia sẻ được ảnh): lưu ảnh về máy, mở khung chia sẻ web của Facebook */
  function moFb(t, tb, chep) {
    if (t.url) { const a = document.createElement('a'); a.href = t.url; a.download = tenTep(t); a.click(); }
    const w = window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(WEB), '_blank');
    Promise.resolve(chep).then(ok => {
      tb.innerHTML = `${w ? 'Facebook đã mở ở cửa sổ mới.' : `Máy chặn cửa sổ mới. Bố mẹ <a href="https://www.facebook.com/" target="_blank" rel="noopener">mở Facebook ở đây</a>.`} ${t.url ? 'Ảnh thành tích đã lưu về máy, bố mẹ thêm vào bài đăng hoặc vào bình luận.' : ''} ${ok ? 'Lời đăng đã chép sẵn, chỉ cần dán.' : 'Bố mẹ chép lời đăng viết sẵn ở dưới nhé.'}`;
    });
  }
  return { nhapTen, ganForm, chucMung, mung, moi, dat };
})();
