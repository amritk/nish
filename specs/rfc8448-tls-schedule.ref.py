"""A reference for specs/rfc8448-tls-schedule.md, written from RFC 8446 and RFC 5869.

    python3 -I rfc8448-tls-schedule.ref.py hash-length SUITE
    python3 -I rfc8448-tls-schedule.ref.py key-length SUITE
    python3 -I rfc8448-tls-schedule.ref.py extract HASH SALT IKM
    python3 -I rfc8448-tls-schedule.ref.py label HASH SECRET LABEL CONTEXT LENGTH
    python3 -I rfc8448-tls-schedule.ref.py empty HASH
    python3 -I rfc8448-tls-schedule.ref.py derive HASH SECRET LABEL TRANSCRIPT_HASH
    python3 -I rfc8448-tls-schedule.ref.py early HASH [PSK]
    python3 -I rfc8448-tls-schedule.ref.py binder-key HASH EARLY
    python3 -I rfc8448-tls-schedule.ref.py salt HASH SECRET
    python3 -I rfc8448-tls-schedule.ref.py handshake HASH EARLY ECDHE
    python3 -I rfc8448-tls-schedule.ref.py master HASH HANDSHAKE
    python3 -I rfc8448-tls-schedule.ref.py resumption HASH RES_MASTER NONCE
    python3 -I rfc8448-tls-schedule.ref.py finished HASH BASE_KEY TRANSCRIPT_HASH
    python3 -I rfc8448-tls-schedule.ref.py finished-held HASH BASE_KEY ARRAY OFFSET
    python3 -I rfc8448-tls-schedule.ref.py key SUITE TRAFFIC_SECRET
    python3 -I rfc8448-tls-schedule.ref.py iv SUITE TRAFFIC_SECRET

Byte strings are hex, "" for none. HASH is Hash.length in bytes: 32 for
SHA-256 or 48 for SHA-384. finished-held refuses any other. SUITE is a cipher
suite of RFC 8446 Section B.4, such as 0x1301; one the spec does not name has
lengths of 0 and gives an empty key and IV. The answer is hex, a number, or null where the
spec's "Arguments Refused" says so: the RFCs do not ask for the answer null, and
some of the refusals are the module's own, as that section says.

It uses hashlib and hmac and shares no code with std/net/tls/schedule.ts or
std/crypto/hkdf.ts, which have their own SHA-2 and HMAC.
"""

import hashlib
import hmac
import sys

# Hash.length and the AEAD's key length, by cipher suite.
SUITES = {0x1301: (32, 16), 0x1302: (48, 32), 0x1303: (32, 32)}
IV_LENGTH = 12


def algorithm(size):
    return "sha384" if size == 48 else "sha256"


def digest(size, data=b""):
    return hashlib.new(algorithm(size), data).digest()


def extract(size, salt, ikm):
    return hmac.digest(salt, ikm, algorithm(size))


def expand(size, prk, info, length):
    out, block, counter = b"", b"", 1
    while len(out) < length:
        block = hmac.digest(prk, block + info + bytes([counter]), algorithm(size))
        out += block
        counter += 1
    return out[:length]


def expand_label(size, secret, label, context, length):
    if len(secret) < size:
        return None
    full = b"tls13 " + label.encode("utf-8")
    if not 0 <= length <= 255 or not label.isascii() or not 7 <= len(full) <= 255 or len(context) > 255:
        return None
    info = length.to_bytes(2, "big") + bytes([len(full)]) + full + bytes([len(context)]) + context
    return expand(size, secret, info, length)


def derive(size, secret, label, transcript_hash):
    return expand_label(size, secret, label, transcript_hash, size)


def next_secret(size, secret, ikm):
    salt = derive(size, secret, "derived", digest(size))
    return None if salt is None else extract(size, salt, ikm)


def finished(size, base_key, transcript_hash):
    key = expand_label(size, base_key, "finished", b"", size)
    return None if key is None else extract(size, key, transcript_hash)


def answer(command, first, *rest):
    number = int(first, 0)
    hash_length, key_length = SUITES.get(number, (0, 0))
    if command == "hash-length":
        return hash_length
    if command == "key-length":
        return key_length
    if command == "label":
        secret, label, context, length = rest
        return expand_label(number, bytes.fromhex(secret), label, bytes.fromhex(context), int(length))
    if command == "derive":
        secret, label, transcript_hash = rest
        return derive(number, bytes.fromhex(secret), label, bytes.fromhex(transcript_hash))
    if command == "finished-held":
        base_key, array, offset = bytes.fromhex(rest[0]), bytes.fromhex(rest[1]), int(rest[2])
        if number not in (32, 48) or len(base_key) != number or not 0 <= offset <= len(array) - number:
            return None
        return finished(number, base_key, array[offset : offset + number])
    values = [bytes.fromhex(text) for text in rest]
    if command == "extract":
        return extract(number, *values)
    if command == "empty":
        return digest(number)
    if command == "early":
        return extract(number, bytes(number), values[0] if values else bytes(number))
    if command == "binder-key":
        return derive(number, values[0], "res binder", digest(number))
    if command == "salt":
        return derive(number, values[0], "derived", digest(number))
    if command == "handshake":
        return next_secret(number, *values)
    if command == "master":
        return next_secret(number, values[0], bytes(number))
    if command == "resumption":
        return expand_label(number, values[0], "resumption", values[1], number)
    if command == "finished":
        return finished(number, *values)
    if command in ("key", "iv"):
        if hash_length == 0:
            return b""
        return expand_label(hash_length, values[0], command, b"", key_length if command == "key" else IV_LENGTH)
    raise SystemExit("unknown command: " + command)


result = answer(*sys.argv[1:])
if result is None:
    print("null")
elif isinstance(result, bytes):
    print(result.hex())
else:
    print(result)
