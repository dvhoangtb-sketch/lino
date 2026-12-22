"""Lấy hình cho bộ đề học kỳ lớp 2 (hk2) từ C:/lkv-cam/hk2/nguon (de1.docx, de2.pdf, de3.pdf, de4.pdf) -> hinh/00N-ten.webp.
de2, de3 là file Word .doc đã xuất ra PDF. Nền xám/ô caro của hình gốc được đổi thành trắng.
Đề 1 bản gốc trống 8 ô hình (jam, volleyball, square, rainbow...): dùng hình cùng từ của đề khác, xem soan/hk2/t01.json."""
import io, os, zipfile
import numpy as np, pymupdf
from PIL import Image
L = os.environ.get('LT_LAM', 'C:/lkv-cam') + '/hk2'
D1 = dict(kitten=22, puppy=24, kite=19, bike=23, kitten2=21, dog=18, fox=2, ox=20, fox2=3, dog2=1, van=8, pizza=16, pasta=17, girlkitten=15, drawvan=14, box=13, quiz=12, ride=11, spaghetti=5, bike2=6, sail=10)
D2 = dict(kitten=28, puppy=29, river=38, rainbow=44, pond=39, road=43, car=40, van=42, village=45, van2=41, kitten2=76, rainbow2=75, sail=77, sun=78, sea=82, sand=79, square=81, circle=80, question=83, quiz=84, flykite=110, drawball=116, fox=113, answer=119, ride=97, pasta=124, popcorn=134, ox=142, mark=143, jelly=125)
D3 = dict(drawvan=39, drawball=40, isox=42, isfox=41, square=43, quiz=44, village=38, rainbow=45, kitten=76, rainbow2=75, river=77, road=78, pizza=84, pasta=79, sea=81, sand=80, van=82, volleyball=83, ox=114, volleyball2=117, ride=97, fox=127, question=130, juice=122, village2=133)
D4 = dict(square=191, question=195, quiz=207, ox=223, fox=227, box=231, jelly=211, jam=215, juice=219, volleyball=233, van=199, village=203, jelly2=6, jam2=10, juice2=22, cannot=38, drawball=42, canvillage=46, colourcow=26, coloursquare=30, colourvan=34, kitten=50, ox2=14, fox2=18, doquiz=55, ox3=63, passjam=59, drawvan=67)

def luu(n, ten, im, sach=True):
    im = im.convert('RGBA'); nen = Image.new('RGBA', im.size, 'white'); nen.alpha_composite(im); a = np.array(nen.convert('RGB'))
    if sach:
        if (n, ten) in ((1, 'kitten'), (2, 'kitten2'), (3, 'kitten'), (3, 'pizza')): a[int(a.shape[0] * .94):, :int(a.shape[1] * .16)] = 255  # đốm xám ở góc
        m = (a.min(2) > 226) & (a.max(2).astype(int) - a.min(2) < 9); a[m] = 255
    im = Image.fromarray(a); im.thumbnail((700, 700)); im.save(f'{L}/hinh/{n:03d}-{ten}.webp', 'WEBP', quality=84, method=6)

z = zipfile.ZipFile(f'{L}/nguon/de1.docx')
for t, k in D1.items(): luu(1, t, Image.open(io.BytesIO(z.read(f'word/media/image{k}.png'))))
for n, D in ((2, D2), (3, D3), (4, D4)):
    d = pymupdf.open(f'{L}/nguon/de{n}.pdf'); mat = {i[0]: i[1] for p in d for i in p.get_images(full=True)}
    for t, x in D.items():
        p = pymupdf.Pixmap(d, x)
        if p.colorspace is None or p.colorspace.n != 3: p = pymupdf.Pixmap(pymupdf.csRGB, p)
        if p.alpha: p = pymupdf.Pixmap(p, 0)
        im = Image.frombytes('RGB', (p.width, p.height), p.samples).convert('RGBA')
        if mat.get(x):
            s = pymupdf.Pixmap(d, mat[x]); im.putalpha(Image.frombytes('L', (s.width, s.height), s.samples).resize(im.size))
        luu(n, t, im, n < 4)
g = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
luu(1, 'jam', Image.open(g + '/tieng-anh/img/i/cam-jam.webp'))
print(len(os.listdir(L + '/hinh')) - 1, 'hình')
