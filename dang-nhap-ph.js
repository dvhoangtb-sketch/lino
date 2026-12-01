/* Lino: parents log in with the phone number they registered with the
   centre (the owner keeps the list in /quan-ly, tab Phụ huynh). A login lasts
   2 hours; the server decides, this only draws.
   - a "Đăng nhập" button in the menu bar, next to "Đăng ký học thử", opens a
     dialog; once logged in it shows the number, the end time and "Đăng xuất"
   - /bai-tap and /tai-lieu also draw the login card inside the page
   - when the 2 hours are up, those two pages ask for the number again
     LinoPH.trangThai()            → Promise { bat, dn, het }
     LinoPH.hop(el, xong, viec)    login card in el; xong(j) after login
     LinoPH.chip(el, dn)           "Đã đăng nhập 0912 *** 678 · Đăng xuất"
     LinoPH.mo()                   open the dialog */
(function () {
  var ZALO = 'https://zalo.me/0789251499';
  var KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';
  var NGUOI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  /* pages whose content needs the login */
  var RIENG = /^\/(bai-tap|tai-lieu)(\.html)?\/?$/.test(location.pathname);
  var TT = { bat: false, dn: '', het: 0 };
  var nutDock = null, henGio = 0;

  function gui(o) {
    return fetch('/api/phu-huynh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var er = new Error(j.loi || 'Có lỗi, anh chị thử lại.'); er.j = j; throw er; } return j; }); });
  }
  var LOP = ['Mầm non', 'Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9', 'Lớp 10', 'Lớp 11', 'Lớp 12', 'Khác'];
  var hoi = null;
  function trangThai() {
    if (!hoi) {
      hoi = fetch('/api/phu-huynh', { cache: 'no-store', credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : { bat: false, dn: '' }; })
        .catch(function () { return { bat: false, dn: '' }; })
        .then(function (t) { capNhat(t); return t; });
    }
    return hoi;
  }
  function gio(t) { var d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }

  /* ------------------------------------------------------------ state + timer */
  function capNhat(t) {
    TT = { bat: !!t.bat, dn: t.dn || '', het: t.het || 0, thu: !!(t.dn && t.thu) };
    veNutDock();
    clearTimeout(henGio);
    if (TT.dn && TT.het) henGio = setTimeout(hetHan, Math.min(Math.max(TT.het - Date.now(), 0) + 500, 2147483000));
  }
  function hetHan() {
    if (!TT.dn) return;
    TT.dn = ''; TT.het = 0; veNutDock();
    if (!RIENG) return;
    try { sessionStorage.setItem('lino-ph-het', '1'); } catch (e) {}
    location.reload();
  }
  /* a phone asleep in a pocket does not run timers: check again on return */
  function kiemLai() { if (TT.dn && TT.het && Date.now() >= TT.het) hetHan(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kiemLai(); });
  addEventListener('focus', kiemLai);
  addEventListener('pageshow', kiemLai);

  /* ------------------------------------------------------------ login card */
  function hop(el, xong, viec) {
    var het = false;
    try { het = sessionStorage.getItem('lino-ph-het') === '1'; sessionStorage.removeItem('lino-ph-het'); } catch (e) {}
    el.innerHTML = '<form class="ph-hop" novalidate>' +
      '<span class="ph-hop__o">' + KHOA + '</span>' +
      '<h2>Dành cho phụ huynh học viên Lino</h2>' +
      (het ? '<p class="ph-hop__het">Đã hết 2 giờ đăng nhập. Anh chị nhập lại số điện thoại để xem tiếp nhé.</p>' : '') +
      '<p>Anh chị nhập số điện thoại đã đăng ký với trung tâm để xem ' + (viec || 'bài tập và tài liệu') + ' của con.</p>' +
      '<label class="ph-hop__o-nhap"><span class="vh">Số điện thoại</span>' +
      '<input type="tel" inputmode="numeric" autocomplete="tel" maxlength="16" placeholder="Ví dụ: 0912 345 678" required></label>' +
      '<button class="btn" type="submit">Đăng nhập</button>' +
      '<p class="ph-hop__loi" role="alert"></p>' +
      '<p class="ph-hop__ghi">Mỗi lần đăng nhập dùng được 2 giờ. Số chưa đăng ký với Lino? <button type="button" class="ph-hop__lk" data-dk>Đăng ký tại đây</button></p>' +
      /* shown when the number is not on the list yet */
      '<div class="ph-dk" hidden>' +
        '<p class="ph-dk__dau"><b>Số này chưa có trong danh sách phụ huynh.</b> Anh chị để lại tên và lớp của con, Lino kiểm tra rồi thêm số để anh chị đăng nhập xem tài liệu.</p>' +
        '<label>Họ tên phụ huynh<input name="ten" autocomplete="name" maxlength="80" placeholder="Ví dụ: Nguyễn Thị Hoa"></label>' +
        '<label>Con đang học lớp mấy ở trường?<select name="lop"><option value="">Chọn lớp của con</option>' + LOP.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label>' +
        '<input name="web" tabindex="-1" autocomplete="off" class="vh" aria-hidden="true">' +
        '<button class="btn" type="button" data-gui>Gửi đăng ký</button>' +
        '<p class="ph-hop__loi ph-dk__loi" role="alert"></p>' +
      '</div>' +
      '</form>';
    var f = el.querySelector('form'), o = f.querySelector('input[type=tel]'), loi = f.querySelector('.ph-hop__loi'), nut = f.querySelector('button[type=submit]');
    var dk = f.querySelector('.ph-dk'), loiDk = dk.querySelector('.ph-dk__loi'), nutDk = dk.querySelector('[data-gui]');
    function moDk(chuaCo) {
      dk.hidden = false;
      dk.querySelector('.ph-dk__dau').hidden = !chuaCo;
      loi.textContent = '';
      setTimeout(function () { (o.value.replace(/\D/g, '').length < 9 ? o : f.elements.ten).focus(); }, 30);
    }
    f.querySelector('[data-dk]').addEventListener('click', function () { moDk(false); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var so = o.value.replace(/\D/g, '');
      if (so.length < 9) { loi.textContent = 'Anh chị nhập đủ 10 số điện thoại nhé.'; o.focus(); return; }
      loi.textContent = ''; nut.disabled = true; nut.textContent = 'Đang kiểm tra…';
      gui({ viec: 'dang-nhap', sdt: o.value }).then(function (j) {
        nut.textContent = '✓ Đã đăng nhập';
        dk.hidden = true;
        hoi = Promise.resolve({ bat: true, dn: j.dn, het: j.het, thu: j.thu });
        capNhat({ bat: true, dn: j.dn, het: j.het, thu: j.thu });
        if (xong) xong(j);
      }).catch(function (er) {
        nut.disabled = false; nut.textContent = 'Đăng nhập';
        if (er.j && er.j.chua_co) { moDk(true); return; }
        loi.textContent = er.message === 'Failed to fetch' ? 'Mất kết nối mạng, anh chị thử lại.' : er.message;
      });
    });
    nutDk.addEventListener('click', function () {
      var so = o.value.replace(/\D/g, ''), ten = f.elements.ten.value.trim(), lop = f.elements.lop.value;
      if (so.length < 9) { loiDk.textContent = 'Anh chị nhập số điện thoại ở ô phía trên nhé.'; o.focus(); return; }
      if (ten.length < 2) { loiDk.textContent = 'Anh chị ghi họ tên phụ huynh nhé.'; f.elements.ten.focus(); return; }
      if (!lop) { loiDk.textContent = 'Anh chị chọn con đang học lớp mấy nhé.'; f.elements.lop.focus(); return; }
      loiDk.textContent = ''; nutDk.disabled = true; nutDk.textContent = 'Đang gửi…';
      gui({ viec: 'dang-ky', sdt: o.value, ten: ten, lop: lop, web: f.elements.web.value, trang: location.pathname }).then(function (j) {
        if (j.da_co) { dk.hidden = true; f.requestSubmit ? f.requestSubmit() : nut.click(); return; }
        /* registered: logged in at once to the 60% trial */
        hoi = Promise.resolve({ bat: true, dn: j.dn, het: j.het, thu: true });
        capNhat({ bat: true, dn: j.dn, het: j.het, thu: true });
        f.innerHTML = '<span class="ph-hop__o ph-hop__o--xong">✓</span><h2>Lino đã nhận đăng ký</h2>' +
          '<p>Cảm ơn anh chị <b>' + ten.replace(/[<>&"]/g, '') + '</b>. Anh chị đã đăng nhập và <b>xem thử được khoảng 60% tài liệu, bài tập</b> ngay bây giờ.</p>' +
          '<p class="ph-dk__dau">Để xem toàn bộ, anh chị đăng ký cho con <b>học trải nghiệm tại trung tâm</b>. Khi Lino thêm số của anh chị vào danh sách, mọi tài liệu sẽ tự mở.</p>' +
          '<div class="ph-hop__nut"><button class="btn" type="button" data-xem>Xem tài liệu ngay</button><a class="btn btn--line" href="/#dang-ky">Đăng ký học trải nghiệm</a></div>';
        f.querySelector('[data-xem]').onclick = function () { if (xong) xong(j); else location.href = '/tai-lieu'; };
      }).catch(function (er) {
        loiDk.textContent = er.message === 'Failed to fetch' ? 'Mất kết nối mạng, anh chị thử lại.' : er.message;
        nutDk.disabled = false; nutDk.textContent = 'Gửi đăng ký';
      });
    });
    return o;
  }

  function dangXuat() {
    gui({ viec: 'dang-xuat' }).catch(function () {}).then(function () { location.reload(); });
  }

  function chip(el, dn) {
    if (!el) return;
    if (!dn) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<span>✓ Phụ huynh đã đăng nhập: <b class="notranslate">' + dn + '</b>' + (TT.het ? ' (đến ' + gio(TT.het) + ')' : '') + '</span><button type="button">Đăng xuất</button>';
    if (TT.thu) {
      var b = document.createElement('span'); b.className = 'ph-thu';
      b.innerHTML = '<span><b>Anh chị đang xem thử khoảng 60%.</b> Đăng ký cho con học trải nghiệm tại Lino để mở toàn bộ tài liệu và bài tập.</span><button class="btn" type="button">Mở toàn bộ</button>';
      b.querySelector('button').onclick = moiHoc;
      el.appendChild(b);
    }
    el.querySelector('button').onclick = dangXuat;
  }

  /* ------------------------------------------------------------ dialog */
  function mo() {
    var truoc = document.activeElement;
    var m = document.createElement('div');
    m.className = 'ph-mo'; m.setAttribute('data-lenis-prevent', '');
    m.innerHTML = '<div class="ph-mo__khung" role="dialog" aria-modal="true" aria-label="Phụ huynh đăng nhập"><button class="ph-mo__dong" type="button" aria-label="Đóng">✕</button><div></div></div>';
    var noi = m.querySelector('.ph-mo__khung > div');
    function dong() { document.removeEventListener('keydown', phim); m.remove(); document.documentElement.classList.remove('ph-mo-mo'); if (truoc && truoc.focus) truoc.focus(); }
    function phim(e) { if (e.key === 'Escape') dong(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.ph-mo__dong')) dong(); });
    document.addEventListener('keydown', phim);
    if (TT.dn) {
      noi.innerHTML = '<div class="ph-hop"><span class="ph-hop__o ph-hop__o--xong">' + NGUOI + '</span><h2>Phụ huynh đã đăng nhập</h2>' +
        '<p>Số điện thoại <b class="notranslate">' + TT.dn + '</b>. Anh chị xem được ' + (TT.thu ? '<b>khoảng 60%</b> ' : '') + 'bài tập và tài liệu đến <b>' + gio(TT.het) + '</b> hôm nay, sau đó đăng nhập lại.</p>' +
        (TT.thu ? '<p class="ph-dk__dau">Đang xem thử. Đăng ký cho con <b>học trải nghiệm tại trung tâm</b> để mở toàn bộ tài liệu và bài tập.</p>' : '') +
        '<div class="ph-hop__nut">' + (TT.thu ? '<a class="btn" href="/#dang-ky">Đăng ký học trải nghiệm</a>' : '') +
        '<a class="btn' + (TT.thu ? ' btn--line' : '') + '" href="/bai-tap">Xem bài tập về nhà</a><a class="btn btn--line" href="/tai-lieu">Tài liệu</a></div>' +
        '<button class="ph-hop__thoat" type="button">Đăng xuất</button></div>';
      noi.querySelector('.ph-hop__thoat').onclick = dangXuat;
    } else {
      var o = hop(noi, function () {
        if (RIENG) { location.reload(); return; }
        dong(); mo();
      });
      setTimeout(function () { o.focus(); }, 60);
    }
    document.body.appendChild(m);
    document.documentElement.classList.add('ph-mo-mo');
    if (TT.dn) m.querySelector('.btn').focus();
  }

  /* ------------------------------------------------------------ trial: invite to a trial lesson */
  function moiHoc() {
    var truoc = document.activeElement;
    var m = document.createElement('div');
    m.className = 'ph-mo'; m.setAttribute('data-lenis-prevent', '');
    m.innerHTML = '<div class="ph-mo__khung" role="dialog" aria-modal="true" aria-label="Mở toàn bộ tài liệu"><button class="ph-mo__dong" type="button" aria-label="Đóng">✕</button>' +
      '<div class="ph-hop"><span class="ph-hop__o">' + KHOA + '</span><h2>Mở toàn bộ tài liệu và bài tập</h2>' +
      '<p>Anh chị đang xem thử khoảng 60%. Để xem <b>toàn bộ tài liệu và bài tập</b>, anh chị cần đăng ký cho con <b>học trải nghiệm tại trung tâm Lino</b>.</p>' +
      '<p class="ph-dk__dau">Sau khi con học trải nghiệm, Lino thêm số điện thoại của anh chị vào danh sách. Lần đăng nhập sau mọi tài liệu sẽ tự mở.</p>' +
      '<div class="ph-hop__nut"><a class="btn" href="/#dang-ky">Đăng ký học trải nghiệm</a><a class="btn btn--line" href="' + ZALO + '" target="_blank" rel="noopener">Nhắn Zalo cho Lino</a><a class="btn btn--line" href="tel:0789251499">Gọi 0789 251 499</a></div>' +
      '<button class="ph-hop__thoat" type="button" data-dong>Để sau</button></div></div>';
    function dong() { document.removeEventListener('keydown', phim); m.remove(); document.documentElement.classList.remove('ph-mo-mo'); if (truoc && truoc.focus) truoc.focus(); }
    function phim(e) { if (e.key === 'Escape') dong(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.ph-mo__dong,[data-dong]')) dong(); });
    document.addEventListener('keydown', phim);
    document.body.appendChild(m);
    document.documentElement.classList.add('ph-mo-mo');
    m.querySelector('.btn').focus();
  }

  /* ------------------------------------------------------------ menu bar button */
  function veNutDock() {
    if (!nutDock) return;
    nutDock.hidden = !TT.bat && !TT.dn;
    nutDock.classList.toggle('is-vao', !!TT.dn && !TT.thu);
    nutDock.classList.toggle('is-thu', !!TT.thu);
    nutDock.querySelector('span').textContent = TT.thu ? 'Xem thử' : TT.dn ? 'Phụ huynh' : 'Đăng nhập';
    nutDock.setAttribute('aria-label', TT.dn ? 'Phụ huynh đã đăng nhập, xem hoặc đăng xuất' : 'Phụ huynh đăng nhập bằng số điện thoại');
  }
  function gan() {
    var dock = document.querySelector('.dock');
    if (!dock || /[?&]sua/.test(location.search)) return;
    var cta = dock.querySelector(':scope > .btn');
    nutDock = document.createElement('button');
    nutDock.type = 'button'; nutDock.className = 'dock__ph'; nutDock.hidden = true;
    nutDock.innerHTML = NGUOI + '<span>Đăng nhập</span><i aria-hidden="true"></i>';
    nutDock.addEventListener('click', mo);
    dock.insertBefore(nutDock, cta || null);
    trangThai();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gan); else gan();

  window.LinoPH = { trangThai: trangThai, hop: hop, chip: chip, mo: mo, moiHoc: moiHoc, laThu: function () { return TT.thu; } };
})();
