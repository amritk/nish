#!/usr/bin/env python3
"""Server CPU per request of bench/httparena taking uploads over TLS 1.3, one
compiler tree against another, in interleaved rounds.

  run.py --base <compiler> [--new <compiler>] --arena <HttpArena checkout>
         [--rounds 30] [--zrk "<command>"] [--out rounds.jsonl]
  run.py --judge rounds.jsonl

Each <compiler> is a tree's build/nish, which links the std/ beside it; --new
defaults to this tree's. Both build this tree's entry, with MAX_BODY raised to
2 MB so that it takes the 1 MB upload. A copy of the base binary is the third
side, for the noise. The HttpArena checkout gives the dataset, the static files
and the test certificate. --zrk adds the small-JSON shape: it is the command
that starts the zrk load generator. One that starts it in a container has to pin
it itself (`--cpuset-cpus 0,1 --network host`).

The server gets CPUs 2 and 3 and the load 0 and 1, so this needs four; run
nothing else meanwhile. --judge prints the medians, the intervals and the
verdict for rounds already run.
"""
import argparse
import glob
import json
import os
import random
import re
import shlex
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PORTS = {"old": 19081, "new": 19181, "old2": 19281}
UPLOADS = {"up64k": (65536, 10000), "up1m": (1048576, 800)}
ZRK = ["-t", "2", "-c", "32", "-d", "7s", "-R", "8000", "-k", "--format", "json", "--plain"]
RESAMPLES, SEED = 20000, 20270102


def build(compiler, out):
    """The entry with MAX_BODY at 2 MB, built by `compiler` in the directory `out`."""
    os.mkdir(out)
    for name in ("main.ts", "server.ts", "db.ts"):
        shutil.copy(os.path.join(ROOT, "bench", "httparena", name), out)
    path = os.path.join(out, "server.ts")
    with open(path) as f:
        text, count = re.subn(r"const MAX_BODY: i32 = \d+", "const MAX_BODY: i32 = 2097152", f.read())
    if count != 1:
        sys.exit("MAX_BODY is not declared once in bench/httparena/server.ts")
    with open(path, "w") as f:
        f.write(text)
    command = [os.path.abspath(compiler), "--allow-panics", "main.ts", "--link", "entry", "--profile", "speed"]
    subprocess.run(command, cwd=out, check=True, stdout=subprocess.DEVNULL)
    return os.path.join(out, "entry")


def family(pid):
    """`pid` and every process under it."""
    out = [pid]
    for path in glob.glob(f"/proc/{pid}/task/*/children"):
        with open(path) as f:
            for child in f.read().split():
                out += family(int(child))
    return out


def cpu(pid):
    """Nanoseconds of CPU the server's threads have had."""
    total = 0
    for p in family(pid):
        for path in glob.glob(f"/proc/{p}/task/*/schedstat"):
            with open(path) as f:
                total += int(f.read().split()[0])
    return total


