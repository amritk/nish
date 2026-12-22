// The rewrites of `sha256Compress` that README.md's "Trying to close the gap"
// times, as edits to std/crypto/sha256.ts's text rather than as copies of it,
// so that each variant is the file it is run against with one thing changed.
// run.mjs's --variant builds main.ts against one; each part below says what it
// changes, and parts combine with `+` (`oldmaj+oldsigma` is the body before the
// two shipped rewrites).
//
// Every edit states how many places it must change and refuses a file where it
// finds another number, so a reshaped sha256.ts is reported, not half-edited.

/** Replaces each match of `re` in `text` with `to`, which must happen `want` times. */
const edit = (text, re, to, want, what) => {
  let n = 0
  const out = text.replace(re, (...m) => {
    n += 1
    return typeof to === "function" ? to(...m) : to
  })
  if (n !== want) {
    throw new Error(`variant ${what}: ${n} matches in sha256.ts, not ${want}`)
  }
  return out
}

/** `sha256Compress`'s text: from its declaration to its closing brace, the span the body edits touch. */
const compressSpan = (text) => {
  const from = text.indexOf("const sha256Compress = ")
  const to = text.indexOf("\n}\n", from)
  if (from < 0 || to < 0) {
    throw new Error("variant: sha256.ts has no sha256Compress of the shape this script edits")
  }
  return [from, to]
}

/** Applies `f` to `sha256Compress`'s text only. */
const inCompress = (text, f) => {
  const [from, to] = compressSpan(text)
  return text.slice(0, from) + f(text.slice(from, to)) + text.slice(to)
}

