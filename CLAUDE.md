# Web Lino (linoedugroup.com) — luật cho Claude

Chủ web là anh Hoàng (chủ trung tâm, không phải lập trình viên): trả lời tiếng Việt, dễ hiểu, nói rõ việc chưa thử.

## Sau MỖI lần thêm tính năng hoặc sửa lỗi (anh dặn 02/12/2026)
Web này là khuôn để anh làm web cho các trung tâm khác. Trong cùng lượt làm:
1. Thêm một dòng vào nhật ký `C:\Users\ADMIN\.claude\skills\web-trung-tam\references\nhat-ky-yeu-cau.md`
   (ngày · anh yêu cầu gì, bằng lời anh · đã làm gì).
2. Cập nhật `tinh-nang.md`, `bai-hoc.md`, `cloudflare.md`, `doi-thuong-hieu.md` cùng thư mục nếu liên quan.
3. Commit + push thư mục `C:\Users\ADMIN\.claude\skills` (repo GitHub `dvhoangtb-sketch/lino-skills`).
4. Báo anh là skill `web-trung-tam` đã được cập nhật.

## Đăng thay đổi lên web
- Sửa xong: tăng số `?v=` trong các trang HTML nếu đổi file .js/.css (trình duyệt giữ file 4 giờ). Đổi file trong `chinh-sua/` thì tăng cả `?v=` trong các dòng `import` của `chinh-sua/editor.js` và `chinh-sua/sua-anh.js`.
- `git fetch` + `git rebase origin/main` trước khi push (anh và phiên khác có thể đã đẩy file lên), rồi push `main`.
  Cloudflare Pages tự đăng sau khoảng 30 giây; kiểm tra trên https://linoedugroup.com bằng link mới (`?lan=2`).
- Thử trên máy trước:
  `npx.cmd --yes wrangler@3.114.17 pages dev . --port 8799 --kv GIAO_DIEN --kv TEP --r2 KHO --ai AI --compatibility-date 2024-11-01 --persist-to C:/lkv`
  (mật khẩu thử trong `.dev.vars`, chỉ dùng trên máy; không gửi dòng thử vào Google Sheet thật).

## Cần nhớ
- `quan-ly.html` là một khối script lớn: không đặt trùng tên hàm (đã từng làm hỏng nút tải file).
- File nằm ở R2 (binding `KHO`), danh sách và dữ liệu nhỏ ở KV `TEP`, giao diện ở KV `GIAO_DIEN`, AI ở `AI`.
- Không nhập mật khẩu/OTP, không bấm đồng ý hay chuyển tiền thay anh.
