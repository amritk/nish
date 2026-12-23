#!/usr/bin/env python3
"""Break each rule of std/crypto/mldsa.ts, one at a time, and run the ML-DSA tests:

    python3 tests/link/crypto_mldsa/mutate.py [name ...]

Each mutation replaces one rule's text, which must occur exactly once, by a
weaker or wrong form; builds tests/link/crypto_mldsa and
tests/link/crypto_mldsa_f64 with build/nish in the debug profile with
--allow-panics, as tests/run.js builds a case; and runs both. A mutation is
caught when either run exits nonzero: a failing check, or a debug-profile
panic. The file is restored in a `finally`, so `git diff std/crypto/mldsa.ts`
is empty afterwards. Every rule must be caught; exits 1 when one is not, or
when a pattern no longer matches.
"""
import os, subprocess, sys

P = "std/crypto/mldsa.ts"
PROGRAMS = ["crypto_mldsa", "crypto_mldsa_f64"]
SIZES = "if (toI32(pub.length) !== MLDSA65_PUBLIC_KEY_SIZE || toI32(sig.length) !== MLDSA65_SIGNATURE_SIZE) {"
CONTEXT = "  if (ctx.length > 255) {\n    return false\n  }\n"
Z_BOUND = "bits <= MLDSA_BETA || bits >= 2 * MLDSA_GAMMA1 - MLDSA_BETA"
LIMIT = "if (limit < index || limit > MLDSA_OMEGA) {"


def swap(rule, part, by):
    """`rule` with `part` of it replaced by `by`."""
    return (rule, rule.replace(part, by, 1))


MUTATIONS = [
    # The refusals.
    ("key size", *swap(SIZES, "toI32(pub.length) !== MLDSA65_PUBLIC_KEY_SIZE || ", "")),
    ("signature size", *swap(SIZES, " || toI32(sig.length) !== MLDSA65_SIGNATURE_SIZE", "")),
    ("context size", CONTEXT, ""),
    ("context of 255 bytes", *swap(CONTEXT, "> 255", "> 254")),
    ("hint limit goes backwards", *swap(LIMIT, "limit < index || ", "")),
    ("hint limit over omega", *swap(LIMIT, " || limit > MLDSA_OMEGA", "")),
    ("hint limit of exactly omega", *swap(LIMIT, "limit > MLDSA_OMEGA", "limit >= MLDSA_OMEGA")),
    ("hint positions in order", "if (position <= last) {", "if (position === last) {"),
    ("hint position repeated", "if (position <= last) {", "if (position < last) {"),
    ("hint order is within a row", "let last: i32 = -1\n", "let last: i32 = index > 0 ? toI32(sig[3247 + index]) : -1\n"),
    ("hint padding", "if (sig[MLDSA_HINT_AT + index] !== 0) {", "if (sig[MLDSA_HINT_AT + index] !== 0 && index < 0) {"),
    ("hint padding with no hints", "while (index >= 0 && index < MLDSA_OMEGA", "while (index > 0 && index < MLDSA_OMEGA"),
    ("z upper bound", *swap(Z_BOUND, "bits <= MLDSA_BETA || ", "")),
    ("z upper bound is exclusive", *swap(Z_BOUND, "<=", "<")),
    ("z lower bound", *swap(Z_BOUND, " || bits >= 2 * MLDSA_GAMMA1 - MLDSA_BETA", "")),
    ("z lower bound is exclusive", *swap(Z_BOUND, ">=", ">")),
    ("z first of a pair", "if (zTooLarge(a) || zTooLarge(b)) {", "if (zTooLarge(b)) {"),
    ("z second of a pair", "if (zTooLarge(a) || zTooLarge(b)) {", "if (zTooLarge(a)) {"),
    ("commitment hash", "if (expected[i] !== cTilde[i]) {", "if (expected[i] !== cTilde[i] && i < 0) {"),
    ("the first byte of the commitment hash", "if (expected[i] !== cTilde[i]) {", "if (expected[i] !== cTilde[i] && i > 0) {"),
    ("the whole commitment hash", "if (expected[i] !== cTilde[i]) {", "if (expected[i] !== cTilde[i] && i < 47) {"),
    # The arithmetic a rare input reaches.
    ("candidate equal to q", "if (v < MLDSA_Q) {", "if (v <= MLDSA_Q) {"),
    ("challenge position", "if (j <= i && ", "if (j < i && "),
    ("challenge last position", "while (i < 256) {", "while (i < 255) {"),
    ("hint direction", "return (r > r1 * MLDSA_STEP ?", "return (r >= r1 * MLDSA_STEP ?"),
    ("high bits rounding", "(r + MLDSA_GAMMA2 - 1) /", "(r + MLDSA_GAMMA2) /"),
    ("high bits rounding down", "(r + MLDSA_GAMMA2 - 1) /", "(r + MLDSA_GAMMA2 - 2) /"),
    ("high bits step", "const MLDSA_STEP: u32 = 523776", "const MLDSA_STEP: u32 = 523777"),
    ("subtraction of q", "(r >= MLDSA_Q ? r - MLDSA_Q : r)", "(r > MLDSA_Q ? r - MLDSA_Q : r)"),
    # What is signed.
    ("domain byte", "hash.absorb([0, toU8(toI32(ctx.length))])", "hash.absorb([1, toU8(toI32(ctx.length))])"),
    ("context length", "hash.absorb([0, toU8(toI32(ctx.length))])", "hash.absorb([0, 0])"),
    ("context", "  hash.absorb(ctx)\n", ""),
    ("message", "  hash.absorb(msg)\n", ""),
    ("key hash", "  hash.absorb(pub)\n", ""),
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
