"""What RFC 9881 says of an X.509 certificate that uses ML-DSA-65, written for
the known answers of specs/rfc9881-mldsa-x509.md and independent of
nish/crypto/x509.

Usage: python3 -I rfc9881-mldsa-x509.kat.py verify CERT , ISSUER
       python3 -I rfc9881-mldsa-x509.kat.py usage CERT

CERT and ISSUER are one DER certificate each, in hex. An input may be split
over several arguments, and two inputs are separated by an argument of one
comma: the known answers pass 64-digit pieces, which keeps every word of the
spec's table short enough to render.

verify prints whether CERT's signature is a valid ML-DSA-65 signature of its
TBSCertificate under ISSUER's key (Sections 2, 3 and 4): both algorithm
identifiers of CERT and the one of ISSUER's key are a SEQUENCE of id-ml-dsa-65
alone, and ML-DSA.Verify accepts under the empty context. The verifier is
specs/fips204-mldsa.kat.py, beside this file.

usage prints whether CERT's keyUsage extension is one Section 5 allows its key:
true when the key is no ML-DSA-65 key or there is no keyUsage. Standard library
only.
"""

import importlib.util
import pathlib
import sys

# Loading the verifier beside this file leaves no __pycache__ behind.
sys.dont_write_bytecode = True

ID_ML_DSA_65 = bytes.fromhex("0609608648016503040312")
ID_CE_KEY_USAGE = bytes.fromhex("0603551d0f")

# RFC 5280 Section 4.2.1.3, bit 0 first.
KEY_USAGE = [
    "digitalSignature",
    "nonRepudiation",
    "keyEncipherment",
    "dataEncipherment",
    "keyAgreement",
    "keyCertSign",
    "cRLSign",
    "encipherOnly",
    "decipherOnly",
]
NEEDS_ONE_OF = {"digitalSignature", "nonRepudiation", "keyCertSign", "cRLSign"}
FORBIDS = {"keyEncipherment", "dataEncipherment", "keyAgreement", "encipherOnly", "decipherOnly"}


def items(der: bytes) -> list[tuple[int, bytes, bytes]]:
    """The DER values that fill `der`, each its tag, its contents and its whole encoding."""
    out = []
    while der:
        size, head = der[1], 2
        if size >= 0x80:
            head = 2 + (size & 0x7F)
            size = int.from_bytes(der[2:head], "big")
        if head + size > len(der):
            raise ValueError("a DER value runs past its parent")
        out.append((der[0], der[head : head + size], der[: head + size]))
        der = der[head + size :]
    return out


class Certificate:
    def __init__(self, der: bytes) -> None:
        ((_, body, _),) = items(der)
        (_, tbs, self.tbs), (_, self.outer_alg, _), (_, signature, _) = items(body)
        self.signature = signature[1:]
        fields = items(tbs)
        if fields[0][0] == 0xA0:
            fields = fields[1:]
        # serialNumber, signature, issuer, validity, subject, subjectPublicKeyInfo, then the optional fields.
        self.inner_alg = fields[1][1]
        (_, self.key_alg, _), (_, key, _) = items(fields[5][1])
        self.key = key[1:]
        self.key_usage = None
        for tag, contents, _ in fields[6:]:
            if tag != 0xA3:
                continue
            for _, extension, _ in items(items(contents)[0][1]):
                parts = items(extension)
                if parts[0][2] == ID_CE_KEY_USAGE:
                    ((_, bits, _),) = items(parts[-1][1])
                    self.key_usage = {
                        name
                        for i, name in enumerate(KEY_USAGE)
                        if 1 + i // 8 < len(bits) and bits[1 + i // 8] >> (7 - i % 8) & 1
                    }


def verify(cert: Certificate, issuer: Certificate) -> bool:
    if {cert.outer_alg, cert.inner_alg, issuer.key_alg} != {ID_ML_DSA_65}:
        return False
    path = pathlib.Path(__file__).with_name("fips204-mldsa.kat.py")
    spec = importlib.util.spec_from_file_location("fips204", path)
    fips204 = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fips204)
    return fips204.verify(issuer.key, cert.tbs, b"", cert.signature)


def usage(cert: Certificate) -> bool:
    if cert.key_alg != ID_ML_DSA_65 or cert.key_usage is None:
        return True
    return bool(cert.key_usage & NEEDS_ONE_OF) and not cert.key_usage & FORBIDS


def main(argv: list[str]) -> int:
    certs = [Certificate(bytes.fromhex("".join(a.split()))) for a in " ".join(argv[1:]).split(",")]
    if argv[:1] == ["verify"] and len(certs) == 2:
        answer = verify(*certs)
    elif argv[:1] == ["usage"] and len(certs) == 1:
        answer = usage(*certs)
    else:
        print(__doc__, file=sys.stderr)
        return 2
    print("true" if answer else "false")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
