# Cập nhật đề Luyện thi Cambridge (/luyen-thi/)

## Cách anh làm (không cần biết lập trình)
1. Bỏ file mới vào Drive, giữ cách xếp như bộ Global 3:
   `Cambridge/<Tên sách>/<Tên sách>/Đề/<file>.pdf`, `.../Audio/Test N/Part M.wav`
   (phần 3 chia từng câu thì đặt tên `Part 3 - 1.wav`, `Part 3 - 2.wav`…).
2. Đáp án + lời bài nghe để trong Google Doc tên có chữ **Script** (như "Global 3 x Cam Script"),
   mỗi đề bắt đầu bằng tiêu đề `Test N`, rồi `Listening` / `Reading`, `Part 1`…
3. Nhắn Claude: **"cập nhật đề luyện thi Global 4"** (ghi tên sách). Claude chạy các bước dưới,
   soạn từng đề, kiểm tra trên máy rồi đưa lên web.

## Các bước Claude chạy
```
python -X utf8 luyen-thi/cong-cu/cap-nhat-de.py quet g4 "G:/My Drive/.../Cambridge/Global 4 x Cam/Global 4 x Cam" --cap movers --sach "Global 4 x Cam"
```
- chép PDF vào `C:/lkv-cam/g4/`, tách **hình đúng như trong PDF** (`hinh/NNN-KK.webp`, NNN = số trang),
  ảnh nhỏ từng trang (`xem/`), đổi audio sang mp3 (`am/tN-pM.mp3`), đọc script (.docx/.md) thành `script.md`,
  in bảng: Test nào bắt đầu ở trang nào, có audio phần nào, đã soạn chưa.
- Script là Google Doc (.gdoc) thì máy không đọc trực tiếp được: Claude đọc bằng kết nối Google Drive
  và lưu thành `C:/lkv-cam/<bo>/script.md`, hoặc anh tải về dạng .docx để cạnh thư mục đề.

```
python -X utf8 luyen-thi/cong-cu/cap-nhat-de.py xem g4 5,8,12
```
ghép các trang (có lưới %) và bảng hình đã tách → `C:/lkv-cam/g4/luoi/` để soạn.

Soạn `luyen-thi/cong-cu/soan/g4/tNN.json` cho từng đề (xem mẫu `soan/g3/t04.json`), rồi:
```
python -X utf8 luyen-thi/cong-cu/dung-de.py g4
```
→ `luyen-thi/de/g4-tN.json`, hình + mp3 vào `luyen-thi/de/g4/`, cập nhật `de/danh-sach.js`.
Tăng `"v"` trong `soan/g4.json` khi sửa đề đã đăng (trình duyệt lấy bản mới).

## File soạn một đề (tóm tắt)
- `nghe` (4 phần) và `doc` (5 phần), mỗi phần có `kieu`:
  - `noi` nối tên: `anh`, `ten`, `diem` {chữ: [x%, y%] trên tranh}, `vd` [tên, chữ], `cau` [[tên, chữ]…]
  - `viet` viết từ/số: `vd`, `cau` [[hỏi, đáp]] hoặc {hoi, dap:[các đáp án chấp nhận], truoc, sau, anh}
  - `chon` chọn tranh/chữ: `cau` [{hoi, chon:[3 hình], dap:"A"}] hoặc `hinh`:"56,57" (tự lấy 3 hình/câu theo trang)
  - `to` tô màu: `anh`, `diem`, `vd` [chữ, màu], `cau` [[chữ, màu]], `mau` (bảng màu, nếu cần đen/xám)
  - `xep` xếp chữ: `cau` [[hình, chữ xáo, đáp án, nghĩa]]
  - `dien` điền từ: `doan` có `[vd]`, `[1]`…`[5]`, `hop` [[từ, hình]], `cau` [đáp án]
- Hình: `"056-02"` (hình đã tách) hoặc `"060@13,32,24,19"` (cắt vùng trên trang 60: x,y,rộng,cao theo % trang)
  khi hình trong PDF là hình vẽ nét, bị ghép chung hoặc dính chữ.
- `am` file nghe cả phần; `am_cau` "t1-p3#.mp3" khi phần 3 có file từng câu. Phần thiếu audio thì web
  đọc lời trong script bằng giọng máy.
- `giai` lời chữa tiếng Việt cho câu sai; `loi` / `loi_tu` chọn đoạn lời nghe hiện khi chữa bài.

## Đề học kỳ ở trường (lớp 2, bộ `hk2`)
Nguồn: Drive `CAM & GLOBAL/GRADE 2/SEMESTER TEST/ĐỀ 1…4` (Word/PDF + mp3). Không dùng `cap-nhat-de.py`:
1. Chép file vào `C:/lkv-cam/hk2/nguon` (.doc cũ thì mở Word xuất ra PDF), mp3 vào `C:/lkv-cam/hk2/am/tN-pM.mp3`.
2. `python -X utf8 luyen-thi/cong-cu/lay-hinh-hk2.py` → hình `hinh/00N-ten.webp` (bảng tên ↔ hình ở đầu file).
3. Soạn `soan/hk2/tNN.json` → `python -X utf8 luyen-thi/cong-cu/dung-de.py hk2`.
- Chấm **thang 10**: mỗi phần ghi `thang` (điểm của phần), chia đều cho các câu; cấp có `hk: true` trong `CAP` (js/luyen-thi.js) thì hiện điểm thay cho khiên.
- Dạng thêm: `ghep` ghép câu với tranh (`hinh` {A: hình…}, `vd` [câu, chữ], `cau` [[câu, chữ]]);
  `chu` điền một chữ cái (`cau` [[hình, "_ail", "s", nghĩa]]); `viet` có `chu` = số chữ cái của từ thiếu nằm trong câu.
- Thêm lớp khác: thêm `lop3`… vào `CAP` và `soan/hk3.json` (`"cap":"lop3"`, `"ten":"Đề"`).

## Câu hướng dẫn mỗi phần
Trang tự viết theo dạng bài và số ví dụ (`chiDan` trong `js/luyen-thi.js`), theo thao tác trên web: bấm, gõ. `de`, `vi` trong file soạn chỉ ghi lại chữ trên đề giấy, không hiện ra. Thêm dạng bài mới thì thêm một `case` vào `chiDan`.
