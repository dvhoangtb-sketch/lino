# Tách script Global x Cam: bài -> phần -> đoạn lời theo câu (Example, One..Five / 1. ...)
import re, json, sys
SO = {'one':1,'two':2,'three':3,'four':4,'five':5}
def sach(s):
    s = s.replace('\\!', '!').replace('\\.', '.').replace('\\-', '-').replace('\\', '')
    s = re.sub(r'\*\*', '', s)
    return re.sub(r'\s+', ' ', s).strip()
def tach(md):
    tests = {}; t = None; kn = None; part = None
    for raw in md.split('\n'):
        l = raw.strip()
        if not l: continue
        m = re.match(r'^#\s*Test\s*(\d+)', l)
        if m: t = int(m.group(1)); tests[t] = {'nghe': {}, 'doc': {}}; kn = 'nghe'; continue
        if t is None: continue
        if re.match(r'^#\s*(Reading|READING)', l): kn = 'doc'; continue
        if re.match(r'^#\s*Listening', l, re.I): kn = 'nghe'; continue
        m = re.match(r'^#\s*Part\s*(\d)', l)
        if m: part = int(m.group(1)); tests[t][kn][part] = []; continue
        if part is None: continue
        tests[t][kn][part].append(sach(l))
    return tests
def doan(lines):
    """chia lời một phần nghe thành {0: ví dụ, 1..5: câu}"""
    out = {}; cur = 0
    for l in lines:
        k = l.lower().rstrip(':. ').strip()
        m = re.match(r'^(example|examples|one|two|three|four|five|question\s*([1-5]))\b[.:]?\s*(.*)$', k)
        if m and len(l) < 70 and not re.search(r'\b(answer|key)\b', k):
            w = m.group(1)
            cur = 0 if w.startswith('example') else (int(m.group(2)) if m.group(2) else SO[w])
            rest = l[len(m.group(1)):].strip(' .:')
            out.setdefault(cur, [])
            if rest: out[cur].append(rest)
            continue
        if re.match(r'^([1-5])[.)]?$', l): cur = int(l[0]); out.setdefault(cur, []); continue
        if '<!--' in l or re.match(r'^ans(wer)?s?\s*:?\s*$', l.lower()): continue
        m = re.match(r'^([1-5])\s*\.\s*(.+\?)\s*$', l)   # "1. Which girl is Mai?"
        if m: cur = int(m.group(1)); out.setdefault(cur, []).append(m.group(2)); continue
        if re.match(r'^(answer|key|answer key)\b', l.lower()) or re.match(r'^[1-5]\s*\.\s*\S{0,20}$', l): continue
        out.setdefault(cur, []).append(l)
    return out
if __name__ == '__main__':
    T = tach(open(sys.argv[1], encoding='utf-8').read())
    for t, v in T.items():
        for p, L in v['nghe'].items():
            d = doan(L); print(t, 'nghe', p, {k: len(x) for k, x in sorted(d.items())})
        print(t, 'doc', {p: len(L) for p, L in v['doc'].items()})
