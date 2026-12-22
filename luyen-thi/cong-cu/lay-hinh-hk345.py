"""Lấy hình cho đề học kỳ lớp 3, 4, 5 (bộ hk3, hk4, hk5) -> C:/lkv-cam/hkN/hinh/*.webp.
Nguồn (Drive CAM & GLOBAL/GRADE N/SEMESTER TEST/ĐỀ T): Word xuất PDF -> nguon/deT.pdf;
đề 1-3 lớp 3 là .doc cũ, lưu thêm nguon/deT.docx để lấy hình gốc.
Tên hình: TPP-KK (T đề, PP trang, KK thứ tự trên trang). Nhiều hình của lớp 3 dính chung một ảnh: CAT ghi vùng cắt (% ảnh)."""
import io, os, sys, zipfile
import pymupdf
from PIL import Image
L = os.environ.get('LT_LAM', 'C:/lkv-cam')

def trang_(im):
    im = im.convert('RGBA'); n = Image.new('RGBA', im.size, 'white'); n.alpha_composite(im); return n.convert('RGB')
def luu(bo, ten, im):
    im = im.copy(); im.thumbnail((700, 700)); im.save(f'{L}/{bo}/hinh/{ten}.webp', 'WEBP', quality=84, method=6)
def lay(d, x, s):
    p = pymupdf.Pixmap(d, x)
    if p.colorspace is None or p.colorspace.n != 3: p = pymupdf.Pixmap(pymupdf.csRGB, p)
    if p.alpha: p = pymupdf.Pixmap(p, 0)
    im = Image.frombytes('RGB', (p.width, p.height), p.samples).convert('RGBA')
    if s:
        q = pymupdf.Pixmap(d, s); im.putalpha(Image.frombytes('L', (q.width, q.height), q.samples).resize(im.size))
    return trang_(im)

# (đề, số ảnh trong docx): {tên: (x0, y0, x1, y1) %}
CAT = {
 (1, 2): dict(library=(0,0,31,80), school=(32,0,65,92), playground=(69,0,100,82)),
 (1, 5): dict(pencilcase=(10,4,36,41), pencil=(39,4,66,41), eraser=(69,4,98,41), dancing=(10,53,36,90), swimming=(39,53,66,91), singing=(69,53,98,91)),
 (1, 6): dict(badminton=(10,4,36,40), volleyball=(39,4,66,40), chess=(69,4,98,40), eblue=(10,53,36,88), epink=(39,53,66,88), eyellow=(69,53,98,88)),
 (1, 7): dict(mshoa=(0,0,46,100), mouth=(66,0,100,100)),
 (1, 13): dict(pencilcase2=(0,0,38,100), books=(56,0,100,100)),
 (1, 20): dict(eraser2=(0,0,38,100), pen=(66,0,100,76)),
 (1, 21): dict(openbook=(0,0,44,100), closebook=(60,0,100,76)),
 (1, 26): dict(standup=(0,0,100,76)),
 (1, 36): dict(nam=(27,0,100,100)),
 (2, 1): dict(walk=(9,0,36,100), cook=(41,0,71,100), paint=(72,0,100,100)),
 (2, 3): dict(door=(13,0,33,100), book=(40,0,67,100), sit=(68,0,100,100)),
 (2, 4): dict(hair=(9,0,36,100), hand=(42,0,67,100), ears=(71,0,100,100)),
 (2, 5): dict(erb=(3,0,27,100), eblue=(29,0,63,100), epink=(70,0,100,100)),
 (2, 6): dict(playground=(0,0,32,100), school=(33,0,67,100), classroom=(69,0,100,100)),
 (2, 7): dict(ben=(0,0,100,76)),
 (2, 8): dict(pencilcase=(0,0,43,72), chat=(56,0,100,75)),
 (2, 9): dict(singing=(64,0,100,73)),
 (2, 10): dict(run=(79,8,97,93)),
 (3, 2): dict(bill=(12,3,35,25), linda=(43,3,64,25), ben=(73,3,94,25)),
 (3, 24): dict(rblue=(9,8,36,34), rbrown=(38,8,65,34), rgreen=(70,8,97,34)),
 (3, 26): dict(football=(0,0,25,82), tabletennis=(35,0,63,82), wordpuzzle=(74,0,100,85)),
 (3, 30): dict(pencils=(0,0,29,100), computers=(38,0,74,71), pen=(80,0,100,100)),
 (3, 31): dict(greet=(60,0,100,70)),
 (3, 32): dict(eblue=(0,0,100,79)), (3, 33): dict(eorange=(0,0,100,79)), (3, 34): dict(eyellow=(0,0,100,79)),
 (3, 38): dict(swim=(0,0,38,82)), (3, 39): dict(dance=(0,0,100,80)), (3, 40): dict(hand=(0,0,100,78)),
 (3, 43): dict(scrabble=(0,0,40,100)), (3, 44): dict(chat=(0,0,100,82)), (3, 45): dict(ruler=(38,0,82,100)),
}
for g in (3, 4, 5):
    os.makedirs(f'{L}/hk{g}/hinh', exist_ok=True)
    for t in (1, 2, 3, 4):
        d = pymupdf.open(f'{L}/hk{g}/nguon/de{t}.pdf')
        for pn, p in enumerate(d, 1):
            sm = {i[0]: i[1] for i in p.get_images(full=True)}
            H = [i for i in p.get_image_info(xrefs=True) if i['xref'] and min(i['bbox'][2] - i['bbox'][0], i['bbox'][3] - i['bbox'][1]) > 18]
            H.sort(key=lambda i: (round(i['bbox'][1] / 40), i['bbox'][0]))
            for k, i in enumerate(H, 1): luu(f'hk{g}', f'{t}{pn:02d}-{k:02d}', lay(d, i['xref'], sm.get(i['xref'])))
    open(f'{L}/hk{g}/hinh/vi-tri.json', 'w').write('{}')
