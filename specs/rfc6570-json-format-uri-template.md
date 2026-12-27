---
title: "RFC 6570 URI Templates for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc6570-json-format-uri-template-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
keyword:
  - URI template
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC6570:

--- abstract

A profile of RFC 6570 for nish/json-format (std/json-format.ts): `isUriTemplate`, which answers whether a whole string is a `URI-Template` of any of the four levels.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

This is the check behind JSON Schema's `uri-template` format. It walks the
grammar of RFC 6570, Section 2 over the whole string. It expands nothing, and
does not judge whether an expansion would be a URI.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isUriTemplate = (s: string): boolean
~~~

# The Whole String

> URI-Template = \*( literals / expression )
> {{Section 2 of RFC6570}}
{: #R-TEMPLATE gi="blockquote"}


isUriTemplate MUST answer true when the whole string matches the
`URI-Template` rule, and false for every other string.
{: #R-ANSWER}

# Literals

> literals = %x21 / %x23-24 / %x26 / %x28-3B / %x3D / %x3F-5B / %x5D / %x5F / %x61-7A / %x7E / ucschar / iprivate / pct-encoded
> {{Section 2.1 of RFC6570}}
{: #R-LITERALS gi="blockquote"}


The `ucschar` and `iprivate` ranges are RFC 3987's; a character past ASCII of
neither MUST be answered false.
{: #R-RANGES}

The published rule, and the comment under it, leave out U+0027, the apostrophe.
Erratum 6937 (Technical, Verified) corrects them, and its
`%x26-3B` replaces `%x26 / %x28-3B`: an apostrophe in a literal MUST be
accepted. Every rule of an expression still leaves it out.
{: #R-APOSTROPHE}

# Expressions

> expression = "{" [ operator ] variable-list "}"
> {{Section 2.2 of RFC6570}}
{: #R-EXPRESSION gi="blockquote"}

> operator = op-level2 / op-level3 / op-reserve
> {{Section 2.2 of RFC6570}}
{: #R-OPERATOR gi="blockquote"}

> op-level2 = "+" / "#"
> {{Section 2.2 of RFC6570}}
{: #R-OP-LEVEL2 gi="blockquote"}

> op-level3 = "." / "/" / ";" / "?" / "&"
> {{Section 2.2 of RFC6570}}
{: #R-OP-LEVEL3 gi="blockquote"}

> op-reserve = "=" / "," / "!" / "@" / "\|"
> {{Section 2.2 of RFC6570}}
{: #R-OP-RESERVE gi="blockquote"}

> The expression syntax specifically excludes use of the dollar ("$") and parentheses ["(" and ")"] characters
> {{Section 2.2 of RFC6570}}
{: #R-NO-DOLLAR gi="blockquote"}

> variable-list = varspec \*( "," varspec )
> {{Section 2.3 of RFC6570}}
{: #R-LIST gi="blockquote"}

> varname = varchar \*( ["."] varchar )
> {{Section 2.3 of RFC6570}}
{: #R-VARNAME gi="blockquote"}

> varchar = ALPHA / DIGIT / "_" / pct-encoded
> {{Section 2.3 of RFC6570}}
{: #R-VARCHAR gi="blockquote"}

> modifier-level4 = prefix / explode
> {{Section 2.4 of RFC6570}}
{: #R-MODIFIER gi="blockquote"}

> prefix = ":" max-length
> {{Section 2.4.1 of RFC6570}}
{: #R-PREFIX gi="blockquote"}

> max-length = %x31-39 0\*3DIGIT
> {{Section 2.4.1 of RFC6570}}
{: #R-MAX-LENGTH gi="blockquote"}

> explode = "\*"
> {{Section 2.4.2 of RFC6570}}
{: #R-EXPLODE gi="blockquote"}


~~~ ts-property
// P-LITERALS covers R-LITERALS, R-APOSTROPHE, R-TEMPLATE — any run of the ASCII literals
forall (a: string /* 0..40 "!#$&'()*+,-./0189:;=?@AZ[]_az~" */) => isUriTemplate(a) && isUriTemplate(a + "{x}" + a)
~~~

~~~ ts-property
// P-EXCLUDED covers R-LITERALS, R-ANSWER — a character of no rule, between literals and in an expression
forall (a: string /* 0..3 alpha */, c: string /* 1..1 " \"<>\\^`|}\t\n\r" */) => !isUriTemplate(a + c + a) && !isUriTemplate("{x}" + c) && !isUriTemplate("{a" + c + "a}")
~~~

~~~ ts-property
// P-NAME covers R-VARNAME, R-VARCHAR, R-OPERATOR — a name of any varchar, behind each operator
forall (n: string /* 1..20 "abyzABYZ0189_" */, o: string /* 1..1 "+#./;?&=,!@|" */) => isUriTemplate("{" + n + "}") && isUriTemplate("{" + o + n + "." + n + "}") && !isUriTemplate("{" + n + o + "}") && !isUriTemplate("{" + o + o + n + "}")
~~~

~~~ ts-property
// P-NAME-BAD covers R-VARCHAR, R-NO-DOLLAR — a character that is no varchar, inside a name
forall (n: string /* 1..4 alpha */, c: string /* 1..1 " $()-/?&=~!@[]\\^`|<>{;+#'\"" */) => !isUriTemplate("{" + n + c + n + "}") && !isUriTemplate("{" + n + "," + c + n + "}")
~~~

~~~ ts-property
// P-PREFIX covers R-PREFIX, R-MAX-LENGTH — a prefix is one to four digits, the first not zero
forall (d: string /* 0..6 digit */) => isUriTemplate("{x:" + d + "}") == (d.length >= 1 && d.length <= 4 && d.charAt(0) !== "0")
~~~

~~~ ts-property
// P-PCT covers R-LITERALS, R-VARCHAR — any two hexadecimal digits after a percent sign, in a literal and in a name
forall (a: string /* 2..2 "0123456789abcdefABCDEF" */, c: string /* 1..1 "/:@GZ[`gz_" */) => isUriTemplate("%" + a) && isUriTemplate("{%" + a + "}") && !isUriTemplate("%" + a.charAt(0) + c) && !isUriTemplate("%" + c + a.charAt(0)) && !isUriTemplate("{%" + a.charAt(0) + c + "}") && !isUriTemplate("{%" + c + a.charAt(0) + "}")
~~~

# Test Vectors

The rows marked with a section are RFC 6570's own templates. Every row's source
is a reference written from Section 2's grammar, which reads each string a second
way, by splitting it at its braces and commas, and stops if the two disagree. No
row holds U+007F to U+009F: a contract cannot write a control character.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| EXAMPLE-01 | `isUriTemplate("{var}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{var}"'` | §1.2: a level 1 template |
| EXAMPLE-02 | `isUriTemplate("{hello}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{hello}"'` | §1.2: a level 1 template |
| EXAMPLE-03 | `isUriTemplate("{+var}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+var}"'` | §1.2: a level 2 template |
| EXAMPLE-04 | `isUriTemplate("{+hello}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+hello}"'` | §1.2: a level 2 template |
| EXAMPLE-05 | `isUriTemplate("{+path}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+path}/here"'` | §1.2: a level 2 template |
| EXAMPLE-06 | `isUriTemplate("here?ref={+path}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"here?ref={+path}"'` | §1.2: a level 2 template |
| EXAMPLE-07 | `isUriTemplate("X{#var}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{#var}"'` | §1.2: a level 2 template |
| EXAMPLE-08 | `isUriTemplate("X{#hello}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{#hello}"'` | §1.2: a level 2 template |
| EXAMPLE-09 | `isUriTemplate("map?{x,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"map?{x,y}"'` | §1.2: a level 3 template |
| EXAMPLE-10 | `isUriTemplate("{x,hello,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{x,hello,y}"'` | §1.2: a level 3 template |
| EXAMPLE-11 | `isUriTemplate("{+x,hello,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+x,hello,y}"'` | §1.2: a level 3 template |
| EXAMPLE-12 | `isUriTemplate("{+path,x}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+path,x}/here"'` | §1.2: a level 3 template |
| EXAMPLE-13 | `isUriTemplate("{#x,hello,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#x,hello,y}"'` | §1.2: a level 3 template |
| EXAMPLE-14 | `isUriTemplate("{#path,x}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#path,x}/here"'` | §1.2: a level 3 template |
| EXAMPLE-15 | `isUriTemplate("X{.var}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.var}"'` | §1.2: a level 3 template |
| EXAMPLE-16 | `isUriTemplate("X{.x,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.x,y}"'` | §1.2: a level 3 template |
| EXAMPLE-17 | `isUriTemplate("{/var}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/var}"'` | §1.2: a level 3 template |
| EXAMPLE-18 | `isUriTemplate("{/var,x}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/var,x}/here"'` | §1.2: a level 3 template |
| EXAMPLE-19 | `isUriTemplate("{;x,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;x,y}"'` | §1.2: a level 3 template |
| EXAMPLE-20 | `isUriTemplate("{;x,y,empty}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;x,y,empty}"'` | §1.2: a level 3 template |
| EXAMPLE-21 | `isUriTemplate("{?x,y}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?x,y}"'` | §1.2: a level 3 template |
| EXAMPLE-22 | `isUriTemplate("{?x,y,empty}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?x,y,empty}"'` | §1.2: a level 3 template |
| EXAMPLE-23 | `isUriTemplate("?fixed=yes{&x}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"?fixed=yes{&x}"'` | §1.2: a level 3 template |
| EXAMPLE-24 | `isUriTemplate("{&x,y,empty}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&x,y,empty}"'` | §1.2: a level 3 template |
| EXAMPLE-25 | `isUriTemplate("{var:3}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{var:3}"'` | §1.2: a level 4 template |
| EXAMPLE-26 | `isUriTemplate("{var:30}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{var:30}"'` | §1.2: a level 4 template |
| EXAMPLE-27 | `isUriTemplate("{list}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{list}"'` | §1.2: a level 4 template |
| EXAMPLE-28 | `isUriTemplate("{list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{list*}"'` | §1.2: a level 4 template |
| EXAMPLE-29 | `isUriTemplate("{keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{keys}"'` | §1.2: a level 4 template |
| EXAMPLE-30 | `isUriTemplate("{keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-EXPRESSION, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-31 | `isUriTemplate("{+path:6}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+path:6}/here"'` | §1.2: a level 4 template |
| EXAMPLE-32 | `isUriTemplate("{+list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+list}"'` | §1.2: a level 4 template |
| EXAMPLE-33 | `isUriTemplate("{+list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+list*}"'` | §1.2: a level 4 template |
| EXAMPLE-34 | `isUriTemplate("{+keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+keys}"'` | §1.2: a level 4 template |
| EXAMPLE-35 | `isUriTemplate("{+keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-36 | `isUriTemplate("{#path:6}/here")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#path:6}/here"'` | §1.2: a level 4 template |
| EXAMPLE-37 | `isUriTemplate("{#list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#list}"'` | §1.2: a level 4 template |
| EXAMPLE-38 | `isUriTemplate("{#list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#list*}"'` | §1.2: a level 4 template |
| EXAMPLE-39 | `isUriTemplate("{#keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#keys}"'` | §1.2: a level 4 template |
| EXAMPLE-40 | `isUriTemplate("{#keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL2, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-41 | `isUriTemplate("X{.var:3}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.var:3}"'` | §1.2: a level 4 template |
| EXAMPLE-42 | `isUriTemplate("X{.list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.list}"'` | §1.2: a level 4 template |
| EXAMPLE-43 | `isUriTemplate("X{.list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.list*}"'` | §1.2: a level 4 template |
| EXAMPLE-44 | `isUriTemplate("X{.keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.keys}"'` | §1.2: a level 4 template |
| EXAMPLE-45 | `isUriTemplate("X{.keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"X{.keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-46 | `isUriTemplate("{/var:1,var}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/var:1,var}"'` | §1.2: a level 4 template |
| EXAMPLE-47 | `isUriTemplate("{/list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/list}"'` | §1.2: a level 4 template |
| EXAMPLE-48 | `isUriTemplate("{/list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/list*}"'` | §1.2: a level 4 template |
| EXAMPLE-49 | `isUriTemplate("{/list*,path:4}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-LIST, R-PREFIX, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/list*,path:4}"'` | §1.2: a level 4 template |
| EXAMPLE-50 | `isUriTemplate("{/keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/keys}"'` | §1.2: a level 4 template |
| EXAMPLE-51 | `isUriTemplate("{/keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-52 | `isUriTemplate("{;hello:5}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;hello:5}"'` | §1.2: a level 4 template |
| EXAMPLE-53 | `isUriTemplate("{;list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;list}"'` | §1.2: a level 4 template |
| EXAMPLE-54 | `isUriTemplate("{;list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;list*}"'` | §1.2: a level 4 template |
| EXAMPLE-55 | `isUriTemplate("{;keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;keys}"'` | §1.2: a level 4 template |
| EXAMPLE-56 | `isUriTemplate("{;keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-57 | `isUriTemplate("{?var:3}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?var:3}"'` | §1.2: a level 4 template |
| EXAMPLE-58 | `isUriTemplate("{?list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?list}"'` | §1.2: a level 4 template |
| EXAMPLE-59 | `isUriTemplate("{?list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?list*}"'` | §1.2: a level 4 template |
| EXAMPLE-60 | `isUriTemplate("{?keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?keys}"'` | §1.2: a level 4 template |
| EXAMPLE-61 | `isUriTemplate("{?keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-62 | `isUriTemplate("{&var:3}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&var:3}"'` | §1.2: a level 4 template |
| EXAMPLE-63 | `isUriTemplate("{&list}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&list}"'` | §1.2: a level 4 template |
| EXAMPLE-64 | `isUriTemplate("{&list*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&list*}"'` | §1.2: a level 4 template |
| EXAMPLE-65 | `isUriTemplate("{&keys}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3 | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&keys}"'` | §1.2: a level 4 template |
| EXAMPLE-66 | `isUriTemplate("{&keys*}")` | `true` | R-TEMPLATE, R-ANSWER, R-OP-LEVEL3, R-EXPLODE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&keys*}"'` | §1.2: a level 4 template |
| EXAMPLE-NUMBER | `isUriTemplate("http://www.example.com/foo{?query,number}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"http://www.example.com/foo{?query,number}"'` | §1.1: an example template |
| EXAMPLE-USER | `isUriTemplate("http://example.com/~{username}/")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"http://example.com/~{username}/"'` | §1.1: an example template |
| EXAMPLE-DICTIONARY | `isUriTemplate("http://example.com/dictionary/{term:1}/{term}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"http://example.com/dictionary/{term:1}/{term}"'` | §1.1: an example template |
| EXAMPLE-SEARCH | `isUriTemplate("http://example.com/search{?q,lang}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"http://example.com/search{?q,lang}"'` | §1.1: an example template |
| EXAMPLE-MAPPER | `isUriTemplate("/mapper{?address*}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"/mapper{?address*}"'` | §2.4.2: an example template |
| EXAMPLE-FIND | `isUriTemplate("find{?year*}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"find{?year*}"'` | §2.4.2: an example template |
| EXAMPLE-WWW | `isUriTemplate("www{.dom*}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"www{.dom*}"'` | §2.4.2: an example template |
| EXAMPLE-SEMI | `isUriTemplate("{semi:2}")` | `true` | R-TEMPLATE, R-ANSWER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{semi:2}"'` | §2.4.1: an example template |
| EMPTY | `isUriTemplate("")` | `true` | R-TEMPLATE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '""'` | the empty template |
| NO-EXPRESSION | `isUriTemplate("http://example.com/")` | `true` | R-TEMPLATE, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"http://example.com/"'` | literals alone |
| TWO | `isUriTemplate("{a}{b}")` | `true` | R-TEMPLATE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a}{b}"'` | two expressions with nothing between |
| CHAR-21 | `isUriTemplate("a!b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a!b"'` | character 0x21 as a literal |
| CHAR-22 | `isUriTemplate("a\"b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\"b"'` | character 0x22 as a literal |
| CHAR-23 | `isUriTemplate("a#b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a#b"'` | character 0x23 as a literal |
| CHAR-24 | `isUriTemplate("a$b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a$b"'` | character 0x24 as a literal |
| CHAR-25 | `isUriTemplate("a%")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a%"'` | character 0x25 as a literal |
| CHAR-26 | `isUriTemplate("a&b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a&b"'` | character 0x26 as a literal |
| CHAR-27 | `isUriTemplate("a\u0027b")` | `true` | R-APOSTROPHE | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\u0027b"'` | character 0x27 as a literal, which erratum 6937 adds to §2.1 |
| CHAR-28 | `isUriTemplate("a(b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a(b"'` | character 0x28 as a literal |
| CHAR-29 | `isUriTemplate("a)b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a)b"'` | character 0x29 as a literal |
| CHAR-2A | `isUriTemplate("a*b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a*b"'` | character 0x2a as a literal |
| CHAR-2B | `isUriTemplate("a+b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a+b"'` | character 0x2b as a literal |
| CHAR-2C | `isUriTemplate("a,b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a,b"'` | character 0x2c as a literal |
| CHAR-2D | `isUriTemplate("a-b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a-b"'` | character 0x2d as a literal |
| CHAR-2E | `isUriTemplate("a.b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a.b"'` | character 0x2e as a literal |
| CHAR-2F | `isUriTemplate("a/b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a/b"'` | character 0x2f as a literal |
| CHAR-30 | `isUriTemplate("a0b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a0b"'` | character 0x30 as a literal |
| CHAR-39 | `isUriTemplate("a9b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a9b"'` | character 0x39 as a literal |
| CHAR-3A | `isUriTemplate("a:b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a:b"'` | character 0x3a as a literal |
| CHAR-3B | `isUriTemplate("a;b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a;b"'` | character 0x3b as a literal |
| CHAR-3C | `isUriTemplate("a<b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a<b"'` | character 0x3c as a literal |
| CHAR-3D | `isUriTemplate("a=b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a=b"'` | character 0x3d as a literal |
| CHAR-3E | `isUriTemplate("a>b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a>b"'` | character 0x3e as a literal |
| CHAR-3F | `isUriTemplate("a?b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a?b"'` | character 0x3f as a literal |
| CHAR-40 | `isUriTemplate("a@b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a@b"'` | character 0x40 as a literal |
| CHAR-41 | `isUriTemplate("aAb")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"aAb"'` | character 0x41 as a literal |
| CHAR-5A | `isUriTemplate("aZb")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"aZb"'` | character 0x5a as a literal |
| CHAR-5B | `isUriTemplate("a[b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a[b"'` | character 0x5b as a literal |
| CHAR-5C | `isUriTemplate("a\\b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\\b"'` | character 0x5c as a literal |
| CHAR-5D | `isUriTemplate("a]b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a]b"'` | character 0x5d as a literal |
| CHAR-5E | `isUriTemplate("a^b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a^b"'` | character 0x5e as a literal |
| CHAR-5F | `isUriTemplate("a_b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a_b"'` | character 0x5f as a literal |
| CHAR-60 | `isUriTemplate("a\u0060b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\u0060b"'` | character 0x60 as a literal |
| CHAR-61 | `isUriTemplate("aab")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"aab"'` | character 0x61 as a literal |
| CHAR-7A | `isUriTemplate("azb")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"azb"'` | character 0x7a as a literal |
| CHAR-7B | `isUriTemplate("a{")` | `false` | R-LITERALS, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a{"'` | an opening brace and nothing after |
| CHAR-7C | `isUriTemplate("a\u007cb")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\u007cb"'` | character 0x7c as a literal |
| CHAR-7D | `isUriTemplate("a}b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a}b"'` | character 0x7d as a literal |
| CHAR-7E | `isUriTemplate("a~b")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a~b"'` | character 0x7e as a literal |
| SPACE | `isUriTemplate("a b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a b"'` | a space |
| PCT | `isUriTemplate("%2F%aF")` | `true` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%2F%aF"'` | two percent-encodings |
| PCT-ONE | `isUriTemplate("%2")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%2"'` | a percent sign without two hexadecimal digits after it |
| PCT-G | `isUriTemplate("%2G")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%2G"'` | a percent sign without two hexadecimal digits after it |
| PCT-G-FIRST | `isUriTemplate("%G2")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%G2"'` | a percent sign without two hexadecimal digits after it |
| PCT-BRACE | `isUriTemplate("%{a}")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%{a}"'` | a percent sign without two hexadecimal digits after it |
| PCT-BRACE-ONE | `isUriTemplate("%2{a}")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%2{a}"'` | a percent sign without two hexadecimal digits after it |
| PCT-THEN-CARET | `isUriTemplate("%41^")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%41^"'` | a character no literal has, right after a percent-encoding |
| PCT-THEN-SPACE | `isUriTemplate("%41 b")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%41 b"'` | a character no literal has, right after a percent-encoding |
| PCT-THEN-PCT | `isUriTemplate("%41%")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%41%"'` | a character no literal has, right after a percent-encoding |
| PCT-THEN-OPEN | `isUriTemplate("%41{")` | `false` | R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"%41{"'` | a character no literal has, right after a percent-encoding |
| EXPR-EMPTY | `isUriTemplate("{}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{}"'` | no variable |
| EXPR-OPEN | `isUriTemplate("{a")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a"'` | no closing brace |
| EXPR-OPEN-ALONE | `isUriTemplate("{")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{"'` | an opening brace alone |
| EXPR-CLOSE | `isUriTemplate("a}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a}"'` | no opening brace |
| EXPR-CLOSE-TWICE | `isUriTemplate("{a}}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a}}"'` | two closing braces |
| EXPR-NESTED | `isUriTemplate("{{a}}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{{a}}"'` | an expression in an expression |
| EXPR-NESTED-IN | `isUriTemplate("{a{b}}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a{b}}"'` | an expression after a name |
| EXPR-SPACE | `isUriTemplate("{ a}")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{ a}"'` | a space before the name |
| EXPR-SPACE-AFTER | `isUriTemplate("{a }")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a }"'` | a space after the name |
| EXPR-OPEN-LATER | `isUriTemplate("{a}{b")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a}{b"'` | a second expression that is not closed |
| EXPR-LITERAL-PCT | `isUriTemplate("{a}%4")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a}%4"'` | a bad literal after an expression |
| OP-ALONE-2B | `isUriTemplate("{+}")` | `false` | R-OP-LEVEL2, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+}"'` | the operator 0x2b with no variable |
| OP-AFTER-2B | `isUriTemplate("{a+}")` | `false` | R-OP-LEVEL2, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a+}"'` | the operator 0x2b after a name |
| OP-23 | `isUriTemplate("{#var}")` | `true` | R-OP-LEVEL2, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#var}"'` | the operator 0x23 before a name |
| OP-ALONE-23 | `isUriTemplate("{#}")` | `false` | R-OP-LEVEL2, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{#}"'` | the operator 0x23 with no variable |
| OP-AFTER-23 | `isUriTemplate("{a#}")` | `false` | R-OP-LEVEL2, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a#}"'` | the operator 0x23 after a name |
| OP-2E | `isUriTemplate("{.var}")` | `true` | R-OP-LEVEL3, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{.var}"'` | the operator 0x2e before a name |
| OP-ALONE-2E | `isUriTemplate("{.}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{.}"'` | the operator 0x2e with no variable |
| OP-AFTER-2E | `isUriTemplate("{a.}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a.}"'` | the operator 0x2e after a name |
| OP-ALONE-2F | `isUriTemplate("{/}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{/}"'` | the operator 0x2f with no variable |
| OP-AFTER-2F | `isUriTemplate("{a/}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a/}"'` | the operator 0x2f after a name |
| OP-3B | `isUriTemplate("{;var}")` | `true` | R-OP-LEVEL3, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;var}"'` | the operator 0x3b before a name |
| OP-ALONE-3B | `isUriTemplate("{;}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{;}"'` | the operator 0x3b with no variable |
| OP-AFTER-3B | `isUriTemplate("{a;}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a;}"'` | the operator 0x3b after a name |
| OP-3F | `isUriTemplate("{?var}")` | `true` | R-OP-LEVEL3, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?var}"'` | the operator 0x3f before a name |
| OP-ALONE-3F | `isUriTemplate("{?}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{?}"'` | the operator 0x3f with no variable |
| OP-AFTER-3F | `isUriTemplate("{a?}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a?}"'` | the operator 0x3f after a name |
| OP-26 | `isUriTemplate("{&var}")` | `true` | R-OP-LEVEL3, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&var}"'` | the operator 0x26 before a name |
| OP-ALONE-26 | `isUriTemplate("{&}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{&}"'` | the operator 0x26 with no variable |
| OP-AFTER-26 | `isUriTemplate("{a&}")` | `false` | R-OP-LEVEL3, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a&}"'` | the operator 0x26 after a name |
| OP-3D | `isUriTemplate("{=var}")` | `true` | R-OP-RESERVE, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{=var}"'` | the operator 0x3d before a name |
| OP-ALONE-3D | `isUriTemplate("{=}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{=}"'` | the operator 0x3d with no variable |
| OP-AFTER-3D | `isUriTemplate("{a=}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a=}"'` | the operator 0x3d after a name |
| OP-2C | `isUriTemplate("{,var}")` | `true` | R-OP-RESERVE, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{,var}"'` | the operator 0x2c before a name |
| OP-ALONE-2C | `isUriTemplate("{,}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{,}"'` | the operator 0x2c with no variable |
| OP-21 | `isUriTemplate("{!var}")` | `true` | R-OP-RESERVE, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{!var}"'` | the operator 0x21 before a name |
| OP-ALONE-21 | `isUriTemplate("{!}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{!}"'` | the operator 0x21 with no variable |
| OP-AFTER-21 | `isUriTemplate("{a!}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a!}"'` | the operator 0x21 after a name |
| OP-40 | `isUriTemplate("{@var}")` | `true` | R-OP-RESERVE, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{@var}"'` | the operator 0x40 before a name |
| OP-ALONE-40 | `isUriTemplate("{@}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{@}"'` | the operator 0x40 with no variable |
| OP-AFTER-40 | `isUriTemplate("{a@}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a@}"'` | the operator 0x40 after a name |
| OP-7C | `isUriTemplate("{\u007cvar}")` | `true` | R-OP-RESERVE, R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{\u007cvar}"'` | the operator 0x7c before a name |
| OP-ALONE-7C | `isUriTemplate("{\u007c}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{\u007c}"'` | the operator 0x7c with no variable |
| OP-AFTER-7C | `isUriTemplate("{a\u007c}")` | `false` | R-OP-RESERVE, R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a\u007c}"'` | the operator 0x7c after a name |
| OP-TWO | `isUriTemplate("{+#a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+#a}"'` | two operators |
| OP-OPEN | `isUriTemplate("{+")` | `false` | R-EXPRESSION | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+"'` | an operator and no closing brace |
| DOLLAR | `isUriTemplate("{$a}")` | `false` | R-NO-DOLLAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{$a}"'` | a dollar or a parenthesis in an expression |
| PAREN | `isUriTemplate("{(a}")` | `false` | R-NO-DOLLAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{(a}"'` | a dollar or a parenthesis in an expression |
| PAREN-CLOSE | `isUriTemplate("{a)}")` | `false` | R-NO-DOLLAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a)}"'` | a dollar or a parenthesis in an expression |
| DOLLAR-IN | `isUriTemplate("{a$b}")` | `false` | R-NO-DOLLAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a$b}"'` | a dollar or a parenthesis in an expression |
| OP-NOT-HYPHEN | `isUriTemplate("{-a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{-a}"'` | a character that is no operator |
| OP-NOT-TILDE | `isUriTemplate("{~a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{~a}"'` | a character that is no operator |
| OP-NOT-COLON | `isUriTemplate("{:a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{:a}"'` | a character that is no operator |
| OP-NOT-STAR | `isUriTemplate("{*a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{*a}"'` | a character that is no operator |
| OP-NOT-QUOTE | `isUriTemplate("{\u0027a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{\u0027a}"'` | a character that is no operator |
| OP-NOT-PERCENT | `isUriTemplate("{%a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{%a}"'` | a character that is no operator |
| OP-NOT-BRACKET | `isUriTemplate("{[a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{[a}"'` | a character that is no operator |
| OP-NOT-LT | `isUriTemplate("{<a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{<a}"'` | a character that is no operator |
| OP-NOT-GT | `isUriTemplate("{>a}")` | `false` | R-OPERATOR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{>a}"'` | a character that is no operator |
| LIST-TWO | `isUriTemplate("{a,b}")` | `true` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,b}"'` | two names |
| LIST-THREE | `isUriTemplate("{+a:1,b*,c}")` | `true` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{+a:1,b*,c}"'` | three names, two with modifiers |
| LIST-TRAIL | `isUriTemplate("{a,}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,}"'` | a trailing comma |
| LIST-LEAD-TWO | `isUriTemplate("{,,a}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{,,a}"'` | a comma after the comma operator |
| LIST-DOUBLE | `isUriTemplate("{a,,b}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,,b}"'` | nothing between two commas |
| LIST-SPACE | `isUriTemplate("{a, b}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a, b}"'` | a space after the comma |
| LIST-OP-LATER | `isUriTemplate("{a,+b}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,+b}"'` | an operator on the second name |
| LIST-OPEN | `isUriTemplate("{a,")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,"'` | a comma and no closing brace |
| LIST-DOT | `isUriTemplate("{a,.b}")` | `false` | R-LIST | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a,.b}"'` | a point first in the second name |
| NAME-ONE | `isUriTemplate("{a}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a}"'` | a name of one character |
| NAME-DIGIT | `isUriTemplate("{0}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{0}"'` | a name of one digit |
| NAME-UNDERSCORE | `isUriTemplate("{_}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{_}"'` | an underscore alone |
| NAME-ALL | `isUriTemplate("{azAZ09_}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{azAZ09_}"'` | the ends of each range of varchar |
| NAME-DOTTED | `isUriTemplate("{a.b.c}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a.b.c}"'` | points between characters |
| NAME-DOT-TWICE | `isUriTemplate("{a..b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a..b}"'` | two points together |
| NAME-DOT-OP | `isUriTemplate("{..a}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{..a}"'` | a point after the point operator |
| NAME-DOT-OP-NAME | `isUriTemplate("{.a.b}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{.a.b}"'` | the point operator and a point in the name |
| NAME-DOT-COMMA | `isUriTemplate("{a.,b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a.,b}"'` | a point before a comma |
| NAME-DOT-STAR | `isUriTemplate("{a.*}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a.*}"'` | a point before a modifier |
| NAME-PCT | `isUriTemplate("{%20a%2f}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{%20a%2f}"'` | percent-encodings in a name |
| NAME-PCT-ONE | `isUriTemplate("{%2}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{%2}"'` | a percent sign and one digit in a name |
| NAME-PCT-LATER | `isUriTemplate("{a%2}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a%2}"'` | a bad percent-encoding after a character |
| NAME-PCT-DOT | `isUriTemplate("{%41.%42}")` | `true` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{%41.%42}"'` | a point between two percent-encodings |
| NAME-HYPHEN | `isUriTemplate("{a-b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a-b}"'` | a hyphen in a name |
| NAME-SLASH | `isUriTemplate("{a/b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a/b}"'` | a slash in a name |
| NAME-AT | `isUriTemplate("{a@b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a@b}"'` | the character before A |
| NAME-BRACKET | `isUriTemplate("{a[b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a[b}"'` | the character after Z |
| NAME-GRAVE | `isUriTemplate("{a\u0060b}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a\u0060b}"'` | the character before a |
| NAME-NON-ASCII | `isUriTemplate("{é}")` | `false` | R-VARNAME, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{é}"'` | a letter past ASCII |
| PREFIX-1 | `isUriTemplate("{a:1}")` | `true` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1}"'` | a length of 1 |
| PREFIX-9 | `isUriTemplate("{a:9}")` | `true` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:9}"'` | a length of 9 |
| PREFIX-9999 | `isUriTemplate("{a:9999}")` | `true` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:9999}"'` | the largest length |
| PREFIX-1000 | `isUriTemplate("{a:1000}")` | `true` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1000}"'` | four digits |
| PREFIX-10000 | `isUriTemplate("{a:10000}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:10000}"'` | a length of 10000 |
| PREFIX-0 | `isUriTemplate("{a:0}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:0}"'` | a length of 0 |
| PREFIX-01 | `isUriTemplate("{a:01}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:01}"'` | a leading zero |
| PREFIX-NONE | `isUriTemplate("{a:}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:}"'` | no length |
| PREFIX-LETTER | `isUriTemplate("{a:b}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:b}"'` | a letter for the length |
| PREFIX-LETTER-AFTER | `isUriTemplate("{a:1b}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1b}"'` | a letter after the length |
| PREFIX-COLON | `isUriTemplate("{a:1:2}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1:2}"'` | two prefixes |
| PREFIX-NEGATIVE | `isUriTemplate("{a:-1}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:-1}"'` | a negative length |
| PREFIX-COLON-DIGIT | `isUriTemplate("{a::}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a::}"'` | the character after 9 |
| PREFIX-SLASH-DIGIT | `isUriTemplate("{a:1/}")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1/}"'` | the character before 0 |
| PREFIX-OPEN | `isUriTemplate("{a:1")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:1"'` | no closing brace after a length |
| PREFIX-OPEN-COLON | `isUriTemplate("{a:")` | `false` | R-MAX-LENGTH, R-PREFIX | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:"'` | the end after the colon |
| EXPLODE-ONE | `isUriTemplate("{a*}")` | `true` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a*}"'` | an explode |
| EXPLODE-TWO | `isUriTemplate("{a**}")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a**}"'` | two explodes |
| EXPLODE-PREFIX | `isUriTemplate("{a*:3}")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a*:3}"'` | an explode, then a prefix |
| EXPLODE-PREFIX-FIRST | `isUriTemplate("{a:3*}")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a:3*}"'` | a prefix, then an explode |
| EXPLODE-NAME | `isUriTemplate("{a*b}")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a*b}"'` | a name after an explode |
| EXPLODE-ALONE | `isUriTemplate("{*}")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{*}"'` | an explode with no name |
| EXPLODE-OPEN | `isUriTemplate("{a*")` | `false` | R-EXPLODE, R-MODIFIER | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a*"'` | no closing brace after an explode |
| UCS-A0 | `isUriTemplate("a\u00a0b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\u00a0b"'` | U+00A0 as a literal |
| UCS-7FF | `isUriTemplate("a߿b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a߿b"'` | U+07FF as a literal |
| UCS-800 | `isUriTemplate("aࠀb")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"aࠀb"'` | U+0800 as a literal |
| UCS-D7FF | `isUriTemplate("a\ud7ffb")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ud7ffb"'` | U+D7FF as a literal |
| UCS-E000 | `isUriTemplate("a\ue000b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ue000b"'` | U+E000 as a literal |
| UCS-F8FF | `isUriTemplate("a\uf8ffb")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\uf8ffb"'` | U+F8FF as a literal |
| UCS-F900 | `isUriTemplate("a豈b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a豈b"'` | U+F900 as a literal |
| UCS-FDCF | `isUriTemplate("a﷏b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a﷏b"'` | U+FDCF as a literal |
| UCS-FDD0 | `isUriTemplate("a\ufdd0b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ufdd0b"'` | U+FDD0 as a literal |
| UCS-FDEF | `isUriTemplate("a\ufdefb")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ufdefb"'` | U+FDEF as a literal |
| UCS-FDF0 | `isUriTemplate("aﷰb")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"aﷰb"'` | U+FDF0 as a literal |
| UCS-FFEF | `isUriTemplate("a￯b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a￯b"'` | U+FFEF as a literal |
| UCS-FFF0 | `isUriTemplate("a\ufff0b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ufff0b"'` | U+FFF0 as a literal |
| UCS-FFFD | `isUriTemplate("a\ufffdb")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a\ufffdb"'` | U+FFFD as a literal |
| UCS-10000 | `isUriTemplate("a𐀀b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a𐀀b"'` | U+10000 as a literal |
| UCS-1FFFD | `isUriTemplate("a🿽b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a🿽b"'` | U+1FFFD as a literal |
| UCS-1FFFE | `isUriTemplate("a🿾b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a🿾b"'` | U+1FFFE as a literal |
| UCS-20000 | `isUriTemplate("a𠀀b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a𠀀b"'` | U+20000 as a literal |
| UCS-DFFFD | `isUriTemplate("a󟿽b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󟿽b"'` | U+DFFFD as a literal |
| UCS-DFFFE | `isUriTemplate("a󟿾b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󟿾b"'` | U+DFFFE as a literal |
| UCS-E0000 | `isUriTemplate("a󠀀b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󠀀b"'` | U+E0000 as a literal |
| UCS-E0FFF | `isUriTemplate("a󠿿b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󠿿b"'` | U+E0FFF as a literal |
| UCS-E1000 | `isUriTemplate("a󡀀b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󡀀b"'` | U+E1000 as a literal |
| UCS-EFFFD | `isUriTemplate("a󯿽b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󯿽b"'` | U+EFFFD as a literal |
| UCS-EFFFE | `isUriTemplate("a󯿾b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󯿾b"'` | U+EFFFE as a literal |
| UCS-F0000 | `isUriTemplate("a󰀀b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󰀀b"'` | U+F0000 as a literal |
| UCS-FFFFD | `isUriTemplate("a󿿽b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󿿽b"'` | U+FFFFD as a literal |
| UCS-FFFFE | `isUriTemplate("a󿿾b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a󿿾b"'` | U+FFFFE as a literal |
| UCS-100000 | `isUriTemplate("a􀀀b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a􀀀b"'` | U+100000 as a literal |
| UCS-10FFFD | `isUriTemplate("a􏿽b")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a􏿽b"'` | U+10FFFD as a literal |
| UCS-10FFFE | `isUriTemplate("a􏿾b")` | `false` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a􏿾b"'` | U+10FFFE as a literal |
| UCS-ALONE | `isUriTemplate("é")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"é"'` | a literal past ASCII alone |
| UCS-FIRST | `isUriTemplate("éa")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"éa"'` | a literal past ASCII first |
| UCS-LAST | `isUriTemplate("a𐀀")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"a𐀀"'` | a literal past ASCII last |
| UCS-BEFORE | `isUriTemplate("é{a}")` | `true` | R-RANGES, R-LITERALS | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"é{a}"'` | a literal past ASCII before an expression |
| UCS-IN-NAME | `isUriTemplate("{a𠀀}")` | `false` | R-RANGES, R-VARCHAR | `python3 -I ../specs/rfc6570-json-format-uri-template.ref.py uri-template '"{a𠀀}"'` | a character past U+FFFF in a name |

The strings the table writes with an escape, each as it is on a line of its own:

~~~
a"b
a'b
a\b
a`b
a|b
%41'
{|var}
{|}
{a|}
{'a}
{a`b}
a b
a퟿b
ab
ab
a﷐b
a﷯b
a￰b
a�b
~~~

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format.

Out of scope: isIpv6, an RFC 4291 format.

Out of scope: isHostname, an RFC 1123 format.

Out of scope: isEmail, an RFC 5321 format.

Out of scope: isRegex, nish/regex's own grammar.

Out of scope: isUuid, an RFC 4122 format; see specs/rfc4122-json-format-uuid.md.

Out of scope: isUri, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isUriReference, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isIri, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

Out of scope: isIriReference, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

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
