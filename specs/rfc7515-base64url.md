---
title: "nish/crypto/base64url — the unpadded base64url of JWS"
abbrev: nish/crypto/base64url
docname: draft-rfc7515-base64url-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-30
author:
  - name: Nish Authors
    org: nish
normative:
  RFC4648:
  RFC7515:
--- abstract

Status: proposed. Module: std/crypto/base64url.ts (nish/crypto/base64url).
The base64url text of RFC 7515 Section 2, which carries no padding: its
encoder, and a decoder that answers null for any text the encoder does not
write.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 7515 writes the protected header, the payload and the signature of a JSON
Web Signature in base64url without padding, and its Appendix C shows how to
encode and decode it. This contract tests base64urlEncode and base64urlDecode
against that definition.

RFC 7515 prints two of the expected values, each a row in each direction:
Appendix C's example, and Section 2's empty string for no octets. The others
come from specs/rfc7515-base64url.ref.py, which is written from the prose of
RFC 7515 Section 2 and RFC 4648 and does not follow Appendix C's C# functions.
It gives the two printed values as well.

The refusals do not come from Appendix C's decoder. Read literally, it takes a
plus sign, a slash, or a text whose length with its padding is a multiple of
four. They rest on Section 2, which leaves those characters out of the
encoding, and on the restriction Section 5.2 puts on a decoder. The refusal of
pad bits that are not zero is one RFC 4648 Section 3.5 allows and RFC 7515
does not mention.

The rfc4648-base64 contract tests the same two functions against RFC 4648. That
RFC prints no vectors for the URL-safe alphabet, so it does so with properties
alone.

# Interface

~~~ ts-interface
// module: nish/crypto/base64url
export const base64urlEncode = (data: u8[]): string
export const base64urlDecode = (text: string): u8[] | null
~~~

# Encoding {#encoding}