for (t, n), V in CAT.items():
    z = zipfile.ZipFile(f'{L}/hk3/nguon/de{t}.docx'); f = next(x for x in z.namelist() if x.startswith(f'word/media/image{n}.'))
    im = trang_(Image.open(io.BytesIO(z.read(f)))); W, H = im.size
    for ten, (a, b, c, e) in V.items():
        luu('hk3', f'{t}00-{ten}', im.crop((round(a * W / 100), round(b * H / 100), round(c * W / 100), round(e * H / 100))))
# đề 4 lớp 3, phần nghe câu 4: mỗi lựa chọn là hai đồ vật
o = lambda x: Image.open(f'{L}/hk3/hinh/{x}.webp').convert('RGB')
for ten, a, b in (('booknbag', '402-07', '402-10'), ('pennruler', '402-11', '402-12'), ('pennbag', '402-13', '402-14')):
    m = Image.new('RGB', (600, 400), 'white')
    for i, x in enumerate((a, b)):
        u = o(x); s = min(290 / u.width, 380 / u.height); u = u.resize((round(u.width * s), round(u.height * s))); m.paste(u, (i * 300 + (300 - u.width) // 2, (400 - u.height) // 2))
    luu('hk3', '400-' + ten, m)
if len(sys.argv) > 1:  # bảng xem các hình đã cắt
    from PIL import ImageDraw
    T = sorted(x for x in os.listdir(f'{L}/hk3/hinh') if x[1:4] == '00-'); c = 11; m = Image.new('RGB', (c * 150, (len(T) + c - 1) // c * 140), '#ccc'); r = ImageDraw.Draw(m)
    for j, x in enumerate(T):
        u = o(x[:-5]); u.thumbnail((142, 118)); X, Y = j % c * 150, j // c * 140; m.paste(u, (X + 4, Y + 18)); r.text((X + 4, Y + 3), x[:-5], fill='red')
    m.save(sys.argv[1])
