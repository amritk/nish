---
name: vector spec coverage — the std RFC modules vector can spec now, and the rest once vector grows
overview: Twenty-seven vector contracts hold std modules to their RFCs, and scripts/rfc-unspecified.txt still lists 242 citations. vector 0.8.1 is pinned (S0, #3037), and S1, S2 (#3038), S5 (#3040) and S8b (#3041) have landed. This plan specs the remaining plain-typed modules (S3, S4, S6), the class-typed ones (S8, S8a, S8c, S8d), the rows S9a–S9b add, the json-format and compress modules (S10a, S10b, S12), the TLS key schedule, HTTP-date, WebSocket UTF-8, RFC 9557 and base64url specs vector 0.8.1 can already write (S13–S17), files the gaps that remain (S7), and leaves only S9 deferred. Every spec of a decoder that reads untrusted bytes (a QUIC varint, a JSON Pointer, an HPACK integer or Huffman string, a zlib or gzip stream, a JWS, a WebSocket text frame, a base64url token) holds its refusals as rows, not only its RFC examples.
priority: 300
labels: [ready]
issue: 2673
stages:
  - id: s1-websocket
    title: VSPEC S1 — RFC 6455 websocketAcceptKey
    goal: std/net/websocket.ts's RFC 6455 citation is covered by a contract whose rows are the RFC's own Sec-WebSocket-Accept examples.
    verification: "bash scripts/fetch-vector.sh && for n in rfc6455-websocket-accept; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2674
    todos:
      - id: s1-spec
        content: Write specs/rfc6455-websocket-accept.md — see VSPEC S1
        status: completed
      - id: s1-generate
        content: Generate the contract and test and drop the RFC6455 line — see VSPEC S1
        status: completed
  - id: s0-vector-081
    title: VSPEC S0 — pin vector 0.8.1 and re-extract rfc9636-tzif
    goal: ".vector-version names 0.8.1, every contract extracts byte-identical or regenerates under it, and rfc9636-tzif extracts again (0.8.0 refused its command-source rows; amritk/vector#269 fixed that in 0.8.1)."
    verification: "bash scripts/fetch-vector.sh && for n in rfc9636-tzif; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec && for c in contracts/*.json; do n=$(basename $c .json); case $n in *.survivors) continue;; esac; build/vector/dist/vector spec extract specs/$n.xml -o $c --check || exit 1; done"
    issue: 3026
    todos:
      - id: s0-base64
        content: "Drop std/base64.ts RFC4648 from rfc-unspecified, adding RFC 4648 §10 rows for nish/base64 to specs/rfc4648-base64.md if rfc-specs needs them — see VSPEC S0"
        status: completed
      - id: s0-bump
        content: "Set .vector-version to 0.8.1, run scripts/fetch-vector.sh, and extract every contract with --check; regenerate rfc9636-tzif and its test — see VSPEC S0"
        status: completed
      - id: s0-tzif-zone
        content: "Add TzifZone to the tzif spec as a class result (`/* project .offsetAt(at: i64): i64 */`) if 0.8.1 writes it, otherwise keep it out of scope with the reason — see VSPEC S0"
        status: completed
  - id: s2-checksum
    title: VSPEC S2 — RFC 1950 and RFC 1952 crc32 and adler32
    goal: "std/compress/checksum.ts's RFC 1950 and RFC 1952 citations are covered by contracts whose rows come from command sources, since neither RFC prints a checksum of a sample."
    verification: "bash scripts/fetch-vector.sh && for n in rfc1950-adler32 rfc1952-crc32; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2675
    todos:
      - id: s2-adler
        content: "Write specs/rfc1950-adler32.md for adler32 with a window parameter, rows whose Source is a python zlib.adler32 command, and properties for the empty input and the 5552-byte block boundary — see VSPEC S2"
        status: completed
      - id: s2-crc
        content: "Write specs/rfc1952-crc32.md for crc32 the same way, with zlib.crc32 commands and the check value 0xCBF43926 of the ASCII string 123456789 — see VSPEC S2"
        status: completed
      - id: s2-generate
        content: "Generate both contracts and tests, copy rfcs/rfc1950.txt and rfcs/rfc1952.txt, and drop both rfc-unspecified lines — see VSPEC S2"
        status: completed
  - id: s3-quic-varint
    title: VSPEC S3 — RFC 9000 QUIC variable-length integers and packet numbers
    goal: "std/net/quic-packet.ts's RFC 9000 citation is covered by a contract holding the Appendix A.1 varint examples and the A.3 packet-number decode example."
    verification: "bash scripts/fetch-vector.sh && for n in rfc9000-quic-varint; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2676
    todos:
      - id: s3-spec
        content: "Write specs/rfc9000-quic-varint.md for quicVarintRead, quicVarintPut, quicVarintSize and quicPacketNumberDecode from Appendix A.1 and A.3, with the truncated-varint and out-of-range -1 rows and the range property — see VSPEC S3"
        status: completed
      - id: s3-generate
        content: "Generate the contract and test, copy rfcs/rfc9000.txt and drop the RFC9000 line — see VSPEC S3"
        status: completed
  - id: s4-json-pointer
    title: VSPEC S4 — RFC 6901 JSON Pointer syntax, escaping and resolution
    goal: "std/json-pointer.ts's RFC 6901 citation is covered by a contract on isJsonPointer, jsonPointerEscape and, if vector 0.8.x writes its JsonDocument argument, jsonPointerResolve against the §5 document."
    verification: "bash scripts/fetch-vector.sh && for n in rfc6901-json-pointer; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2677
    todos:
      - id: s4-spec
        content: "Write specs/rfc6901-json-pointer.md with the §5 pointers as isJsonPointer rows, the §3 and §4 escapes as jsonPointerEscape rows and an escape round-trip property — see VSPEC S4"
        status: completed
      - id: s4-resolve
        content: "Add jsonPointerResolve with a `/* make … */` JsonDocument built from the §5 document, or record it out of scope with the vector form it lacks — see VSPEC S4"
        status: completed
      - id: s4-generate
        content: "Generate the contract and test, copy rfcs/rfc6901.txt and drop the RFC6901 line — see VSPEC S4"
        status: completed
  - id: s5-percent-decode
    title: VSPEC S5 — RFC 3986 percent-decoding
    goal: "std/net/url.ts's RFC 3986 citation is covered by a contract on urlDecode, whose rows come from the RFC's §2.1 and §2.4 rules and python urllib command sources, UTF-8 included."
    verification: "bash scripts/fetch-vector.sh && for n in rfc3986-percent-decode; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2678
    todos:
      - id: s5-spec
        content: "Write specs/rfc3986-percent-decode.md for urlDecode with flags 0, the malformed-escape null rows, UTF-8 rows (vector 0.8.0 takes UTF-8 strings) and a decode-of-encode property — see VSPEC S5"
        status: completed
      - id: s5-generate
        content: "Generate the contract and test, copy rfcs/rfc3986.txt and drop the RFC3986 line — see VSPEC S5"
        status: completed
  - id: s6-hmac-sources
    title: VSPEC S6 — RFC 2104 and RFC 8018 in the HMAC and PBKDF2 specs, HmacKey, and the §11 labels
    goal: "std/crypto/hmac.ts's RFC 2104 and RFC 8018 citations are covered through the RFC 4231 and RFC 7914 specs, the HMAC spec tests the HmacKey class, and the PBKDF2 spec reads RFC 7914 §11's own labels."
    verification: "bash scripts/fetch-vector.sh && for n in rfc4231-hmac-sha2 rfc7914-pbkdf2-sha256; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2679
    todos:
      - id: s6-sources
        content: "Add RFC2104 to specs/rfc4231-hmac-sha2.md and RFC8018 to specs/rfc7914-pbkdf2-sha256.md as cited sources with the section each vector exercises, and regenerate both — see VSPEC S6"
        status: pending
      - id: s6-hmac-key
        content: "Move HmacKey out of the HMAC spec's out-of-scope list with a `/* make … */` that builds its Secret<u8[]> key, and add the hmacSha256Verify true, flipped-byte and short-tag rows — see VSPEC S6"
        status: pending
      - id: s6-pbkdf2-labels
        content: "Replace the PBKDF2 §5 prose sentences with §11's own labels (vector 0.8.0 reads Markdown call labels) — see VSPEC S6"
        status: pending
  - id: s7-upstream
    title: VSPEC S7 — file the remaining vector gaps in amritk/vector
    goal: "Each vector gap that still blocks a std RFC citation after 0.8.1 is one amritk/vector issue, and this plan names it where it blocks work."
    verification: "node -e \"const t=require('fs').readFileSync('.claude/plans/vector-spec-coverage.plan.md','utf8'); const a=t.indexOf('\\n## VSPEC S7 '); const s=t.slice(a, t.indexOf('\\n## VSPEC S8 ', a)); const rows=s.split('\\n').filter(l=>/^\\| (?!Gap|---)/.test(l)); const bad=rows.filter(l=>!/amritk\\/vector#\\d+/.test(l)); if(!rows.length||bad.length){console.error(bad.join('\\n')||'no rows');process.exit(1)}\" && node docs/check-links.mjs"
    issue: 2680
    todos:
      - id: s7-file
        content: "File one amritk/vector issue per gap in the VSPEC S7 table, each with the nish export it blocks and the RFC text it would cite; skip a gap an open issue already holds and cite that one — see VSPEC S7"
        status: completed
      - id: s7-record
        content: "Write each issue number into the VSPEC S7 table and the VSPEC S9 section — see VSPEC S7"
        status: completed
  - id: s8-class-types
    title: VSPEC S8 — the class exports the existing specs leave out
    goal: "The HKDF, P-256 and RSA specs test their scratch and key classes through `/* make … */`, and the P-256 spec gains the derived-argument and 04-prefix rows."
    verification: "bash scripts/fetch-vector.sh && for n in rfc5869-hkdf-sha256 rfc6979-p256-ecdsa rfc8017-rsa-pss-sha256 rfc8017-rsassa-pss-sha256; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2681
    todos:
      - id: s8-handles
        content: "Move HkdfScratch, P256SignScratch, RsaSignScratch and RsaPublicKey out of their specs' out-of-scope lists with `/* make … */` parameters, or keep each out with the 0.8.x refusal as its reason — see VSPEC S8"
        status: pending
      - id: s8-p256
        content: "Add the derived sha256(\"sample\") argument and the 04-framed public-key rows to specs/rfc6979-p256-ecdsa.md — see VSPEC S8"
        status: pending
  - id: s8a-quic-initial
    title: VSPEC S8a — RFC 9001 QUIC initial secrets
    goal: "quicInitialSecrets is held to RFC 9001 Appendix A.1's keys, IVs and header-protection keys for DCID 8394c8f03e515708, covering std/net/quic-packet.ts's RFC 9001 citation."
    verification: "bash scripts/fetch-vector.sh && for n in rfc9001-quic-initial; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3027
    todos:
      - id: s8a-spec
        content: "Write specs/rfc9001-quic-initial.md for quicInitialSecrets with a `/* project … */` per secret, generate the contract and test, and drop the quic-packet RFC9001 line — see VSPEC S8a"
        status: pending
  - id: s8b-temporal
    title: VSPEC S8b — RFC 3339 dates and times in std/temporal
    goal: "plainDateFromOrNull, plainTimeFromOrNull and plainDateTimeFromOrNull are held to RFC 3339 §5.6 and §5.8, covering std/temporal.ts's RFC 3339 citation."
    verification: "bash scripts/fetch-vector.sh && for n in rfc3339-temporal; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3028
    todos:
      - id: s8b-spec
        content: "Write specs/rfc3339-temporal.md with §5.8's examples as rows read back through `/* project … */`, null rows for §5.6 grammar violations, generate, copy rfcs/rfc3339.txt and drop the temporal RFC3339 line — see VSPEC S8b"
        status: completed
  - id: s8c-jwt
    title: VSPEC S8c — RFC 7515 and RFC 8037 JWS examples in std/crypto/jwt
    goal: "std/crypto/jwt.ts is held to RFC 7515 Appendix A.1 (HS256) and RFC 8037 Appendix A.4 (Ed25519), covering its RFC 7515 and RFC 8037 citations."
    verification: "bash scripts/fetch-vector.sh && for n in rfc7515-jws-hs256 rfc8037-jws-ed25519; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3029
    todos:
      - id: s8c-hs256
        content: "Write specs/rfc7515-jws-hs256.md: Appendix A.1 as a JwtVerifier.verify row with a `/* make … */` HMAC key, the flipped-signature, alg none, wrong-key and truncated refusal rows, and jwtSign rows from command sources over its own header — see VSPEC S8c"
        status: pending
      - id: s8c-ed25519
        content: "Write specs/rfc8037-jws-ed25519.md from Appendix A, generate both, copy rfcs/rfc7515.txt and rfcs/rfc8037.txt and drop both jwt lines — see VSPEC S8c"
        status: pending
  - id: s8d-hpack-decode
    title: VSPEC S8d — RFC 7541 HPACK integer and Huffman decoding
    goal: "hpackDecodeInteger and hpackHuffmanDecode are held to RFC 7541 C.1 and C.4, covering std/net/hpack.ts's RFC 7541 citation."
    verification: "bash scripts/fetch-vector.sh && for n in rfc7541-hpack-decode; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3030
    todos:
      - id: s8d-spec
        content: "Write specs/rfc7541-hpack-decode.md from C.1.1–C.1.3, C.4's Huffman-coded strings as HPACK_OK status rows, and the truncated, overflow, padding and EOS refusal rows, generate, copy rfcs/rfc7541.txt and drop the hpack RFC7541 line — see VSPEC S8d"
        status: pending
  - id: s9a-sha-million
    title: VSPEC S9a — SHA test 3, one million a
    goal: "The SHA-1 and SHA-256 specs hold RFC 6234 test 3 (one million `a`), which vector 0.8.0's long repeats can write."
    verification: "bash scripts/fetch-vector.sh && for n in rfc6234-sha1 rfc6234-sha256; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3031
    todos:
      - id: s9a-rows
        content: "Add test 3 to specs/rfc6234-sha1.md and specs/rfc6234-sha256.md and regenerate both — see VSPEC S9a"
        status: pending
  - id: s9b-scram
    title: VSPEC S9b — clear the SCRAM bare-integer warnings
    goal: "The SCRAM spec's two bare-integer warnings (4096 and 0) are gone, now that vector 0.8.0 pairs byte-array arguments with prose."
    verification: "bash scripts/fetch-vector.sh && for n in scram-sha256; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec && ! build/vector/dist/vector spec extract specs/scram-sha256.xml -o /tmp/scram-check.json 2>&1 | grep -i warn"
    issue: 3032
    todos:
      - id: s9b-warnings
        content: "Rewrite the two SCRAM rows or sentences so extract prints no warning, and regenerate — see VSPEC S9b"
        status: pending
  - id: s10a-json-format-uri-time
    title: VSPEC S10a — std/json-format date-time, URI, IRI, UUID and URI-template checkers
    goal: "std/json-format.ts's RFC 3339, 3986, 3987, 4122 and 6570 citations are covered by specs of its string-to-boolean checkers, with the RFCs' examples and grammar as rows."
    verification: "bash scripts/fetch-vector.sh && for n in rfc3339-json-format-date-time rfc3986-json-format-uri rfc3987-json-format-iri rfc4122-json-format-uuid rfc6570-json-format-uri-template; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3033
    todos:
      - id: s10a-specs
        content: "Write one spec per RFC for isDateTime/isDate/isTime (RFC 3339 §5.6, §5.8), the URI and URI-reference checkers (RFC 3986), the IRI checkers (RFC 3987), the UUID checker (RFC 4122) and the URI-template checker (RFC 6570), generate each, and drop the five json-format lines — see VSPEC S10a"
        status: completed
  - id: s10b-json-format-host-mail
    title: VSPEC S10b — std/json-format hostname, IPv4, IPv6 and email checkers
    goal: "std/json-format.ts's RFC 1123, 2673, 4291, 5321 and 5322 citations are covered by specs of its hostname, IPv4, IPv6 and email checkers."
    verification: "bash scripts/fetch-vector.sh && for n in rfc1123-json-format-hostname rfc2673-json-format-ipv4 rfc4291-json-format-ipv6 rfc5321-json-format-email rfc5322-json-format-email; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3034
    todos:
      - id: s10b-specs
        content: "Write one spec per RFC for the hostname (RFC 1123 §2.1), IPv4 (RFC 2673), IPv6 (RFC 4291 §2.2) and email (RFC 5321 §4.1.2, RFC 5322 §3.4.1) checkers, with python ipaddress or email.utils commands where the RFC prints no example, generate each, and drop the five json-format lines — see VSPEC S10b"
        status: pending
  - id: s12-compress
    title: VSPEC S12 — RFC 1950, 1951 and 1952 zlib, deflate and gzip
    goal: "std/compress/zlib.ts, deflate.ts and gzip.ts's RFC 1950, 1951 and 1952 citations are covered by specs whose rows are python zlib and gzip commands, round trips included."
    verification: "bash scripts/fetch-vector.sh && for n in rfc1950-zlib rfc1951-deflate rfc1952-gzip; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3035
    todos:
      - id: s12-specs
        content: "Write specs/rfc1950-zlib.md, rfc1951-deflate.md and rfc1952-gzip.md for the one-shot compress and decompress exports (window in, out buffer and index or negative code back), with python zlib/gzip command rows, a negative-code row per corrupt-stream kind and for the output limit, and a decompress-of-compress property, generate each, and drop the three lines — see VSPEC S12"
        status: completed
  - id: s13-tls-schedule
    title: VSPEC S13 — RFC 8448 TLS 1.3 key schedule in std/net/tls/schedule
    goal: "std/net/tls/schedule.ts's RFC 5869, RFC 8446 and RFC 8448 citations are covered by one spec whose rows are RFC 8448's Section 3 and Section 4 trace values."
    verification: "bash scripts/fetch-vector.sh && for n in rfc8448-tls-schedule; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3673
    todos:
      - id: s13-spec
        content: "Write specs/rfc8448-tls-schedule.md with a cited RFC 8448 Section 3 row for tlsEarlySecret, command rows carrying the trace's hex for tlsHandshakeSecret, tlsDeriveSecret, tlsMasterSecret, tlsTrafficKey, tlsTrafficIv and tlsFinishedVerifyData and for Section 4's tlsPskEarlySecret and tlsBinderKey, SHA-384 command rows and the tlsExpandLabel refusal rows — see VSPEC S13"
        status: pending
      - id: s13-generate
        content: "Copy rfcs/rfc8448.txt, generate the contract and test, mutate it, and drop the three schedule.ts lines — see VSPEC S13"
        status: pending
  - id: s14-http-fields
    title: VSPEC S14 — RFC 9110 HTTP-date and field validity in std/net/http-fields
    goal: "std/net/http-fields.ts's RFC 9110 citation is covered by a spec of httpDateWrite (Section 5.6.7) and the field name and value checkers (Sections 5.1 and 5.5)."
    verification: "bash scripts/fetch-vector.sh && for n in rfc9110-http-fields; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3674
    todos:
      - id: s14-spec
        content: "Write specs/rfc9110-http-fields.md with httpDateWrite rows as an out 29 buffer (the Section 5.6.7 date, the epoch, the last second and the null refusals) and httpFieldNameValid and httpFieldValueValid rows for the token grammar and the CR, LF and NUL refusals — see VSPEC S14"
        status: completed
      - id: s14-generate
        content: "Copy rfcs/rfc9110.txt, generate the contract and test, mutate it, and drop the http-fields.ts RFC9110 line — see VSPEC S14"
        status: completed
  - id: s15-websocket-utf8
    title: VSPEC S15 — RFC 3629 websocketIsUtf8 in std/net/websocket
    goal: "std/net/websocket.ts's RFC 3629 citation is covered by a spec of websocketIsUtf8 as a window, with RFC 3629's examples and every ill-formed sequence it names as rows."
    verification: "bash scripts/fetch-vector.sh && for n in rfc3629-websocket-utf8; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3675
    todos:
      - id: s15-spec
        content: "Write specs/rfc3629-websocket-utf8.md with websocketIsUtf8 window rows for the Section 7 examples, and false rows for an overlong form, a surrogate, a code point past U+10FFFF, a stray continuation byte and a sequence cut short, plus a python decode property — see VSPEC S15"
        status: completed
      - id: s15-generate
        content: "Copy rfcs/rfc3629.txt, generate the contract and test, mutate it, and drop the websocket.ts RFC3629 line — see VSPEC S15"
        status: completed
  - id: s16-temporal-ixdtf
    title: VSPEC S16 — RFC 9557 zoned date-times in std/temporal
    goal: "std/temporal.ts's RFC 9557 citation is covered by a spec of zonedDateTimeFromOrNull whose rows are RFC 9557's examples (sections 1.2, 3.3 and 4.2), read back through a string projection, and which updates the RFC 3339 spec's pointer to it."
    verification: "bash scripts/fetch-vector.sh && for n in rfc9557-temporal rfc3339-temporal; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3676
    todos:
      - id: s16-spec
        content: "Write specs/rfc9557-temporal.md with zonedDateTimeFromOrNull rows for RFC 9557's examples projected to their string form, and name the null rows in Out of scope with the S7 nullable-class issue amritk/vector#286, and point specs/rfc3339-temporal.md's zonedDateTimeFromOrNull out-of-scope line at the new spec — see VSPEC S16"
        status: pending
      - id: s16-generate
        content: "Copy rfcs/rfc9557.txt, generate the contract and test, mutate it, regenerate rfc3339-temporal's xml, contract and test, and drop the temporal.ts RFC9557 line — see VSPEC S16"
        status: pending
  - id: s17-base64url-jws
    title: VSPEC S17 — RFC 7515 Appendix C base64url in std/crypto/base64url
    goal: "std/crypto/base64url.ts's RFC 7515 citation is covered by a spec of base64urlEncode and base64urlDecode, with Appendix C's example and the unpadded encoding's refusals as rows."
    verification: "bash scripts/fetch-vector.sh && for n in rfc7515-base64url; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 3677
    todos:
      - id: s17-spec
        content: "Write specs/rfc7515-base64url.md with Appendix C's bytes and text as encode and decode rows, null rows for padding, a plus sign, a slash and a one-character tail, and a decode-of-encode property — see VSPEC S17"
        status: pending
      - id: s17-generate
        content: "Copy rfcs/rfc7515.txt and fetch its reference unless S8c has added them, generate the contract and test, mutate it, and drop the base64url.ts RFC7515 line — see VSPEC S17"
        status: pending
  - id: s9-vector-forms
    title: VSPEC S9 — the specs that still wait on vector forms
    goal: "Once vector has each form S7 filed, hpackEncodeInteger, dnsBuildQuery and RFC 7396 merge patch get their specs."
    verification: "bash scripts/fetch-vector.sh && for n in rfc7541-hpack-encode rfc1035-dns-query; do bash scripts/build-spec.sh --check specs/$n.md && build/vector/dist/vector spec extract specs/$n.xml -o contracts/$n.json --check && build/vector/dist/vector spec check contracts/$n.json --run-sources --nish-root . && build/vector/dist/vector spec stale test/spec/$n.ts contracts/$n.json || exit 1; done && node scripts/rfc-specs.mjs && node tests/run.js spec"
    issue: 2682
    labels: [deferred]
    todos:
      - id: s9-hpack-encode
        content: "Spec hpackEncodeInteger from RFC 7541 C.1 once vector has an appended-output form (amritk/vector#277) — see VSPEC S9"
        status: pending
      - id: s9-dns
        content: "Spec dnsBuildQuery from RFC 1035 once vector has an output buffer with no at parameter (amritk/vector#278) — see VSPEC S9"
        status: pending
      - id: s9-merge-patch
        content: "Spec RFC 7396 Appendix A merge patch once vector takes JSON values (amritk/vector#283) — see VSPEC S9"
        status: pending
---

## Context

vector 0.8.1 is pinned in [`.vector-version`](../../.vector-version) since S0 (#3037). 0.8.0 shipped the class types (`/* make … */`, `/* project … */`), computed arguments, long repeats, UTF-8 strings, Markdown call labels and prose pairing that S8 and S9 waited on, and 0.8.1 (amritk/vector#269) re-admitted `rfc9636-tzif`'s command-source rows. [`scripts/rfc-specs.mjs`](../../scripts/rfc-specs.mjs) holds every RFC a `std/` file cites to a contract or a line in [`scripts/rfc-unspecified.txt`](../../scripts/rfc-unspecified.txt), which only shrinks; it has 242 lines on `main` (more than this plan first counted: modules landed since then added citations of their own).

The three `rfc9001-quic-*` contracts that landed from another plan cover `std/crypto/aes.ts`, `std/crypto/chacha20poly1305.ts` and `std/crypto/hkdf.ts`, not `std/net/quic-packet.ts`: its RFC 9000 and RFC 9001 lines are still listed, so S3 and S8a stand. S8a reuses their `rfcs/rfc9001.txt` instead of adding it.

[CRYPTO S9](crypto-hardening.plan.md) (#1671) already owns the RFC 8439 Appendix A rows and the vector gaps recorded for Ed25519, X25519, HMAC test case 5 and property sample counts. This plan does not repeat them.

## Approach

- **One spec per RFC and module.** `rfc-specs` counts a whole RFC as covered once a contract for that module cites it. A spec profiles what vector can write, and lists every export it leaves out in an `Out of scope:` paragraph.
- **Command sources where the RFC prints no vector.** RFC 1950, 1952 and 3986 print few or no sample values. Rows whose Source cell is a single code span (a `python3 -c` call into zlib or urllib) are run by `spec check --run-sources`, so the expected value is computed, not copied by hand.
- **Spec-first, then regenerate.** Each stage follows [`contracts/README.md`](../../contracts/README.md) → "Regenerate". A new RFC goes into `.refcache/` with `build-spec.sh --fetch` and into `rfcs/` byte-identical, under the "IETF RFCs" notice in `THIRD_PARTY_NOTICES.md`.
- **A class the spec cannot write stays out of scope, with the reason.** Where vector 0.8.x refuses a `make` or `project` the module needs, the stage records the export in `Out of scope:` with vector's refusal, and S7 files the gap. A stage never changes a `std/` signature to fit vector.
- **Mutation.** Each new or changed contract runs `vector spec mutate` against a base without the spec's rows; a surviving mutant gets a row, or an `allowSurvivors` entry with its reason.

**Shared (append-only):** `THIRD_PARTY_NOTICES.md` (one row per new RFC in the "IETF RFCs" table and one file in its list). `rfcs/rfc7515.txt` and `.refcache/reference.RFC.7515.xml` are shared by S8c and S17: whichever merges first adds them, and the other reuses them.

**Generated (regenerated, never hand-merged):** `scripts/rfc-unspecified.txt` and the `PRE_RULE_LINES` / `PRE_RULE_SHA256` constants in `scripts/rfc-specs.mjs`, both rewritten by `node scripts/rfc-specs.mjs --update-baseline`; every stage drops its lines this way, and a conflict in either is resolved by merging the default branch and running it again. `specs/*.xml` (from `specs/*.md` by `scripts/build-spec.sh`), `contracts/*.json` (from `specs/*.xml` by `vector spec extract`) and `test/spec/*.ts` (by `vector spec emit`).

## Run 2 — checked against `main` at 13b6352d (2026-12-25)

S0, S1, S2, S5, S7 and S8b are done and S9 is deferred. The other seventeen stages are open, and every export they name still exists under the same name; the line references below were moved to where the exports are now. vector is still pinned at 0.8.1. No stage waits on another.

- **Order.** S4, S3, S14, S15, S12, S10a, S10b and S16 first: they spec no cryptographic module. S6, S8, S8a, S9a, S9b, S13 and S17 follow. S8c waits for #4081, which changes `std/crypto/jwt.ts`, and S8d for #4076, which changes `std/net/hpack.ts`, unless a check shows they touch other functions.
- **At most two of the run's pull requests are open at a time.**
- **Survivors.** Every contract is mutated with `vector spec mutate` before its pull request opens, with `--jobs 3`. `mutate` has no memory flag, and an uncapped run on a large contract used about 9 GB and was killed on a 14 GB machine: if memory climbs, lower `--jobs`, or run it under an outside limit (`ulimit -v`, a cgroup). Kill a survivor with an RFC-valid row first: the last run allow-listed many that such a row kills. What is left goes in the `contracts/<name>.survivors.json` sidecar with a reason that is true of that line, never into the generated contract.
- **A row that fails is a finding.** Where a spec shows that a `std/` module breaks its RFC, the stage does not write around it, drop the row in silence or edit `std/`. The pull request opens with a `Blocked:` line. If the difference could matter for security, that line says only that a finding needs the lead, with no detail.
- **CI.** `tests/section-reads.json` names none of the new files, so a stage's pull request selects the whole suite. Its first run is read for the `spec` section.

## Run 3 — checked against `main` at b7bcd356 (2026-12-29)

S3, S4, S10a, S12, S14 and S15 merged in run 2, and S9 stays deferred. Eleven stages are open: S10b, S16, S9a, S9b, S6, S8, S8a, S13, S17, S8d and S8c, merged in that order. Every export they name still exists under the same name, and the line references below are where the exports are now. vector is still pinned at 0.8.1. Where this section and Run 2's differ, this one holds; Run 2's rules on open pull requests, survivors, failing rows and CI still apply.

- **The two holds are gone.** #4081 (`std/crypto/jwt.ts`) and #4076 (`std/net/hpack.ts`) merged, so S8c and S8d wait on no pull request.
- **S10b specs today's hostname rules.** `isHostname` refuses the labels IDNA reserves since #4243. That is stricter than RFC 1123 §2.1, so the spec says so in prose and does not cite RFC 1123 for it.
- **A spec claims only what its rows show.** Titles, prose and survivor reasons say no more than the rows prove, and every RFC section cited is opened and read first. Reviews of run 2 found this more often than anything else.
- **Push early.** The branch is pushed and the pull request opened once the rows pass and before a long mutation run; the body says that the mutation run is still going, and is completed when it ends.
- **The baseline moves with each merge.** Two open stages always conflict in `THIRD_PARTY_NOTICES.md` or in the generated baseline. The second one merges `main` and runs `node scripts/rfc-specs.mjs --update-baseline` again.
- **Merging.** S10b and S16 may lower `PRE_RULE_LINES` and `PRE_RULE_SHA256` under the decision on #2677. The other nine spec a cryptographic module or one that reads the network, and wait for the owner's yes.
- **Left out.** #4228, #4229, #4230 and #4231 are follow-ups of run 2 and are built on their own issues. Criterion 1 waits on #4228 and criterion 9 on #4229.

## Run 4 — checked against `main` at c752df88 (2027-01-01)

S8d (#3030) is the only stage of this run. S8c (#3029) and S9 (#2682) stay deferred. The two decoders still exist under the same names, and S8d's line references are now where they are on `main`. vector is still pinned at 0.8.1. Run 2's and Run 3's rules on survivors, failing rows, CI, claims, pushing early and the baseline still apply.

- **The pin may move.** #4567 plans a newer vector and is not merged. If the pin moves before S8d merges, S8d merges `main` and generates its files again with the new version.
- **Only one baseline line goes.** S8d drops `std/net/hpack.ts RFC7541`. `std/net/hpack.ts RFC9113` and `std/net/http2-client.ts RFC7541` stay.
- **New copies are named.** `rfcs/rfc7541.txt` and `.refcache/reference.RFC.7541.xml` are both named in `THIRD_PARTY_NOTICES.md` in the same pull request: #4496 went red in `quick` for a file that was not.
- **Merging.** HPACK reads the network, and the decision on #3031 does not list #3030, so S8d waits for the owner's yes once it is reviewed and green.

## VSPEC S1 — RFC 6455 websocketAcceptKey

`websocketAcceptKey(key: string): string` in [`std/net/websocket.ts`](../../std/net/websocket.ts). RFC 6455 §1.3 prints the key `dGhlIHNhbXBsZSBub25jZQ==` and the accept value `s3pPLMBiTxaQ9kYGzzhZRbK+xOo=`; §4.2.2 repeats the construction. Add rows from python's `base64.b64encode(hashlib.sha1(key + GUID).digest())` as command sources, and a property that every result is 28 characters of base64.

`WsDecoder`, `WsAcceptKey`, `WsHandshake` and the frame writers are out of scope: they are classes or buffer writers.

Done, with vector 0.8.0 pinned. The spec also holds `websocketClientKey` (§4.1) and `websocketKeyIsValid` (§4.2.1). §4.1 prints the key for the nonce 0x01 … 0x10 as `AQIDBAUGBwgJCgsMDQ4PEC==`, which is not that nonce's base64 (`…PEA==`): the row takes its value from a command, and `websocketKeyIsValid` refuses the printed spelling (R-KEY-CANONICAL). The §4.1 sentence that the nonce is random each connection is prose, not a quoted exclusion: vector 0.8.0 places an excluded quote only from the main source, and this spec's main source is itself. `spec mutate`, run against a base without `std/net/websocket.ts`, kills every mutant in the three functions; its 15 survivors are guards in shared helpers that the three cannot fail (a string's length is never negative; `websocketKeyIsValid` passes the span `[0, 24)` of a 24-byte array).

## VSPEC S0 — pin vector 0.8.1 and re-extract rfc9636-tzif

**Owns:** `.vector-version`, `specs/rfc4648-base64.*`, `contracts/rfc4648-base64*.json`, `test/spec/rfc4648-base64.ts`, `specs/rfc9636-tzif.*`, `contracts/rfc9636-tzif*.json`, `test/spec/rfc9636-tzif.ts`

Bump `.vector-version` to `0.8.1`, run `bash scripts/fetch-vector.sh`, and extract every contract with `--check`: each must be byte-identical. `rfc9636-tzif` was refused by 0.8.0 ("printed more than once in the paragraph that pairs the values": its command echoes its own arguments); 0.8.1 reads a command vector's own table row as its test case, so it extracts again. Regenerate its contract and test if they move. Then try `TzifZone` as a class result, `tzifParse(b: u8[]): TzifZone | null /* project .offsetAt(at: i64): i64 */`, the example vector's guide uses; keep it out of scope with vector's refusal if it does not extract.

`scripts/rfc-unspecified.txt` still lists `std/base64.ts RFC4648`, though `specs/rfc4648-base64.md` already declares `nish/base64`. Find why `rfc-specs` keeps the line (a pre-rule line it never re-checks, or an export the spec leaves out), and drop it with `--update-baseline`, adding RFC 4648 §10's rows for `std/base64.ts` if the spec needs them.

Done (#3037, issue #3026 closed). `.vector-version` reads `0.8.1`, `rfc-unspecified.txt` no longer lists `std/base64.ts RFC4648`, and `specs/rfc9636-tzif.md` declares `tzifParse(bytes: u8[]): TzifZone | null /* project .offsetAt(at: i64): i64 */`, keeping the rest of `TzifZone` out of scope.

## VSPEC S2 — RFC 1950 and RFC 1952 crc32 and adler32

`crc32(buf, off, len): i64` and `adler32(buf, off, len): i64` in [`std/compress/checksum.ts`](../../std/compress/checksum.ts) take a window: declare `buf: u8[] /* window */`. Neither RFC prints a sample checksum, so each row's Source is a `python3 -c "import zlib; print(zlib.adler32(...))"` command. Rows cover the empty input (1 for Adler-32, 0 for CRC-32), `123456789` (CRC-32 check value `0xCBF43926`), and inputs at and past Adler-32's 5552-byte block. `Crc32`, `adler32Update` and `adler32Range` are out of scope.

Done (#3038, issue #2675 closed): `specs/rfc1950-adler32.md` and `specs/rfc1952-crc32.md` with their contracts, tests and `.survivors.json` files, and both `checksum.ts` lines dropped. `adler32Update` panics on a window outside `buf` (`checksumWindow`, `std/compress/checksum.ts:318`); the window is the caller's, not the input's, so that is no untrusted-input panic, and the spec names it out of scope.

**Owns:** `specs/rfc1950-adler32.*`, `contracts/rfc1950-adler32*.json`, `test/spec/rfc1950-adler32.ts`, `specs/rfc1952-crc32.*`, `contracts/rfc1952-crc32*.json`, `test/spec/rfc1952-crc32.ts`, `rfcs/rfc1950.txt`, `.refcache/reference.RFC.1950.xml`, `rfcs/rfc1952.txt`, `.refcache/reference.RFC.1952.xml`

## VSPEC S3 — RFC 9000 QUIC variable-length integers and packet numbers

[`std/net/quic-packet.ts`](../../std/net/quic-packet.ts). Appendix A.1 prints four encodings: `c2197c5eff14e88c` → 151288809941952652, `9d7f3e7d` → 494878333, `7bbd` → 15293, `25` → 37. Rows:

| Export | Form |
| --- | --- |
| `quicVarintRead(bytes, at, end): i64` | the four A.1 encodings |
| `quicVarintPut(buf, at, value, size): i32` | `buf: u8[] /* out 8 */`, the four values back |
| `quicVarintSize(value): i32` | 8, 4, 2, 1 for the four values |
| `quicPacketNumberDecode(largestPn, truncatedPn, pnLength): i64` | A.3: largest `0xa82f30ea`, truncated `0x9b32`, 2 bytes → `0xa82f9b32` |

A varint is read from a peer's packet, so the spec also holds its refusals, each a row on the answer `-1` the module documents (`std/net/quic-packet.ts:560`, `:626`), never a panic: `quicVarintRead` on `c2197c5eff14e8` (an 8-byte varint cut at 7 bytes), on a 4-byte prefix with `end` one short, on `at` equal to `bytes.length`, and on an empty array; `quicPacketNumberDecode` with `pnLength` 0 and 5. A property checks that every `quicVarintRead` answer is `-1` or in `0 .. 2^62 - 1`.

`quicVarintRead` takes `(at, end)`, not vector's `(off, len)` window. Call it on whole buffers at 0, or ask S7 for an `(at, end)` window form if that does not emit cleanly. RFC 8446, 8999 and 9001 stay listed; S8 takes RFC 9001.

**Owns:** `specs/rfc9000-quic-varint.*`, `contracts/rfc9000-quic-varint*.json`, `test/spec/rfc9000-quic-varint.ts`, `rfcs/rfc9000.txt`, `.refcache/reference.RFC.9000.xml`

## VSPEC S4 — RFC 6901 JSON Pointer syntax, escaping and resolution

[`std/json-pointer.ts`](../../std/json-pointer.ts): `isJsonPointer(s): boolean`, `jsonPointerEscape(token): string` and `jsonPointerParse(p): string[] | null`. The §5 pointers (`""`, `"/foo"`, `"/foo/0"`, `"/"`, `"/a~1b"`, `"/c%d"`, `"/m~0n"`) are `true` rows, and `"foo"` and `"/~2"` are `false` rows quoted from §3's grammar. Escape rows come from §4 (`~` → `~0`, `/` → `~1`). A pointer arrives from a request or a document, so §3's refusals are rows too: `"/~"` (a `~` with nothing after it), `"/~3"` and `"a/b"` (no leading `/`) are `false`, and when `jsonPointerResolve` is in the spec it answers `JSON_POINTER_ERR_SYNTAX` (`std/json-pointer.ts:275`) for each and `JSON_POINTER_NONE` for a §5 pointer the document does not hold (`"/foo/2"`, `"/foo/01"`, `"/foo/-"`), never a panic.

vector 0.8.0 takes class arguments: try `jsonPointerResolve` with its `JsonDocument` built by a `/* make … */` from the §5 document's text and the result read back as text. The answer is a handle (`i32`) into the document, so the row reads it back through a `/* project … */` that serialises the value; if 0.8.x cannot write that (a `make` that takes a class, or a result it cannot project), keep it out of scope and add the form to S7. `jsonPointerParse` returns `string[]`, which vector still has no type for: out of scope, and S7's table holds it.

**Owns:** `specs/rfc6901-json-pointer.*`, `contracts/rfc6901-json-pointer*.json`, `test/spec/rfc6901-json-pointer.ts`, `rfcs/rfc6901.txt`, `.refcache/reference.RFC.6901.xml`

## VSPEC S5 — RFC 3986 percent-decoding

`urlDecode(s, flags): string | null` in [`std/net/url.ts`](../../std/net/url.ts). Rows at `flags` 0 for §2.1's `%20` and mixed-case hex, §2.4's rule that `%25` decodes once, and `null` for a truncated or non-hex escape. A property checks that decoding python's `urllib.parse.quote` output gives the input back including UTF-8 strings, which vector 0.8.0 takes. `percentDecode` and the window variants are out of scope. RFC 3629, 4291, 6335 and 9112 stay listed.

Done (#3040, issue #2678 closed): `specs/rfc3986-percent-decode.md` holds `urlDecode` at flags 0, with `null` rows for a `%` not followed by two hex digits, for `%00` and for octets that are not UTF-8, and `url.ts RFC3986` is dropped. `urlQueryStart`, `percentDecode`, `tryPercentDecode` and `percentDecodeErrorAt` are out of scope.

**Owns:** `specs/rfc3986-percent-decode.*`, `contracts/rfc3986-percent-decode*.json`, `test/spec/rfc3986-percent-decode.ts`, `rfcs/rfc3986.txt`, `.refcache/reference.RFC.3986.xml`

## VSPEC S6 — RFC 2104 and RFC 8018 in the HMAC and PBKDF2 specs

[`std/crypto/hmac.ts`](../../std/crypto/hmac.ts) cites RFC 2104 (HMAC) and RFC 8018 (PBKDF2). Their constructions are what the RFC 4231 and RFC 7914 vectors test. Add each as a normative reference cited at its section, so the extracted contract's `sources` include it, and re-check that `rfc-specs` counts it. RFC 5802 and 7677 stay (SCRAM already covers `std/crypto/scram.ts`; their lines here are separate). If vector counts only a source that a row cites, add one row per RFC whose Source names the construction's section.

Also move `HmacKey` out of the HMAC spec's out-of-scope list. Its constructor is `new HmacKey(hash: HmacHash, key: Secret<u8[]>)` (`std/crypto/hmac.ts:1606`), not a plain `u8[]`: the `/* make … */` builds the `Secret` with `secret(...)` from `nish:secret` and the row reads the tag through `hmacKeyedInto` or `hmacKeyedVerify`. If 0.8.x cannot write a `make` whose argument is a `Secret`, `HmacKey` stays out of scope with that refusal and S7's table gains the row; the stage never adds a plain-`u8[]` constructor to fit vector. The spec also gains `hmacSha256Verify` rows (`std/crypto/hmac.ts:741`, a `timingSafeEqual` compare): the RFC 4231 tag is `true`, the same tag with its last byte flipped is `false`, and a tag one byte short is `false`. Timing itself is not something a row can see; the constant-time compare stays pinned where it is now, not by this spec.

Then replace the PBKDF2 spec's §5 prose sentences with RFC 7914 §11's own `P="passwd", S="salt", c=1, dkLen=64` labels, which 0.8.0 reads as Markdown call labels.

**Owns:** `specs/rfc4231-hmac-sha2.*`, `contracts/rfc4231-hmac-sha2*.json`, `test/spec/rfc4231-hmac-sha2.ts`, `specs/rfc7914-pbkdf2-sha256.*`, `contracts/rfc7914-pbkdf2-sha256*.json`, `test/spec/rfc7914-pbkdf2-sha256.ts`, `rfcs/rfc2104.txt`, `.refcache/reference.RFC.2104.xml`, `rfcs/rfc8018.txt`, `.refcache/reference.RFC.8018.xml`

## VSPEC S7 — file the remaining vector gaps in amritk/vector

**Owns:** `.claude/plans/vector-spec-coverage.plan.md`
**Model:** sonnet

vector 0.8.0 and 0.8.1 closed the class-type, computed-argument, long-repeat, UTF-8, Markdown-label and byte-array prose-pairing gaps. One issue each for what is left, naming the nish export it blocks; where an open amritk/vector issue already holds a gap, cite it instead of filing another:

| Gap | Blocks | Issue |
| --- | --- | --- |
| An appended output buffer (`out: u8[]` grown in place, `void` or length result) | S9 hpackEncodeInteger, S8d's C.4 decoded strings (`hpackHuffmanDecode` appends to `out`), QPACK and frame writers | amritk/vector#277 |
| An output buffer with no `at` parameter whose result is the length | S9 dnsBuildQuery | amritk/vector#278 |
| A `string[]` result | jsonPointerParse, http-fields list parsers | amritk/vector#279 |
| A projection that returns an array or a class, and several projections of one call | X.509 and PKI fields, DNS message records, frame parsers | amritk/vector#280 |
| A property over a function that takes or returns a class | JWT, RSA and X.509 sign/verify round trips | amritk/vector#281 |
| A vector that is a sequence of calls on one object | RFC 7541 C.3–C.6 dynamic tables, QPACK, RFC 8448 key schedule | amritk/vector#282 |
| JSON values as arguments and results | RFC 7396 merge patch, RFC 8259 json-value and json-number | amritk/vector#283 |
| An `(at, end)` window (vector's window is `(buf, off, len)`) | `quicVarintRead(bytes, at, end)` (`std/net/quic-packet.ts:569`) where S3 cannot call it at 0, `urlIsHostPort(bytes, a, b)` (`std/net/url.ts:1184`) | amritk/vector#284 |
| A `forall` over `f64` or a word array | json-number properties | amritk/vector#285 |
| A projected class result that may be null (a `null` row on a reader returning `T \| null`; vector 0.8.x answers "returns string, not null") | S8b std/temporal `*FromOrNull` refusals (#3041), and every reader that answers null | amritk/vector#286 |
| A class argument or result beside a `Secret<u8[]>` or a `/* window */` (vector 0.8.1's emitter answers "a class argument or result beside a Secret or a window is not emitted yet", amritk/vector's `tests/spec/emit/class_test.ts`) | S6 HmacKey, S8c jwtHmacKey and jwtEd25519SigningKey, `hmacKeyedVerify`'s window | amritk/vector#287 |
| An input buffer read at `(buf, off)` with a fixed length the function knows (no `len`) | `outboundAddressPublic(addr, off)` and `outboundAddressText(addr, off)` (`std/net/outbound.ts:164`, `:289`) with RFC 6052 §2.4's table | amritk/vector#288 |
| A fixed-length in-place read of a second buffer, `(tag, tagAt)`, beside a window | `hmacKeyedVerify(key, data, off, len, tag, tagAt)` (`std/crypto/hmac.ts:1769`) | amritk/vector#289 |
| An `out` write whose result is `boolean`, not the end offset | `hmacKeyedInto` (`hmac.ts:1732`), `p256SignSha256Into` (`p256.ts:5128`), the `tls*Into` forms S13 leaves out | amritk/vector#290 |
| An exported constant as a row (`MLKEM768_EK_SIZE` is 1184) | the `*_SIZE` constants `specs/fips203-mlkem.md` and `specs/rfc6979-p256-ecdsa.md` list as out of scope | amritk/vector#291 |
| A `u8[][]` argument | `httpFieldsCheckOutgoing(names, values)` (`std/net/http-fields.ts:423`), S14 | amritk/vector#292 |

## VSPEC S8 — the class exports the existing specs leave out

**Owns:** `specs/rfc5869-hkdf-sha256.*`, `contracts/rfc5869-hkdf-sha256*.json`, `test/spec/rfc5869-hkdf-sha256.ts`, `specs/rfc6979-p256-ecdsa.*`, `contracts/rfc6979-p256-ecdsa*.json`, `test/spec/rfc6979-p256-ecdsa.ts`, `specs/rfc8017-rsa-pss-sha256.*`, `contracts/rfc8017-rsa-pss-sha256*.json`, `test/spec/rfc8017-rsa-pss-sha256.ts`, `specs/rfc8017-rsassa-pss-sha256.*`, `contracts/rfc8017-rsassa-pss-sha256*.json`, `test/spec/rfc8017-rsassa-pss-sha256.ts`, `docs/security/crypto-rsa.md` (it quotes the RSA spec's clauses and its P-KEY-CRT count)

`HkdfScratch` (RFC 5869), `P256SignScratch` (RFC 6979), `RsaSignScratch` and `RsaPublicKey` (RFC 8017) were left out because vector 0.7.0 refused class parameters. Write each as a `/* make … */` parameter (`make f()` for a scratch object built from nothing). P-256 also gains the rows S9 deferred: the derived `sha256("sample")` argument (vector 0.8.0's computed arguments) and the `04`-framed public key, if 0.8.x reads the framing octet; otherwise that row goes to S7.

## VSPEC S8a — RFC 9001 QUIC initial secrets

**Owns:** `specs/rfc9001-quic-initial.*`, `contracts/rfc9001-quic-initial*.json`, `test/spec/rfc9001-quic-initial.ts` (`rfcs/rfc9001.txt` is already on `main`, from the `rfc9001-quic-*` crypto specs)

`quicInitialSecrets(dcid): QuicInitialSecrets | null` in [`std/net/quic-packet.ts`](../../std/net/quic-packet.ts): RFC 9001 Appendix A.1 prints the client and server keys, IVs and header-protection keys for DCID `8394c8f03e515708`. One `/* project … */` per printed value, so declare the function once per field it reads. `std/crypto/aes.ts`, `std/crypto/chacha20poly1305.ts` and `std/crypto/hkdf.ts` are already covered by the `rfc9001-quic-*` specs; RFC 9001 stays listed for the transport modules that cite it for behaviour over time (`std/net/quic.ts`, `quic-frame.ts`, `quic-recovery.ts`, `tls.ts` and the rest of the nine lines).

## VSPEC S8b — RFC 3339 dates and times in std/temporal

**Owns:** `specs/rfc3339-temporal.*`, `contracts/rfc3339-temporal*.json`, `test/spec/rfc3339-temporal.ts`, `rfcs/rfc3339.txt`, `.refcache/reference.RFC.3339.xml`

`plainDateFromOrNull`, `plainTimeFromOrNull` and `plainDateTimeFromOrNull` in [`std/temporal.ts`](../../std/temporal.ts): §5.8's examples as rows, read back through a projection to a string or the fields, and `null` rows for what §5.6's grammar refuses (a missing `T`, a two-digit year, a 13th month). RFC 9557 stays listed.

Done (#3041, issue #3028 closed), with one gap: vector 0.8.x refuses a `null` row on a reader that returns a class or `null` (it answers that the result is a string, not null), so the §5.6 refusals are not rows. The spec says so, and S7's table holds the form. `temporal.ts RFC3339` is dropped.

## VSPEC S8c — RFC 7515 and RFC 8037 JWS examples in std/crypto/jwt

**Owns:** `specs/rfc7515-jws-hs256.*`, `contracts/rfc7515-jws-hs256*.json`, `test/spec/rfc7515-jws-hs256.ts`, `specs/rfc8037-jws-ed25519.*`, `contracts/rfc8037-jws-ed25519*.json`, `test/spec/rfc8037-jws-ed25519.ts`, `rfcs/rfc8037.txt`, `.refcache/reference.RFC.8037.xml`

[`std/crypto/jwt.ts`](../../std/crypto/jwt.ts): RFC 7515 Appendix A.1's HS256 JWS (the key from A.1.1, the signing input and the signature) and RFC 8037 Appendix A.4's Ed25519 signature over its JWS input, with the key built by a `/* make … */`. RFC 3629, 7518, 7519, 7797, 8259 and 8725 stay listed.

`jwtSign` cannot reproduce either appendix: it writes its own protected header, `{"alg":"HS256","typ":"JWT"}` (`std/crypto/jwt.ts:1935`–`1942`), while A.1's is `{"typ":"JWT",\r\n "alg":"HS256"}` and A.4's is `{"alg":"EdDSA"}`, so the printed signatures are over other bytes. The appendix JWSs are therefore verify rows: `JwtVerifier.verify(key, src, off, len, now)` (`:1559`) with the verifier built by a `/* make … */`, `now` before A.1's `exp` of 1300819380, and the key from `jwtHmacKey(JWT_ALG_HS256, secret(...))` (`:372`) or `jwtEd25519Key(pub)` (`:509`). A JWS is attacker input, so each spec holds its refusals as rows on the verifier's error codes: the signature with one byte flipped, the header's `alg` changed to `none`, the HS256 token checked under an Ed25519 key, and the token cut at its last `.`. A `jwtSign` row signs its own header, with the expected token from a `python3 -c` HMAC or Ed25519 command over that header. If vector cannot write the verifier `make` or the `Secret` key, the form goes to S7 and the stage keeps the `jwtSign` command rows only.

## VSPEC S8d — RFC 7541 HPACK integer and Huffman decoding

**Owns:** `specs/rfc7541-hpack-decode.*`, `contracts/rfc7541-hpack-decode*.json`, `test/spec/rfc7541-hpack-decode.ts`, `rfcs/rfc7541.txt`, `.refcache/reference.RFC.7541.xml`

`hpackDecodeInteger` and `hpackHuffmanDecode` in [`std/net/hpack.ts`](../../std/net/hpack.ts): C.1.1–C.1.3 (10 in a 5-bit prefix, 1337, 42) and the Huffman-coded strings of C.4. The `HpackCursor` (`new HpackCursor(buf, off, len)`, `:850`) and the `HpackHuffman` table (`new HpackHuffman()`, `:507`) go through `/* make … */`; a decode that needs the dynamic table (C.3, C.5) is out of scope until S7's call-sequence form exists.

`hpackHuffmanDecode` appends the decoded octets to `out` and answers only a status (`:776`), so C.4's decoded strings need S7's appended-output form; until then they stay out of scope with that refusal. Its status is the answer vector reads, and a header block is attacker input, so the spec holds RFC 7541's refusals as rows on the documented codes, never a panic: `hpackDecodeInteger` answers `HPACK_ERR_TRUNCATED` on `1f` alone and on `1f 9a` (a continuation byte with nothing after it) and `HPACK_ERR_INTEGER_OVERFLOW` on `1f ff ff ff ff 0f` (past 2^31 - 1) and on five continuation bytes all with the high bit set (`hpackDecodeInteger`, `:951`); `hpackHuffmanDecode` answers `HPACK_OK` on each C.4 string's bytes, `HPACK_ERR_HUFFMAN_PADDING` on padding longer than seven bits (`ff ff`, §5.2) and on padding that is not all ones, and `HPACK_ERR_HUFFMAN_EOS` on the 30-bit EOS code (`ff ff ff fc`, §5.2).

## VSPEC S9a — SHA test 3, one million a

**Owns:** `specs/rfc6234-sha1.*`, `contracts/rfc6234-sha1*.json`, `test/spec/rfc6234-sha1.ts`, `specs/rfc6234-sha256.*`, `contracts/rfc6234-sha256*.json`, `test/spec/rfc6234-sha256.ts`
**Model:** sonnet

Add RFC 6234 test 3 (one million `a`) to [`specs/rfc6234-sha1.md`](../../specs/rfc6234-sha1.md) and [`specs/rfc6234-sha256.md`](../../specs/rfc6234-sha256.md): vector 0.8.0 expands long repeats.

## VSPEC S9b — clear the SCRAM bare-integer warnings

**Owns:** `specs/scram-sha256.*`, `contracts/scram-sha256*.json`, `test/spec/scram-sha256.ts`
**Model:** sonnet

[`specs/scram-sha256.md`](../../specs/scram-sha256.md) extracts with two bare-integer warnings (4096 and 0). vector 0.8.0 pairs byte-array arguments with prose; rewrite the rows or the sentence that prints them so extract prints none.

## VSPEC S10a — std/json-format date-time, URI, IRI, UUID and URI-template checkers

**Owns:** `specs/rfc3339-json-format-date-time.*`, `contracts/rfc3339-json-format-date-time*.json`, `test/spec/rfc3339-json-format-date-time.ts`, `specs/rfc3986-json-format-uri.*`, `contracts/rfc3986-json-format-uri*.json`, `test/spec/rfc3986-json-format-uri.ts`, `specs/rfc3987-json-format-iri.*`, `contracts/rfc3987-json-format-iri*.json`, `test/spec/rfc3987-json-format-iri.ts`, `specs/rfc4122-json-format-uuid.*`, `contracts/rfc4122-json-format-uuid*.json`, `test/spec/rfc4122-json-format-uuid.ts`, `specs/rfc6570-json-format-uri-template.*`, `contracts/rfc6570-json-format-uri-template*.json`, `test/spec/rfc6570-json-format-uri-template.ts`, `rfcs/rfc3987.txt`, `.refcache/reference.RFC.3987.xml`, `rfcs/rfc4122.txt`, `.refcache/reference.RFC.4122.xml`, `rfcs/rfc6570.txt`, `.refcache/reference.RFC.6570.xml`
**Starts:** now (S5 and S8b have merged): it reuses their rfcs/rfc3986.txt and rfcs/rfc3339.txt

[`std/json-format.ts`](../../std/json-format.ts) checks JSON Schema formats with `string → boolean` functions. One spec per RFC, as `rfc-specs` counts coverage per RFC and module: RFC 3339's §5.8 examples are `true` rows and §5.6 violations `false`; RFC 3986 and 3987 rows from §1.1.2's examples and urllib commands; RFC 4122 §3's `f81d4fae-7dec-11d0-a765-00a0c91e6bf6`; RFC 6570 §1.2's templates. Read each checker's export name from the module.

## VSPEC S10b — std/json-format hostname, IPv4, IPv6 and email checkers

**Owns:** `specs/rfc1123-json-format-hostname.*`, `contracts/rfc1123-json-format-hostname*.json`, `test/spec/rfc1123-json-format-hostname.ts`, `specs/rfc2673-json-format-ipv4.*`, `contracts/rfc2673-json-format-ipv4*.json`, `test/spec/rfc2673-json-format-ipv4.ts`, `specs/rfc4291-json-format-ipv6.*`, `contracts/rfc4291-json-format-ipv6*.json`, `test/spec/rfc4291-json-format-ipv6.ts`, `specs/rfc5321-json-format-email.*`, `contracts/rfc5321-json-format-email*.json`, `test/spec/rfc5321-json-format-email.ts`, `specs/rfc5322-json-format-email.*`, `contracts/rfc5322-json-format-email*.json`, `test/spec/rfc5322-json-format-email.ts`, `rfcs/rfc1123.txt`, `.refcache/reference.RFC.1123.xml`, `rfcs/rfc2673.txt`, `.refcache/reference.RFC.2673.xml`, `rfcs/rfc4291.txt`, `.refcache/reference.RFC.4291.xml`, `rfcs/rfc5321.txt`, `.refcache/reference.RFC.5321.xml`, `rfcs/rfc5322.txt`, `.refcache/reference.RFC.5322.xml`

Hostname from RFC 1123 §2.1 (a label may start with a digit), IPv4 from RFC 2673's dotted-quad, IPv6 from RFC 4291 §2.2's three text forms, email from RFC 5322 §3.4.1's addr-spec and RFC 5321 §4.1.2's Mailbox. Where the RFC prints no example, a command row (`python3 -c` with `ipaddress` or `email.utils`) computes the expected value.

## VSPEC S12 — RFC 1950, 1951 and 1952 zlib, deflate and gzip

**Owns:** `specs/rfc1950-zlib.*`, `contracts/rfc1950-zlib*.json`, `test/spec/rfc1950-zlib.ts`, `specs/rfc1951-deflate.*`, `contracts/rfc1951-deflate*.json`, `test/spec/rfc1951-deflate.ts`, `specs/rfc1952-gzip.*`, `contracts/rfc1952-gzip*.json`, `test/spec/rfc1952-gzip.ts`, `rfcs/rfc1951.txt`, `.refcache/reference.RFC.1951.xml`
**Starts:** now (S2 has merged): it reuses rfcs/rfc1950.txt and rfcs/rfc1952.txt

`zlib.ts`, `deflate.ts` and `gzip.ts` in [`std/compress/`](../../std/compress/). None of their one-shot exports is byte-to-byte: `zlibDecompress(src, off, len, out, at, limit): i32` (`std/compress/zlib.ts:289`) and `gzipDecompress` (`std/compress/gzip.ts:784`) write into the caller's `out` from `at` and answer the index one past the data or a negative code, and `zlibCompress` and `gzipCompress` do the same. So `src` is a `/* window */`, `out` is a `/* out N */` buffer read back up to the answer, and a refusal is a row on its negative code, not a `null` row.

Compressed output is not unique, so a compress row's expected value comes from decompressing it (a property: decompress of compress is the input), and decompress rows come from python's `zlib.compress`, `zlib.compress(..., wbits=-15)` and `gzip.compress` with `mtime=0`. A stream is attacker input, so each spec holds its refusals as rows: a bad Adler-32 (`ZLIB_ERR_ADLER`), a bad header (`ZLIB_ERR_HEADER`, `GZIP_ERR_HEADER`), a bad CRC-32 (`GZIP_ERR_CRC`), a bad ISIZE (`GZIP_ERR_SIZE`), a truncated block (`DEFLATE_ERR_TRUNCATED`), block type 3 (`DEFLATE_ERR_BLOCK_TYPE`), a distance past the window (`DEFLATE_ERR_DISTANCE`), and a stream that inflates past `limit` (`DEFLATE_ERR_OUTPUT_LIMIT`: a python-compressed run of 65536 zeros decompressed with `limit` 1024), which is the decompression-bomb bound. A window outside its array panics (`zlib.ts:183`); that is the caller's argument, not the stream, and rows keep every window inside its array. Out of scope: the streaming classes, unless a `/* make … */` writes them.

## VSPEC S13 — RFC 8448 TLS 1.3 key schedule in std/net/tls/schedule

**Owns:** `specs/rfc8448-tls-schedule.*`, `contracts/rfc8448-tls-schedule*.json`, `test/spec/rfc8448-tls-schedule.ts`, `rfcs/rfc8448.txt`, `.refcache/reference.RFC.8448.xml`

[`std/net/tls/schedule.ts`](../../std/net/tls/schedule.ts) cites RFC 5869, RFC 8446 and RFC 8448 (`scripts/rfc-unspecified.txt` lines for `tls/schedule.ts`). One spec whose main RFC is 8448 and whose `sources` also cite RFC 8446 §7.1 (the schedule and `HkdfLabel`) and RFC 5869 §2.2 covers all three, since `rfc-specs` credits every RFC a contract's sources name for its module.

Rows are RFC 8448's Section 3 trace ("Simple 1-RTT Handshake"). Only `tlsEarlySecret(32)` can be a cited row: vector 0.8.1's fidelity gate refuses a cite for every multi-argument export here, because Sections 3 and 4 have no subsections and their labels repeat ("PRK (32 octets)" is printed 16 times), so it finds nothing that pairs `args[0]` with `args[1]` as one test case, and it reads `"c hs traffic"` as part of a longer value. Every other row is a `python3 -c` HKDF command row whose arguments are printed in the spec's own section, with the trace's hex as its inputs and expected output:

| Export | Row |
| --- | --- |
| `tlsEarlySecret(32)` | the early secret `33ad0a1c…f92a` |
| `tlsEmptyHash(32)` and `tlsEmptyHash(48)` | SHA-256 and SHA-384 of no bytes (`e3b0c442…b855`, `38b060a7…b95b`), by a `python3 -c` hashlib command row |
| `tlsDeriveSecret(32, early, "derived", tlsEmptyHash(32))` and `tlsHandshakeSalt(32, early)` | both `6f2615a1…11ba` |
| `tlsHandshakeSecret(32, early, ecdhe)` | the ECDHE input `8bd4054f…492d` and the handshake secret `1dc826e9…beac` |
| `tlsDeriveSecret(32, hs, "c hs traffic", hash)` and `"s hs traffic"` | the ClientHello..ServerHello hash `860c06ed…cad8`, `b3eddb12…5a21` and `b67b7d69…ad38` |
| `tlsMasterSecret(32, hs)` | `18df0684…2919` |
| `tlsTrafficKey(TLS_AES_128_GCM_SHA256, s hs traffic)` and `tlsTrafficIv` | `3fce5160…03bc` and `5d313eb2…0b30` |
| `tlsFinishedVerifyData(32, c hs traffic, hash)` | the client Finished verify_data `a8ec436d…ce61` over the ClientHello..server Finished hash `9608102a…df13`, both printed in the trace (the server Finished's transcript hash, ClientHello..CertificateVerify, is not printed) |
| `tlsResumptionPsk(32, res_master, 00 00)` | Section 3's resumption master secret and NewSessionTicket nonce to the PSK Section 4 starts from, and `null` for a 256-byte nonce |
| `tlsPskEarlySecret`, `tlsBinderKey` | the Section 4 resumption trace's PSK early secret and binder key |
| `tlsExpandLabel(48, …)`, `tlsExtract(48, …)` | SHA-384 command rows, since RFC 8448 prints no TLS_AES_256_GCM_SHA384 trace |
| `tlsExpandLabel` refusals | `null` for a length of -1, a length past 255 blocks, and a label too long for `HkdfLabel` (the doc comment at `schedule.ts:142`) |
| `tlsTrafficKey` unknown suite | the empty answer for suite `0x1304` |
| `tlsSuiteHashLength`, `tlsSuiteKeyLength` | 32 and 16 for `0x1301`, 48 and 32 for `0x1302`, 32 and 32 for `0x1303`, 0 and 0 for `0x1304` (RFC 8446 §B.4) |

A `Secret<u8[]>` argument is written in the row as plain bytes, as `specs/fips203-mlkem.md` and `specs/rfc5869-hkdf-sha256.md` do, and a `Secret` result is compared exposed: vector's emitter wraps and wipes it. `TlsTranscript` (a class whose state is a sequence of `update` calls), the `*Into` forms over `HkdfScratch`, the `*Held` forms, `tlsBinderVerify` and `tlsTrafficKeysInto` stay out of scope with S7's reasons (a sequence of calls on one object; an out write answering `boolean`). Drops `tls/schedule.ts RFC5869`, `RFC8446` and `RFC8448`.

## VSPEC S14 — RFC 9110 HTTP-date and field validity in std/net/http-fields

**Owns:** `specs/rfc9110-http-fields.*`, `contracts/rfc9110-http-fields*.json`, `test/spec/rfc9110-http-fields.ts`, `rfcs/rfc9110.txt`, `.refcache/reference.RFC.9110.xml`

[`std/net/http-fields.ts`](../../std/net/http-fields.ts):

- `httpDateWrite(out, at, seconds): i32` (`:810`) as a `/* out 29 */` write: RFC 9110 §5.6.7's `Sun, 06 Nov 1994 08:49:37 GMT` (784111777 seconds), the epoch, and `HTTP_DATE_LAST_SECOND` (253402300799, `Fri, 31 Dec 9999 23:59:59 GMT`); and `null` rows for a negative second and for `HTTP_DATE_LAST_SECOND + 1`, the result declared `u8[] | null` because vector writes a negative `end` as `null`. A `python3 -c` `email.utils.formatdate(…, usegmt=True)` command row checks the printed form for a few more seconds.
- `httpFieldNameValid(name): boolean` (`:191`) on §5.1's `token`: `true` for `content-type` and `x-a!#$%&'*+-.^_|~`, `false` for an empty name, an upper-case letter (the module holds names lowercase, which the spec says), a space, `:` and a byte past 0x7e.
- `httpFieldValueValid(value): boolean` (`:202`) on §5.5: `true` for an empty value, inner spaces and obs-text bytes; `false` for NUL, CR, LF and a leading or trailing SP or HTAB.

`httpFieldsCheckOutgoing(names: u8[][], values: u8[][])` (`:423`) stays out of scope: vector has no `u8[][]` argument (S7). RFC 3986, 7541, 8441, 9113, 9114 and 9204 stay listed. Drops `http-fields.ts RFC9110`.

## VSPEC S15 — RFC 3629 websocketIsUtf8 in std/net/websocket

**Owns:** `specs/rfc3629-websocket-utf8.*`, `contracts/rfc3629-websocket-utf8*.json`, `test/spec/rfc3629-websocket-utf8.ts`, `rfcs/rfc3629.txt`, `.refcache/reference.RFC.3629.xml`

`websocketIsUtf8(buf, off, len): boolean` in [`std/net/websocket.ts`](../../std/net/websocket.ts) (`:328`) as a `/* window */`. A text frame's payload is attacker input, so most rows are refusals:

- `true`: RFC 3629 §7's four examples (`41 e2 89 a2 ce 91 2e`, the Korean and Japanese words, and `ef bb bf f0 a3 8e b4`), the empty window, U+007F, U+0080, U+07FF, U+0800, U+FFFF, U+10000 and U+10FFFF.
- `false`: the overlong `c0 80`, `c1 bf`, `e0 80 80` and `f0 80 80 80`; the surrogate `ed a0 80`; `f4 90 80 80` (past U+10FFFF); a stray `80`; `f5` to `ff`; and each multi-byte sequence cut one byte short at the window's end (§4's syntax).
- A property: for random bytes, the answer equals `python3 -c` `bytes.decode("utf-8", "strict")` succeeding.

RFC 9110 stays listed (`websocket.ts` cites it for the handshake). Drops `websocket.ts RFC3629`.

## VSPEC S16 — RFC 9557 zoned date-times in std/temporal

**Owns:** `specs/rfc9557-temporal.*`, `contracts/rfc9557-temporal*.json`, `test/spec/rfc9557-temporal.ts`, `rfcs/rfc9557.txt`, `.refcache/reference.RFC.9557.xml`, and the `zonedDateTimeFromOrNull` line of `specs/rfc3339-temporal.md` with that spec's regenerated xml, contract and test

`zonedDateTimeFromOrNull(text): ZonedDateTime | null` in [`std/temporal.ts`](../../std/temporal.ts) (`:7073`), read back through `/* project .toString(): string */`, as S8b's [`specs/rfc3339-temporal.md`](../../specs/rfc3339-temporal.md) does for the Plain types. Value rows are RFC 9557's examples that name one zone and one consistent instant: `1996-12-19T16:39:57-08:00[America/Los_Angeles]` (§4.2, Figure 5), and the offset zone `2022-07-08T00:14:07+08:45[+08:45]` (§1.2). §3.3's `2022-07-08T00:14:07Z[Europe/Paris]`, which RFC 9557 gives as `2022-07-08T02:14:07+02:00[Europe/Paris]`, cannot be cited: both strings sit only in a `|` aside, and vector reads each as part of a longer value; it is a `python3 -c` `zoneinfo` command row instead. The reader refuses the rest of RFC 9557's examples, so each is a `null` row: Figure 6's `[u-ca=hebrew]` (it keeps only `iso8601`, `!r.isoCalendar` at `temporal.ts:7066`), §3.3's elective `2022-07-08T00:14:07+01:00[Europe/Paris]` (the offset is not one Paris has then, so `temporalResolveRead` answers `TEMPORAL_NO_INSTANT`, `:7025`) and `2022-07-08T00:14:07+01:00[knort=blargel]` (no bracketed zone, `r.zoneEnd === 0` at `:7066`; the unknown key alone would be kept, `:2793`). A named-zone row reads the zoneinfo directory (`std/temporal-tzdata.ts`, `$TZDIR` or `/usr/share/zoneinfo`): if `node tests/run.js spec` runs where it is missing, the stage keeps the offset-zone rows and says so.

With them go the refusals RFC 9557 requires: an offset that disagrees with a critical zone (`2022-07-08T00:14:07+01:00[!Europe/Paris]`), `Z[!u-ca=chinese][u-ca=japanese]`, `Z[u-ca=chinese][!u-ca=japanese]` and an unknown critical key `Z[!knort=blargel]`, all four of which §3.3 says a recipient MUST treat as erroneous. vector 0.8.x refuses a `null` row on a reader returning a class (S8b's gap, S7's nullable-class row), so all seven go in the spec's `Out of scope:` paragraph, naming that issue, until it ships. [`specs/rfc3339-temporal.md`](../../specs/rfc3339-temporal.md)'s line 78 lists `zonedDateTimeFromOrNull` as out of scope because RFC 9557 is in `scripts/rfc-unspecified.txt`; this stage rewrites that line to point at `rfc9557-temporal` and regenerates that spec's xml, contract and test. Drops `temporal.ts RFC9557`.

**Starts:** after this plan's S7 issues are filed (they are, in the PR that adds S16): its `Out of scope:` names the nullable-class issue amritk/vector#286.

## VSPEC S17 — RFC 7515 Appendix C base64url in std/crypto/base64url

**Owns:** `specs/rfc7515-base64url.*`, `contracts/rfc7515-base64url*.json`, `test/spec/rfc7515-base64url.ts`, and `rfcs/rfc7515.txt` with `.refcache/reference.RFC.7515.xml` when S8c has not merged first

[`std/crypto/base64url.ts`](../../std/crypto/base64url.ts) cites RFC 7515 §2 for unpadded base64url (`:12`). [`specs/rfc4648-base64.md`](../../specs/rfc4648-base64.md) already covers the module under RFC 4648; this spec adds RFC 7515's profile of it:

- `base64urlEncode(data): string` (`:126`): Appendix C's octets `[3, 236, 255, 224, 193]` to `A-z_4ME`, and §2's no-padding rule for one- and two-octet tails.
- `base64urlDecode(text): u8[] | null` (`:168`): `A-z_4ME` back to the octets; `null` for `A-z_4ME=` (padding), a `+`, a `/`, a space and a one-character tail.
- A property: `base64urlDecode(base64urlEncode(x))` is `x`.

`rfcs/rfc7515.txt` is shared with S8c (see Shared, above): whichever stage merges first copies it and fetches its reference, so `spec check` has the RFC text either way. RFC 5802 and RFC 6455 stay listed. Drops `base64url.ts RFC7515`.

## VSPEC S9 — the specs that still wait on vector forms

**Owns:** `specs/rfc7541-hpack-encode.*`, `contracts/rfc7541-hpack-encode*.json`, `test/spec/rfc7541-hpack-encode.ts`, `specs/rfc1035-dns-query.*`, `contracts/rfc1035-dns-query*.json`, `test/spec/rfc1035-dns-query.ts`, `specs/rfc7396-merge-patch.*`, `contracts/rfc7396-merge-patch*.json`, `test/spec/rfc7396-merge-patch.ts`, `rfcs/rfc1035.txt`, `.refcache/reference.RFC.1035.xml`, `rfcs/rfc7396.txt`, `.refcache/reference.RFC.7396.xml`

Deferred. Each todo starts when the S7 issue it names ships, after a `.vector-version` bump:

- `hpackEncodeInteger` from RFC 7541 C.1.1 to C.1.3: the appended-output form (amritk/vector#277).
- `dnsBuildQuery` from RFC 1035 §4.1's header and question layout: an output buffer with no `at` (amritk/vector#278).
- RFC 7396 Appendix A's merge-patch table: JSON values (amritk/vector#283). [`std/json-typed.ts`](../../std/json-typed.ts) applies a merge patch through a patch class.

## Out of scope

- The RFC 8439 Appendix A rows and the gaps #1671 records: CRYPTO S9.
- The TLS, HTTP/1, HTTP/2, HTTP/3, QUIC, WebTransport, Postgres and OIDC transport modules whose citations name protocol behaviour over time, not functions with vectors: about 125 lines. They stay in `rfc-unspecified.txt`; covering them needs a peer-exchange form vector does not have, or external conformance suites.
- Citations of an RFC a file uses but does not implement (UTF-8 in `jwt.ts`, RFC 9110 in `zlib.ts`): converting them to `cites:` lines is a separate triage.
- Changing any `std/` export's signature to fit vector. A spec profiles the module as it is.

## Tests

Each stage's test is the `test/spec/<name>.ts` that vector emits, run by `node tests/run.js spec` against its module. Each command-source row is run by `spec check --run-sources`. Mutation: run `vector spec mutate` on each new contract, and give a surviving mutant a row.

## Verification

Per stage, for each new or changed spec:

```bash
bash scripts/fetch-vector.sh
bash scripts/build-spec.sh specs/<name>.md
build/vector/dist/vector spec extract specs/<name>.xml -o contracts/<name>.json
build/vector/dist/vector spec check contracts/<name>.json --run-sources --nish-root .
build/vector/dist/vector spec emit contracts/<name>.json -o test/spec/<name>.ts
build/vector/dist/vector spec stale test/spec/<name>.ts contracts/<name>.json
build/vector/dist/vector spec mutate contracts/<name>.json --nish-root . --jobs 3
node scripts/rfc-specs.mjs --update-baseline
node tests/run.js spec
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
```

## Acceptance criteria

1. `.vector-version` reads `0.8.1`, and `vector spec extract --check` passes on every `specs/*.xml` that has a contract, `rfc9636-tzif` included.
2. Each new spec (rfc1950-adler32, rfc1952-crc32, rfc9000-quic-varint, rfc6901-json-pointer, rfc3986-percent-decode, rfc9001-quic-initial, rfc3339-temporal, rfc7515-jws-hs256, rfc8037-jws-ed25519, rfc7541-hpack-decode, rfc8448-tls-schedule, rfc9110-http-fields, rfc3629-websocket-utf8, rfc9557-temporal, rfc7515-base64url) has a contract that passes `spec check --run-sources --nish-root .`, and its emitted test passes in `node tests/run.js spec` on merged `main`.
3. `scripts/rfc-unspecified.txt` on merged `main` no longer lists: checksum.ts RFC1950 and RFC1952; quic-packet.ts RFC9000 and RFC9001; json-pointer.ts RFC6901; url.ts RFC3986; hmac.ts RFC2104 and RFC8018; temporal.ts RFC3339; jwt.ts RFC7515 and RFC8037; hpack.ts RFC7541; tls/schedule.ts RFC5869, RFC8446 and RFC8448; http-fields.ts RFC9110; websocket.ts RFC3629; temporal.ts RFC9557; base64url.ts RFC7515 — and `node scripts/rfc-specs.mjs` passes.
4. The HMAC, HKDF, P-256 and RSA specs each test their class export, or name it in `Out of scope:` with the vector refusal that keeps it out and an amritk/vector issue for that form.
5. The SHA-1 and SHA-256 specs hold test 3; the SCRAM spec extracts with no warning; the PBKDF2 spec uses §11's labels.
6. Every row of the VSPEC S7 table names an amritk/vector issue, and S9's deferred todos name the issue each waits on.
7. `scripts/rfc-unspecified.txt` no longer lists std/json-format.ts RFC1123, 2673, 3339, 3986, 3987, 4122, 4291, 5321, 5322 or 6570; std/compress/zlib.ts RFC1950, deflate.ts RFC1951 or gzip.ts RFC1952; or std/base64.ts RFC4648.
8. Every new or changed contract was mutated with `vector spec mutate`, and each surviving mutant is killed by a row or listed in an `allowSurvivors` file with its reason.
9. Each spec of a decoder that reads untrusted bytes (rfc9000-quic-varint, rfc6901-json-pointer, rfc7541-hpack-decode, rfc7515-jws-hs256, rfc8037-jws-ed25519, rfc1950-zlib, rfc1951-deflate, rfc1952-gzip, rfc3629-websocket-utf8, rfc7515-base64url) holds at least one row per refusal its stage section lists, each on the module's documented failure answer (`-1`, `false`, `null`, a negative code or an error code), and the emitted test passes with no panic. A refusal a 0.8.x form cannot write is named in the spec's `Out of scope:` paragraph and in S7's table.
