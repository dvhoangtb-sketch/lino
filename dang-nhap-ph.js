/* Lino: parents log in with the phone number they registered with the
   centre (the owner keeps the list in /quan-ly, tab Phụ huynh). Used by
   /bai-tap and /tai-lieu. The server decides; this only draws the form.
     LinoPH.trangThai()            → Promise { bat, dn }
     LinoPH.hop(el, xong)          draws the login card in el; xong() after login
     LinoPH.chip(el, dn)           "Đã đăng nhập 0912 *** 678 · Đăng xuất" */
(function () {
  var ZALO = 'https://zalo.me/0789251499';
  var KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';

  function gui(o) {
    return fetch('/api/phu-huynh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.loi || 'Có lỗi, anh chị thử lại.'); return j; }); });
  }

  function trangThai() {
    return fetch('/api/phu-huynh', { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : { bat: false, dn: '' }; })
      .catch(function () { return { bat: false, dn: '' }; });
  }

  function hop(el, xong, viec) {
    el.innerHTML = '<form class="ph-hop" novalidate>' +
      '<span class="ph-hop__o">' + KHOA + '</span>' +
      '<h2>Dành cho phụ huynh học viên Lino</h2>' +
      '<p>Anh chị nhập số điện thoại đã đăng ký với trung tâm để xem ' + (viec || 'bài tập và tài liệu') + ' của con.</p>' +
      '<label class="ph-hop__o-nhap"><span class="vh">Số điện thoại</span>' +
      '<input type="tel" inputmode="numeric" autocomplete="tel" maxlength="16" placeholder="Ví dụ: 0912 345 678" required></label>' +
      '<button class="btn" type="submit">Đăng nhập</button>' +
      '<p class="ph-hop__loi" role="alert"></p>' +
      '<p class="ph-hop__ghi">Chưa có số trong danh sách? <a href="' + ZALO + '" target="_blank" rel="noopener">Nhắn Zalo cho Lino</a> kèm tên con và lớp, trung tâm sẽ thêm cho anh chị.</p>' +
      '</form>';
    var f = el.querySelector('form'), o = f.querySelector('input'), loi = f.querySelector('.ph-hop__loi'), nut = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var so = o.value.replace(/\D/g, '');
      if (so.length < 9) { loi.textContent = 'Anh chị nhập đủ 10 số điện thoại nhé.'; o.focus(); return; }
      loi.textContent = ''; nut.disabled = true; nut.textContent = 'Đang kiểm tra…';
      gui({ viec: 'dang-nhap', sdt: o.value }).then(function (j) {
        nut.textContent = '✓ Đã đăng nhập';
        if (xong) xong(j);
      }).catch(function (er) {
        loi.textContent = er.message === 'Failed to fetch' ? 'Mất kết nối mạng, anh chị thử lại.' : er.message;
        nut.disabled = false; nut.textContent = 'Đăng nhập';
      });
    });
  }

  function chip(el, dn) {
    if (!el) return;
    if (!dn) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<span>✓ Phụ huynh đã đăng nhập: <b class="notranslate">' + dn + '</b></span><button type="button">Đăng xuất</button>';
    el.querySelector('button').onclick = function () {
      gui({ viec: 'dang-xuat' }).catch(function () {}).then(function () { location.reload(); });
    };
  }

  window.LinoPH = { trangThai: trangThai, hop: hop, chip: chip };
})();
