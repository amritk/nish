"""A reference for specs/rfc9001-quic-initial.md, written from RFC 9001 and RFC 9000.

    python3 -I rfc9001-quic-initial.ref.py ku AEAD SECRET
    python3 -I rfc9001-quic-initial.ref.py tag ODCID RETRY
    python3 -I rfc9001-quic-initial.ref.py retry DCID SCID TOKEN ODCID UNUSED
    python3 -I rfc9001-quic-initial.ref.py verify ODCID PACKET
    python3 -I rfc9001-quic-initial.ref.py seal AEAD KEY IV HP HEADER PN PAYLOAD

Byte strings are hex, "" for none. AEAD is 1 for AEAD_AES_128_GCM, 2 for
AEAD_AES_256_GCM and 3 for AEAD_CHACHA20_POLY1305. `ku` prints the secret
after a key update (RFC 9001 Section 6.1), `tag` the Retry Integrity Tag
(Section 5.8), `retry` a whole Retry packet (RFC 9000 Section 17.2.5),
`verify` true when PACKET is a Retry packet whose tag is valid for ODCID and
false when it is not, and `seal` the packet AEAD_CHACHA20_POLY1305 protects
(RFC 9001 Sections 5.3 and 5.4). Each prints null for a value the RFCs give
no answer for.

It uses hmac and the `cryptography` package and shares no code with
std/net/quic-packet.ts, which has its own AES, ChaCha20 and SHA-2.
"""

import hmac
import sys

from cryptography.hazmat.primitives.ciphers import Cipher, algorithms
from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305

HASHES = {1: ("sha256", 32), 2: ("sha384", 48), 3: ("sha256", 32)}
RETRY_KEY = bytes.fromhex("be0c690b9f66575a1d766b54e368c84e")
RETRY_NONCE = bytes.fromhex("461599d35d632bf2239825bb")
VERSION_1 = bytes([0, 0, 0, 1])
MAX_CID = 160 // 8
TAG = 128 // 8


def key_update(aead, secret):
    if aead not in HASHES or len(secret) != HASHES[aead][1]:
        return None
    name, size = HASHES[aead]
    label = b"tls13 quic ku"
    # HkdfLabel of RFC 8446 Section 7.1, then HKDF-Expand's first block.
    info = size.to_bytes(2, "big") + bytes([len(label)]) + label + b"\0"
    return hmac.new(secret, info + b"\1", name).digest()


def retry_tag(odcid, retry):
    if len(odcid) > MAX_CID:
        return None
    return AESGCM(RETRY_KEY).encrypt(RETRY_NONCE, b"", bytes([len(odcid)]) + odcid + retry)


def retry_packet(dcid, scid, token, odcid, unused):
    if max(len(dcid), len(scid), len(odcid)) > MAX_CID or not token or not 0 <= unused < 16:
        return None
    # Header Form 1, Fixed Bit 1, Long Packet Type 3, then the Unused bits.
    head = bytes([0b11110000 | unused]) + VERSION_1
    packet = head + bytes([len(dcid)]) + dcid + bytes([len(scid)]) + scid + token
    return packet + retry_tag(odcid, packet)


def is_retry(packet):
    if len(packet) < 6 or packet[0] >> 4 != 0b1111 or packet[1:5] != VERSION_1:
        return False
    at = 5
    for _ in range(2):
        if at >= len(packet) or packet[at] > MAX_CID:
            return False
        at += 1 + packet[at]
    return at + TAG <= len(packet)


def verify(odcid, packet):
    return is_retry(packet) and retry_tag(odcid, packet[:-TAG]) == packet[-TAG:]


def seal(aead, key, iv, hp, header, number, payload):
    # Only AEAD_CHACHA20_POLY1305 is sealed from bare keys, which are 32 bytes.
    if aead != 3 or len(key) != 32 or len(iv) != 12 or len(hp) != 32:
        return None
    if not header:
        return None
    pn_length = (header[0] & 3) + 1
    pn_offset = len(header) - pn_length
    if pn_offset < 1 or pn_length + len(payload) < 4 or not 0 <= number < 1 << 62:
        return None
    if header[pn_offset:] != (number % (1 << 8 * pn_length)).to_bytes(pn_length, "big"):
        return None
    rest = pn_length + len(payload) + TAG
    if header[0] & 0x80:
        # A long header's Length, written in two bytes, so under 2^14.
        if rest >= 0x4000 or header[pn_offset - 2 : pn_offset] != (0x4000 | rest).to_bytes(2, "big"):
            return None
    nonce = bytes(a ^ b for a, b in zip(iv, number.to_bytes(12, "big")))
    packet = bytearray(header + ChaCha20Poly1305(key).encrypt(nonce, payload, header))
    sample = bytes(packet[pn_offset + 4 : pn_offset + 20])
    mask = Cipher(algorithms.ChaCha20(hp, sample), None).encryptor().update(bytes(5))
    packet[0] ^= mask[0] & (0x0F if packet[0] & 0x80 else 0x1F)
    for k in range(pn_length):
        packet[pn_offset + k] ^= mask[1 + k]
    return bytes(packet)


def main(command, *args):
    unhex = bytes.fromhex
    if command == "ku":
        out = key_update(int(args[0]), unhex(args[1]))
    elif command == "tag":
        out = retry_tag(*map(unhex, args))
    elif command == "retry":
        out = retry_packet(*map(unhex, args[:4]), int(args[4]))
    elif command == "verify":
        out = verify(*map(unhex, args))
    elif command == "seal":
        out = seal(int(args[0]), *map(unhex, args[1:5]), int(args[5]), unhex(args[6]))
    else:
        raise SystemExit(__doc__)
    if out is None:
        print("null")
    elif isinstance(out, bool):
        print("true" if out else "false")
    else:
        print(out.hex())


main(*sys.argv[1:])
