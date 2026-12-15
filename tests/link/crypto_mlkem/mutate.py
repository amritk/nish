#!/usr/bin/env python3
"""Remove each refusal rule of std/crypto/mlkem.ts, one at a time, and run the ML-KEM tests:

    python3 tests/link/crypto_mlkem/mutate.py [name ...]

Each mutation replaces one rule's text, which must occur exactly once, by a
form that no longer refuses; builds tests/link/crypto_mlkem and
tests/link/crypto_mlkem_f64 with build/nish in the debug profile with
--allow-panics, as tests/run.js builds a case; and runs both. A mutation is
caught when either run exits nonzero: a failing check, or a debug-profile
panic. The file is restored in a `finally`, so `git diff std/crypto/mlkem.ts`
is empty afterwards. Every rule must be caught; exits 1 when one is not, or
when a pattern no longer matches.
"""
import os, subprocess, sys

P = "std/crypto/mlkem.ts"
PROGRAMS = ["crypto_mlkem", "crypto_mlkem_f64"]
ENCAPS = "if (toI32(ek.length) !== MLKEM768_EK_SIZE || toI32(m.length) !== MLKEM768_SS_SIZE) {"
DECAPS = "if (toI32(dk.length) !== MLKEM768_DK_SIZE || toI32(ct.length) !== MLKEM768_CT_SIZE) {"


def drop(rule, part):
    """`rule` with `part` taken out of its condition."""
    return (rule, rule.replace(part, "", 1))


MUTATIONS = [
    ("seed size", "if (toI32(seed.length) !== MLKEM768_SEED_SIZE) {", "if (false) {"),
    ("ek size", *drop(ENCAPS, "toI32(ek.length) !== MLKEM768_EK_SIZE || ")),
    ("m size", *drop(ENCAPS, " || toI32(m.length) !== MLKEM768_SS_SIZE")),
    ("ek modulus (7.2)", "if (t[c] >= 3329) {", "if (false) {"),
    ("dk size", *drop(DECAPS, "toI32(dk.length) !== MLKEM768_DK_SIZE || ")),
    ("ct size", *drop(DECAPS, " || toI32(ct.length) !== MLKEM768_CT_SIZE")),
    ("dk hash (7.3)", "if (diff !== 0) {\n    return null", "if (false) {\n    return null"),
]

only = sys.argv[1:]
orig = open(P).read()
bad = []
caught_count = 0
ran = 0
os.makedirs("build/mut", exist_ok=True)
try:
    for name, rule, without in MUTATIONS:
        if only and name not in only:
            continue
        if orig.count(rule) != 1 or rule == without:
            print(f"{name}: the rule occurs {orig.count(rule)} times", flush=True)
            bad.append(name)
            continue
        open(P, "w").write(orig.replace(rule, without))
        caught = False
        failed_build = False
        notes = []
        for program in PROGRAMS:
            app = f"build/mut/{program}"
            build = ["build/nish", f"tests/link/{program}/main.ts", "-o", "build/mut/", "--link", app, "--profile", "debug", "--allow-panics"]
            args_file = f"tests/link/{program}/args"
            if os.path.exists(args_file):
                build += open(args_file).read().split()
            r = subprocess.run(build, capture_output=True, text=True, timeout=600)
            if r.returncode:
                print(f"{name}: {program} does not compile: {r.stderr[:200]}", flush=True)
                failed_build = True
                break
            r = subprocess.run([app], capture_output=True, text=True, timeout=600)
            if r.returncode != 0:
                caught = True
                fails = [l.strip() for l in r.stdout.splitlines() if l.startswith("FAIL")]
                notes.append(f"{program} {fails[:2]} {r.stderr.strip()[:120]}")
        if failed_build:
            bad.append(name)
            continue
        caught_count += caught
        ran += 1
        print(f"{name}: {'caught' if caught else 'missed'} {' '.join(notes)}", flush=True)
        if not caught:
            bad.append(name)
finally:
    open(P, "w").write(orig)
print(f"{caught_count} of {ran} rules caught")
print(f"{len(bad)} unexpected: {', '.join(bad)}" if bad else "every rule caught")
sys.exit(1 if bad else 0)
