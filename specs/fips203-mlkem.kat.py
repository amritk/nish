"""ML-KEM-768 (FIPS 203, Algorithms 2 to 18), written for the known answers
of specs/fips203-mlkem.md and independent of nish/crypto/mlkem.

Usage: python3 -I fips203-mlkem.kat.py ek SEED
       python3 -I fips203-mlkem.kat.py dk SEED
       python3 -I fips203-mlkem.kat.py ct EK , M
       python3 -I fips203-mlkem.kat.py ss EK , M
       python3 -I fips203-mlkem.kat.py decaps DK , CT

SEED is d || z (64 octets), M the encapsulation randomness (32 octets), EK,
DK and CT an encapsulation key, decapsulation key and ciphertext, all hex.
A hex input may be split over several arguments, and two inputs are
separated by an argument of one comma: the known answers pass 64-digit
pieces, which keeps every word of the spec's table short enough to render.
ek and dk print ML-KEM.KeyGen_internal(d, z)'s keys (Algorithm 16); ct and
ss print the ciphertext and shared secret of ML-KEM.Encaps_internal(ek, m)
(Algorithm 17), or null when EK fails the modulus check of Section 7.2;
decaps prints ML-KEM.Decaps_internal(dk, c) (Algorithm 18), or null when DK
or CT fails the checks of Section 7.3. Output is lowercase hex. Standard
library only.
"""

import hashlib
import sys

Q = 3329
N = 256
K = 3
ETA1 = 2
ETA2 = 2
DU = 10
DV = 4


def bitrev7(r: int) -> int:
    return int(format(r, "07b")[::-1], 2)


ZETAS = [pow(17, bitrev7(i), Q) for i in range(128)]
GAMMAS = [pow(17, 2 * bitrev7(i) + 1, Q) for i in range(128)]


def h(s: bytes) -> bytes:
    return hashlib.sha3_256(s).digest()


def g(s: bytes) -> tuple[bytes, bytes]:
    d = hashlib.sha3_512(s).digest()
    return d[:32], d[32:]


def j(s: bytes) -> bytes:
    return hashlib.shake_256(s).digest(32)


def prf(eta: int, s: bytes, b: int) -> bytes:
    return hashlib.shake_256(s + bytes([b])).digest(64 * eta)


