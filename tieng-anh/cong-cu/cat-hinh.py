"""Cắt hình trong tài liệu PDF của trung tâm làm tranh cho trang Tiếng Anh. Chạy trong thư mục tieng-anh:

  python cong-cu/cat-hinh.py tach g4 1 60   tách từng ô hình ở trang 1–60 của C:/lkv-cam/g4/de.pdf ra C:/lkv-cam/o/g4/<trang>-<số>.png
  python cong-cu/cat-hinh.py lam            làm mọi hình trong cong-cu/hinh-tai-lieu.txt còn thiếu (thêm --lai để làm lại hết, hoặc ghi tên vài hình để làm lại riêng)

Hình nền trắng: đặt giữa ô vuông trắng bo góc. Hình có cảnh: bỏ viền, cắt bớt bề rộng cho gần vuông, bo góc. Cần: pip install pymupdf opencv-python pillow numpy"""
import os, sys
sys.stdout.reconfigure(encoding="utf8")
import numpy as np
from PIL import Image, ImageDraw

G, C, KT = "C:/lkv-cam", "cong-cu/hinh-tai-lieu.txt", 320


def tach(n, a, b):
    import cv2, pymupdf
    d, K = pymupdf.open(f"{G}/{n}/de.pdf"), 4
    os.makedirs(f"{G}/o/{n}", exist_ok=True)
    for p in range(a - 1, min(b, len(d))):
        pg = d[p]
        if not pg.get_images():
            continue
        pm = pg.get_pixmap(matrix=pymupdf.Matrix(K, K))
        im = np.frombuffer(pm.samples, np.uint8).reshape(pm.height, pm.width, pm.n)[:, :, :3]
        ra, giu = [], []
        for r in (pymupdf.Rect(i["bbox"]) for i in pg.get_image_info()):
            if r.width <= 30 or r.height <= 30 or r.width * r.height > 0.93 * pg.rect.width * pg.rect.height:
                continue
            x0, y0, x1, y1 = [int(v * K) for v in (max(r.x0, 0), max(r.y0, 0), min(r.x1, pg.rect.width), min(r.y1, pg.rect.height))]
            s = im[y0:y1, x0:x1]
            if not s.size:
                continue
            m = ((s.min(2) < 236) | (s.max(2).astype(int) - s.min(2) > 16)).astype(np.uint8)
            m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
            c = [t for t in cv2.connectedComponentsWithStats(m, connectivity=8)[2][1:] if t[2] > 34 * K and t[3] > 30 * K]
            if len(c) <= 1 or any(t[2] * t[3] > 0.7 * s.shape[0] * s.shape[1] for t in c):
                ra.append((x0, y0, x1, y1))
            else:
                ra += [(x0 + t[0], y0 + t[1], x0 + t[0] + t[2], y0 + t[1] + t[3]) for t in c]
        for t in sorted(set(ra), key=lambda t: (round(t[1] / 60), t[0])):
            if not any(all(abs(t[i] - u[i]) < 12 for i in range(4)) for u in giu):
                giu.append(t)
        for i, (x0, y0, x1, y1) in enumerate(giu):
            cv2.imwrite(f"{G}/o/{n}/{p + 1:03d}-{i:02d}.png", im[y0:y1, x0:x1, ::-1])


def net(im):
    """Hình gốc trong PDF nhỏ thì lúc vẽ ra bị ô vuông (mỗi điểm lặp lại nhiều lần): đưa về cỡ gốc rồi phóng mượt."""
    a, n = np.asarray(im).astype(int), []
    for t in (a, a.transpose(1, 0, 2)):  # đếm số cột, số hàng thật sự khác cột, hàng bên cạnh
        n.append(1 + int(np.sum(np.abs(np.diff(t, axis=1)).max((0, 2)) > 24)))
    if n[0] < 40 or n[1] < 40 or im.width / n[0] < 1.6 or im.height / n[1] < 1.6:
        return im
    return im.resize((n[0], n[1]), Image.BOX).resize(im.size, Image.LANCZOS)


