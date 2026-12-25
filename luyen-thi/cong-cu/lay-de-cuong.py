"""Lấy hình + cắt file nghe cho Đề cương ôn tập HK1 lớp 1–5 (bộ dc1…dc5) -> C:/lkv-cam/dcN/{hinh,am}.
Nguồn: Drive CAM & GLOBAL/TỔNG ÔN/HK1 (Đề cương ôn tập/Đề cương khối N.pdf + Audio/Audio Đề Cương/Đề cương khối N.wav).
  python -X utf8 luyen-thi/cong-cu/lay-de-cuong.py "<thư mục HK1>"
MOC: giây đầu, giây cuối của phần A và phần B (đo theo khoảng lặng, đã nghe lại hai đầu). Đổi file nghe thì phải đo lại."""
import os, subprocess, sys
import pymupdf
from PIL import Image
G = sys.argv[1]; L = os.environ.get('LT_LAM', 'C:/lkv-cam')
MOC = {1: ((7.05, 31.5), (39.16, 63)), 2: ((7.15, 33.3), (41.47, 62)), 3: ((6.7, 26.88), (32.72, 53.45)), 4: ((6.75, 30.28), (37.34, 62)), 5: ((6.65, 30.95), (37.1, 62.1))}
TRANG = {1: (2, 3), 2: (2,), 3: (3,), 4: (3,), 5: (3,)}
TEN = {1: 'ball book dog door chicken milk apple gate cake duck apple2 bike', 2: 'popcorn pizza bike kite sail rainbow ox fox', 3: 'nose ear painting swimming library classroom pencil ruler',
       4: 'australia vietnam music art swim bike farm beach', 5: 'panda dolphin gardener firefighter internet violin crayon setsquare'}
for i in MOC:
    ra = f'{L}/dc{i}'; os.makedirs(ra + '/am', exist_ok=True); os.makedirs(ra + '/hinh', exist_ok=True); open(ra + '/hinh/vi-tri.json', 'w').write('{}')
    for p, (a, b) in enumerate(MOC[i], 1):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{G}/Audio/Audio Đề Cương/Đề cương khối {i}.wav', '-ss', str(a), '-to', str(b), '-ac', '1', '-b:a', '64k', f'{ra}/am/t1-p{p}.mp3'], check=True)
    d = pymupdf.open(f'{G}/Đề cương ôn tập/Đề cương khối {i}.pdf'); T = iter(TEN[i].split())
    for pg in TRANG[i]:
        sm = {x[0]: x[1] for x in d[pg - 1].get_images(full=True)}
        for q in sorted(d[pg - 1].get_image_info(xrefs=True), key=lambda q: (round(q['bbox'][1] / 20), q['bbox'][0])):
            x = pymupdf.Pixmap(d, q['xref']); x = x if x.colorspace.n == 3 else pymupdf.Pixmap(pymupdf.csRGB, x); x = pymupdf.Pixmap(x, 0) if x.alpha else x
            im = Image.frombytes('RGB', (x.width, x.height), x.samples).convert('RGBA')
            if sm.get(q['xref']): y = pymupdf.Pixmap(d, sm[q['xref']]); im.putalpha(Image.frombytes('L', (y.width, y.height), y.samples).resize(im.size))
            n = Image.new('RGBA', im.size, 'white'); n.alpha_composite(im); n.convert('RGB').save(f'{ra}/hinh/{pg:03d}-{next(T)}.webp', 'WEBP', quality=90, method=6)
    print('xong khối', i)