/** Each part: what it changes and the edit. */
export const PARTS = {
  // The schedule in 16 rolling locals instead of `w[]`: word t lives in
  // w(t mod 16), which round t + 16 overwrites only after reading it. A bench
  // variant only: HMAC wipes `w`, and locals are out of the wipe's reach.
  locals: {
    what: "the schedule in 16 rolling locals instead of `w[]`",
    apply: (text) =>
      inCompress(text, (body) => {
        const withLocals = edit(
          body,
          /^( +)const base: integer<0, 2147483583> = at\n/m,
          (_m, ind) =>
            `${ind}const base: integer<0, 2147483583> = at\n` +
            Array.from({ length: 16 }, (_, k) => `${ind}let w${k}: u32 = 0\n`).join(""),
          1,
          "locals"
        )
        return edit(withLocals, /\bw\[(\d+)\]/g, (_, t) => `w${Number(t) % 16}`, 16 * 2 + 48 * 6, "locals")
      }),
  },
  // Maj(x, y, z) = y ^ ((x ^ y) & (y ^ z)), and this round's y ^ z is the last
  // round's x ^ y, so one AND and two XORs a round instead of two and two.
  maj: {
    what: "Maj as `y ^ (xy & yz)`, carrying `x ^ y` into the next round",
    apply: (text) =>
      inCompress(text, (body) => {
        const carried = edit(
          body,
          /^( +)let t1: u32 = 0\n/m,
          (_, ind) => `${ind}let t1: u32 = 0\n${ind}let ab: u32 = 0\n${ind}let bc: u32 = b ^ c\n`,
          1,
          "maj"
        )
        return edit(
          carried,
          /^( +)(\w+) = t1 \+ sha256BigSigma0\((\w+)\) \+ sha256Majority\(\3, (\w+), \w+\)$/gm,
          (_, ind, dst, x, y) =>
            `${ind}ab = ${x} ^ ${y}\n${ind}${dst} = t1 + sha256BigSigma0(${x}) + (${y} ^ (ab & bc))\n${ind}bc = ab`,
          64,
          "maj"
        )
      }),
  },
  // The shipped Maj is `y ^ ((x ^ y) & (y ^ z))` in the helper, whose carry LLVM's
  // CSE finds. This puts back the form before it, so the two can be timed again.
  oldmaj: {
    what: "Maj as `(x & y) ^ (z & (x ^ y))`, the form before the shipped one",
    apply: (text) =>
      edit(
        text,
        /^const sha256Majority = .*$/m,
        "const sha256Majority = (x: u32, y: u32, z: u32): u32 => (x & y) ^ (z & (x ^ y))",
        1,
        "oldmaj"
      ),
  },
  // The shipped Σ is three nested rotates: ROTR^6(ROTR^5(ROTR^14(x) ^ x) ^ x) is
  // ROTR^25 ^ ROTR^11 ^ ROTR^6, two XORs and three rotates as before but one
  // live copy of x fewer. This puts back the standard's own spelling.
  oldsigma: {
    what: "Σ0 and Σ1 as the XOR of three rotates of `x`, the form before the shipped one",
    apply: (text) => {
      const s0 = edit(
        text,
        /^const sha256BigSigma0 = .*$/m,
        "const sha256BigSigma0 = (x: u32): u32 => sha256Rotr(x, 2) ^ sha256Rotr(x, 13) ^ sha256Rotr(x, 22)",
        1,
        "oldsigma"
      )
      return edit(
        s0,
        /^const sha256BigSigma1 = .*$/m,
        "const sha256BigSigma1 = (x: u32): u32 => sha256Rotr(x, 6) ^ sha256Rotr(x, 11) ^ sha256Rotr(x, 25)",
        1,
        "oldsigma"
      )
    },
  },
  // σ the same way: ROTR^7(ROTR^11(x) ^ x) is ROTR^18 ^ ROTR^7.
  snested: {
    what: "σ0 and σ1 as two nested rotates",
    apply: (text) => {
      const s0 = edit(
        text,
        /^const sha256SmallSigma0 = .*$/m,
        "const sha256SmallSigma0 = (x: u32): u32 => sha256Rotr(sha256Rotr(x, 11) ^ x, 7) ^ (x >>> 3)",
        1,
        "snested"
      )
      return edit(
        s0,
        /^const sha256SmallSigma1 = .*$/m,
        "const sha256SmallSigma1 = (x: u32): u32 => sha256Rotr(sha256Rotr(x, 2) ^ x, 17) ^ (x >>> 10)",
        1,
        "snested"
      )
    },
  },
  // The schedule in the first 16 words of `w`, word t in `w[t mod 16]`: the
  // same rolling window as `locals`, left where HMAC's wipe of `w` reaches it.
  ring: {
    what: "the schedule as a 16-word ring in `w[0..16)`",
    apply: (text) =>
      inCompress(text, (body) =>
        edit(body, /\bw\[(\d+)\]/g, (_, t) => `w[${Number(t) % 16}]`, 16 * 2 + 48 * 6, "ring")
      ),
  },
  // K_t from a module-level `readonly u32[]` and rounds 16 to 63 as three
  // passes of sixteen, the shape of OpenSSL's scalar body. A pass is the
  // sixteen rounds the file already writes out for 16 to 31 (the names are back
  // where they started after eight), so it needs a schedule that repeats every
  // sixteen words: `ring` or `locals`, before it in the spec. `maj` goes
  // before it too, since it keeps one pass of what that edits.
  ktable: {
    what: "`K` as a module-level `readonly u32[]`, rounds 16 to 63 as a loop of sixteen",
    apply: (text) => {
      const constants = []
      const looped = inCompress(text, (body) => {
        const lines = body.split("\n")
        const at = lines.flatMap((l, i) => (/^ +t1 = .* \+ 0x[0-9a-f]{8} \+ w/.test(l) ? [i] : []))
        if (at.length !== 64) {
          throw new Error(`variant ktable: ${at.length} rounds in sha256.ts, not 64`)
        }
        for (const i of at) {
          constants.push(/0x[0-9a-f]{8}/.exec(lines[i])[0])
        }
        // A round from 16 on starts at the schedule line above its `t1`.
        const from = at[16] - 1
        const next = at[32] - 1
        const last = lines.findIndex((l) => l.includes("// Step 4:"))
        const code = (a, b) =>
          lines
            .slice(a, b)
            .filter((l) => !/^ *\/\//.test(l))
            .map((l) => `  ${l}`)
        const shape = (rounds) => rounds.join("\n").replace(/0x[0-9a-f]{8}/g, "K")
        const pass = code(from, next)
        const third = at[48] - 1
        for (const [t, other] of [
          [32, code(next, third)],
          [48, code(third, last)],
        ]) {
          if (shape(pass) !== shape(other)) {
            throw new Error(
              `variant ktable: rounds ${t} to ${t + 15} are not rounds 16 to 31 again; put \`ring\` or \`locals\` first`
            )
          }
        }
        let k = 0
        const body16 = pass.map((l) => l.replace(/0x[0-9a-f]{8}/, () => `SHA256_K[t + ${k++}]`))
        return [
          ...lines.slice(0, from),
          "      for (let t: i32 = 16; t < 49; t += 16) {",
          ...body16,
          "      }",
          ...lines.slice(last),
        ].join("\n")
      })
      const [start] = compressSpan(looped)
      return `${looped.slice(0, start)}const SHA256_K: readonly u32[] = [${constants.join(", ")}]\n${looped.slice(start)}`
    },
  },
  // Not an edit: the build gets `--cpu x86-64-v3`, which allows `rorx`.
  v3: { what: "built with `--cpu x86-64-v3` (`rorx`)", apply: (text) => text },
}

/**
 * A variant spelled `part+part+…` (`base` alone is no edit): `{ name, source,
 * flags }`, the sha256.ts to build against and the compiler flags it adds.
 */
export const variantOf = (spec, base) => {
  const parts = spec === "base" ? [] : spec.split("+")
  let source = base
  for (const p of parts) {
    if (PARTS[p] === undefined) {
      throw new Error(`variant ${spec}: no part ${p} (${Object.keys(PARTS).join(", ")})`)
    }
    source = PARTS[p].apply(source)
  }
  return { name: spec, source, flags: parts.includes("v3") ? ["--cpu", "x86-64-v3"] : [] }
}
