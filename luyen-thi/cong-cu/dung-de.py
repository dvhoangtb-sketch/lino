"""Dựng đề luyện thi Cambridge cho trang /luyen-thi/ từ file soạn (cong-cu/soan/<bo>.json + soan/<bo>/tNN.json).

  python luyen-thi/cong-cu/dung-de.py g3

Cần sẵn (do cap-nhat-de.py tạo trong thư mục làm việc, mặc định C:/lkv-cam/<bo>/):
  hinh/   hình tách từ PDF (NNN-KK.webp, NNN = số trang) + vi-tri.json
  am/     tiếng nghe đã đổi sang mp3 (tN-pM.mp3, phần 3 chia câu: tN-p31.mp3 ...)
  script.md  lời bài nghe + đáp án (xuất từ Google Docs "... Script"), nếu có
Ra: luyen-thi/de/<bo>-tN.json, luyen-thi/de/<bo>/h/*.webp, luyen-thi/de/<bo>/am/*.mp3, luyen-thi/de/danh-sach.js
"""
import json, os, re, shutil, sys

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # .../luyen-thi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doc_script import tach, doan  # noqa: E402

AB = 'ABCDEFGH'
HINH = re.compile(r'^\d{3}[-@]')


VIET = re.compile('[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]', re.I)
def gop_loi(L):  # "F" / "Mch" đứng riêng một dòng thì ghép vào câu sau: "F: ..."
    out = []
    for x in L:
        x = re.sub(r'^-\s+', '', x)
        if out and re.fullmatch(r'[A-Z][A-Za-z]{0,3}:?', out[-1]): out[-1] = out[-1].rstrip(':') + ': ' + x
        else: out.append(x)
    return out
def bo_loi(x):  # giữ dòng lời thoại, bỏ dòng đáp án / ghi chú tiếng Việt / dòng chỉ có số
    t = x.strip().lower()
    return bool(t) and not re.match(r'^(answer|key|ans\b|<!--|\d+\.\s*\S{1,12}$|[a-c]$)', t) and not VIET.search(t)

