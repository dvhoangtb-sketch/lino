"""Tạo tiếng đọc Anh-Anh cho mọi từ, câu trong js/lop*.js rồi lưu vào am/<giọng>/<tên>.mp3.

  python cong-cu/lam-giong-doc.py            tạo những file còn thiếu
  python cong-cu/lam-giong-doc.py --nghe     cho máy nghe lại toàn bộ, in ra file nghe không giống chữ
  python cong-cu/lam-giong-doc.py --xoa-thua xoá file không còn dùng

Chạy trong thư mục tieng-anh. Cần: pip install edge-tts numpy faster-whisper, và ffmpeg, node.
Giọng: en-GB-HollieNeural (nữ), en-GB-OliverNeural (nam) của Microsoft."""
import asyncio, json, os, random, re, subprocess, sys, time
import numpy as np

NU, NAM = "en-GB-HollieNeural", "en-GB-OliverNeural"
# giọng: (tên giọng, tốc độ, cao độ)
GIONG = {
    "co": (NU, "-12%", "+0Hz"), "mia": (NU, "-6%", "+14Hz"), "lino": (NU, "-4%", "+42Hz"), "me": (NU, "-8%", "-14Hz"),
    "nam": (NAM, "-6%", "+22Hz"), "tom": (NAM, "-6%", "+8Hz"), "thay": (NAM, "-8%", "-8Hz"),
}
# chữ viết khác với cách máy cần nhìn để đọc đúng
DOC = json.load(open("cong-cu/cach-doc.json", encoding="utf8")) if os.path.exists("cong-cu/cach-doc.json") else {}
# những file cần tốc độ, cao độ riêng: {"giọng/tên": [chữ, tốc độ, cao độ]}
# thêm "cau" ở cuối: từ rất ngắn, đọc trong câu "The word is: …" cho rõ rồi cắt lấy từ đó; thêm "nam" thì dùng giọng nam
RIENG = json.load(open("cong-cu/cach-doc-rieng.json", encoding="utf8")) if os.path.exists("cong-cu/cach-doc-rieng.json") else {}
SR = 24000


def danh_sach():
    r = subprocess.run(["node", "cong-cu/danh-sach-cau.js"], capture_output=True, text=True, encoding="utf8")
    if r.returncode:
        sys.exit(r.stderr)
    return json.loads(r.stdout)


def duong(g, ten):
    return f"am/{g}/{ten}.mp3"


