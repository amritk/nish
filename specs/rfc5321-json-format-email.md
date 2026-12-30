---
title: "SMTP Mailboxes for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc5321-json-format-email-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-29
keyword:
  - email
  - SMTP
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC5321:

--- abstract

A profile of RFC 5321 for nish/json-format (std/json-format.ts): `isEmail`, which answers whether a whole string is a mailbox of SMTP.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isEmail` is the check behind JSON Schema's `email` format. It reads the `Mailbox`
rule of {{Section 4.1.2 of RFC5321}} within the lengths of
{{Section 4.5.3.1 of RFC5321}}, with the narrowings {{narrower}} states. It sends
no mail and looks up no domain. specs/rfc5322-json-format-email.md holds the same
function to RFC 5322's `addr-spec`.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isEmail = (s: string): boolean
~~~

# The Mailbox

> Mailbox = Local-part "@" ( Domain / address-literal )
> {{Section 4.1.2 of RFC5321}}
{: #R-MAILBOX gi="blockquote"}

isEmail MUST answer false unless the whole string is a `Mailbox` inside the
lengths below, and true when it also passes the rules of {{narrower}}.
{: #R-ANSWER}

# The Local Part

> Local-part = Dot-string / Quoted-string
> {{Section 4.1.2 of RFC5321}}
{: #R-LOCAL gi="blockquote"}

> Dot-string = Atom \*("." Atom)
> {{Section 4.1.2 of RFC5321}}
{: #R-LOCAL-DOTS gi="blockquote"}

> Atom = 1\*atext
> {{Section 4.1.2 of RFC5321}}
{: #R-ATEXT gi="blockquote"}

> Quoted-string = DQUOTE \*QcontentSMTP DQUOTE
> {{Section 4.1.2 of RFC5321}}
{: #R-QUOTED gi="blockquote"}

> quoted-pairSMTP = %d92 %d32-126
> {{Section 4.1.2 of RFC5321}}
{: #R-PAIR gi="blockquote"}

> qtextSMTP = %d32-33 / %d35-91 / %d93-126
> {{Section 4.1.2 of RFC5321}}
{: #R-QTEXT gi="blockquote"}

> The maximum total length of a user name or other local-part is 64 octets.
> {{Section 4.5.3.1.1 of RFC5321}}
{: #R-LOCAL-LENGTH gi="blockquote"}

`atext` is RFC 5322's: the letters, the digits and the 19 marks the properties
below name. The 64 octets count the quotes of a quoted string.

Only the lengths of the local part and of the domain are checked. The limit of
256 octets {{Section 4.5.3.1.3 of RFC5321}} puts on a path, which is a mailbox in
angle brackets with any source route, is not, so a string isEmail answers true
for can be too long for a path.

# The Domain

> Domain = sub-domain \*("." sub-domain)
> {{Section 4.1.2 of RFC5321}}
{: #R-DOMAIN gi="blockquote"}

> sub-domain = Let-dig \[Ldh-str\]
> {{Section 4.1.2 of RFC5321}}
{: #R-SUB-DOMAIN gi="blockquote"}

> Ldh-str = \*( ALPHA / DIGIT / "-" ) Let-dig
> {{Section 4.1.2 of RFC5321}}
{: #R-LDH gi="blockquote"}

> The maximum total length of a domain name or number is 255 octets.
> {{Section 4.5.3.1.2 of RFC5321}}
{: #R-DOMAIN-LENGTH gi="blockquote"}

The grammar admits a domain of one label, so isEmail answers true for
`joe@localhost`. {{Section 2.3.5 of RFC5321}} forbids local nicknames and
unqualified names in SMTP. That is a rule for the programs that
send mail, and isEmail does not check it.

# Address Literals

> address-literal = "\[" ( IPv4-address-literal / IPv6-address-literal / General-address-literal ) "\]"
> {{Section 4.1.2 of RFC5321}}
{: #R-LITERAL gi="blockquote"}

> IPv4-address-literal = Snum 3("." Snum)
> {{Section 4.1.3 of RFC5321}}
{: #R-V4 gi="blockquote"}

> IPv6-address-literal = "IPv6:" IPv6-addr
> {{Section 4.1.3 of RFC5321}}
{: #R-V6 gi="blockquote"}

> General-address-literal = Standardized-tag ":" 1\*dcontent
> {{Section 4.1.3 of RFC5321}}
{: #R-GENERAL gi="blockquote"}

> dcontent = %d33-90 / ; Printable US-ASCII %d94-126 ; excl. "\[", "\\", "\]"
> {{Section 4.1.3 of RFC5321}}
{: #R-DCONTENT gi="blockquote"}

An address after `IPv6:` is read as RFC 4291 writes one, so `::` may stand for a
single group. The comments on `IPv6-comp` and `IPv6v4-comp` ask for two, but the
text is also a `General-address-literal`, so the grammar has it either way. A tag is not looked
up in IANA's registry.

# Narrower Than the Grammar {#narrower}

isEmail MUST answer false when a number of an IPv4 address, alone or at the end of
an IPv6 address, has more than one digit and starts with `0`.
{: #R-SNUM-ZERO}

isEmail MUST answer false when an address literal starts with the tag `IPv6:`, in
any case, and no IPv6 address follows it.
{: #R-V6-TAG}

isEmail MUST answer false when a domain name is longer than 253 characters, has a
label longer than 63, or has a label that starts with `xn--`, in either case, and
does not have two characters or more after its last hyphen.
{: #R-HOST}

The RFC's grammar admits all three. They are this module's rules: the first two
refuse a literal that programs read differently or that claims an address it does
not hold, and the third is the one `isHostname` has.

~~~ ts-property
// P-TAB covers R-QTEXT, R-PAIR — a tab is refused between quotes, with or without a backslash
forall (a: string /* 0..8 alpha digit */) => !isEmail("\"" + a + "\t" + a + "\"@example.com") && !isEmail("\"" + a + "\\\t" + a + "\"@example.com")
~~~

~~~ ts-property
// P-FOLD covers R-QTEXT, R-PAIR — a folded line is refused between quotes, and so is a quoted CR or LF
forall (a: string /* 0..8 alpha digit */) => !isEmail("\"" + a + "\r\n " + a + "\"@example.com") && !isEmail("\"" + a + "\\\r\"@example.com") && !isEmail("\"" + a + "\\\n\"@example.com")
~~~

~~~ ts-property
// P-ATOM covers R-ATEXT — every character of atext is an atom alone and among letters
// samples: 256
forall (a: string /* 1..1 "!#$%&'*+-/=?^_`{|}~azAZ09" */, b: string /* 0..6 alpha digit */) => isEmail(a + "@example.com") && isEmail(b + a + "." + a + b + "@example.com")
~~~

