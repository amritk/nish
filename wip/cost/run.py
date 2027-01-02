#!/usr/bin/env python3
"""HttpServer that reads a file per request, base against new.
   python3 wip/cost/run.py BASE_NISH NEW_NISH OUTDIR [ROUNDS] [REQUESTS] [CONNS] [PAGE_BYTES] [ROUTES]
Each cell is a fresh server process. 'base2' is a copy of the base binary: the A-against-A noise."""
import os, shutil, statistics as st, subprocess, sys
base, new, out = sys.argv[1:4]
opt = sys.argv[4:] + [None] * 5
rounds, reqs, conns, size = (int(a or d) for a, d in zip(opt, (9, 100000, 8, 4096)))
routes = (opt[4] or "fill,reply,parts").split(",")
here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(out, exist_ok=True)
subprocess.run(["gcc", "-D_GNU_SOURCE", "-O2", "-o", f"{out}/client", f"{here}/client.c"], check=True)
for name, c in (("base", base), ("new", new)):
    if not os.path.exists(f"{out}/{name}"):
        subprocess.run([c, f"{here}/server.ts", "--allow-panics", "--profile", "speed", "-o", f"{out}/{name}-ll/", "--link", f"{out}/{name}"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
shutil.copy(f"{out}/base", f"{out}/base2")
open(f"{out}/page", "w").write("x" * size)
sides, port, got = ["base", "base2", "new"], 21000, {}
for r in range(rounds):
    for route in routes:
        for side in sides[r % 3:] + sides[:r % 3]:
            port += 1
            s = subprocess.Popen(["taskset", "-c", "1", f"{out}/{side}", str(port), f"{out}/page"], stdout=subprocess.PIPE)
            assert s.stdout.readline() == b"listening\n"
            threads = len(os.listdir(f"/proc/{s.pid}/task"))
            line = subprocess.run(["taskset", "-c", "2", f"{out}/client", str(port), "/" + route, str(conns), str(reqs), str(s.pid)],
                                  check=True, capture_output=True, text=True).stdout.split()
            s.kill(); s.wait()
            assert threads == 1 and line[1] == "0", (threads, line)
            got.setdefault((route, side), []).append([float(x) for x in line[2:]])
print(f"{rounds} rounds, {reqs} requests, {conns} connections, {size} byte page; median [min..max]")
print(f"{'route':6} {'side':6} {'CPU us/req':>24} {'p50 us':>22} {'p99 us':>24} {'peak KiB':>10}")
for route in routes:
    for side in sides:
        m = list(zip(*got[route, side]))
        f = lambda v: f"{st.median(v):.2f} [{min(v):.2f}..{max(v):.2f}]"
        print(f"{route:6} {side:6} {f(m[0]):>24} {f(m[1]):>22} {f(m[2]):>24} {int(st.median(m[5])):>10}")
    pair = lambda a: [x[0] / y[0] for x, y in zip(got[route, a], got[route, "base"])]
    for a in ("base2", "new"):
        p = pair(a); print(f"  CPU {a}/base paired: median {st.median(p):.3f} [{min(p):.3f}..{max(p):.3f}]")