def cat_gon(mp3):
    """Bỏ khoảng lặng hai đầu, chỉnh cho mọi file to bằng nhau."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"], input=mp3, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    if len(x) < SR * 0.1:
        raise ValueError("file rỗng")
    k = int(SR * 0.01)
    e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, "same"))
    ro = np.where(e > max(e.max() * 0.012, 0.0012))[0]
    a, b = max(0, ro[0] - int(SR * 0.05)), min(len(x), ro[-1] + int(SR * 0.14))
    x, e = x[a:b], e[a:b]
    rms = np.sqrt(np.mean(x[e > e.max() * 0.15] ** 2))
    x *= min(0.125 / rms, 0.92 / np.abs(x).max())
    n = int(SR * 0.012)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "48k", "-f", "mp3", "pipe:1"], input=x.astype(np.float32).tobytes(), capture_output=True).stdout


async def doc(chu, v, rate, pitch, cau=False):
    """Gọi giọng đọc. cau=True: trả về (cả câu, riêng từ)."""
    import edge_tts
    buf, moc = b"", []
    async for c in edge_tts.Communicate(f"The word is: {chu}." if cau else chu, v, rate=rate, pitch=pitch, boundary="WordBoundary").stream():
        if c["type"] == "audio":
            buf += c["data"]
        elif c["type"] == "WordBoundary":
            moc.append(c["offset"] / 1e7)
    if not cau:
        return buf
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"], input=buf, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same"))
    # chỗ im nhất quanh lúc bắt đầu từ: điểm cắt không lẹm chữ
    a, b = int((moc[3] - 0.25) * SR), int((moc[3] + 0.04) * SR)
    cat = a + int(np.argmin(e[a:b]))
    wav = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-f", "wav", "pipe:1"], input=x[cat:].tobytes(), capture_output=True).stdout
    return buf, wav


async def tao(ds):
    chan, xong, hong = asyncio.Semaphore(6), 0, []

    async def mot(g, ten, t):
        nonlocal xong
        v, rate, pitch = GIONG[g]
        cau = []
        chu = DOC.get(t, t.replace("Viet Nam", "Vietnam"))
        if f"{g}/{ten}" in RIENG:
            chu, rate, pitch, *cau = RIENG[f"{g}/{ten}"]
            v = NAM if "nam" in cau else v
            cau = "cau" in cau
        async with chan:
            for lan in range(5):
                try:
                    buf = await doc(chu, v, rate, pitch, bool(cau))
                    buf = buf[1] if cau else buf
                    out = await asyncio.to_thread(cat_gon, buf)
                    os.makedirs(f"am/{g}", exist_ok=True)
                    with open(duong(g, ten), "wb") as f:
                        f.write(out)
                    xong += 1
                    if xong % 100 == 0:
                        print(f"{xong}/{len(ds)}", flush=True)
                    return
                except Exception as e:
                    loi = e
                    await asyncio.sleep(1.5 * (lan + 1))
            hong.append((t, str(loi)))

    await asyncio.gather(*(mot(*d) for d in ds))
    print(f"Đã tạo {xong} file, hỏng {len(hong)}")
    for h in hong:
        print("HỎNG", h)


UN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def so(n):
    if n < 20:
        return UN[n]
    if n < 100:
        return TEN[n // 10] + (" " + UN[n % 10] if n % 10 else "")
    if n < 1000:
        return UN[n // 100] + " hundred" + (" and " + so(n % 100) if n % 100 else "")
    return so(n // 1000) + " thousand" + (" " + so(n % 1000) if n % 1000 else "")


def chuan(s):
    s = s.lower().replace("’", "'")
    s = re.sub(r"(\d),(?=\d{3})", r"\1", s)
    s = re.sub(r"(\d):00", r"\1 o'clock", s)
    s = re.sub(r"\d+", lambda m: " " + so(int(m.group())) + " " if int(m.group()) < 10 ** 6 else m.group(), s)
    s = re.sub(r"[^a-z0-9]+", "", s.replace("'", ""))
    return s


def nghe(ds):
    from faster_whisper import WhisperModel
    m = WhisperModel(os.environ.get("WHISPER", "small.en"), device="cpu", compute_type="int8", cpu_threads=int(os.environ.get("LUONG", 8)))
    sai, rieng, nhom, dai = [], [], [[]], 0.0

    def am(p):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1"], capture_output=True).stdout
        return np.frombuffer(raw, dtype=np.float32)

    def bat(x, tia=5):
        seg, _ = m.transcribe(x, language="en", beam_size=tia, condition_on_previous_text=False, without_timestamps=True)
        return " ".join(s.text.strip() for s in seg)

    # máy tốn công như nhau cho mọi đoạn dưới 30 giây: ghép 26 giây nghe một lượt, file nào không khớp thì nghe riêng cho kỹ.
    # Từ ngắn nghe trước và trộn lẫn chủ đề, để máy không đoán được từ nhờ các từ đứng cạnh.
    tu, cau = [d for d in ds if len(d[2].split()) < 4], [d for d in ds if len(d[2].split()) >= 4]
    random.Random(7).shuffle(tu)
    for d in tu + cau:
        p = duong(d[0], d[1])
        if not os.path.exists(p):
            sai.append([*d, "THIẾU FILE"])
        else:
            x = am(p)
            if dai + len(x) / 16000 + 0.7 > 26:
                nhom.append([])
                dai = 0.0
            nhom[-1].append((d, x))
            dai += len(x) / 16000 + 0.7
    print(f"{len(tu)} từ, {len(cau)} câu ghép thành {len(nhom)} đoạn", flush=True)
    for i, n in enumerate(nhom):
        if not n:
            continue
        r = chuan(bat(np.concatenate([np.concatenate([x, np.zeros(11200, np.float32)]) for _, x in n]), 1))
        for d, _ in n:
            k = r.find(chuan(d[2]))
            if k < 0:
                rieng.append(d)
            else:
                r = r[k + len(chuan(d[2])):]
        if i % 5 == 4:
            print(f"đoạn {i + 1}/{len(nhom)}, cần nghe riêng {len(rieng)}", flush=True)
    for i, (g, ten, t) in enumerate(rieng):
        r = bat(am(duong(g, ten)))
        if chuan(r) != chuan(t):
            sai.append([g, ten, t, r])
        if i % 50 == 49:
            print(f"đã nghe riêng {i + 1}/{len(rieng)}, khác chữ {len(sai)}", flush=True)
    json.dump(sai, open(os.environ.get("RA", "nghe-lai.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(f"Nghe {len(ds)} file, {len(sai)} file máy nghe khác chữ:")
    for s in sai:
        print(" | ".join(s))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    ds = danh_sach()
    if "--nghe" in sys.argv:
        # thêm --moi 60: chỉ nghe file tạo trong 60 phút gần đây
        if "--moi" in sys.argv:
            moc = time.time() - 60 * float(sys.argv[sys.argv.index("--moi") + 1])
            ds = [d for d in ds if os.path.exists(duong(d[0], d[1])) and os.path.getmtime(duong(d[0], d[1])) > moc]
        # thêm --phan 1/3: chỉ nghe phần 1 trong 3 phần, để chạy nhiều phần cùng lúc (đặt RA=… khác nhau và LUONG=3)
        if "--phan" in sys.argv:
            i, n = map(int, sys.argv[sys.argv.index("--phan") + 1].split("/"))
            ds = ds[i - 1::n]
        nghe(ds)
    elif "--xoa-thua" in sys.argv:
        giu = {duong(g, t) for g, t, _ in ds}
        for d, _, fs in os.walk("am"):
            for f in fs:
                p = f"{d}/{f}".replace("\\", "/")
                if p not in giu:
                    os.remove(p)
                    print("xoá", p)
    else:
        thieu = [d for d in ds if not os.path.exists(duong(d[0], d[1]))]
        print(f"Cần {len(ds)} file, còn thiếu {len(thieu)}", flush=True)
        asyncio.run(tao(thieu))