def measure(args):
    """Runs the rounds and writes one JSON line for each side of each shape."""
    arena = os.path.abspath(args.arena)
    work = tempfile.mkdtemp(prefix="tls-upload-")
    old = build(args.base, os.path.join(work, "old"))
    sides = {"old": old, "new": build(args.new, os.path.join(work, "new")), "old2": os.path.join(work, "old2")}
    shutil.copy(old, sides["old2"])
    shapes = list(UPLOADS) + (["json"] if args.zrk else [])
    servers = {}
    try:
        for name, binary in sides.items():
            port = PORTS[name]
            servers[name] = subprocess.Popen(
                ["taskset", "-c", "2,3", binary, str(port - 1), "-1", "127.0.0.1", "0", "0", arena + "/data/dataset.json", str(port)]
                + [arena + "/certs/server.crt", arena + "/certs/server.key", str(port + 2), arena + "/data/static"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        time.sleep(1.5)
        order = list(sides)
        with open(args.out, "w") as out:
            for r in range(args.rounds):
                for shape in shapes:
                    for name in order[r % 3 :] + order[: r % 3]:
                        if shape == "json":
                            load = shlex.split(args.zrk) + ZRK + [f"https://localhost:{PORTS[name]}/json/1?m=3"]
                        else:
                            load = [sys.executable, "-I", os.path.join(HERE, "upload.py"), str(PORTS[name]), *map(str, UPLOADS[shape])]
                        before = cpu(servers[name].pid)
                        ran = subprocess.run(["taskset", "-c", "0,1", *load], capture_output=True, text=True)
                        spent = cpu(servers[name].pid) - before
                        line = {"r": r, "l": shape, "n": name, "cpu": spent, "out": ran.stdout, "err": ran.stderr[-300:]}
                        out.write(json.dumps(line) + "\n")
                        out.flush()
    finally:
        for server in servers.values():
            server.terminate()
            server.wait()
        shutil.rmtree(work)


def leaves(value, path=""):
    """Every number in a JSON value, with the path of keys to it."""
    if isinstance(value, dict):
        for key, inner in value.items():
            yield from leaves(inner, path + "/" + key)
    elif isinstance(value, (int, float)):
        yield path, value


def requests_of(line):
    """How many requests one run answered; exits when the run failed."""
    try:
        out = json.loads(line["out"])
    except ValueError:
        sys.exit(f"round {line['r']} {line['l']} {line['n']} failed: {line['err']}")
    if line["l"] != "json":
        return out["requests"]
    return max(v for k, v in leaves(out) if "requests" in k and v > 1000)


def interval(values):
    """The median's 95% percentile bootstrap interval over the rounds."""
    rnd = random.Random(SEED)
    n = len(values)
    medians = sorted(statistics.median(values[rnd.randrange(n)] for _ in range(n)) for _ in range(RESAMPLES))
    return medians[int(0.025 * RESAMPLES)], medians[int(0.975 * RESAMPLES) - 1]


def judge(path):
    """Prints each shape's figures, then whether the change passes."""
    rounds = {}
    with open(path) as f:
        for text in f:
            line = json.loads(text)
            rounds.setdefault(line["l"], {}).setdefault(line["r"], {})[line["n"]] = line["cpu"] / requests_of(line) / 1000
    change = {}
    for shape, by_round in rounds.items():
        rows = [by_round[r] for r in sorted(by_round)]
        if any(len(row) != 3 for row in rows):
            sys.exit(f"{shape}: a round is missing a side")
        print(f"{shape}, {len(rows)} rounds, µs of server CPU per request: median (lowest to highest)")
        for name in PORTS:
            side = [row[name] for row in rows]
            print(f"  {name:<5}{statistics.median(side):,.2f} ({min(side):,.2f} to {max(side):,.2f})")
        for name in ("new", "old2"):
            moved = [(row[name] / row["old"] - 1) * 100 for row in rows]
            low, high = interval(moved)
            change[shape, name] = (statistics.median(moved), low, high)
            print(f"  {name}/old: median {change[shape, name][0]:+.2f}%, 95% {low:+.2f} to {high:+.2f}, rounds {min(moved):+.1f} to {max(moved):+.1f}")
    tests = {
        "64 KB: the interval is below zero": change["up64k", "new"][2] < 0,
        "64 KB: the interval is below the noise's": change["up64k", "new"][2] < change["up64k", "old2"][1],
        "1 MB: the median is below zero": change["up1m", "new"][0] < 0,
    }
    if "json" in rounds:
        new, noise = change["json", "new"], change["json", "old2"]
        tests["small JSON: the interval meets the noise's"] = new[1] <= noise[2] and noise[1] <= new[2]
    for name, passed in tests.items():
        print(f"{'pass' if passed else 'FAIL'}  {name}")
    print("PASSED" if all(tests.values()) else "NOT PASSED")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base")
    parser.add_argument("--new", default=os.path.join(ROOT, "build", "nish"))
    parser.add_argument("--arena")
    parser.add_argument("--rounds", type=int, default=30)
    parser.add_argument("--zrk")
    parser.add_argument("--out", default="rounds.jsonl")
    parser.add_argument("--judge")
    args = parser.parse_args()
    if args.judge is None:
        if args.base is None or args.arena is None:
            parser.error("--base and --arena are needed to run the rounds")
        measure(args)
    judge(args.judge or args.out)


main()