~~~ ts-property
// P-NO-ATOM covers R-ATEXT — a character outside atext is refused in an atom
// samples: 200
forall (a: string /* 1..1 " (),:;<>@[]\\" */) => !isEmail("a" + a + "b@example.com") && !isEmail(a + "@example.com")
~~~

~~~ ts-property
// P-QUOTED covers R-QUOTED, R-QTEXT — printable text without a quote or a backslash may stand between quotes
// samples: 256
forall (a: string /* 0..40 " !#$%&'()*+,-./0123456789:;<=>?@AZ[]^_`az{|}~" */) => isEmail("\"" + a + "\"@example.com")
~~~

~~~ ts-property
// P-PAIR covers R-PAIR — a backslash quotes any printable character
// samples: 200
forall (a: string /* 1..1 ascii-printable */) => isEmail("\"\\" + a + "\"@example.com")
~~~

~~~ ts-property
// P-BACKTICK covers R-DOMAIN, R-GENERAL, R-V6 — the character before `a` is refused in a domain, in a tag and in an IPv6 address
// samples: 50
forall (a: string /* 1..4 "abcdef" */, b: string /* 1..1 "`" */) => !isEmail("joe@" + a + b + a) && !isEmail("joe@[" + a + b + a + ":x]") && !isEmail("joe@[IPv6:" + b + "::]") && isEmail("joe@[IPv6:" + a + "::]")
~~~

~~~ ts-property
// P-CONTENT covers R-GENERAL — the content of a general literal is any printable character but a space, a bracket and a backslash
// samples: 200
forall (a: string /* 1..20 "!\"#$%&'()*+,-./09:;<=>?@AZ^_`az{|}~" */) => isEmail("joe@[tag:" + a + "]")
~~~

# Test Vectors

The local part `"Joe\,Smith"` and the literal `[123.255.37.2]` are the ones RFC
5321 prints. Every row's source is a reference written from the grammar, with
Python's `ipaddress` for the addresses. The rows named `M4-`, `M6-` and `MH-` put
the addresses and names of the other specs of this module in a mailbox. No row
holds a control character. The properties hold a tab, a CR and an LF, and a
contract cannot write the others.

The strings the table writes with an escape, each as it is on a line of its own:

