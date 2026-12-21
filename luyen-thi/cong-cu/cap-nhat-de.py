# Cập nhật đề luyện thi từ thư mục Drive (PDF + audio + script đáp án).
#
#   python -X utf8 luyen-thi/cong-cu/cap-nhat-de.py quet g3 "G:/My Drive/.../Global 3 x Cam" --cap starters
#       -> chép PDF, tách hình đúng khung trong PDF, đổi audio sang mp3, đọc script đáp án,
#          dò trang bắt đầu từng Test, rồi báo đề nào đã soạn / chưa soạn.
#   python -X utf8 luyen-thi/cong-cu/cap-nhat-de.py xem g3 53,56,58
#       -> ghép các trang (có lưới %) + bảng hình đã tách, để soạn file soan/g3/tNN.json.
#   python -X utf8 luyen-thi/cong-cu/dung-de.py g3
#       -> dựng lại đề cho web (luyen-thi/de/).
#
# Thư mục làm việc (ngoài repo): C:/lkv-cam/<bo>  (đổi bằng biến môi trường LT_LAM)
import sys, os, re, json, shutil, subprocess, io
from pathlib import Path
import pymupdf
from PIL import Image, ImageDraw, ImageStat

GOC = Path(__file__).resolve().parent
LAM = Path(os.environ.get('LT_LAM', 'C:/lkv-cam'))
AM_DUOI = ('.wav', '.mp3', '.m4a', '.aac', '.ogg', '.wma')


def tach_hinh(pdf, outdir):
    """Tách mọi hình nhìn thấy trên từng trang (đúng phần bị cắt khung như khi in) -> NNN-KK.webp + vi-tri.json."""
    outdir.mkdir(parents=True, exist_ok=True)
    for f in outdir.glob('*.webp'): f.unlink()
    d = pymupdf.open(pdf); info = {}
    inter = lambda a, b: pymupdf.Rect(a) & pymupdf.Rect(b)
    def iou(a, b):
        i = inter(a, b)
        return 0 if i.is_empty else i.get_area() / min(a.get_area(), b.get_area())
    for pi, p in enumerate(d):
        pr = p.rect; W, H = pr.width, pr.height
        imgs = [r for r in (pymupdf.Rect(b) & pr for t, b in p.get_bboxlog() if 'image' in t) if r.width > 12 and r.height > 12]
        clips = []
        for it in p.get_drawings(extended=True):
            if it['type'] == 'clip':
                r = pymupdf.Rect(it['scissor']) & pr
                if r.width > 12 and r.height > 12 and r.get_area() < pr.get_area() * .85: clips.append(r)
        reg = []
        for im in imgs:
            cs = [inter(c, im) for c in clips if not inter(c, im).is_empty and inter(c, im).get_area() > .5 * c.get_area() and c.get_area() < im.get_area() * .98]
            if cs: reg += [c for c in cs if not any(o != c and c.contains(o) and o.get_area() < c.get_area() * .9 for o in cs)]
            else: reg.append(im)
        out = []
        for r in reg:
            if r.width >= 12 and r.height >= 12 and not any(iou(r, o) > .85 for o in out): out.append(r)
        L = []; k = 0
        for r in sorted(out, key=lambda r: (round(r.y0 / H * 30), r.x0)):
            z = min(3, 1000 / max(r.width, r.height))
            pix = p.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=r, alpha=False)
            im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
            g = im.convert('L'); st = ImageStat.Stat(g).stddev[0]
            ink = sum(g.point(lambda v: 255 if v < 200 else 0).histogram()[255:]) / (g.width * g.height)
            col = sum(im.convert('HSV').split()[1].point(lambda v: 255 if v > 60 else 0).histogram()[255:]) / (g.width * g.height)
            big = r.get_area() > pr.get_area() * .15
            wa = sum((pymupdf.Rect(w[:4]) & r).get_area() for w in p.get_text('words', clip=r))
            if wa > r.get_area() * .12 and col < .06: continue          # vùng chữ
            if st < 14 or (not big and col < .04 and ink < .12): continue  # khung trống, nền một màu
            k += 1; name = f'{pi + 1:03d}-{k:02d}.webp'
            im.save(outdir / name, 'WEBP', quality=74, method=6)
            L.append({'f': name, 'x': round(r.x0 / W * 100, 1), 'y': round(r.y0 / H * 100, 1), 'w': round(r.width / W * 100, 1), 'h': round(r.height / H * 100, 1)})
        info[f'{pi + 1:03d}'] = L
    json.dump(info, open(outdir / 'vi-tri.json', 'w'), indent=0)
    return sum(len(v) for v in info.values())


