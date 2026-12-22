"""Tạo tiếng đọc Anh-Anh cho phần Nói của đề học kỳ (khoá "noi" trong soan/<bo>/tNN.json).
  python -X utf8 luyen-thi/cong-cu/lam-giong-noi.py hk5         tạo file còn thiếu, cho máy nghe lại và in câu nghe khác chữ
Ra: C:/lkv-cam/<bo>/am/tT-noi-P-Ih.mp3 (câu hỏi hoặc câu đọc to), ...m.mp3 (câu mẫu). Giọng như trang Tiếng Anh (en-GB)."""
import asyncio, json, os, re, subprocess, sys
import numpy as np
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(GOC + '/tieng-anh')
import importlib.util
sp = importlib.util.spec_from_file_location('gd', 'cong-cu/lam-giong-doc.py'); gd = importlib.util.module_from_spec(sp); sp.loader.exec_module(gd)
bo = sys.argv[1]; ra = f"{os.environ.get('LT_LAM', 'C:/lkv-cam')}/{bo}/am"; os.makedirs(ra, exist_ok=True); V = []
th = f'{GOC}/luyen-thi/cong-cu/soan/{bo}'
for x in sorted(os.listdir(th)):
    d = json.load(open(f'{th}/{x}', encoding='utf-8'))
    for p, pt in enumerate(d.get('noi', []), 1):
        for i, c in enumerate(pt['cau'], 1):
            V.append((f"t{d['t']}-noi-{p}-{i}h", c[0], gd.NAM if pt['kieu'] != 'doc' else gd.NU))
            if len(c) > 1: V.append((f"t{d['t']}-noi-{p}-{i}m", c[1], gd.NU))
CHAM = {'How was the trip?', 'Where were they?'}  # câu ngắn nối âm, đọc chậm hơn cho rõ
async def tao():
    import edge_tts
    sem = asyncio.Semaphore(4)
    async def mot(ten, chu, g):
        f = f'{ra}/{ten}.mp3'
        if os.path.exists(f): return
        async with sem:
            for lan in range(4):
                try:
                    b = b''
                    async for c in edge_tts.Communicate(chu, g, rate='-28%' if chu in CHAM else '-10%').stream():
                        if c['type'] == 'audio': b += c['data']
                    r = gd.cat_gon(b); r = r if isinstance(r, bytes) else r.stdout; open(f, 'wb').write(r); return
                except Exception as e: loi = e; await asyncio.sleep(2)
            sys.exit(f'{ten}: {loi}')
    await asyncio.gather(*[mot(*v) for v in V])
asyncio.run(tao()); print(len(V), 'file tiếng')
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=6); k = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
CHI = set(sys.argv[2:])  # thêm tên file ở cuối lệnh: chỉ nghe lại những file đó
for ten, chu, _ in V:
    if CHI and ten not in CHI: continue
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ra}/{ten}.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    s = ' '.join(y.text.strip() for y in m.transcribe(x, language='en', beam_size=3)[0])
    if k(s) != k(chu): print(ten, '|', chu, '|', s, flush=True)