def lam(nguon, vung=None, trang=False):
    b, t = nguon.split("/")
    f = f"{G}/g3/hinh/{t}.webp" if b == "g3" else f"{G}/o/g{b[1]}/{t}.png"
    im = Image.open(f).convert("RGBA")
    im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB")
    if vung:
        w, h = im.size
        im = im.crop((int(vung[0] * w), int(vung[1] * h), int(vung[2] * w), int(vung[3] * h)))
    if b != "g3":
        im = net(im)
    a = np.asarray(im).astype(int)
    # bỏ viền đen mỏng quanh hình (nếu có)
    for _ in range(14):
        h, w = a.shape[:2]
        toi = [np.mean(x.max(-1) < 110) > 0.6 for x in (a[0], a[-1], a[:, 0], a[:, -1])]
        if not any(toi):
            break
        a = a[2 * toi[0]:h - 2 * toi[1], 2 * toi[2]:w - 2 * toi[3]]
    im = Image.fromarray(a.astype(np.uint8))
    vien = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    if trang or np.mean(vien.min(1) > 240) > 0.72:  # nền trắng
        d = np.where(a.min(2) < 238)
        im = im.crop((d[1].min(), d[0].min(), d[1].max() + 1, d[0].max() + 1))
        im.thumbnail((int(KT * 0.9), int(KT * 0.9)), Image.LANCZOS)
        if max(im.size) < KT * 0.9:
            k = KT * 0.9 / max(im.size)
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        o = Image.new("RGB", (KT, KT), "white")
        o.paste(im, ((KT - im.width) // 2, (KT - im.height) // 2))
    else:
        w, h = im.size
        v = int(min(w, h) * 0.012)
        im = im.crop((v, v, w - v, h - v))
        w, h = im.size
        if w > h * 1.18:
            m = int(h * 1.18); im = im.crop(((w - m) // 2, 0, (w - m) // 2 + m, h))
        elif h > w * 1.18:
            m = int(w * 1.18); im = im.crop((0, (h - m) // 2, w, (h - m) // 2 + m))
        k = KT / max(im.size)
        o = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    M = Image.new("L", (o.width * 4, o.height * 4), 0)
    ImageDraw.Draw(M).rounded_rectangle((0, 0, o.width * 4 - 1, o.height * 4 - 1), 112, fill=255)
    o.putalpha(M.resize(o.size, Image.LANCZOS))
    ra = Image.new("RGBA", (KT, KT), (0, 0, 0, 0))
    ra.paste(o, ((KT - o.width) // 2, (KT - o.height) // 2))
    return ra


def mot(v):
    ten, nguon, vung, trang = v
    try:
        lam(nguon, vung, trang).save(f"img/i/cam-{ten}.webp", quality=80, method=6)
    except Exception as e:
        return f"HỎNG {ten} {nguon} {e}"


if __name__ == "__main__":
    if sys.argv[1:2] == ["tach"]:
        tach(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
    elif sys.argv[1:2] == ["lam"]:
        viec = []
        for d in open(C, encoding="utf8"):
            d = d.strip()
            if not d or d[0] == "#":
                continue
            ten, nguon, *v = d.split("|")
            if (sys.argv[2:] and ten not in sys.argv[2:] and "--lai" not in sys.argv) or (not sys.argv[2:] and os.path.exists(f"img/i/cam-{ten}.webp")):
                continue
            viec.append((ten, nguon, [float(x) for x in v[0].split(",")] if v and v[0] else None, "trang" in v[1:]))
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(max(1, (os.cpu_count() or 4) // 2)) as p:
            loi = [x for x in p.map(mot, viec, chunksize=4) if x]
        print("Đã làm", len(viec) - len(loi), "hình", *loi, sep="\n")
    else:
        print(__doc__)