~~~
"Joe\,Smith"@example.com
"joe smith"@example.com
"joe@smith"@example.com
""@example.com
" !#[]~"@example.com
"a\"b"@example.com
"a\\"@example.com
"\ \~"@example.com
"\a"@example.com
"é"@example.com
"\é"@example.com
"joe@example.com
"
"\
"a\"@example.com
a"b"@example.com
"a"b@example.com
"a".b@example.com
"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"@a
"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"@a
joe@[tag:a\b]
~~~

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| M-PLAIN | `isEmail("joe@example.com")` | `true` | R-LOCAL, R-MAILBOX, R-ANSWER | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example.com"'` | a dot string of one atom |
| M-DOTS | `isEmail("joe.q.smith@example.com")` | `true` | R-LOCAL-DOTS | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe.q.smith@example.com"'` | three atoms |
| M-ATEXT | `isEmail("!#$%&'*+-/=?^_{}~@example.com")` | `true` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"!#$%&\u0027*+-/=?^_{}~@example.com"'` | the marks an atom may hold, but for the backtick and the bar |
| M-EDGES | `isEmail("azAZ09@example.com")` | `true` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"azAZ09@example.com"'` | the first and last letters and digits |
| M-DOT-FIRST | `isEmail(".joe@example.com")` | `false` | R-LOCAL-DOTS | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '".joe@example.com"'` | a dot first |
| M-DOT-LAST | `isEmail("joe.@example.com")` | `false` | R-LOCAL-DOTS | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe.@example.com"'` | a dot last |
| M-DOT-TWICE | `isEmail("joe..smith@example.com")` | `false` | R-LOCAL-DOTS | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe..smith@example.com"'` | two dots together |
| M-NO-LOCAL | `isEmail("@example.com")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"@example.com"'` | no local part |
| M-NO-AT | `isEmail("example.com")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"example.com"'` | no `@` |
| M-NO-DOMAIN | `isEmail("joe@")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@"'` | no domain |
| M-AT-TWICE | `isEmail("joe@smith@example.com")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@smith@example.com"'` | two `@` |
| M-EMPTY | `isEmail("")` | `false` | R-ANSWER | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '""'` | the empty string |
| M-SPACE | `isEmail("joe smith@example.com")` | `false` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe smith@example.com"'` | a space in an atom |
| M-UTF8 | `isEmail("jösé@example.com")` | `false` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"jösé@example.com"'` | letters outside ASCII |
| M-ANGLE | `isEmail("<joe@example.com>")` | `false` | R-ANSWER | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"<joe@example.com>"'` | in angle brackets |
| M-NAME | `isEmail("Joe <joe@example.com>")` | `false` | R-ANSWER | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"Joe <joe@example.com>"'` | with a display name |
| M-COMMENT | `isEmail("joe(smith)@example.com")` | `false` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe(smith)@example.com"'` | a comment |
| M-SPACE-AT | `isEmail("joe @example.com")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe @example.com"'` | a space before the `@` |
| M-AT-SPACE | `isEmail("joe@ example.com")` | `false` | R-MAILBOX | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@ example.com"'` | a space after the `@` |
| M-LOCAL-64 | `isEmail("llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll@example.com")` | `true` | R-LOCAL-LENGTH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll@example.com"'` | a local part of 64 characters |
| M-LOCAL-65 | `isEmail("lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll@example.com")` | `false` | R-LOCAL-LENGTH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll@example.com"'` | a local part of 65 characters |
| M-QUOTED-JOE | `isEmail("\"Joe\\,Smith\"@example.com")` | `true` | R-QUOTED, R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"Joe\\,Smith\"@example.com"'` | the local part of Section 4.1.2's example |
| M-QUOTED | `isEmail("\"joe smith\"@example.com")` | `true` | R-LOCAL, R-QUOTED, R-QTEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"joe smith\"@example.com"'` | a space in a quoted string |
| M-QUOTED-AT | `isEmail("\"joe@smith\"@example.com")` | `true` | R-QUOTED, R-QTEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"joe@smith\"@example.com"'` | an `@` in a quoted string |
| M-QUOTED-EMPTY | `isEmail("\"\"@example.com")` | `true` | R-QUOTED | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"\"@example.com"'` | an empty quoted string |
| M-QUOTED-EDGES | `isEmail("\" !#[]~\"@example.com")` | `true` | R-QTEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\" !#[]~\"@example.com"'` | the first and last character of each range |
| M-QUOTED-QUOTE | `isEmail("\"a\\\"b\"@example.com")` | `true` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"a\\\"b\"@example.com"'` | a quoted quote |
| M-QUOTED-BACKSLASH | `isEmail("\"a\\\\\"@example.com")` | `true` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"a\\\\\"@example.com"'` | a quoted backslash |
| M-QUOTED-PAIR-EDGES | `isEmail("\"\\ \\~\"@example.com")` | `true` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"\\ \\~\"@example.com"'` | the first and last character a pair may hold |
| M-QUOTED-LETTERS | `isEmail("\"\\a\"@example.com")` | `true` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"\\a\"@example.com"'` | a quoted letter |
| M-QUOTED-UTF8 | `isEmail("\"é\"@example.com")` | `false` | R-QTEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"é\"@example.com"'` | a letter outside ASCII in a quoted string |
| M-QUOTED-PAIR-UTF8 | `isEmail("\"\\é\"@example.com")` | `false` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"\\é\"@example.com"'` | a quoted letter outside ASCII |
| M-QUOTED-OPEN | `isEmail("\"joe@example.com")` | `false` | R-QUOTED | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"joe@example.com"'` | no closing quote |
| M-QUOTED-ONE | `isEmail("\"")` | `false` | R-QUOTED | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\""'` | one quote |
| M-QUOTED-CUT | `isEmail("\"\\")` | `false` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"\\"'` | a backslash and nothing after it |
| M-QUOTED-ESCAPED-END | `isEmail("\"a\\\"@example.com")` | `false` | R-PAIR | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"a\\\"@example.com"'` | a quoted closing quote |
| M-QUOTED-INSIDE | `isEmail("a\"b\"@example.com")` | `false` | R-ATEXT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"a\"b\"@example.com"'` | a quote inside an atom |
| M-QUOTED-AFTER | `isEmail("\"a\"b@example.com")` | `false` | R-QUOTED | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"a\"b@example.com"'` | an atom after a quoted string |
| M-QUOTED-DOT | `isEmail("\"a\".b@example.com")` | `false` | R-QUOTED | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"a\".b@example.com"'` | a quoted string in a dot string |
| M-QUOTED-64 | `isEmail("\"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq\"@a")` | `true` | R-LOCAL-LENGTH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq\"@a"'` | a quoted string of 64 characters with its quotes |
| M-QUOTED-65 | `isEmail("\"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq\"@a")` | `false` | R-LOCAL-LENGTH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"\"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq\"@a"'` | one of 65 |
| M-LITERAL-255 | `isEmail("joe@[a:ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd]")` | `true` | R-DOMAIN-LENGTH, R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[a:ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd]"'` | an address literal of 255 characters with its brackets |
| M-LITERAL-256 | `isEmail("joe@[a:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd]")` | `false` | R-DOMAIN-LENGTH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[a:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd]"'` | one of 256 |
| M-V4 | `isEmail("joe@[123.255.37.2]")` | `true` | R-LITERAL, R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[123.255.37.2]"'` | the literal of Section 4.1.3's example |
| M-V6 | `isEmail("joe@[IPv6:2001:db8::1]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:db8::1]"'` | an IPv6 address literal |
| M-V6-CASE | `isEmail("joe@[iPV6:::1]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[iPV6:::1]"'` | the tag in another case |
| M-V6-NO-TAG | `isEmail("joe@[::1]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[::1]"'` | an IPv6 address with no tag |
| M-V6-EMPTY | `isEmail("joe@[IPv6:]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:]"'` | the tag and no address |
| M-V6-TEXT | `isEmail("joe@[IPv6:zzz]")` | `false` | R-V6-TAG | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:zzz]"'` | the tag and no IPv6 address |
| M-V6-TEXT-CASE | `isEmail("joe@[ipv6:zzz]")` | `false` | R-V6-TAG | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[ipv6:zzz]"'` | the tag in another case and no IPv6 address |
| M-V6-V4 | `isEmail("joe@[IPv6:1.2.3.4]")` | `false` | R-V6-TAG | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1.2.3.4]"'` | the tag and an IPv4 address |
| M-TAG-JPV6 | `isEmail("joe@[JPv6:zzz]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[JPv6:zzz]"'` | another first letter, and so another tag |
| M-TAG-IQV6 | `isEmail("joe@[IQv6:zzz]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IQv6:zzz]"'` | another second letter |
| M-TAG-IPW6 | `isEmail("joe@[IPw6:zzz]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPw6:zzz]"'` | another third letter |
| M-TAG-IPV7 | `isEmail("joe@[IPv7:zzz]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv7:zzz]"'` | another digit |
| M-TAG-IPV66 | `isEmail("joe@[IPv66:zzz]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv66:zzz]"'` | another digit after it |
| M-GENERAL | `isEmail("joe@[x-tag:!Z^~]")` | `true` | R-GENERAL, R-DCONTENT | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[x-tag:!Z^~]"'` | a general literal with the ends of each range of its content |
| M-GENERAL-HYPHEN | `isEmail("joe@[tag-:x]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag-:x]"'` | a tag that ends in a hyphen |
| M-GENERAL-HYPHEN-FIRST | `isEmail("joe@[-tag:x]")` | `true` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[-tag:x]"'` | a tag that starts with one, as `Ldh-str` may |
| M-GENERAL-NO-TAG | `isEmail("joe@[:x]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[:x]"'` | no tag |
| M-GENERAL-NO-COLON | `isEmail("joe@[tag]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag]"'` | a tag alone |
| M-GENERAL-NO-CONTENT | `isEmail("joe@[tag:]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:]"'` | no content |
| M-GENERAL-SPACE | `isEmail("joe@[tag:a b]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:a b]"'` | a space in the content |
| M-GENERAL-OPEN | `isEmail("joe@[tag:a[b]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:a[b]"'` | the character after Z in the content |
| M-GENERAL-CLOSE | `isEmail("joe@[tag:a]b]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:a]b]"'` | a closing bracket in the content |
| M-GENERAL-BACKSLASH | `isEmail("joe@[tag:a\\b]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:a\\b]"'` | a backslash in the content |
| M-GENERAL-UTF8 | `isEmail("joe@[tag:é]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[tag:é]"'` | a letter outside ASCII in the content |
| M-GENERAL-UNDERSCORE | `isEmail("joe@[t_g:x]")` | `false` | R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[t_g:x]"'` | an underscore in the tag |
| M-V6-LETTERS | `isEmail("joe@[IPv6:abcd:ef::]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:abcd:ef::]"'` | the lower-case letters of a field |
| M-LITERAL-EMPTY | `isEmail("joe@[]")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[]"'` | an empty literal |
| M-LITERAL-CUT | `isEmail("joe@[")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@["'` | an opening bracket alone |
| M-LITERAL-OPEN | `isEmail("joe@[1.2.3.4")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.4"'` | no closing bracket |
| M-LITERAL-CLOSE | `isEmail("joe@1.2.3.4]")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@1.2.3.4]"'` | no opening bracket |
| M-LITERAL-AFTER | `isEmail("joe@[1.2.3.4]a")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.4]a"'` | a letter after the closing bracket |
| M-LITERAL-SPACE | `isEmail("joe@[ 1.2.3.4]")` | `false` | R-LITERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[ 1.2.3.4]"'` | a space inside the brackets |
| M4-Q-ZEROS | `isEmail("joe@[0.0.0.0]")` | `true` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[0.0.0.0]"'` | every part at its least value |
| M4-Q-ONES | `isEmail("joe@[255.255.255.255]")` | `true` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[255.255.255.255]"'` | every part at its greatest value |
| M4-Q-WIDTHS | `isEmail("joe@[1.20.199.249]")` | `true` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.20.199.249]"'` | parts of one, two and three digits |
| M4-Q-TENS | `isEmail("joe@[10.90.100.109]")` | `true` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[10.90.100.109]"'` | a zero that is not the first digit |
| M4-Q-256-FIRST | `isEmail("joe@[256.0.0.1]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[256.0.0.1]"'` | 256 in the first part |
| M4-Q-256-LAST | `isEmail("joe@[1.0.0.256]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.0.0.256]"'` | 256 in the last part |
| M4-Q-999 | `isEmail("joe@[1.999.0.1]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.999.0.1]"'` | three nines |
| M4-Q-FOUR-DIGITS | `isEmail("joe@[1.1000.0.1]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.1000.0.1]"'` | a part of four digits |
| M4-Q-FOUR-LAST | `isEmail("joe@[1.0.0.1000]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.0.0.1000]"'` | a last part of four digits |
| M4-Q-WRAP | `isEmail("joe@[1.4294967297.0.1]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.4294967297.0.1]"'` | a part that is 1 in 32 bits |
| M4-Q-LEAD-FIRST | `isEmail("joe@[01.2.3.4]")` | `false` | R-V4, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[01.2.3.4]"'` | a leading zero in the first part |
| M4-Q-LEAD-LAST | `isEmail("joe@[1.2.3.04]")` | `false` | R-V4, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.04]"'` | a leading zero in the last part |
| M4-Q-LEAD-THREE | `isEmail("joe@[1.2.034.4]")` | `false` | R-V4, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.034.4]"'` | a leading zero before two digits |
| M4-Q-ZERO-ZERO | `isEmail("joe@[1.00.3.4]")` | `false` | R-V4, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.00.3.4]"'` | two zeros |
| M4-Q-THREE | `isEmail("joe@[1.2.3]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3]"'` | three parts |
| M4-Q-FIVE | `isEmail("joe@[1.2.3.4.5]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.4.5]"'` | five parts |
| M4-Q-ONE | `isEmail("joe@[16909060]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[16909060]"'` | one number |
| M4-Q-DOT-FIRST | `isEmail("joe@[.1.2.3]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[.1.2.3]"'` | an empty first part |
| M4-Q-DOT-TWICE | `isEmail("joe@[1..2.3]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1..2.3]"'` | an empty second part |
| M4-Q-DOT-LAST | `isEmail("joe@[1.2.3.]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.]"'` | an empty last part |
| M4-Q-DOT-AFTER | `isEmail("joe@[1.2.3.4.]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3.4.]"'` | a dot after the fourth part |
| M4-Q-COMMA | `isEmail("joe@[1,2,3,4]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1,2,3,4]"'` | commas for the dots |
| M4-Q-SLASH | `isEmail("joe@[1.2.3./]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[1.2.3./]"'` | the character before 0 |
| M4-Q-HEX | `isEmail("joe@[0x1.2.3.4]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[0x1.2.3.4]"'` | a hexadecimal part |
| M4-Q-SIGN | `isEmail("joe@[+1.2.3.4]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[+1.2.3.4]"'` | a sign |
| M4-Q-PREFIX | `isEmail("joe@[10.0.0.0/8]")` | `false` | R-V4 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[10.0.0.0/8]"'` | a prefix length after |
| M6-A-FULL | `isEmail("joe@[IPv6:ABCD:EF01:2345:6789:ABCD:EF01:2345:6789]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:ABCD:EF01:2345:6789:ABCD:EF01:2345:6789]"'` | the first example of the preferred form |
| M6-A-SHORT-FIELDS | `isEmail("joe@[IPv6:2001:DB8:0:0:8:800:200C:417A]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:DB8:0:0:8:800:200C:417A]"'` | the second, with no leading zeros |
| M6-A-MULTICAST | `isEmail("joe@[IPv6:FF01:0:0:0:0:0:0:101]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:FF01:0:0:0:0:0:0:101]"'` | the multicast address in full |
| M6-A-LOOPBACK-FULL | `isEmail("joe@[IPv6:0:0:0:0:0:0:0:1]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:0:0:0:0:0:0:0:1]"'` | the loopback address in full |
| M6-A-UNSPECIFIED-FULL | `isEmail("joe@[IPv6:0:0:0:0:0:0:0:0]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:0:0:0:0:0:0:0:0]"'` | the unspecified address in full |
| M6-A-UNICAST | `isEmail("joe@[IPv6:2001:DB8::8:800:200C:417A]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:DB8::8:800:200C:417A]"'` | the unicast address compressed |
| M6-A-MULTICAST-SHORT | `isEmail("joe@[IPv6:FF01::101]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:FF01::101]"'` | the multicast address compressed |
| M6-A-LOOPBACK | `isEmail("joe@[IPv6:::1]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1]"'` | the loopback address compressed |
| M6-A-UNSPECIFIED | `isEmail("joe@[IPv6:::]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::]"'` | the unspecified address compressed |
| M6-A-MIXED | `isEmail("joe@[IPv6:0:0:0:0:0:0:13.1.68.3]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:0:0:0:0:0:0:13.1.68.3]"'` | the first example of the mixed form |
| M6-A-MIXED-FFFF | `isEmail("joe@[IPv6:0:0:0:0:0:FFFF:129.144.52.38]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:0:0:0:0:0:FFFF:129.144.52.38]"'` | the second |
| M6-A-MIXED-SHORT | `isEmail("joe@[IPv6:::13.1.68.3]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::13.1.68.3]"'` | the first, compressed |
| M6-A-MIXED-FFFF-SHORT | `isEmail("joe@[IPv6:::FFFF:129.144.52.38]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::FFFF:129.144.52.38]"'` | the second, compressed |
| M6-A-LOWER | `isEmail("joe@[IPv6:2001:db8::8:800:200c:417a]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:db8::8:800:200c:417a]"'` | lower-case digits |
| M6-A-LEADING-ZEROS | `isEmail("joe@[IPv6:2001:0db8:0000:0000:0008:0800:200c:417a]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:0db8:0000:0000:0008:0800:200c:417a]"'` | four digits in every field |
| M6-A-TRAILING | `isEmail("joe@[IPv6:2001:db8::]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:db8::]"'` | trailing zeros compressed |
| M6-A-ONE-LAST | `isEmail("joe@[IPv6:1:2:3:4:5:6:7::]")` | `true` | R-V6, R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7::]"'` | `::` for one group at the end |
| M6-A-ONE-FIRST | `isEmail("joe@[IPv6:::2:3:4:5:6:7:8]")` | `true` | R-V6, R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::2:3:4:5:6:7:8]"'` | `::` for one group at the start |
| M6-A-ONE-MIDDLE | `isEmail("joe@[IPv6:1:2:3::5:6:7:8]")` | `true` | R-V6, R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3::5:6:7:8]"'` | `::` for one group in the middle |
| M6-A-MIXED-ONE | `isEmail("joe@[IPv6:1:2:3:4:5::1.2.3.4]")` | `true` | R-V6, R-GENERAL | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5::1.2.3.4]"'` | `::` for one group before four decimal bytes |
| M6-A-SEVEN | `isEmail("joe@[IPv6:1:2:3:4:5:6:7]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7]"'` | seven groups |
| M6-A-NINE | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:8:9]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:8:9]"'` | nine groups |
| M6-A-TEN | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:8:9:a]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:8:9:a]"'` | ten groups |
| M6-A-EIGHT-AND | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:8::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:8::]"'` | eight groups and `::`, which must stand for one or more |
| M6-A-EIGHT-MIDDLE | `isEmail("joe@[IPv6:1:2:3:4::5:6:7:8]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4::5:6:7:8]"'` | eight groups around `::` |
| M6-A-EIGHT-FIRST | `isEmail("joe@[IPv6:::1:2:3:4:5:6:7:8]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1:2:3:4:5:6:7:8]"'` | eight groups after `::` |
| M6-A-TWICE | `isEmail("joe@[IPv6:1::2::3]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1::2::3]"'` | `::` twice |
| M6-A-TWICE-ENDS | `isEmail("joe@[IPv6:::1::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1::]"'` | `::` at both ends |
| M6-A-TRIPLE | `isEmail("joe@[IPv6::::1]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6::::1]"'` | three colons |
| M6-A-TRIPLE-END | `isEmail("joe@[IPv6:1:::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:::]"'` | three colons at the end |
| M6-A-COLON | `isEmail("joe@[IPv6::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6::]"'` | one colon |
| M6-A-COLON-GROUP | `isEmail("joe@[IPv6::1]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6::1]"'` | one colon before a last group |
| M6-A-COLON-FIRST | `isEmail("joe@[IPv6::1:2:3:4:5:6:7]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6::1:2:3:4:5:6:7]"'` | an empty first field |
| M6-A-COLON-LAST | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:]"'` | an empty last field |
| M6-A-COLON-NINTH | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:8:]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:8:]"'` | a colon after eight groups |
| M6-A-COLON-AFTER | `isEmail("joe@[IPv6:1::2:]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1::2:]"'` | an empty last field after `::` |
| M6-A-FIVE-DIGITS | `isEmail("joe@[IPv6:12345::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:12345::]"'` | a field of five digits |
| M6-A-FIVE-LAST | `isEmail("joe@[IPv6:::12345]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::12345]"'` | a last field of five digits |
| M6-A-FIVE-ZERO | `isEmail("joe@[IPv6:::00001]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::00001]"'` | five digits whose value fits |
| M6-A-G | `isEmail("joe@[IPv6:::g]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::g]"'` | the letter after f |
| M6-A-G-UPPER | `isEmail("joe@[IPv6:::G]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::G]"'` | the letter after F |
| M6-A-AT | `isEmail("joe@[IPv6:::@]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::@]"'` | the character before A |
| M6-A-SLASH | `isEmail("joe@[IPv6:::/]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::/]"'` | the character before 0 |
| M6-A-SEMICOLON | `isEmail("joe@[IPv6:1;2:3:4:5:6:7:8]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1;2:3:4:5:6:7:8]"'` | a semicolon for a colon |
| M6-A-ONE-FIELD | `isEmail("joe@[IPv6:1]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1]"'` | one field |
| M6-A-QUAD-SEVEN | `isEmail("joe@[IPv6:1:2:3:4:5:6:7:1.2.3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6:7:1.2.3.4]"'` | seven groups and four decimal bytes |
| M6-A-QUAD-FIVE | `isEmail("joe@[IPv6:1:2:3:4:5:1.2.3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:1.2.3.4]"'` | five groups and four decimal bytes |
| M6-A-QUAD-SIX-AND | `isEmail("joe@[IPv6:1:2:3:4:5:6::1.2.3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1:2:3:4:5:6::1.2.3.4]"'` | six groups, `::` and four decimal bytes |
| M6-A-QUAD-FIRST | `isEmail("joe@[IPv6:1.2.3.4::]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:1.2.3.4::]"'` | decimal bytes that are not the low-order ones |
| M6-A-QUAD-MIDDLE | `isEmail("joe@[IPv6:::1.2.3.4:5]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.4:5]"'` | decimal bytes before a group |
| M6-A-QUAD-256 | `isEmail("joe@[IPv6:::1.2.3.256]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.256]"'` | a decimal value of more than 8 bits |
| M6-A-QUAD-256-FIRST | `isEmail("joe@[IPv6:::256.2.3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::256.2.3.4]"'` | the same in the first |
| M6-A-QUAD-THREE | `isEmail("joe@[IPv6:::1.2.3]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3]"'` | three decimal bytes |
| M6-A-QUAD-FIVE-BYTES | `isEmail("joe@[IPv6:::1.2.3.4.5]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.4.5]"'` | five decimal bytes |
| M6-A-QUAD-ZERO | `isEmail("joe@[IPv6:::01.2.3.4]")` | `false` | R-V6, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::01.2.3.4]"'` | a leading zero in a decimal byte |
| M6-A-QUAD-ZERO-LAST | `isEmail("joe@[IPv6:::1.2.3.04]")` | `false` | R-V6, R-SNUM-ZERO | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.04]"'` | a leading zero in the last decimal byte |
| M6-A-QUAD-HEX | `isEmail("joe@[IPv6:::a.2.3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::a.2.3.4]"'` | a hexadecimal digit in a decimal byte |
| M6-A-QUAD-DOTS | `isEmail("joe@[IPv6:::1..3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1..3.4]"'` | an empty decimal byte |
| M6-A-QUAD-LONG | `isEmail("joe@[IPv6:::1.2.3.1000]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.1000]"'` | a decimal byte of four digits |
| M6-A-QUAD-COMMA | `isEmail("joe@[IPv6:::1.2,3.4]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2,3.4]"'` | a comma for a dot between decimal bytes |
| M6-A-QUAD-SLASH-AFTER | `isEmail("joe@[IPv6:::1.2.3.1/]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.1/]"'` | the character before 0 after a digit of a decimal byte |
| M6-A-QUAD-WRAP | `isEmail("joe@[IPv6:::1.2.3.4294967297]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.4294967297]"'` | a decimal byte that is 1 in 32 bits |
| M6-A-QUAD-ZEROS | `isEmail("joe@[IPv6:::0.0.0.0]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::0.0.0.0]"'` | decimal bytes of zero |
| M6-A-QUAD-ONES | `isEmail("joe@[IPv6:::255.255.255.255]")` | `true` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::255.255.255.255]"'` | decimal bytes at their greatest value |
| M6-A-QUAD-NO-BYTE | `isEmail("joe@[IPv6:::1.2.3.:]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3.:]"'` | the character after 9 for a decimal byte |
| M6-A-QUAD-SLASH | `isEmail("joe@[IPv6:::1.2.3./]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::1.2.3./]"'` | the character before 0 for a decimal byte |
| M6-A-ZONE | `isEmail("joe@[IPv6:fe80::1%eth0]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:fe80::1%eth0]"'` | a zone, which RFC 4291 does not have |
| M6-A-PREFIX | `isEmail("joe@[IPv6:2001:db8::/32]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:2001:db8::/32]"'` | a prefix of Section 2.3, which is no address |
| M6-A-BRACKETS | `isEmail("joe@[IPv6:[::1]]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:[::1]]"'` | in the brackets of a URI |
| M6-A-FULLWIDTH | `isEmail("joe@[IPv6:::１]")` | `false` | R-V6 | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@[IPv6:::１]"'` | a fullwidth digit one, which is no digit of the grammar |
| MH-H-DOMAIN | `isEmail("joe@www.example.com")` | `true` | R-DOMAIN, R-SUB-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@www.example.com"'` | three labels |
| MH-H-ONE | `isEmail("joe@localhost")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@localhost"'` | one label |
| MH-H-LETTER | `isEmail("joe@a")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a"'` | one letter |
| MH-H-UPPER | `isEmail("joe@WWW.EXAMPLE.COM")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@WWW.EXAMPLE.COM"'` | upper case |
| MH-H-DIGIT-FIRST | `isEmail("joe@3com.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@3com.example"'` | a label that starts with a digit |
| MH-H-DIGIT-LABEL | `isEmail("joe@411.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@411.example"'` | a label that is all digits |
| MH-H-DIGIT-LAST | `isEmail("joe@example9")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example9"'` | a label that ends with a digit |
| MH-H-QUAD | `isEmail("joe@1.2.3.4")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@1.2.3.4"'` | a domain in the dotted-decimal form, which `isHostname` refuses |
| MH-H-LAST-DIGIT | `isEmail("joe@a.1")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a.1"'` | a last label that is all digits, which `isHostname` refuses |
| MH-H-HYPHEN | `isEmail("joe@a-b.c-d-e.example")` | `true` | R-DOMAIN, R-SUB-DOMAIN, R-LDH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a-b.c-d-e.example"'` | hyphens inside labels |
| MH-H-HYPHENS | `isEmail("joe@a---b.example")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a---b.example"'` | hyphens third and fourth, with one before them |
| MH-H-HYPHENS-LATER | `isEmail("joe@abc--d.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@abc--d.example"'` | hyphens fourth and fifth |
| MH-H-HYPHEN-THIRD | `isEmail("joe@ab-c.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@ab-c.example"'` | a hyphen third alone |
| MH-H-HYPHEN-FOURTH | `isEmail("joe@abc-d.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@abc-d.example"'` | a hyphen fourth alone |
| MH-H-63 | `isEmail("joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example"'` | a label of 63 characters |
| MH-H-63-ONE | `isEmail("joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"'` | a name of one label, of 63 characters |
| MH-H-64 | `isEmail("joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example")` | `false` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example"'` | a label of 64 characters |
| MH-H-64-LAST | `isEmail("joe@example.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")` | `false` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"'` | a last label of 64 characters |
| MH-H-253 | `isEmail("joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"'` | a name of 253 characters |
| MH-H-254 | `isEmail("joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb")` | `false` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"'` | a name of 254 characters |
| MH-H-DOT | `isEmail("joe@.")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@."'` | a dot |
| MH-H-DOT-FIRST | `isEmail("joe@.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@.example"'` | an empty first label |
| MH-H-DOT-LAST | `isEmail("joe@example.")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example."'` | a dot after the last label, which the root's name has |
| MH-H-DOT-TWICE | `isEmail("joe@a..example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a..example"'` | an empty label |
| MH-H-HYPHEN-FIRST | `isEmail("joe@-a.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@-a.example"'` | a hyphen first |
| MH-H-HYPHEN-LAST | `isEmail("joe@a-.example")` | `false` | R-DOMAIN, R-LDH | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a-.example"'` | a hyphen last |
| MH-H-HYPHEN-END | `isEmail("joe@example.a-")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example.a-"'` | a hyphen last in the name |
| MH-H-HYPHEN-TOP | `isEmail("joe@example.-a")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example.-a"'` | a hyphen first in the last label |
| MH-H-UNDERSCORE | `isEmail("joe@a_b.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a_b.example"'` | an underscore |
| MH-H-SPACE | `isEmail("joe@a b.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a b.example"'` | a space |
| MH-H-PORT | `isEmail("joe@example:80")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example:80"'` | a port |
| MH-H-SLASH | `isEmail("joe@a/b.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a/b.example"'` | the character before 0 |
| MH-H-BRACE | `isEmail("joe@a{b.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a{b.example"'` | the character after z |
| MH-H-COMMA | `isEmail("joe@a,b.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@a,b.example"'` | a comma |
| MH-H-UMLAUT | `isEmail("joe@bücher.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@bücher.example"'` | a letter outside ASCII |
| MH-H-XN | `isEmail("joe@xn--9n2bp8q.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--9n2bp8q.example"'` | a label with the `xn--` prefix |
| MH-H-XN-UPPER | `isEmail("joe@XN--9N2BP8Q.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@XN--9N2BP8Q.example"'` | the same in upper case |
| MH-H-XN-MIXED | `isEmail("joe@xN--bcher-kva.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xN--bcher-kva.example"'` | the prefix in mixed case |
| MH-H-XN-TWO | `isEmail("joe@xn--a-ab.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--a-ab.example"'` | two characters after the last hyphen |
| MH-H-XN-ONE | `isEmail("joe@xn--ab-a.example")` | `false` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--ab-a.example"'` | one character after the last hyphen |
| MH-H-XN-ONE-ONLY | `isEmail("joe@xn--a.example")` | `false` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--a.example"'` | the prefix and one character |
| MH-H-XN-SHORT | `isEmail("joe@xn--ab.example")` | `true` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--ab.example"'` | the prefix and two characters |
| MH-H-XN-BARE | `isEmail("joe@xn--.example")` | `false` | R-DOMAIN | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xn--.example"'` | the prefix alone, which ends in a hyphen |
| MH-H-AB | `isEmail("joe@ab--cd.example")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@ab--cd.example"'` | another reserved label |
| MH-H-XM | `isEmail("joe@xm--cd.example")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xm--cd.example"'` | a reserved label with the right first letter |
| MH-H-XM-SHORT | `isEmail("joe@xm--c.example")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@xm--c.example"'` | a reserved label with the right first letter and one character after its hyphens |
| MH-H-YN | `isEmail("joe@yn--cd.example")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@yn--cd.example"'` | a reserved label with the right second letter |
| MH-H-RESERVED-LAST | `isEmail("joe@example.ab--cd")` | `true` | R-DOMAIN, R-HOST | `python3 -I ../specs/rfc5321-json-format-email.ref.py email '"joe@example.ab--cd"'` | a reserved last label |

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format; see specs/rfc2673-json-format-ipv4.md.

Out of scope: isIpv6, an RFC 4291 format; see specs/rfc4291-json-format-ipv6.md.

Out of scope: isHostname, an RFC 1123 format; see specs/rfc1123-json-format-hostname.md.

Out of scope: isUuid, an RFC 4122 format; see specs/rfc4122-json-format-uuid.md.

Out of scope: isRegex, nish/regex's own grammar.

Out of scope: isUri, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isUriReference, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isIri, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

Out of scope: isIriReference, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

Out of scope: isUriTemplate, an RFC 6570 format; see specs/rfc6570-json-format-uri-template.md.

Out of scope: jsonFormatId, the dispatcher's name lookup, which is this module's own interface.

Out of scope: jsonFormatCheck, the dispatcher over these predicates, which is this module's own interface.

Out of scope: jsonFormatValidate, the two dispatcher calls in one.

Out of scope: JSON_FORMAT_VALID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_INVALID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_UNKNOWN, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DATE_TIME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DATE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_TIME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DURATION, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_EMAIL, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_HOSTNAME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IPV4, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IPV6, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_UUID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI_REFERENCE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IRI, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IRI_REFERENCE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI_TEMPLATE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_REGEX, a constant the dispatcher answers or takes.