def ve_trang(pdf, outdir):
    """Ảnh nhỏ từng trang (560px) để xem khi soạn."""
    outdir.mkdir(parents=True, exist_ok=True)
    d = pymupdf.open(pdf)
    for i, p in enumerate(d):
        pix = p.get_pixmap(matrix=pymupdf.Matrix(560 / p.rect.width, 560 / p.rect.width), alpha=False)
        Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB').save(outdir / f'{i + 1:03d}.jpg', 'JPEG', quality=80)
    return d.page_count


def ten_am(f):
    """'Test 3/Part 2.wav' -> t3-p2.mp3 ; 'Test 1 Lis P3 4.wav' -> t1-p34.mp3 ; None nếu không đoán được."""
    s = ' '.join([f.parent.name, f.stem])
    t = re.search(r'test\s*0*(\d+)', s, re.I)
    q = re.search(r'(?:part|p)\s*0*(\d)\s*[-_ .]*\s*0*(\d)?\b(?!.*(?:part|p)\s*\d)', f.stem, re.I)
    if not t or not q: return None
    return f't{int(t[1])}-p{q[1]}{q[2] or ""}.mp3'


def doi_am(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-ac', '1', '-ar', '22050', '-b:a', '48k', str(dst)], check=True)


def doc_script_file(f):
    if f.suffix.lower() in ('.md', '.txt'): return f.read_text(encoding='utf-8', errors='replace')
    if f.suffix.lower() == '.docx':
        try:
            import docx
        except ImportError:
            sys.exit('Cần cài python-docx: pip install python-docx')
        out = []
        for para in docx.Document(f).paragraphs:
            t = para.text.strip(); st = (para.style.name or '').lower()
            if not t: continue
            out.append(('# ' if st.startswith('heading') or st == 'title' else '') + t)
        return '\n'.join(out)
    return None


def do_test(pdf):
    """Trang bắt đầu của từng Test: trang có 'Listening' + 'Unit N' + 'Part 1'."""
    d = pymupdf.open(pdf); kq = {}
    for i, p in enumerate(d):
        t = p.get_text()
        m = re.search(r'Unit\s*(\d+)', t)
        if m and 'Listening' in t and re.search(r'Part\s*1\b', t) and int(m[1]) not in kq: kq[int(m[1])] = i + 1
    return kq


def quet(bo, nguon, cap=None, sach=None):
    nguon = Path(nguon); lam = LAM / bo; lam.mkdir(parents=True, exist_ok=True)
    ghi = lam / 'nguon.json'; cu = json.load(open(ghi)) if ghi.exists() else {}
    pdfs = [f for f in nguon.rglob('*.pdf') if 'script' not in f.name.lower()]
    if not pdfs: sys.exit(f'Không thấy file PDF đề trong {nguon}')
    pdf = max(pdfs, key=lambda f: f.stat().st_size)
    dau = f'{pdf.stat().st_size}-{int(pdf.stat().st_mtime)}'
    if cu.get('pdf') != dau or not (lam / 'de.pdf').exists():
        print('Chép PDF:', pdf.name); shutil.copy2(pdf, lam / 'de.pdf')
        print('Tách hình:', tach_hinh(lam / 'de.pdf', lam / 'hinh'), 'hình')
        print('Ảnh trang:', ve_trang(lam / 'de.pdf', lam / 'xem'), 'trang')
        cu['pdf'] = dau
    else: print('PDF không đổi:', pdf.name)
    # audio
    (lam / 'am').mkdir(exist_ok=True); moi = 0; la = []
    for f in sorted(x for x in nguon.rglob('*') if x.suffix.lower() in AM_DUOI):
        n = ten_am(f)
        if not n: la.append(f.relative_to(nguon)); continue
        dst = lam / 'am' / n
        if not dst.exists() or dst.stat().st_mtime < f.stat().st_mtime: doi_am(f, dst); moi += 1
    print('Audio mới đổi:', moi, '· tổng', len(list((lam / 'am').glob('*.mp3'))), 'file')
    if la: print('  Không đoán được Test/Part (đổi tên thành "Test N/Part M"):', *la, sep='\n   ')
    # script đáp án
    sc = [f for f in nguon.parent.rglob('*') if 'script' in f.name.lower() and f.is_file()]
    doc = [f for f in sc if f.suffix.lower() in ('.md', '.txt', '.docx')]
    if doc:
        f = max(doc, key=lambda x: x.stat().st_mtime); (lam / 'script.md').write_text(doc_script_file(f), encoding='utf-8')
        print('Script đáp án:', f.name)
    elif (lam / 'script.md').exists(): print('Script đáp án: dùng bản đã có', lam / 'script.md')
    else:
        print('CHƯA CÓ script đáp án dạng đọc được.' + (' Thấy Google Doc: ' + ', '.join(f.name for f in sc) + ' -> mở Google Doc, Tệp > Tải xuống > .docx, lưu cạnh thư mục đề.' if sc else ''))
    json.dump(cu, open(ghi, 'w'))
    # meta + báo cáo
    meta = GOC / 'soan' / f'{bo}.json'
    if not meta.exists():
        json.dump({'cap': cap or 'starters', 'sach': sach or nguon.name.strip(), 'v': 1}, open(meta, 'w', encoding='utf-8'), ensure_ascii=False)
        print('Tạo', meta.relative_to(GOC))
    T = do_test(lam / 'de.pdf'); am = {p.stem for p in (lam / 'am').glob('*.mp3')}
    print('\nTest | trang | audio | đã soạn')
    for t, tr in sorted(T.items()):
        a = ' '.join(f'P{k}' for k in '1234' if f't{t}-p{k}' in am or any(x.startswith(f't{t}-p{k}') and len(x) > len(f't{t}-p{k}') for x in am))
        da = (GOC / 'soan' / bo / f't{t:02d}.json').exists()
        print(f'{t:>4} | {tr:>5} | {a or "-":<11} | {"có" if da else "CHƯA — cần soạn soan/" + bo + f"/t{t:02d}.json"}')


def xem(bo, trang):
    lam = LAM / bo; (lam / 'luoi').mkdir(exist_ok=True)
    pages = [int(x) for x in trang.split(',')]
    ims = []
    for p in pages:
        im = Image.open(lam / 'xem' / f'{p:03d}.jpg').convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size
        for k in range(10, 100, 10):
            d.line([(W * k / 100, 0), (W * k / 100, H)], fill=(255, 150, 150)); d.line([(0, H * k / 100), (W, H * k / 100)], fill=(255, 150, 150))
            d.text((W * k / 100 + 1, 1), str(k), fill=(220, 0, 0)); d.text((1, H * k / 100 + 1), str(k), fill=(220, 0, 0))
        d.text((W - 40, H - 20), f'p{p}', fill=(0, 0, 255)); ims.append(im)
    c = min(3, len(ims)); r = (len(ims) + c - 1) // c; W, H = ims[0].size
    s = Image.new('RGB', (c * W, r * H), 'white')
    for i, im in enumerate(ims): s.paste(im, (i % c * W, i // c * H))
    s.thumbnail((1680, 2400)); out1 = lam / 'luoi' / f'trang-{pages[0]}.jpg'; s.save(out1, quality=82)
    I = json.load(open(lam / 'hinh' / 'vi-tri.json'))
    cells = [o for p in pages for o in I.get(f'{p:03d}', [])]
    S = 150; cols = 6; rows = max(1, (len(cells) + cols - 1) // cols)
    sheet = Image.new('RGB', (cols * S, rows * (S + 16)), 'white'); dr = ImageDraw.Draw(sheet)
    for i, o in enumerate(cells):
        im = Image.open(lam / 'hinh' / o['f']); im.thumbnail((S - 6, S - 6))
        x, y = i % cols * S, i // cols * (S + 16)
        sheet.paste(im, (x + 3, y + 3)); dr.text((x + 3, y + S), o['f'], fill='red')
    out2 = lam / 'luoi' / f'hinh-{pages[0]}.jpg'; sheet.save(out2, quality=80)
    print(out1); print(out2)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) >= 3 and a[0] == 'quet':
        op = {a[i].lstrip('-'): a[i + 1] for i in range(3, len(a) - 1, 2)}
        quet(a[1], a[2], op.get('cap'), op.get('sach'))
    elif len(a) == 3 and a[0] == 'xem': xem(a[1], a[2])
    else: print(__doc__ or open(__file__, encoding='utf-8').read().split('import')[0])
