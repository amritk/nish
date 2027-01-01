"""A reference for specs/rfc7541-hpack-decode.md, written from RFC 7541 alone.

    python3 -I rfc7541-hpack-decode.ref.py integer HEX N
    python3 -I rfc7541-hpack-decode.ref.py huffman HEX

integer prints the integer HEX starts with, read with an N-bit prefix, as the
pseudocode of Section 5.1 decodes it; octets after the integer are ignored. It
fails for a prefix that section does not allow, and past the two limits the
document sets: five octets after the prefix, and 2^31-1.
huffman prints 0 when HEX is a Huffman-encoded string literal that Section 5.2
lets a decoder accept, -5 when it holds the EOS symbol, and -4 when its padding
is over 7 bits or is not the start of the EOS code.

The code is read from the table of Appendix B, in rfcs/rfc7541.txt, and matched
against a string of binary digits one digit at a time.

It uses the standard library only and shares no code with std/net/hpack.ts,
which refills an accumulator and looks eight bits up at once.
"""

import pathlib
import re
import sys

RFC = pathlib.Path(__file__).resolve().parent.parent / "rfcs" / "rfc7541.txt"
ROW = re.compile(r"\(\s*(\d+)\)\s+([01|]+)\s+[0-9a-f]+\s+\[\s*(\d+)\]")
EOS = 256
MAX_OCTETS = 5
MAX_VALUE = 2**31 - 1


def integer(octets, prefix):
    if not 1 <= prefix <= 8:
        raise ValueError("the prefix is not 1 to 8 bits")
    top = 2**prefix - 1
    value = octets[0] % 2**prefix
    if value < top:
        return value
    scale = 1
    for octet in octets[1 : 1 + MAX_OCTETS]:
        value += octet % 128 * scale
        scale *= 128
        if octet < 128:
            if value > MAX_VALUE:
                raise ValueError("the integer is above 2^31-1")
            return value
    raise ValueError("the integer runs past the octets, or past five after the prefix")


def codes():
    """Appendix B, as a symbol for each string of binary digits."""
    table = {}
    for symbol, digits, length in ROW.findall(RFC.read_text()):
        code = digits.replace("|", "")
        if len(code) != int(length):
            raise ValueError("Appendix B: symbol " + symbol)
        table[code] = int(symbol)
    if sorted(table.values()) != list(range(EOS + 1)):
        raise ValueError("Appendix B: a symbol is missing")
    return table


def huffman(octets):
    table = codes()
    pending = ""
    for digit in "".join(format(octet, "08b") for octet in octets):
        pending += digit
        if pending in table:
            if table[pending] == EOS:
                return -5
            pending = ""
    eos = next(code for code, symbol in table.items() if symbol == EOS)
    return 0 if len(pending) <= 7 and eos.startswith(pending) else -4


if __name__ == "__main__":
    data = bytes.fromhex(sys.argv[2])
    print(integer(data, int(sys.argv[3])) if sys.argv[1] == "integer" else huffman(data))
