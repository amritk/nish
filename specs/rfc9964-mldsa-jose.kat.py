"""The expected values of specs/rfc9964-mldsa-jose.md: a JWT verifier for
ML-DSA-65 alone, written for that spec from RFC 7515, RFC 7519 and RFC 9964
and independent of std/crypto/jwt.ts.

    python3 -I rfc9964-mldsa-jose.kat.py once <public key, hex> , <token> , <now>

prints the code JwtKey.verifyOnce answers. The signature itself is checked by
specs/fips204-mldsa.kat.py. Standard library only.
"""

import base64
import importlib.util
import json
import pathlib
import re
import sys

OK = 0
ERR_FORMAT = -2
ERR_ALG = -4
ERR_SIGNATURE = -5
ERR_CLAIMS = -6
ERR_EXPIRED = -7

SIGNATURE_SIZE = 3309
SIGNATURE_TEXT = 4412


def load_mldsa():
    """specs/fips204-mldsa.kat.py, whose name is not an importable one."""
    path = pathlib.Path(__file__).resolve().parent / "fips204-mldsa.kat.py"
    spec = importlib.util.spec_from_file_location("mldsa_kat", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def b64url(text: str) -> bytes | None:
    """RFC 7515 Section 2: base64url without padding; None when malformed."""
    if not re.fullmatch(r"[A-Za-z0-9_-]*", text) or len(text) % 4 == 1:
        return None
    data = base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))
    canonical = base64.urlsafe_b64encode(data).rstrip(b"=").decode()
    return data if canonical == text else None


def once(pub: bytes, token: str, now: int) -> int:
    parts = token.split(".")
    if len(parts) != 3:
        return ERR_FORMAT
    header = b64url(parts[0])
    if header is None:
        return ERR_FORMAT
    if json.loads(header)["alg"] != "ML-DSA-65":
        return ERR_ALG
    if len(parts[2]) > SIGNATURE_TEXT:
        return ERR_SIGNATURE
    sig = b64url(parts[2])
    if sig is None:
        return ERR_FORMAT
    if len(sig) != SIGNATURE_SIZE:
        return ERR_SIGNATURE
    signed = f"{parts[0]}.{parts[1]}".encode()
    if not load_mldsa().verify(pub, signed, b"", sig):
        return ERR_SIGNATURE
    payload = b64url(parts[1])
    if payload is None:
        return ERR_FORMAT
    try:
        claims = json.loads(payload)
    except ValueError:
        return ERR_CLAIMS
    if not isinstance(claims, dict) or not isinstance(claims.get("exp"), int):
        return ERR_CLAIMS
    return OK if now < claims["exp"] else ERR_EXPIRED


def main(argv: list[str]) -> int:
    args = [a.strip() for a in " ".join(argv[1:]).split(",")]
    if not argv or argv[0] != "once" or len(args) != 3:
        print(__doc__, file=sys.stderr)
        return 2
    print(once(bytes.fromhex("".join(args[0].split())), args[1], int(args[2])))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
