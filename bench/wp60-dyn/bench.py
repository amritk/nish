# bench.py <bindir> <groups.json> <rounds>: wall time of every binary over
# interleaved rounds, the order inside each group turned every round, so a slow
# stretch of a shared machine falls on each binary in turn.
#
# A case is one shape at one K (or reg2): `<case>_hand`, built by the base
# compiler; `<case>_handcopy`, a byte-identical copy of it, the A-vs-A pair that
# gives the band; and `<case>_dyn`, built by the candidate. Every binary must
# print the same output every round, and the three binaries of a case the same
# checksum. The gate (docs/wp60-dyn-dispatch.md §8, as the owner set it for
# stage 2): every case's dyn median is inside its shape's A-vs-A band or below
# it, the band being the widest |handcopy / hand - 1| of the shape's cases.
# Exits 1 on a checksum mismatch, 3 when a case misses the gate.
import json, os, statistics, subprocess, sys, time

bindir, groups, rounds = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3])
pin = os.environ.get("BENCH_CPU")
times, outs = {}, {}
for r in range(rounds):
    for g, names in groups.items():
        order = names[r % len(names):] + names[:r % len(names)]
        for n in order:
            argv = [os.path.join(bindir, n)]
            if pin: argv = ["taskset", "-c", pin] + argv
            t0 = time.perf_counter()
            p = subprocess.run(argv, stdout=subprocess.PIPE, timeout=600)
            t = time.perf_counter() - t0
            assert p.returncode == 0, (n, p.returncode)
            times.setdefault(n, []).append(t)
            outs.setdefault(n, set()).add(p.stdout.decode().strip())
    print("round", r + 1, "done", flush=True)

def med(n): return statistics.median(times[n])
def spread(n):
    m = med(n)
    return (min(times[n]) / m - 1) * 100, (max(times[n]) / m - 1) * 100

bad, compared, miss = 0, 0, 0
for n, o in outs.items():
    if len(o) != 1: print("MISMATCH run-to-run", n, sorted(o)); bad = 1
print()
print("| shape | case | hand ms (spread) | copy ms (spread) | dyn ms (spread) | A-vs-A | dyn/hand | verdict |")
print("| --- | --- | --- | --- | --- | --- | --- | --- |")
for g, names in groups.items():
    cases = sorted({n.rsplit("_", 1)[0] for n in names}, key=lambda c: names.index(c + "_hand"))
    band = max(abs(med(c + "_handcopy") / med(c + "_hand") - 1) for c in cases)
    for c in cases:
        h, cp, d = c + "_hand", c + "_handcopy", c + "_dyn"
        vals = outs[h] | outs[cp] | outs[d]
        compared += 2
        if len(vals) != 1: print("MISMATCH", c, {n: sorted(outs[n]) for n in (h, cp, d)}); bad = 1
        ratio = med(d) / med(h)
        ok = ratio <= 1 + band
        miss += 0 if ok else 1
        cell = lambda n: f"{med(n)*1000:.0f} ({spread(n)[0]:+.1f}%/{spread(n)[1]:+.1f}%)"
        print(f"| {g} | {c} | {cell(h)} | {cell(cp)} | {cell(d)} | ±{band*100:.1f}% | {ratio:.3f}x | {'in band' if ok else 'MISS'} |")
print()
print(f"rounds {rounds}; median and (min, max) about it per binary; cpu {pin or 'any'}")
print("checksums", "FAIL" if bad else "ok", f"({compared} pairs compared)")
print("gate", "met" if miss == 0 else f"missed by {miss} case(s)")
sys.exit(1 if bad else 3 if miss else 0)
