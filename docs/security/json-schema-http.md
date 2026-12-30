# Security record: the JSON Schema loader for URLs

The record of `nish/json-schema-http`, which fetches the schemas that the
references of a JSON Schema name at `http` and `https` URLs. Whoever writes a
schema chooses those URLs, so the module is a server-side request forgery
(SSRF) surface: a linter that compiles a stranger's schema can be made to call
the services beside it.

It says what turns fetching on, which hosts and addresses a fetch can reach,
what bounds one compile, and the test that pins each of these. It is written
with the code, at base commit `b7bcd356`, rather than after an audit. It names
functions rather than lines, so it holds at any commit that has them.

**Result.** A new loader fetches nothing. Once `allowedHosts` or `remote` is
set, every fetch goes through `nish/net/fetch` under an `OutboundPolicy`, and
the loader has no lookup, address check or connection of its own. The policy
holds the host to `allowedHosts`, refuses each address that is not public, on
the first request and on every redirect. The environment's proxy is turned off by
the loader's own options, and by the policy again.
`allowPrivateHosts` is the one way past the check of the address. One `compile`
is held to 64 documents, 16 MiB and 30 seconds, unless the program sets
others, and the documents it keeps to 262,144 values and `maxBytes` bytes of
text.

Five findings are fixed, all before the module shipped (JSH-1, JSH-2 and JSH-10
Medium, JSH-3 and JSH-11 Low); six are open (JSH-4 to JSH-9, Low).

## Scope

| File | Functions |
| --- | --- |
| `std/json-schema-http.ts` | `SchemaHttpLoader`: `remote`, `allowedHosts`, `allowPrivateHosts`, `maxBytes`, `maxFetches`, `timeoutMs`, `compile`; the policy and the options it is built from (`clientOptions`), the caps (`fetch`, `limits`), the choice of what to fetch (`load`), and the reading of an answer as JSON or YAML (`schemaHttpParse`, `schemaHttpLong`, `schemaHttpYamlError`, `schemaHttpPlace`) |

Out of scope: the policy, its list of public addresses and its hooks in the
client ([`outbound.md`](outbound.md)); the client itself
([`fetch.md`](fetch.md)), its URL parser ([`url.md`](url.md)), resolver
([`dns.md`](dns.md)) and TLS ([`tls.md`](tls.md)); the JSON reader and the
schema compiler with its limits on patterns and work ([`json.md`](json.md));
and the YAML reader ([`yaml.md`](yaml.md)).

## Threat model

The attacker writes the schema, or a document it refers to, and may run the
server a URL names and the DNS zone of its name. They want one of three things:

- a request to an address the program can reach and they cannot, such as a
  loopback service, a host on a private network or a cloud metadata endpoint;
- a compile that does not end, or that fills the memory;
- a file or another resource of the machine, through a URL that is not `http`
  or `https`.

Their tools are a `$ref`, `$id` or `$schema` at any URL, a private address in
any spelling, a name that resolves to one, a redirect to one, a server that
answers slowly, without end or with another reference each time, and an answer
that is neither JSON nor YAML.

The program that sets the loader's fields is trusted, and so is the resolver's
configuration. So is a host in `allowedHosts`, to serve the schemas meant.

