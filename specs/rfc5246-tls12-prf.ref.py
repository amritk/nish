"""A reference for specs/rfc5246-tls12-prf.md, written from RFC 5246 and RFC 7627.

    python3 -I rfc5246-tls12-prf.ref.py prf HASH SECRET LABEL SEED LENGTH
    python3 -I rfc5246-tls12-prf.ref.py master HASH PRE_MASTER SESSION_HASH
    python3 -I rfc5246-tls12-prf.ref.py finished HASH MASTER SENDER TRANSCRIPT

HASH is sha256 or sha384, LABEL and SENDER are text, LENGTH is decimal, and
every other argument is hex. `prf` prints LENGTH bytes of the PRF of RFC 5246
Section 5, `master` the extended master secret of RFC 7627 Section 4, and
`finished` the verify_data of RFC 5246 Section 7.4.9 for the client or the
server, each in hex.

It uses the standard library only and shares no code with
std/net/tls/prf12.ts: the HMAC is Python's, and P_hash is written as the
recurrence the RFC gives, block by block.
"""

import hmac
import sys


def a(digest, secret, seed, i):
    return seed if i == 0 else hmac.digest(secret, a(digest, secret, seed, i - 1), digest)


def prf(digest, secret, label, seed, length):
    data = label.encode("ascii") + seed
    out = b""
    i = 1
    while len(out) < length:
        out += hmac.digest(secret, a(digest, secret, data, i) + data, digest)
        i += 1
    return out[:length]


def main(command, digest, secret, *rest):
    key = bytes.fromhex(secret)
    if command == "prf":
        label, seed, length = rest
        return prf(digest, key, label, bytes.fromhex(seed), int(length))
    if command == "master":
        (session_hash,) = rest
        return prf(digest, key, "extended master secret", bytes.fromhex(session_hash), 48)
    if command == "finished":
        sender, transcript = rest
        label = {"client": "client finished", "server": "server finished"}[sender]
        return prf(digest, key, label, bytes.fromhex(transcript), 12)
    raise SystemExit(__doc__)


print(main(*sys.argv[1:]).hex())
