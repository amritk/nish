#!/usr/bin/env python3
"""Compile time against the number of holding locals, up to and past the 1,000 limit.
   python3 wip/cost/limit.py BASE_NISH NEW_NISH DIR [ROUNDS]"""
import importlib.util, os, statistics as st, sys
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("lim", here + "/../lim.py"); lim = importlib.util.module_from_spec(spec); spec.loader.exec_module(lim)
base, new, d = sys.argv[1:4]; rounds = int((sys.argv[4:] or ["5"])[0]); os.makedirs(d, exist_ok=True)
def run(c, src):
    pid = os.fork()
    if pid == 0:
        os.sched_setaffinity(0, {1}); fd = os.open(os.devnull, os.O_WRONLY); os.dup2(fd, 1); os.dup2(fd, 2)
        os.execv(c, [c, src, "--allow-panics", "-o", src + ".ll"])
    _, s, u = os.wait4(pid, 0); assert s == 0, (c, src, s)
    return (u.ru_utime + u.ru_stime) * 1e3, u.ru_maxrss / 1024
print(f"{'shape':6} {'n':>5} {'base ms':>24} {'new ms':>24} {'base MiB':>9} {'new MiB':>8}")
for shape in ("chain", "fan"):
    for order in ("fwd", "rev"):
        for n in (125, 250, 500, 990, 1100, 2000):
            src = f"{d}/{shape}{n}{order}.ts"; open(src, "w").write(lim.prog(shape, n, order))
            r = [(run(base, src), run(new, src)) for _ in range(rounds)]
            f = lambda k: f"{st.median(x[k][0] for x in r):.1f} [{min(x[k][0] for x in r):.1f}..{max(x[k][0] for x in r):.1f}]"
            print(f"{shape} {order} {n:5} {f(0):>24} {f(1):>24} {st.median(x[0][1] for x in r):9.0f} {st.median(x[1][1] for x in r):8.0f}", flush=True)
