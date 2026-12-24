"""ML-DSA-65 verification (FIPS 204, Algorithms 3 and 8 and the algorithms
they call), written for the known answers of specs/fips204-mldsa.md and
independent of nish/crypto/mldsa.

Usage: python3 -I fips204-mldsa.kat.py verify PK , M , CTX , SIG

PK, M, CTX and SIG are a public key, message, context and signature, all hex
and each possibly empty. An input may be split over several arguments, and
two inputs are separated by an argument of one comma: the known answers pass
64-digit pieces, which keeps every word of the spec's table short enough to
render. verify prints ML-DSA.Verify(pk, M, sigma, ctx) (Algorithm 3) as true
or false; a public key or signature of the wrong length is false (Section
3.6.2). Standard library only.

It follows the standard's text step by step rather than quickly: polynomials
are lists of integers reduced by %, and the whole of w1 is built before it is
encoded.
"""

import hashlib
import sys

Q = 8380417
N = 256
ZETA = 1753
D = 13
TAU = 49
LAMBDA = 192
GAMMA1 = 1 << 19
GAMMA2 = (Q - 1) // 32
K = 6
L = 5
BETA = 196
OMEGA = 55

PK_SIZE = 32 + 32 * K * 10
SIG_SIZE = LAMBDA // 4 + 32 * L * 20 + OMEGA + K


def bitrev8(m: int) -> int:
    return int(format(m, "08b")[::-1], 2)


# Appendix B: zetas[k] = 1753^BitRev8(k) mod q.
ZETAS = [pow(ZETA, bitrev8(i), Q) for i in range(N)]


def h(s: bytes, n: int) -> bytes:
    return hashlib.shake_256(s).digest(n)


def bits(data: bytes, width: int) -> list[int]:
    """The little-endian bit fields SimpleBitUnpack and BitUnpack read."""
    whole = int.from_bytes(data, "little")
    return [(whole >> (width * i)) & ((1 << width) - 1) for i in range(len(data) * 8 // width)]


def ntt(w: list[int]) -> list[int]:
    """Algorithm 41."""
    w = list(w)
    m = 0
    length = 128
    while length >= 1:
        for start in range(0, N, 2 * length):
            m += 1
            z = ZETAS[m]
            for j in range(start, start + length):
                t = z * w[j + length] % Q
                w[j + length] = (w[j] - t) % Q
                w[j] = (w[j] + t) % Q
        length //= 2
    return w


def ntt_inverse(w: list[int]) -> list[int]:
    """Algorithm 42."""
    w = list(w)
    m = 256
    length = 1
    while length < 256:
        for start in range(0, N, 2 * length):
            m -= 1
            z = -ZETAS[m]
            for j in range(start, start + length):
                t = w[j]
                w[j] = (t + w[j + length]) % Q
                w[j + length] = z * (t - w[j + length]) % Q
        length *= 2
    f = pow(256, -1, Q)
    return [f * x % Q for x in w]


def rej_ntt_poly(seed: bytes) -> list[int]:
    """Algorithms 14 and 30. The stream is asked for whole, and doubled if short."""
    size = 1024
    while True:
        stream = hashlib.shake_128(seed).digest(size * 3)
        out = []
        for i in range(size):
            b0, b1, b2 = stream[3 * i : 3 * i + 3]
            z = ((b2 & 127) << 16) | (b1 << 8) | b0
            if z < Q:
                out.append(z)
                if len(out) == N:
                    return out
        size *= 2


def sample_in_ball(rho: bytes) -> list[int]:
    """Algorithm 29."""
    size = 1024
    while True:
        stream = h(rho, size)
        signs = bits(stream[:8], 1)
        at = 8
        c = [0] * N
        i = N - TAU
        while i < N and at < size:
            j = stream[at]
            at += 1
            if j > i:
                continue
            c[i] = c[j]
            c[j] = -1 if signs[i + TAU - N] else 1
            i += 1
        if i == N:
            return c
        size *= 2


def hint_bit_unpack(y: bytes) -> list[list[int]] | None:
    """Algorithm 21."""
    hint = [[0] * N for _ in range(K)]
    index = 0
    for i in range(K):
        if y[OMEGA + i] < index or y[OMEGA + i] > OMEGA:
            return None
        first = index
        while index < y[OMEGA + i]:
            if index > first and y[index - 1] >= y[index]:
                return None
            hint[i][y[index]] = 1
            index += 1
    if any(y[i] != 0 for i in range(index, OMEGA)):
        return None
    return hint


def use_hint(bit: int, r: int) -> int:
    """Algorithms 36 (Decompose) and 40 (UseHint)."""
    m = (Q - 1) // (2 * GAMMA2)
    r %= Q
    r0 = r % (2 * GAMMA2)
    if r0 > GAMMA2:
        r0 -= 2 * GAMMA2
    if r - r0 == Q - 1:
        r1 = 0
        r0 -= 1
    else:
        r1 = (r - r0) // (2 * GAMMA2)
    if bit and r0 > 0:
        return (r1 + 1) % m
    if bit:
        return (r1 - 1) % m
    return r1


def verify_internal(pk: bytes, m_prime: bytes, sig: bytes) -> bool:
    """Algorithm 8."""
    rho = pk[:32]
    t1 = [bits(pk[32 + 320 * i : 352 + 320 * i], 10) for i in range(K)]
    c_tilde = sig[: LAMBDA // 4]
    zs = sig[LAMBDA // 4 : LAMBDA // 4 + 640 * L]
    z = [[GAMMA1 - v for v in bits(zs[640 * i : 640 * i + 640], 20)] for i in range(L)]
    hint = hint_bit_unpack(sig[LAMBDA // 4 + 640 * L :])
    if hint is None:
        return False
    mu = h(h(pk, 64) + m_prime, 64)
    c_hat = ntt(sample_in_ball(c_tilde))
    z_hat = [ntt(p) for p in z]
    w1 = b""
    for r in range(K):
        acc = [0] * N
        for s in range(L):
            a = rej_ntt_poly(rho + bytes([s, r]))
            acc = [(x + y * v) % Q for x, y, v in zip(acc, a, z_hat[s])]
        t_hat = ntt([v << D for v in t1[r]])
        w = ntt_inverse([(x - y * v) % Q for x, y, v in zip(acc, c_hat, t_hat)])
        high = [use_hint(b, v) for b, v in zip(hint[r], w)]
        # SimpleBitPack(w1, 15): four bits a coefficient.
        w1 += bytes(high[2 * i] | (high[2 * i + 1] << 4) for i in range(N // 2))
    norm = max(abs(v) for p in z for v in p)
    return norm < GAMMA1 - BETA and c_tilde == h(mu + w1, LAMBDA // 4)


def verify(pk: bytes, message: bytes, ctx: bytes, sig: bytes) -> bool:
    """Algorithm 3, after the length checks of Section 3.6.2."""
    if len(pk) != PK_SIZE or len(sig) != SIG_SIZE or len(ctx) > 255:
        return False
    return verify_internal(pk, bytes([0, len(ctx)]) + ctx + message, sig)


def main(argv: list[str]) -> int:
    args = [bytes.fromhex("".join(a.split())) for a in " ".join(argv[1:]).split(",")]
    if not argv or argv[0] != "verify" or len(args) != 4:
        print(__doc__, file=sys.stderr)
        return 2
    print("true" if verify(*args) else "false")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