Not in the model: what a schema says once it is fetched, since whoever may name
a schema may also write one. An error's text is not either: it can name the
address a name resolved to, as [`outbound.md`](outbound.md#threat-model) says
of a refusal, and it tells a closed port from a refused address or a status. A
program that shows it to whoever wrote the schema tells them about its
network, and should answer them with a fixed message. What it gives away to a
reader of the program's log is JSH-9.

## Which addresses are refused

These are the ranges of the IANA special-purpose registries, as
`outboundAddressPublic` in `std/net/outbound.ts` reads them. The loader adds
none and drops none.

| Family | Refused |
| --- | --- |
| IPv4 | `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.0.0.0/24`, `192.0.2.0/24`, `192.88.99.0/24`, `192.168.0.0/16`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`, `224.0.0.0/4`, `240.0.0.0/4` with the broadcast address, and `168.63.129.16`, a cloud's metadata address outside every registry range |
| IPv6 | everything outside `2000::/3`, which takes in `::`, `::1`, `fc00::/7`, `fe80::/10` and `ff00::/8`; and in it `2001::/23` (Teredo among it), `2001:db8::/32` and `3fff::/20` |
| IPv4 in IPv6 | `::ffff:0:0/96`, `64:ff9b::/96` (NAT64) and `2002::/16` (6to4) are judged by the IPv4 address they carry |

Each range is checked at its edges in `link/net_outbound`
([`outbound.md`](outbound.md#properties-verified)). The checks here show that
the loader asks the policy, with one address or more of each kind a schema's
author would try.

## Findings

A fixed finding's "before" is the module without the guard the row names, which
was built and run.

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| JSH-1 | Medium | `SchemaHttpLoader.fetch` | The client reads a total timeout of 0 as no limit. A compile whose time was spent passed it what was left, 0, and so went on for as long as a server cared to answer. | **Fixed** before the module shipped: `fetch` refuses once no time is left. Before, `a timeoutMs of 0 fetches nothing` and `and is not no limit` failed; after, they pass. |
| JSH-2 | Medium | `SchemaHttpLoader.fetch` | A cap on each fetch is no cap on a compile: 64 documents of just under 16 MiB, each just under 30 seconds away, are 1 GiB and half an hour. | **Fixed** before the module shipped: the bytes and the time are counted over all the documents of one `compile`. Before, `the bytes of all the documents count together` and `the time is that of all the documents` failed; after, they pass. |
| JSH-3 | Low | `SchemaHttpLoader.clientOptions` | A new policy has caps of its own, 8 MiB and 30 seconds, and the client takes the lower one. It also gives up on a server that is quiet for 30 seconds. A program that raised `maxBytes` or `timeoutMs` was held to those, with an error that named neither. | **Fixed** before the module shipped: the policy takes `maxBytes` and leaves the time to the options, which have no limit on a quiet server but the time left. Before, `a document over the default maxBytes is taken once maxBytes is`, `the policy has the loader's caps and no time of its own` and `the client has no read timeout of its own` failed; after, they pass. |
| JSH-4 | Low | `SchemaHttpLoader.clientOptions` | With `remote` and no `allowedHosts`, a name the schema's author chose is looked up before its address can be refused. The lookup reaches their name server and can carry data out in the name. This is [OB-5](outbound.md#findings) through a schema. | **Open, accepted.** The check needs the address. `allowedHosts` is the remedy, and the module's comment and the guide say so: a name not on it is refused before any lookup (`a URL naming a host not on it is blocked before the lookup` in `link/net_outbound`). |
| JSH-5 | Low | `SchemaHttpLoader.allowedHosts` | An entry names a host and no port, so a schema reaches every port of a listed host, with a `GET` whose path its author chose. | **Open, accepted.** The policy's allowlist has no ports. List hosts that serve schemas and nothing else. The module's comment and the guide say so. |
| JSH-6 | Low | `SchemaHttpLoader.fetch` | A redirect is not counted in `maxFetches`, nor its body in `maxBytes`, and the client sends a request again when a kept connection turns out closed. One document can so take up to 12 requests: the first and its 5 redirects, each sent twice. | **Open, accepted.** Each request is under the policy and within the time of the compile, and the redirects have a cap of their own (`a redirect without an end is not`). `a redirect's body is not counted in maxBytes`; one whose `Content-Length` is over it fails (`and one announced over maxBytes fails the fetch`), and any other is read to at most 64 KiB, which `drain` in `std/net/fetch.ts` sets. |
| JSH-7 | Low | `SchemaHttpLoader.load` | A reference may name `http`, which nothing protects on its way: whoever is on the path can put another schema in the place of the one meant, and a check that should refuse a value then takes it. | **Open, accepted.** Schemas are at `http` URLs on private networks and in tests. A program that needs `https` has to look at the URLs of the schemas it takes; a redirect from `https` to `http` is refused by the client (`a redirect from https to http is refused even with crossOriginRedirects` in `link/net_http_fetch_tls`). |
| JSH-8 | Low | `SchemaHttpLoader.load` | A relative reference in a document that a redirect led to is resolved against the URL asked for, and not the final one as RFC 3986 §5.1.3 has it. It can so name another document than its author meant, on the host that redirected. | **Open, accepted.** `SchemaCompiler.addResource` takes one URI, both the name a reference finds the document by and its base. The document fetched is under the policy like any other. The module's comment and the guide say so, and an `$id` that is a whole URL sets the base. Pinned by `a redirected document's references start from the URL asked for`. |
| JSH-9 | Low | `SchemaHttpLoader.load`, `fetch` | An error starts with the whole URL a reference stands for, a password or a token in it included, also one a relative reference takes from its base, and a program that logs the error logs those. | **Open, accepted.** The error has to say which reference failed, and the compiler's own errors hold the URI too. The module's comment and the guide say so. Pinned by `an error holds the whole URL`. |
| JSH-10 | Medium | `SchemaHttpLoader.load` | `maxBytes` counts what is fetched, and an alias in YAML is copied out for each use, so what a compile kept had no limit of its own. The caps on values and text were on each document, and the compiler keeps every one: 64 documents of 24 KB, each a 4,096-byte string with 4,000 aliases to it, took 2,109 MiB of resident memory from 1.5 MB fetched. | **Fixed** before the module shipped: the values and the text are counted over all the documents of one `compile`, aliases copied out. The same compile now ends at the second document, at 54 MiB. Before, `the text of all the documents counts together`, `that of a JSON document too` and `the values of all the documents count together` failed; after, they pass. |
| JSH-11 | Low | `schemaHttpParse` | The limits on one string, key and number are the JSON tokenizer's, and `YamlJsonLoader` has none of its own. A document written as YAML so held a string or a number longer than the documented limit. | **Fixed** before the module shipped: `schemaHttpLong` walks what the YAML loader gives and refuses a string or a key over 1,048,576 bytes and a number over 256. Before, `and a longer one refused`, `and a longer one is refused` and `and one of more is refused` failed; after, they pass. |

## Fuzzing

Not fuzzed. The module parses nothing itself: a URL goes to `urlParse`, an
answer to the client, and a body to `JsonDocument`, `parseYaml` and
`YamlJsonLoader`. Their fuzzing is in [`url.md`](url.md),
[`fetch.md`](fetch.md), [`json.md`](json.md) and [`yaml.md`](yaml.md).

## Properties verified

Each property below is pinned by a check that fails if it stops holding: each
guard was taken out once, and the checks named with it failed. The checks are in
`tests/link/std_json_schema_http/checks.ts`, run as
`link/std_json_schema_http: exits with 0 and stdout matches expected.out` (the
template `link/${name}: exits with ${wantCode} and stdout matches
expected.out` in `tests/suite/harness.js`), and again under `--number-mode f64` as
`link/std_json_schema_http_f64`; each check's own line is in `expected.out`.

The test is its own server on a loopback port. The checks run in a second
process, whose environment names a proxy, a listener that counts its
connections.

- **A new loader fetches nothing.** `a new loader fetches nothing`, `and the
  server saw no request`, and `by default no host is named, and remote and
  private hosts are off`. `allowPrivateHosts does not turn it on`. Turned on,
  the same reference is fetched: `allowedHosts turns it on` and `remote turns
  it on for any host`.
- **Only a host in `allowedHosts` is fetched from.** `a host that is not listed
  is refused`, `and by a redirect too`, against `a redirect to a listed host is
  followed`.
- **An address that is not public is refused.** With `remote` alone,
  `127.0.0.1 is refused`, and so are `localhost`, `[::1]`, `10.0.0.1`,
  `192.168.0.1`, `169.254.169.254`, `[fe80::1]` and `[fd00::1]`, each by a
  check of its own. `a listed host at a loopback address is refused`: the
  allowlist does not lift the check. `a public address is let through`.
- **A redirect is held to the same.** `the first hop is let through`, `a
  redirect to a private address is refused` and `and says which address`.
- **`allowPrivateHosts` is the only way past the address, and lifts no other
  check.** `and let through with allowPrivateHosts`; for each of seven
  addresses, `allowPrivateHosts lets 127.0.0.1 through` and `and without it
  127.0.0.1 is refused`. The host is still held to the list: `a host that is
  not listed is refused` runs with it set.
- **The environment's proxy is never used.** `http is fetched past the
  environment's proxy`, `https goes to the host itself, which speaks no TLS`
  and `and the proxy saw no connection`, where the listener is shown to work:
  `which a client of the same environment does use`.
- **Only `http` and `https` are fetched.** `a file URL in the schema`, `a file
  URL in a fetched document` and `another scheme`.
- **One `compile` fetches at most `maxFetches` documents.** `a third document
  is past maxFetches 2`, `and is not asked for`, `three are within maxFetches
  3`, and `the count starts again with the next compile, used up or not`.
- **It takes at most `maxBytes` bytes over all of them.** `a body past maxBytes
  is refused`, `one of just maxBytes is not`, `the bytes of all the documents
  count together`, `and just maxBytes over all of them is taken`, and `none is
  fetched once maxBytes is spent`.
- **What its documents hold is capped too, with the aliases of YAML copied
  out.** The text: `the text of all the documents counts together`, `just
  maxBytes of it is taken`, `that of a JSON document too`, `and just maxBytes of
  the two is taken`, and `and starts again with the next compile`. The values:
  `the values of all the documents count together` and `and start again with the
  next compile`.
- **One string, key or number is held to its limit in YAML as in JSON.** `a YAML
  string of 1,048,576 bytes is taken`, `and a longer one refused`; `a YAML key
  of 1,048,576 bytes is taken`, `and a longer one is refused`; `a YAML number of
  256 digits is taken`, `and one of more is refused`.
- **No fetch goes on past `timeoutMs`.** `a slow body is given up on at
  timeoutMs`, `and not after it`, `the time is that of all the documents`, `a
  timeoutMs of 0 fetches nothing` and `and is not no limit`. The cap is on
  fetching: reading and compiling are held by the limits in
  [`json.md`](json.md) and [`yaml.md`](yaml.md).
- **The caps are on unless the program sets others.** `by default the caps are
  the documented ones`.
- **A URL is fetched once for a compiler.** `three references to one document
  hold`, `and again in a second compile`, `the document that names it was
  fetched once` and `and so was the one it names`.
- **Only a whole answer is a schema.** `a status other than 200`, though its
  body is one; `a .json path is JSON only`; `YAML with an error`; `two YAML
  documents`; `an empty answer`.
- **A user and password in a URL are not sent.** `and its user and password are
  not sent`, where the server is shown to count them: `which the server would
  have counted`.
- **No panic site.** `tests/link/std_json_schema_http_caps` has a `strict` file,
  so the harness builds it without `--allow-panics`, and a bounds check, an overflow check or an `unwrap` the
  compiler cannot discharge fails its build. Its `expected.caps.json` pins what
  a program that uses the loader needs: `net`, and with it `clock`, `entropy`,
  `env`, `fs.read` and `unsafe`.
