"""A reference for specs/rfc7515-base64url.md, written from prose alone.

    python3 -I rfc7515-base64url.ref.py encode HEX
    python3 -I rfc7515-base64url.ref.py decode TEXT

encode prints the base64url text of the bytes HEX spells. decode prints the
bytes TEXT spells, as hex, or null when TEXT is refused.

The sources are the definition in RFC 7515 Section 2, and RFC 4648 Section 4
for the six-bit groups, Section 5 for the alphabet and Section 3.5 for the pad
bits. Both directions go through one string of binary digits, cut every six or
every eight. The C# functions of RFC 7515 Appendix C are not followed: they
rewrite the text of a base64 library, and this calls none.

It uses the standard library only and shares no code with
std/crypto/base64url.ts, which shifts and masks integers.
"""

import string
import sys

ALPHABET = string.ascii_uppercase + string.ascii_lowercase + string.digits + "-_"


def cut(digits, size):
    return [digits[at : at + size] for at in range(0, len(digits), size)]


def encode(octets):
    digits = "".join(format(octet, "08b") for octet in octets)
    # Zero digits fill the last group of six.
    return "".join(ALPHABET[int(group.ljust(6, "0"), 2)] for group in cut(digits, 6))


def decode(text):
    if any(character not in ALPHABET for character in text):
        return None
    digits = "".join(format(ALPHABET.index(character), "06b") for character in text)
    spare = len(digits) % 8
    whole = len(digits) - spare
    # Six spare digits are a whole character that no octet needs; two or four
    # are pad bits, which an encoder leaves at zero.
    if spare == 6 or "1" in digits[whole:]:
        return None
    return bytes(int(group, 2) for group in cut(digits[:whole], 8))


def main():
    verb, value = sys.argv[1:]
    if verb == "encode":
        print(encode(bytes.fromhex(value)))
    elif verb == "decode":
        octets = decode(value)
        print("null" if octets is None else octets.hex())
    else:
        sys.exit("unknown verb: " + verb)


main()
