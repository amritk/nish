// The kem family's Nish program: ML-KEM-768 from std/crypto/mlkem, under the
// contract in bench/crypto/README.md. bench/crypto/run.mjs builds it with
// `--profile speed` and runs
//
//   main <kernel> <size> <iterations>
//
// The inputs each kernel draws, and what each folds, are in this family's
// README.md.
import {
  mlkem768Decaps,
  mlkem768DecapsulationKey,
  mlkem768EncapsCiphertext,
  mlkem768EncapsSharedSecret,
  mlkem768EncapsulationKey,
} from "nish/crypto/mlkem"
import { timingSafeEqual } from "nish/crypto/ct"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { Args, baseOf, fold, foldStart, Inputs, inputs, now, parseArgs, report, tweak } from "../lib/gen"

/** A fresh copy of `bytes`: what `secret` takes, and what leaves an `expose`. */
const copyOf = (bytes: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(bytes.length)
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    if (i < toI32(out.length)) {
      out[i] = bytes[i]
    }
  }
  return out
}

/** Whether two secrets hold the same bytes, compared in constant time; neither is wiped. */
const same = (a: Secret<u8[]>, b: Secret<u8[]>): boolean =>
  exposeWith(a, b, (x: u8[], other: Secret<u8[]>): boolean => exposeWith(other, x, timingSafeEqual))

/** The encapsulation key of the tweaked 64-byte seed. */
const keygenLoop = (a: Args): i32 => {
  const inp: Inputs = inputs(a.kernel, a.size, 0, 0, 0, a.size)
  const msg: u8[] = inp.msg
  const base: u8[] = baseOf(msg, 0)
  let sum: u32 = foldStart()
  const started: i64 = now()
  for (let i: i32 = 0; i < a.iterations; i++) {
    tweak(msg, 0, base, i)
    const seed: Secret<u8[]> = secret(copyOf(msg))
    const ek: u8[] | null = mlkem768EncapsulationKey(seed)
    wipe(seed)
    if (ek === null) {
      writeError("kem: mlkem768EncapsulationKey answered null\n")
      return 1
    }
    sum = fold(sum, ek)
  }
  report(sum, started)
  return 0
}

/**
 * The ciphertext of the tweaked 32-byte m. Go draws its own m, so the fold is
 * the encapsulation key and, after the clock stops, whether each ciphertext
 * decapsulates to the shared secret of its m.
 */
const encapsLoop = (a: Args): i32 => {
  const inp: Inputs = inputs(a.kernel, a.size, 64, 0, 0, a.size)
  const seed: Secret<u8[]> = secret(copyOf(inp.key))
  const ek: u8[] | null = mlkem768EncapsulationKey(seed)
  const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(seed)
  wipe(seed)
  if (ek === null || dk === null) {
    writeError("kem: the key pair answered null\n")
    if (dk !== null) {
      wipe(dk)
    }
    return 1
  }
  const msg: u8[] = inp.msg
  const base: u8[] = baseOf(msg, 0)
  const cts: u8[][] = []
  let sum: u32 = fold(foldStart(), ek)
  const started: i64 = now()
  for (let i: i32 = 0; i < a.iterations; i++) {
    tweak(msg, 0, base, i)
    const m: Secret<u8[]> = secret(copyOf(msg))
    const ct: u8[] | null = mlkem768EncapsCiphertext(ek, m)
    wipe(m)
    if (ct === null) {
      writeError("kem: mlkem768EncapsCiphertext answered null\n")
      wipe(dk)
      return 1
    }
    cts.push(ct)
  }
  const stopped: i64 = now()
  // The byte folded for each check: 1 when the secrets agree, 0 when not.
  const agree: u8[] = [toU8(1)]
  const differ: u8[] = [toU8(0)]
  for (let i: i32 = 0; i < toI32(cts.length); i++) {
    tweak(msg, 0, base, i)
    const m: Secret<u8[]> = secret(copyOf(msg))
    const sent: Secret<u8[]> | null = mlkem768EncapsSharedSecret(ek, m)
    wipe(m)
    const got: Secret<u8[]> | null = mlkem768Decaps(dk, cts[i])
    if (sent === null || got === null) {
      writeError("kem: a shared secret answered null\n")
      if (sent !== null) {
        wipe(sent)
      }
      if (got !== null) {
        wipe(got)
      }
      wipe(dk)
      return 1
    }
    sum = fold(sum, same(sent, got) ? agree : differ)
    wipe(sent)
    wipe(got)
  }
  wipe(dk)
  // The checks' time is added back to the start: the report is the loop's.
  report(sum, started + (now() - stopped))
  return 0
}

/** The shared secret of the tweaked 1088-byte ciphertext, which implicit rejection answers. */
const decapsLoop = (a: Args): i32 => {
  const inp: Inputs = inputs(a.kernel, a.size, 64, 0, 0, a.size)
  const seed: Secret<u8[]> = secret(copyOf(inp.key))
  const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(seed)
  wipe(seed)
  if (dk === null) {
    writeError("kem: mlkem768DecapsulationKey answered null\n")
    return 1
  }
  const msg: u8[] = inp.msg
  const base: u8[] = baseOf(msg, 0)
  let sum: u32 = foldStart()
  const started: i64 = now()
  for (let i: i32 = 0; i < a.iterations; i++) {
    tweak(msg, 0, base, i)
    const ss: Secret<u8[]> | null = mlkem768Decaps(dk, msg)
    if (ss === null) {
      writeError("kem: mlkem768Decaps answered null\n")
      wipe(dk)
      return 1
    }
    const out: u8[] = expose(ss, copyOf)
    wipe(ss)
    sum = fold(sum, out)
  }
  report(sum, started)
  wipe(dk)
  return 0
}

export const main = (): i32 => {
  const a: Args | null = parseArgs("main")
  if (a === null) {
    return 2
  }
  if (a.kernel === "mlkem768-keygen" && a.size === 64) {
    return keygenLoop(a)
  }
  if (a.kernel === "mlkem768-encaps" && a.size === 32) {
    return encapsLoop(a)
  }
  if (a.kernel === "mlkem768-decaps" && a.size === 1088) {
    return decapsLoop(a)
  }
  writeError(`main: no kernel ${a.kernel} at size ${a.size}\n`)
  return 2
}
