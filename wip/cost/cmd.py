#!/usr/bin/env python3
"""Interleaved CPU and peak memory of commands, one core each, one at a time.
   python3 wip/cost/cmd.py ROUNDS NAME=CMD NAME=CMD ...   the first is the base of the paired ratios"""
import os, shlex, statistics as st, sys
rounds = int(sys.argv[1]); cmds = [a.split("=", 1) for a in sys.argv[2:]]; got = {n: [] for n, _ in cmds}
def run(cmd):
    pid = os.fork()
    if pid == 0:
        os.sched_setaffinity(0, {1}); fd = os.open(os.devnull, os.O_WRONLY); os.dup2(fd, 1); os.dup2(fd, 2)
        a = shlex.split(cmd); os.execvp(a[0], a)
    _, status, u = os.wait4(pid, 0)
    assert status == 0, (cmd, status)
    return (u.ru_utime + u.ru_stime) * 1e3, u.ru_maxrss
for r in range(rounds):
    k = r % len(cmds)
    for n, c in cmds[k:] + cmds[:k]: got[n].append(run(c))
base = cmds[0][0]
for n, _ in cmds:
    c = [x[0] for x in got[n]]; p = [x[0] / y[0] for x, y in zip(got[n], got[base])]
    print(f"{n:8} CPU ms {st.median(c):.1f} [{min(c):.1f}..{max(c):.1f}]  paired {st.median(p):.4f} [{min(p):.4f}..{max(p):.4f}]  peak KiB {int(st.median(x[1] for x in got[n]))}")