def main(bo, lam=None):
    lam = lam or f"{os.environ.get('LT_LAM', 'C:/lkv-cam')}/{bo}"
    soan = json.load(open(os.path.join(GOC, 'cong-cu', 'soan', bo + '.json'), encoding='utf-8'))
    th = os.path.join(GOC, 'cong-cu', 'soan', bo)  # mỗi đề một file tNN.json
    soan['de'] = [json.load(open(os.path.join(th, x), encoding='utf-8')) for x in sorted(os.listdir(th)) if x.endswith('.json')]
    vt = json.load(open(os.path.join(lam, 'hinh', 'vi-tri.json')))
    sc = tach(open(os.path.join(lam, 'script.md'), encoding='utf-8').read()) if os.path.exists(os.path.join(lam, 'script.md')) else {}
    ra = os.path.join(GOC, 'de', bo); os.makedirs(ra + '/h', exist_ok=True); os.makedirs(ra + '/am', exist_ok=True)
    dung = set()

    def h(ten):  # 'NNN-KK' -> 'h/NNN-KK.webp' và chép file; 'NNN@x,y,w,h' -> cắt vùng đó (% trang) từ PDF
        if not ten: return None
        if '@' in ten:
            return cat(ten)
        ten = ten if ten.endswith('.webp') else ten + '.webp'
        src = os.path.join(lam, 'hinh', ten)
        if not os.path.exists(src): raise SystemExit(f'Không có hình {ten}')
        shutil.copyfile(src, os.path.join(ra, 'h', ten)); dung.add('h/' + ten); return 'h/' + ten

    def cat(ten):
        import pymupdf
        from PIL import Image
        tr, vung = ten.split('@'); x, y, w, hh = [float(v) for v in vung.split(',')]
        ten2 = f"{int(tr):03d}-c{__import__("zlib").crc32(vung.encode()) % 100000:05d}.webp"; out = os.path.join(ra, 'h', ten2)
        if not os.path.exists(out):
            p = pdf()[int(tr) - 1]; W, H = p.rect.width, p.rect.height
            r = pymupdf.Rect(x / 100 * W, y / 100 * H, (x + w) / 100 * W, (y + hh) / 100 * H)
            z = min(3, 1000 / max(r.width, r.height)); pix = p.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=r, alpha=False)
            Image.frombytes('RGB', (pix.width, pix.height), pix.samples).save(out, 'WEBP', quality=74, method=6)
        dung.add('h/' + ten2); return 'h/' + ten2

    _pdf = []
    def pdf():
        import pymupdf
        if not _pdf: _pdf.append(pymupdf.open(os.path.join(lam, 'de.pdf')))
        return _pdf[0]

    def am(ten):
        if not ten: return None
        src = os.path.join(lam, 'am', ten)
        if not os.path.exists(src): raise SystemExit(f'Không có tiếng {ten}')
        shutil.copyfile(src, os.path.join(ra, 'am', ten)); dung.add('am/' + ten); return 'am/' + ten

    def hinh_trang(trang):  # các hình theo thứ tự trên những trang này
        out = []
        for t in str(trang).split(','):
            out += [o['f'][:-5] for o in vt[f'{int(t):03d}']]
        return out

    ds = []
    for de in soan['de']:
        t = de['t']; S = sc.get(t, {'nghe': {}, 'doc': {}})
        kn = {}
        for k in ('nghe', 'doc'):
            P = []
            for so, pt in enumerate(de.get(k, []), 1):
                pt = dict(pt); so = pt.pop('so', so)
                loi = doan(S['nghe'].get(so, [])) if k == 'nghe' else {}
                o = {'so': so, 'kieu': pt['kieu'], 'de': pt.get('de') or DE[k].get(pt['kieu'], ''), 'vi': pt.get('vi', VI[k].get(pt['kieu'], ''))}
                if k == 'nghe':
                    if pt.get('am'): o['am'] = am(pt['am'])
                    elif S['nghe'].get(so) and not pt.get('am_cau'): o['loi'] = gop_loi([x for x in S['nghe'][so] if bo_loi(x)])
                if pt.get('dau'): o['dau'] = pt['dau']  # số thứ tự câu đầu tiên của phần (đề đánh số liền, bài nghe đọc "Number 5")
                if pt.get('thang'): o['thang'] = pt['thang']  # điểm của phần (đề học kỳ, thang 10)
                K = pt['kieu']
                if K == 'noi':
                    o.update(anh=h(pt['anh']), ten=pt['ten'], diem=pt['diem'])
                    if pt.get('vd'): o['vd'] = {'ten': pt['vd'][0], 'diem': pt['vd'][1]}
                    o['cau'] = [{'ten': c[0], 'dap': c[1]} for c in pt['cau']]
                elif K == 'to':
                    o.update(anh=h(pt['anh']), diem=pt['diem'], mau=pt.get('mau', ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown']))
                    if pt.get('vd'): o['vd'] = {'diem': pt['vd'][0], 'mau': pt['vd'][1]}
                    o['cau'] = [{'diem': c[0], 'dap': c[1], 'hoi': c[2] if len(c) > 2 else ''} for c in pt['cau']]
                elif K == 'viet':
                    if pt.get('anh'): o['anh'] = h(pt['anh'])
                    if pt.get('vd'): o['vd'] = [{'hoi': v[0], 'dap': v[1], **({'truoc': v[2]} if len(v) > 2 else {})} for v in pt['vd']]
                    o['cau'] = []
                    for c in pt['cau']:
                        c = c if isinstance(c, dict) else {'hoi': c[0], 'dap': c[1]}
                        q = {'hoi': c.get('hoi', ''), 'dap': c['dap'] if isinstance(c['dap'], list) else [c['dap']]}
                        for x in ('truoc', 'sau', 'giai', 'chu', 'goi'):
                            if c.get(x): q[x] = c[x]
                        if c.get('anh'): q['anh'] = h(c['anh'])
                        if pt.get('tu'): q['kieuTu'] = 1  # điền từ vào câu (không phải trả lời câu hỏi)
                        o['cau'].append(q)
                elif K == 'chon':
                    for x in ('van', 'khac'):  # van: đoạn văn đọc hiểu; khac: chọn từ khác nhóm
                        if pt.get(x): o[x] = pt[x]
                    if pt.get('anh'): o['anh'] = h(pt['anh'])
                    if 'hinh' in pt:  # tranh A/B/C: lấy lần lượt 3 hình một câu trên các trang đã cho
                        L = hinh_trang(pt['hinh']); n = pt.get('so_chon', 3)
                        if pt.get('bo_hinh'): L = [x for x in L if x not in pt['bo_hinh']]
                        nhom = [L[i:i + n] for i in range(0, len(L), n)]
                        cau = pt['cau']; dap = pt['dap']; co_vd = 'vd' in pt
                        if len(nhom) != len(cau) + co_vd: raise SystemExit(f'Đề {t} {k} phần {so}: {len(L)} hình, không chia đủ {len(cau) + co_vd} câu')
                        if co_vd: o['vd'] = {'hoi': pt['vd'][0], 'chon': [h(x) for x in nhom[0]], 'dap': AB.index(pt['vd'][1])}
                        o['cau'] = [{'hoi': q, 'chon': [h(x) for x in g], 'dap': AB.index(d)} for q, g, d in zip(cau, nhom[co_vd:], dap)]
                    else:
                        chon = pt.get('chon')
                        if pt.get('vd'):
                            v = pt['vd']; vc = v[2] if len(v) > 2 and v[2] else chon
                            o['vd'] = {'hoi': v[0], 'chon': [h(x) if HINH.match(x) else x for x in vc], 'dap': vc.index(v[1]) if v[1] in vc else AB.index(v[1])}
                            if len(v) > 3: o['vd']['anh'] = h(v[3])
                        o['cau'] = []
                        for c in pt['cau']:
                            c = c if isinstance(c, dict) else {'hoi': c[0], 'dap': c[1]}
                            ch = c.get('chon', chon)
                            dap = ch.index(c['dap']) if c['dap'] in ch else AB.index(c['dap'])
                            q = {'hoi': c.get('hoi', ''), 'chon': [h(x) if HINH.match(x) else x for x in ch], 'dap': dap}
                            if c.get('anh'): q['anh'] = h(c['anh'])
                            if c.get('giai'): q['giai'] = c['giai']
                            o['cau'].append(q)
                    for i, c in enumerate(o['cau']):  # phần 3 có file nghe riêng từng câu
                        if pt.get('am_cau'): c['am'] = am(pt['am_cau'].replace('#', str(i + 1)))
                elif K == 'xep':
                    if pt.get('vd'): o['vd'] = {'anh': h(pt['vd'][0]), 'dap': pt['vd'][1]}
                    o['cau'] = [{'anh': h(c[0]), 'chu': c[1], 'dap': c[2], 'giai': c[3] if len(c) > 3 else ''} for c in pt['cau']]
                elif K == 'ghep':  # ghép câu với tranh A–E
                    if pt.get('the'): o['the'] = pt['the']  # ghép với thẻ chữ thay cho tranh
                    else: o['hinh'] = {a: h(x) for a, x in pt['hinh'].items()}
                    if pt.get('vd'): o['vd'] = {'hoi': pt['vd'][0], 'dap': pt['vd'][1]}
                    o['cau'] = [{'hoi': c[0], 'dap': c[1], **({'anh': h(c[2])} if len(c) > 2 else {})} for c in pt['cau']]
                    for c in o['cau']:
                        if c['dap'] not in (pt.get('the') or pt['hinh']): raise SystemExit(f'Đề {t}: không có thẻ {c["dap"]}')
                elif K == 'cau':  # xếp thẻ từ thành câu: {tu: [...], dap: [...], dapLai, anh, giai}
                    if pt.get('vd'): o['vd'] = pt['vd']
                    o['cau'] = []
                    khu = lambda w: sorted(re.sub(r"[^a-z0-9' ]+", ' ', w.lower().replace('’', "'")).split())
                    for c in pt['cau']:
                        q = {'tu': c['tu'], 'dap': [c['dap']] if isinstance(c['dap'], str) else c['dap']}
                        for d in q['dap']:
                            if khu(d) != khu(' '.join(c['tu'])): raise SystemExit(f'Đề {t}: thẻ từ không xếp được thành "{d}"')
                        for x in ('dapLai', 'giai'):
                            if c.get(x): q[x] = c[x]
                        if c.get('anh'): q['anh'] = h(c['anh'])
                        o['cau'].append(q)
                elif K == 'chu':  # điền chữ cái còn thiếu: [hình, "_ail", "s", nghĩa]
                    if pt.get('vd'): o['vd'] = {'anh': h(pt['vd'][0]), 'tu': pt['vd'][1], 'dap': pt['vd'][2]}
                    o['cau'] = []
                    for c in pt['cau']:
                        if c[1].count('_') != 1: raise SystemExit(f'Đề {t}: "{c[1]}" phải có đúng một dấu _')
                        o['cau'].append({'anh': h(c[0]), 'tu': c[1], 'dap': [c[2]], 'giai': f"{c[1].replace('_', c[2])}: {c[3]}."})
                elif K == 'dien':
                    o.update(doan=pt['doan'], vd=pt.get('vd', ''), hop=[{'t': w if isinstance(w, str) else w[0], **({'anh': h(w[1])} if not isinstance(w, str) and len(w) > 1 and w[1] else {})} for w in pt['hop']])
                    if pt.get('tieu'): o['tieu'] = pt['tieu']
                    o['cau'] = [{'dap': c if isinstance(c, list) else [c]} for c in pt['cau']]
                    for i, c in enumerate(o['cau']):  # anh_cho: tranh cạnh chỗ trống; goi: gợi ý chữ đầu
                        if pt.get('anh_cho', {}).get(str(i + 1)): c['anh'] = h(pt['anh_cho'][str(i + 1)])
                        if pt.get('goi', {}).get(str(i + 1)): c['goi'] = pt['goi'][str(i + 1)]
                if k == 'nghe':  # gắn lời bài nghe vào từng câu để chữa bài
                    for i, c in enumerate(o['cau']):
                        L = pt.get('loi', {}).get(str(i + 1)) or (loi.get(pt['loi_tu'][i]) if pt.get('loi_tu') else loi.get(i + 1))
                        if L: c['loi'] = gop_loi([x for x in L if bo_loi(x)])[:12]
                else:
                    for i, c in enumerate(o['cau']):
                        g = pt.get('giai', {}).get(str(i + 1))
                        if g: c['giai'] = g
                P.append(o)
            if P: kn[k] = P
        if de.get('noi'):  # phần Nói: tiếng đọc do lam-giong-noi.py tạo sẵn (tT-noi-P-Ih.mp3 câu hỏi, ...m.mp3 câu mẫu)
            kn['noi'] = []
            for p, pt in enumerate(de['noi'], 1):
                o = {'so': p, 'kieu': pt['kieu'], 'de': pt['de'], 'cau': []}
                if pt.get('anh'): o['anh'] = h(pt['anh'])
                for i, c in enumerate(pt['cau'], 1):
                    q = {'hoi': c[0], 'am': am(f't{t}-noi-{p}-{i}h.mp3')}
                    if len(c) > 1: q.update(mau=c[1], vi=c[2], amMau=am(f't{t}-noi-{p}-{i}m.mp3'))
                    o['cau'].append(q)
                kn['noi'].append(o)
        id_ = f'{bo}-t{t}'; ten = de.get('ten') or f"{soan.get('ten', 'Test')} {t}"  # đề có tên riêng thì ghi "ten" trong tNN.json
        json.dump({'id': id_, 'cap': soan['cap'], 'sach': soan['sach'], 'ten': ten, 'chu': de.get('chu', ''), 'kn': kn},
                  open(os.path.join(GOC, 'de', id_ + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        ds.append({'id': id_, 'thu': bo, 'cap': soan['cap'], 'sach': soan['sach'], 'ten': ten, 'chu': de.get('chu', ''), 'v': soan.get('v', 1)})
    # xoá hình, tiếng không còn dùng
    for sub in ('h', 'am'):
        for x in os.listdir(os.path.join(ra, sub)):
            if f'{sub}/{x}' not in dung: os.remove(os.path.join(ra, sub, x))
    # danh sách chung: giữ đề của các bộ khác
    p = os.path.join(GOC, 'de', 'danh-sach.js'); cu = []
    if os.path.exists(p):
        m = re.search(r'=\s*(\[.*\]);', open(p, encoding='utf-8').read(), re.S)
        cu = [d for d in json.loads(m.group(1)) if d['thu'] != bo] if m else []
    tat = sorted(cu + ds, key=lambda d: (['starters', 'movers', 'flyers', 'lop1', 'lop2', 'lop3', 'lop4', 'lop5'].index(d['cap']), d['thu'], int(d['id'].rsplit('-t', 1)[1])))
    open(p, 'w', encoding='utf-8').write('/* Danh sách đề luyện thi, do cong-cu/dung-de.py tạo. */\nwindow.LT_DS = ' + json.dumps(tat, ensure_ascii=False, indent=0) + ';\n')
    print('xong', len(ds), 'đề,', len(dung), 'file')


DE = {
    'nghe': {'noi': 'Listen and draw lines. There is one example.', 'viet': 'Read the question. Listen and write a name or a number. There are two examples.',
             'chon': 'Listen and tick (✔) the box. There is one example.', 'to': 'Listen and colour. There is one example.'},
    'doc': {'chon': 'Look and read. Put a tick (✔) or a cross (✘) in the box. There are two examples.', 'viet': 'Look at the pictures and read the questions. Write one-word answers.',
            'xep': 'Look at the pictures. Look at the letters. Write the words.', 'dien': 'Read this. Choose a word from the box. Write the correct word next to numbers 1–5. There is one example.'},
}
VI = {
    'nghe': {'noi': 'Nghe rồi nối tên với đúng người trong tranh.', 'viet': 'Đọc câu hỏi, nghe rồi viết tên hoặc số.', 'chon': 'Nghe rồi chọn tranh đúng.', 'to': 'Nghe rồi tô màu đúng đồ vật.'},
    'doc': {'chon': 'Nhìn tranh, đọc câu. Đúng thì chọn ✔, sai thì chọn ✘.', 'viet': 'Nhìn tranh, đọc câu hỏi rồi trả lời bằng một từ.', 'xep': 'Nhìn tranh và các chữ cái, xếp thành từ đúng.', 'dien': 'Đọc đoạn văn, chọn từ trong khung để điền vào chỗ trống.'},
}

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
