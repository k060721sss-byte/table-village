"""모형 → assets/models.bin.   python export.py [models|models2]   (bpy 가 깔린 파이썬으로)
models2 는 34단계부터 받는 모형 묶음이다.
형식: gzip( u32 머리말 길이, JSON 머리말, 채널별로 나눠 담은 숫자들 ). 읽는 쪽은 js/gfx.js"""
import gzip, json, struct, sys, os, time
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import array
SET = sys.argv[1] if len(sys.argv) > 1 else 'models'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', SET + '.bin')


def build(name):
    models = __import__(SET); t = time.time(); r = models.MODELS[name]().finish(); return (*r, time.time() - t)


def zz(v): return (v << 1) ^ (v >> 31) if v >= 0 else ((-v) << 1) - 1


def main():
    models = __import__(SET)
    names = [n for n in models.MODELS]
    with Pool(4) as p: res = p.map(build, names, chunksize=1)
    head, S = {}, [bytearray() for _ in range(16)]; nv = ni = 0
    for name, parts, sec in res:
        H = []; tv = tt = 0
        for p in parts:
            assert len(p['pos']) < 65536, name
            H.append([p['name'], p['pivot'], len(p['pos']), len(p['idx']), p['cuts']]); last = [0] * 3
            for q in p['pos']:
                for a in range(3): d = zz(q[a] - last[a]); last[a] = q[a]; S[a].append(d & 255); S[3 + a].append(d >> 8 & 255); assert d < 65536, name
            for q in p['nor']:
                for a in range(3): S[6 + a].append(q[a] & 255)
            lc = [0] * 4
            for q in p['col']:
                for a in range(4): S[9 + a].append((q[a] - lc[a]) & 255); lc[a] = q[a]
            hi = 0
            for i in p['idx']: d = zz(hi - i); S[13].append(d & 255); S[14].append(d >> 8 & 255); hi = max(hi, i + 1)
            tv += len(p['pos']); tt += len(p['idx']) // 3
        head[name] = H; nv += tv; ni += tt; print(f'{name:12} v {tv:6} t {tt:6}  {sec:.1f}s')
    j = json.dumps(head, separators=(',', ':')).encode(); raw = struct.pack('<I', len(j)) + j + b''.join(bytes(s) for s in S)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'wb') as f: f.write(gzip.compress(raw, 9, mtime=0))
    print('합계 v', nv, 't', ni, 'raw', len(raw), 'gz', os.path.getsize(OUT))


if __name__ == '__main__': main()
