# Claims

A claim says what a `std/` function does for every input it can be given. Each
exported function of a `claims/*.ts` file is one: Nish code that answers a
`boolean`, which [vector](https://github.com/amritk/vector) (the pin in
`.vector-version`) and z3 prove `true` for every argument.

```ts
import { http1IsOws } from "nish/net/http1-codec"

export const owsIsSpaceOrTab = (c: i32): boolean => http1IsOws(c) === (c === 9 || c === 32)
```

| File | Functions it covers |
| --- | --- |
| `http1-bytes.ts` | `http1IsOws`, `http1IsTokenByte`, `http1IsValueByte` |
| `http3-frame.ts` | `h3FrameHeaderSize`, `h3ReadIdPayload`, `quicVarintLength`, `quicVarintRead`, `quicVarintSize` |
| `quic-packet-length.ts` | `quicPacketNumberLength` |
| `quic-packet-number.ts` | `quicPacketNumberDecode` |
| `quic-packet-round-trip.ts` | `quicPacketNumberDecode`, `quicPacketNumberLength` |
| `quic-varint.ts` | `quicVarintLength`, `quicVarintRead`, `quicVarintSize` |
| `sizes.ts` | `base64EncodedLength`, `compressBound`, `deflateBound`, `fixedDeflateBound`, `gzipFixedBound`, `zlibCheckHeader`, `websocketFrameSize`, `quicDatagramSize` |
| `windows.ts` | `http2FrameHolds`, `tlsRecordLength`, `tlsRecordWindowFits` |

## Commands

They need `bash scripts/fetch-vector.sh` and `npm run build`. Each exits 0 when
the check passed, 1 when it did not and 2 when a tool failed.

| Command | Checks |
| --- | --- |
| `node scripts/claims.mjs prove [file…]` | every claim answers `PROVEN` |
| `node scripts/claims.mjs mutate --function <name>` | the claims notice a broken copy of one function; `--base <ref>` takes what changed since a commit, `--all` every function |
| `node scripts/claims.mjs exports <ref>` | an export added to a contracted module since a commit is in its contract ([`contracts/README.md`](../contracts/README.md)) |

CI's `claims` job runs all three: `mutate --base` and `exports` on a pull
request, and `mutate --all` on every other run.

## What a proof rests on

A claim marked `PROVEN` is true for every input if all of these hold:

1. **The claim says what matters.** A claim proves its own wording and nothing
   else. `mutate` narrows this and does not remove it.
2. **vector's model of Nish is right.** vector turns the function into a
   formula. It also compiles the function and compares the two on a few hundred
   inputs, and that comparison is a sample.
3. **z3 is right** when it says no counterexample exists.
4. **nish and LLVM compile the function to what its source says.** The proof is
   about the source, as the compiler in `build/nish` reads it.

Only `PROVEN` counts. `BOUNDED` (true for arrays up to a length), a sampled
property, a test vector and a passing test are never called proven.

## Writing one

- Import only `nish/` modules, so that everything a claim says is in the one
  file. A helper that is not exported is not a claim.
- State the answer, not a property of it: `=== (a === 0 ? 0 : a + b)` notices
  what `>= 0` does not.
- Write no length limit into it. `bytes.length > 16 || …` is `PROVEN` and says
  nothing about a longer array.
- vector refuses some functions with `UNSUPPORTED`: one that writes to an array,
  has a `switch`, or calls a function of `nish/array`, among others. Those keep
  their tests.
- It cannot read a module that calls a method named like an array method
  (`map`, `filter`, `some`, `every`, `find`, `findIndex`, `forEach`, `reduce`
  or `slice`) on a class of its own, and uses no array method, such as
  `nish/net/quic-stream` with its `find`. nish loads `nish/array` for the name
  alone, so `--emit-ast` lists that module, and `--emit-checked` leaves it out
  because nothing uses it. `prove` then exits 2, saying that the two disagree
  about the program's modules.

## Survivors

`mutate` makes one small change at a time inside a function a claim file
imports: a `<` for a `<=`, a literal one higher, a condition negated. Then it
proves the claims again. A change that leaves them all `PROVEN`, or that z3
cannot decide, needs an entry in `survivors.json` with its `reason`: why the
function still answers the same, or what it gets wrong that z3 cannot settle.
Strengthen a claim before adding one. The failure prints the entry to paste,
without its `reason`. An entry whose change is now noticed, or whose line is
gone, fails.

`--base` picks a function when its own text, a claim file that imports it or one
of its entries changed, and then every function that shares a claim file with
it. A change to `scripts/claims.mjs` or `.vector-version` picks every function.
It does not see a change to a helper or a constant the function uses: `prove`
still runs on that, and the Release PR's run, which takes `--all`, has the
mutants.

Each `u8[]` parameter also gets a copy that is right up to 4,096 bytes and wrong
after. It can have no entry: a claim that misses it has a hidden length limit.

## Licence

Claims taken from vector's own fixtures name it in their header, under the
notice in [`LICENSE-vector`](LICENSE-vector).
