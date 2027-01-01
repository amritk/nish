# rss.py <bindir>: peak RSS, from wait4, of the 1048576-element array programs
# at 1, 10 and 100 rounds, best of 3 runs each. A `Dyn<I>[]` holds one word an
# element as the hand program's `Obj[]` does, and its objects round up to the same
# 8 bytes, so a dyn figure above the hand one, or one that grows with the rounds,
# is a finding. Exits 1 on a checksum mismatch, 3 when
# either holds by more than 1%.
import os, subprocess, sys

bindir = sys.argv[1]
def peak(name):
    best, out = None, set()
    for _ in range(3):
        p = subprocess.Popen([os.path.join(bindir, name)], stdout=subprocess.PIPE)
        out.add(p.stdout.read().decode().strip())
        _, status, usage = os.wait4(p.pid, 0)
        p.returncode = os.waitstatus_to_exitcode(status)
        p.stdout.close()
        assert p.returncode == 0, (name, p.returncode)
        best = usage.ru_maxrss if best is None else min(best, usage.ru_maxrss)
    return best, out

bad, grew, base = 0, 0, {}
print("| rounds | hand KB | dyn KB |")
print("| --- | --- | --- |")
for rounds in (1, 10, 100):
    (hand, a), (dyn, b) = (peak(f"s3_pool_x{rounds}_{v}") for v in ("hand", "dyn"))
    if len(a | b) != 1: print("MISMATCH", rounds, sorted(a), sorted(b)); bad = 1
    base.setdefault("dyn", dyn)
    if dyn > hand * 1.01 or dyn > base["dyn"] * 1.01: grew = 1
    print(f"| {rounds} | {hand} | {dyn} |")
print("checksums", "FAIL" if bad else "ok")
print("memory", "GREW" if grew else "flat, and no more than the hand program's")
sys.exit(1 if bad else 3 if grew else 0)