def byte_encode(d: int, f: list[int]) -> bytes:
    """Algorithm 5."""
    bits = []
    for a in f:
        for i in range(d):
            bits.append((a >> i) & 1)
    out = bytearray(len(bits) // 8)
    for i, bit in enumerate(bits):
        out[i // 8] |= bit << (i % 8)
    return bytes(out)


def byte_decode(d: int, b: bytes) -> list[int]:
    """Algorithm 6."""
    m = Q if d == 12 else 1 << d
    bits = [(b[i // 8] >> (i % 8)) & 1 for i in range(8 * len(b))]
    return [sum(bits[i * d + k] << k for k in range(d)) % m for i in range(N)]


def compress(d: int, x: int) -> int:
    """Equation 4.7: round(2^d / q * x) mod 2^d, in integers."""
    return ((x << d) + Q // 2) // Q % (1 << d)


def decompress(d: int, y: int) -> int:
    """Equation 4.8: round(q / 2^d * y), in integers."""
    return (y * Q + (1 << (d - 1))) >> d


def sample_ntt(b: bytes) -> list[int]:
    """Algorithm 7, reading SHAKE128 as far as it needs."""
    stream = hashlib.shake_128(b).digest(168 * 8)
    while True:
        a = []
        pos = 0
        while len(a) < N and pos + 3 <= len(stream):
            c0, c1, c2 = stream[pos], stream[pos + 1], stream[pos + 2]
            pos += 3
            d1 = c0 + 256 * (c1 % 16)
            d2 = c1 // 16 + 16 * c2
            if d1 < Q:
                a.append(d1)
            if d2 < Q and len(a) < N:
                a.append(d2)
        if len(a) == N:
            return a
        stream = hashlib.shake_128(b).digest(2 * len(stream))


def sample_cbd(eta: int, b: bytes) -> list[int]:
    """Algorithm 8."""
    bits = [(b[i // 8] >> (i % 8)) & 1 for i in range(8 * len(b))]
    f = []
    for i in range(N):
        x = sum(bits[2 * i * eta + k] for k in range(eta))
        y = sum(bits[2 * i * eta + eta + k] for k in range(eta))
        f.append((x - y) % Q)
    return f


def ntt(f: list[int]) -> list[int]:
    """Algorithm 9."""
    f = list(f)
    i = 1
    length = 128
    while length >= 2:
        for start in range(0, N, 2 * length):
            zeta = ZETAS[i]
            i += 1
            for k in range(start, start + length):
                t = zeta * f[k + length] % Q
                f[k + length] = (f[k] - t) % Q
                f[k] = (f[k] + t) % Q
        length //= 2
    return f


def ntt_inv(f: list[int]) -> list[int]:
    """Algorithm 10."""
    f = list(f)
    i = 127
    length = 2
    while length <= 128:
        for start in range(0, N, 2 * length):
            zeta = ZETAS[i]
            i -= 1
            for k in range(start, start + length):
                t = f[k]
                f[k] = (t + f[k + length]) % Q
                f[k + length] = zeta * (f[k + length] - t) % Q
        length *= 2
    return [x * 3303 % Q for x in f]


def multiply_ntts(f: list[int], g_: list[int]) -> list[int]:
    """Algorithms 11 and 12."""
    h_ = [0] * N
    for i in range(128):
        a0, a1, b0, b1 = f[2 * i], f[2 * i + 1], g_[2 * i], g_[2 * i + 1]
        h_[2 * i] = (a0 * b0 + a1 * b1 * GAMMAS[i]) % Q
        h_[2 * i + 1] = (a0 * b1 + a1 * b0) % Q
    return h_


def add(f: list[int], g_: list[int]) -> list[int]:
    return [(a + b) % Q for a, b in zip(f, g_)]


def matrix(rho: bytes) -> list[list[list[int]]]:
    return [[sample_ntt(rho + bytes([jj, ii])) for jj in range(K)] for ii in range(K)]


def pke_keygen(d: bytes) -> tuple[bytes, bytes]:
    """Algorithm 13."""
    rho, sigma = g(d + bytes([K]))
    a = matrix(rho)
    n = 0
    s = []
    for _ in range(K):
        s.append(sample_cbd(ETA1, prf(ETA1, sigma, n)))
        n += 1
    e = []
    for _ in range(K):
        e.append(sample_cbd(ETA1, prf(ETA1, sigma, n)))
        n += 1
    s_hat = [ntt(x) for x in s]
    e_hat = [ntt(x) for x in e]
    t_hat = []
    for ii in range(K):
        acc = e_hat[ii]
        for jj in range(K):
            acc = add(acc, multiply_ntts(a[ii][jj], s_hat[jj]))
        t_hat.append(acc)
    ek = b"".join(byte_encode(12, x) for x in t_hat) + rho
    dk = b"".join(byte_encode(12, x) for x in s_hat)
    return ek, dk


def pke_encrypt(ek: bytes, m: bytes, r: bytes) -> bytes:
    """Algorithm 14."""
    t_hat = [byte_decode(12, ek[384 * ii : 384 * (ii + 1)]) for ii in range(K)]
    rho = ek[384 * K :]
    a = matrix(rho)
    n = 0
    y = []
    for _ in range(K):
        y.append(sample_cbd(ETA1, prf(ETA1, r, n)))
        n += 1
    e1 = []
    for _ in range(K):
        e1.append(sample_cbd(ETA2, prf(ETA2, r, n)))
        n += 1
    e2 = sample_cbd(ETA2, prf(ETA2, r, n))
    y_hat = [ntt(x) for x in y]
    u = []
    for ii in range(K):
        acc = [0] * N
        for jj in range(K):
            acc = add(acc, multiply_ntts(a[jj][ii], y_hat[jj]))
        u.append(add(ntt_inv(acc), e1[ii]))
    mu = [decompress(1, b) for b in byte_decode(1, m)]
    acc = [0] * N
    for ii in range(K):
        acc = add(acc, multiply_ntts(t_hat[ii], y_hat[ii]))
    v = add(add(ntt_inv(acc), e2), mu)
    c1 = b"".join(byte_encode(DU, [compress(DU, x) for x in p]) for p in u)
    c2 = byte_encode(DV, [compress(DV, x) for x in v])
    return c1 + c2


def pke_decrypt(dk: bytes, c: bytes) -> bytes:
    """Algorithm 15."""
    step = 32 * DU
    u = [
        [decompress(DU, x) for x in byte_decode(DU, c[step * ii : step * (ii + 1)])]
        for ii in range(K)
    ]
    v = [decompress(DV, x) for x in byte_decode(DV, c[step * K :])]
    s_hat = [byte_decode(12, dk[384 * ii : 384 * (ii + 1)]) for ii in range(K)]
    acc = [0] * N
    for ii in range(K):
        acc = add(acc, multiply_ntts(s_hat[ii], ntt(u[ii])))
    w = [(a - b) % Q for a, b in zip(v, ntt_inv(acc))]
    return byte_encode(1, [compress(1, x) for x in w])


def keygen(seed: bytes) -> tuple[bytes, bytes] | None:
    """Algorithm 16, with seed = d || z."""
    if len(seed) != 64:
        return None
    d, z = seed[:32], seed[32:]
    ek, dk_pke = pke_keygen(d)
    return ek, dk_pke + ek + h(ek) + z


def ek_valid(ek: bytes) -> bool:
    """Section 7.2: the length and modulus checks."""
    if len(ek) != 384 * K + 32:
        return False
    for ii in range(K):
        chunk = ek[384 * ii : 384 * (ii + 1)]
        if byte_encode(12, byte_decode(12, chunk)) != chunk:
            return False
    return True


def encaps(ek: bytes, m: bytes) -> tuple[bytes, bytes] | None:
    """Algorithm 17, after the checks of Section 7.2."""
    if len(m) != 32 or not ek_valid(ek):
        return None
    k, r = g(m + h(ek))
    return pke_encrypt(ek, m, r), k


def decaps(dk: bytes, c: bytes) -> bytes | None:
    """Algorithm 18, after the checks of Section 7.3."""
    if len(dk) != 768 * K + 96 or len(c) != 32 * (DU * K + DV):
        return None
    dk_pke = dk[: 384 * K]
    ek_pke = dk[384 * K : 768 * K + 32]
    hh = dk[768 * K + 32 : 768 * K + 64]
    z = dk[768 * K + 64 :]
    if h(ek_pke) != hh:
        return None
    m2 = pke_decrypt(dk_pke, c)
    k2, r2 = g(m2 + hh)
    k_bar = j(z + c)
    c2 = pke_encrypt(ek_pke, m2, r2)
    return k2 if c2 == c else k_bar


def show(value: bytes | None) -> None:
    print("null" if value is None else value.hex())


def main(argv: list[str]) -> int:
    op = argv[0] if argv else ""
    args = [bytes.fromhex("".join(a.split())) for a in " ".join(argv[1:]).split(",")]
    if len(args) != (1 if op in ("ek", "dk") else 2):
        print(__doc__, file=sys.stderr)
        return 2
    if op in ("ek", "dk"):
        pair = keygen(args[0])
        show(None if pair is None else pair[0 if op == "ek" else 1])
    elif op in ("ct", "ss"):
        out = encaps(args[0], args[1])
        show(None if out is None else out[0 if op == "ct" else 1])
    elif op == "decaps":
        show(decaps(args[0], args[1]))
    else:
        print(__doc__, file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