> Base64 encoding using the URL- and filename-safe character set defined in Section 5 of RFC 4648 [RFC4648], with all trailing '=' characters omitted (as permitted by Section 3.2) and without the inclusion of any line breaks, whitespace, or other additional characters.
>
> {{Section 2 of RFC7515}}
{: #R-DEFINITION gi="blockquote"}

> Note that the base64url encoding of the empty octet sequence is the empty string.
>
> {{Section 2 of RFC7515}}
{: #R-EMPTY gi="blockquote"}

> The octet sequence below encodes into the string below, which when decoded, reproduces the octet sequence.
>
> {{Appendix C of RFC7515}}
{: #R-EXAMPLE gi="blockquote"}

base64urlEncode MUST return the base64url encoding of data.
{: #R-ENCODE}

~~~ ts-property
// P-ENCODE-LENGTH covers R-DEFINITION, R-ENCODE — n octets are 4n/3 characters, rounded up: no padding fills the last group
// samples: 128
forall (x: u8[] /* 0..96 */) => {
  const over = base64urlEncode(x).length * 3 - x.length * 4;
  return over >= 0 && over <= 2;
}
~~~

# Decoding {#decoding}

> Specifically, if the length mod 4 is 0, no padding is added; if the length mod 4 is 2, two '=' padding characters are added; if the length mod 4 is 3, one '=' padding character is added; if the length mod 4 is 1, the input is malformed.
>
> {{Appendix C of RFC7515}}
{: #R-LENGTHS gi="blockquote"}

> Base64url-decode the encoded representation of the JWS Protected Header, following the restriction that no line breaks, whitespace, or other additional characters have been used.
>
> {{Section 5.2 of RFC7515}}
{: #R-RESTRICTION gi="blockquote"}

base64urlDecode MUST return the octets whose base64url encoding is text.
{: #R-DECODE}

base64urlDecode MUST return null when text holds a character outside the
URL-safe alphabet, a padding character included.
{: #R-REFUSE-CHAR}

base64urlDecode MUST return null when the length of text mod 4 is 1.
{: #R-REFUSE-LENGTH}

base64urlDecode MUST return null when a pad bit of the last character of text
is set, as {{Section 3.5 of RFC4648}} allows.
{: #R-REFUSE-BITS}

~~~ ts-property
// P-ROUND-TRIP covers R-DEFINITION, R-ENCODE, R-DECODE — the decoding of the encoding of x is x
// samples: 128
forall (x: u8[] /* 0..96 */) => {
  const d = base64urlDecode(base64urlEncode(x));
  return d !== null && unwrap(d) === x;
}
~~~

~~~ ts-property
// P-CANONICAL covers R-DECODE, R-REFUSE-LENGTH, R-REFUSE-BITS — a text of the alphabet is refused, or is the encoding of what it decodes to
// samples: 256
forall (t: string /* 0..9 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */) => {
  const d = base64urlDecode(t);
  return d === null || base64urlEncode(unwrap(d)) === t;
}
~~~

~~~ ts-property
// P-LENGTH-1 covers R-LENGTHS, R-REFUSE-LENGTH — a text of the alphabet whose length mod 4 is 1 is refused
// samples: 64
forall (t: string /* 1..37 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */) => base64urlDecode(t) === null
where t.length % 4 === 1
~~~

P-OTHER and P-CONTROL put one character in each place of a full group and in
each place of an ending of two and of three characters. No other character of
their texts sets a pad bit, and no text has a length of 1 mod 4, so the one
character is what is refused. P-CONTROL draws U+007F as i = 0 and U+0000 to U+001F as 1 to 32.

~~~ ts-property
// P-OTHER covers R-RESTRICTION, R-REFUSE-CHAR — a printable character outside the alphabet is refused in each place of a group and of a short ending
// samples: 256
forall (
  x: string /* 1..1 " !\"#$%&'()*+,./:;<=>?@[\\]^`{|}~" */,
  g: string /* 4..4 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */,
  t: string /* 3..3 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */,
) => {
  const a = t.charAt(0);
  const b = t.charAt(1);
  const c = t.charAt(2);
  return base64urlDecode(g + (x + t)) === null && base64urlDecode(g + (a + (x + (b + c)))) === null && base64urlDecode(g + (a + (b + (x + c)))) === null && base64urlDecode(g + (t + x)) === null && base64urlDecode(g + (x + "A")) === null && base64urlDecode(g + ("A" + x)) === null && base64urlDecode(g + (x + "AA")) === null && base64urlDecode(g + ("A" + (x + "A"))) === null && base64urlDecode(g + ("AA" + x)) === null;
}
~~~

~~~ ts-property
// P-CONTROL covers R-RESTRICTION, R-REFUSE-CHAR — a control character is refused in each place of a group and of a short ending
// samples: 256
forall (
  i: i32 /* 0..32 */,
  g: string /* 4..4 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */,
  t: string /* 3..3 "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" */,
) => {
  const x = unwrap(ascii(le64((i + 127) % 128).slice(0, 1)));
  const a = t.charAt(0);
  const b = t.charAt(1);
  const c = t.charAt(2);
  return base64urlDecode(g + (x + t)) === null && base64urlDecode(g + (a + (x + (b + c)))) === null && base64urlDecode(g + (a + (b + (x + c)))) === null && base64urlDecode(g + (t + x)) === null && base64urlDecode(g + (x + "A")) === null && base64urlDecode(g + ("A" + x)) === null && base64urlDecode(g + (x + "AA")) === null && base64urlDecode(g + ("A" + (x + "A"))) === null && base64urlDecode(g + ("AA" + x)) === null;
}
~~~

~~~ ts-property
// P-WHITESPACE covers R-RESTRICTION, R-REFUSE-CHAR — whitespace before or after an encoding is refused, never trimmed
// samples: 128
forall (x: u8[] /* 0..24 */, w: string /* 1..2 " \t\n\r" */) => base64urlDecode(base64urlEncode(x) + w) === null && base64urlDecode(w + base64urlEncode(x)) === null
~~~

# Out of Scope

Only one row, N-WIDE, tries a character above U+007F.

Both functions refuse more than 2^31 - 1 bytes: base64urlEncode panics and
base64urlDecode answers null. No row can hold an input that long.

The six functions below write and read the padded base64 of RFC 4648 Section
4, which RFC 7515 uses only for its x5c member.

Out of scope: base64StdPadEncode, padded base64, tested by the rfc4648-base64 contract

Out of scope: base64StdPadEncodeInto, padded base64, tested by the rfc4648-base64 contract

Out of scope: base64StdPadDecodedLength, padded base64, tested by the rfc4648-base64 contract

Out of scope: base64StdPadDecode, padded base64, tested by the rfc4648-base64 contract

Out of scope: base64StdPadEncodeRange, padded base64, tested by the rfc4648-base64 contract

Out of scope: base64StdPadDecodeRange, padded base64, tested by the rfc4648-base64 contract

# Test Vectors

Appendix C prints its octets in decimal, 3 236 255 224 193, and its text as
A-z\_4ME. The rows write the octets in hex.

~~~ text
empty (length 0 octets):

~~~

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| E-APPENDIX | `base64urlEncode([03 ec ff e0 c1])` | `"A-z_4ME"` | R-DEFINITION, R-EXAMPLE, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode 03ecffe0c1` | Appendix C's example |
| E-EMPTY | `base64urlEncode(empty (length 0 octets) = [])` | `""` | R-EMPTY, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode ""` | no octets are the empty string |
| E-ONE | `base64urlEncode([03])` | `"Aw"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode 03` | one octet: two characters, and no `==` |
| E-TWO | `base64urlEncode([03 ec])` | `"A-w"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode 03ec` | two octets: three characters, and no `=` |
| E-THREE | `base64urlEncode([03 ec ff])` | `"A-z_"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode 03ecff` | three octets: four characters |
| E-DASH | `base64urlEncode([fb ef be])` | `"----"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode fbefbe` | sextet 62 is a minus sign, four times |
| E-UNDERSCORE | `base64urlEncode([ff ff ff])` | `"____"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode ffffff` | sextet 63 is an underscore, four times |
| E-ALPHABET | `base64urlEncode([00 10 83 10 51 87 20 92 8b 30 d3 8f 41 14 93 51 55 97 61 96 9b 71 d7 9f 82 18 a3 92 59 a7 a2 9a ab b2 db af c3 1c b3 d3 5d b7 e3 9e bb f3 df bf])` | `"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"` | R-DEFINITION, R-ENCODE | `python3 -I ../specs/rfc7515-base64url.ref.py encode 00108310518720928b30d38f41149351559761969b71d79f8218a39259a7a29aabb2dbafc31cb3d35db7e39ebbf3dfbf` | the 64 sextets in order are the 64 characters in order |
| D-APPENDIX | `base64urlDecode("A-z_4ME")` | `[03 ec ff e0 c1]` | R-DEFINITION, R-EXAMPLE, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_4ME"` | Appendix C's example, decoded |
| D-EMPTY | `base64urlDecode("")` | `[]` | R-EMPTY, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode ""` | the empty string is no octets |
| D-ONE | `base64urlDecode("Aw")` | `[03]` | R-LENGTHS, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode "Aw"` | length 2 mod 4: one octet |
| D-TWO | `base64urlDecode("A-w")` | `[03 ec]` | R-LENGTHS, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-w"` | length 3 mod 4: two octets |
| D-THREE | `base64urlDecode("A-z_")` | `[03 ec ff]` | R-LENGTHS, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_"` | length 0 mod 4: three octets |
| D-ALPHABET | `base64urlDecode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_")` | `[00 10 83 10 51 87 20 92 8b 30 d3 8f 41 14 93 51 55 97 61 96 9b 71 d7 9f 82 18 a3 92 59 a7 a2 9a ab b2 db af c3 1c b3 d3 5d b7 e3 9e bb f3 df bf]` | R-DEFINITION, R-DECODE | `python3 -I ../specs/rfc7515-base64url.ref.py decode "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"` | the 64 characters in order are the 64 sextets in order |
| N-PAD | `base64urlDecode("A-z_4ME=")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_4ME="` | Appendix C's text with its padding left on |
| N-PAD-TWO | `base64urlDecode("Aw==")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "Aw=="` | one octet with its padding left on |
| N-PLUS | `base64urlDecode("A+z_4ME")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A+z_4ME"` | a plus sign for the minus sign |
| N-SLASH | `base64urlDecode("A-z/4ME")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z/4ME"` | a slash for the underscore |
| N-SPACE | `base64urlDecode("A-z_ 4ME")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_ 4ME"` | a space between two groups |
| N-SPACE-IN | `base64urlDecode("A-z 4ME")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z 4ME"` | a space in place of a character |
| N-WIDE | `base64urlDecode("A-z_4Mó")` | `null` | R-RESTRICTION, R-REFUSE-CHAR | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_4Mó"` | U+00F3, whose UTF-8 bytes C3 B3 are C and 3 in their low seven bits |
| N-ONE | `base64urlDecode("A")` | `null` | R-LENGTHS, R-REFUSE-LENGTH | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A"` | one character alone |
| N-FIVE | `base64urlDecode("A-z_4")` | `null` | R-LENGTHS, R-REFUSE-LENGTH | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_4"` | one character after a full group |
| N-BITS-TWO | `base64urlDecode("Ax")` | `null` | R-REFUSE-BITS | `python3 -I ../specs/rfc7515-base64url.ref.py decode "Ax"` | `Aw` with the lowest pad bit set |
| N-BITS-THREE | `base64urlDecode("A-z_4MF")` | `null` | R-REFUSE-BITS | `python3 -I ../specs/rfc7515-base64url.ref.py decode "A-z_4MF"` | Appendix C's text with the lowest pad bit set |
