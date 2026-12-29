// The mldsa family's Nish program: ML-DSA-65 verification from
// std/crypto/mldsa, under the contract in bench/crypto/README.md.
// bench/crypto/run.mjs builds it with `--profile speed` and runs
//
//   main <kernel> <size> <iterations>
//
// The inputs the kernel draws, and what it folds, are in this family's
// README.md.
import { base64urlDecode } from "nish/crypto/base64url"
import { mldsa65Verify } from "nish/crypto/mldsa"
import { Args, baseOf, fold, foldStart, Inputs, inputs, now, parseArgs, report, tweak } from "../lib/gen"
import { samplePublicKey, sampleSignature } from "./sample"

/** Whether the sample signature is one of the tweaked 64-byte message: true at iteration 0 alone. */
const verifyLoop = (a: Args): i32 => {
  const pub: u8[] | null = base64urlDecode(samplePublicKey())
  const sig: u8[] | null = base64urlDecode(sampleSignature())
  if (pub === null || sig === null) {
    writeError("mldsa: the sample is not base64url\n")
    return 1
  }
  // The 32 key bytes are the seed the sample key was generated from. They are
  // drawn so the message comes from the same place in the stream as the twins'.
  const inp: Inputs = inputs(a.kernel, a.size, 32, 0, 0, a.size)
  const msg: u8[] = inp.msg
  const base: u8[] = baseOf(msg, 0)
  const context: u8[] = []
  const valid: u8[] = [1]
  const invalid: u8[] = [0]
  let sum: u32 = fold(fold(foldStart(), pub), sig)
  const started: i64 = now()
  for (let i: i32 = 0; i < a.iterations; i++) {
    tweak(msg, 0, base, i)
    sum = fold(sum, mldsa65Verify(pub, msg, context, sig) ? valid : invalid)
  }
  report(sum, started)
  return 0
}

export const main = (): i32 => {
  const a: Args | null = parseArgs("main")
  if (a === null) {
    return 2
  }
  if (a.kernel === "mldsa65-verify" && a.size === 64) {
    return verifyLoop(a)
  }
  writeError(`main: no kernel ${a.kernel} at size ${a.size}\n`)
  return 2
}
