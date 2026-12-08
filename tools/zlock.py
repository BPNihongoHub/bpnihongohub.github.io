"""Small, fast copies of the locked data files (for slow phones).
   python3 tools/zlock.py MASTER.json   (MASTER.json = {"n3": b64 master key, "n4": ..., "n5": ...}; never commit it)
   For every locked JSON file {iv, ct} it writes <name>.z.bin = b'BPZ1' + 32-byte tag + 12-byte iv + AES-GCM(gzip(plain)).
   The tag (iv of the JSON file + its ct length) lets tests/smoke.js fail when a .json is rebuilt but its .z.bin is not.
   Run it again after every repack of locked*.json / units*-locked.json."""
import sys, json, gzip, base64, os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
M = json.load(open(sys.argv[1]))
FILES = [('n3', 'locked.json'), ('n3', 'units-locked.json'), ('n4', 'locked-n4.json'), ('n4', 'units-n4-locked.json'), ('n5', 'locked-n5.json'), ('n5', 'units-n5-locked.json'), ('n2', 'locked-n2.json'), ('n2', 'units-n2-locked.json'), ('n1', 'locked-n1.json'), ('n1', 'units-n1-locked.json')]
def tag(L): return (L['iv'][:16].ljust(16) + str(len(L['ct'])).rjust(16, '0')).encode()
for cx, f in FILES:
    if not os.path.exists(f) or cx not in M: continue
    L = json.load(open(f)); k = AESGCM(base64.b64decode(M[cx]))
    pt = k.decrypt(base64.b64decode(L['iv']), base64.b64decode(L['ct']), None); json.loads(pt)
    iv = os.urandom(12); out = b'BPZ1' + tag(L) + iv + k.encrypt(iv, gzip.compress(pt, 9), None)
    open(f[:-5] + '.z.bin', 'wb').write(out); print(f, len(L['ct']), '->', len(out))
