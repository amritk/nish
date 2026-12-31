// WP32: the global `Map` and `Set` in the emitter (docs/wp32-map.md §4.1, §5.2).
//
// `std/collections.ts` is checked like any module and emits nothing of its
// own. Two things here make that work:
//
//   - **Its code goes into the module that uses it.** Every function of the
//     library a module reaches — the members of each `Map` and `Set` instance
//     it calls, and the helpers those call — is emitted into that module with
//     `internal` linkage, after the module's own functions
//     (`emitLibraryCopies`). A one-file program that names `Map` is therefore
//     still one `.ll`, and two modules that share one `Map<string, i32>` each
//     call a private copy of its methods: the struct is laid out by name,
//     program-wide, so the copies agree on it. `internal` is also what gives the
//     copies this compiler's private calling convention, and LLVM deletes one
//     that nothing calls.
//   - **`hashKey<K>`, `sameKey<K>` and `storedKey<K>` are intrinsics.** Their
//     Nish bodies are what the checker and the fact fixpoint read; a call to one
//     is lowered here, in place, per key type, and the instance itself is never
//     emitted (`emitMapIntrinsic`, `emitStoredKey`). No runtime function is
//     added: the runtime's `.text` budget has no room, so `nish_str_eq` is the
//     one function reached, and the hash key is data (`seedHashKey`).
//
// The hashes are §5.2's, and a hash of 0 is moved to 1 because a stored hash
// of 0 marks a deleted entry:
//
//   string                    SipHash-1-3 of the UTF-8 bytes under a per-process key, halves XORed
//   <= 32-bit integer, boolean, enum   multiply-add-shift of the zero-extended value under the same key
//   i64, u64                  a folded 128-bit multiply under the same key, halves XORed
//   f64                       -0 -> +0 (`fadd 0.0`), every NaN -> 0x7FF8000000000000, then fmix64
//   f32                       `fpext`, then as f64
//   a class instance          its address as i64, then fmix64
//
// and equality is SameValueZero: `nish_str_eq` for a string, `icmp eq` for
// every integer, boolean, enum and pointer, and for a float `a == b`
// (`fcmp oeq`, so -0 equals +0) or both NaN.
//
// An entry stores a float key as JavaScript's `Map.prototype.set` and
// `Set.prototype.add` do, with -0 made +0 (`fadd 0.0`, as the hash does), so a
// walk yields +0 whichever zero was inserted. Every other key is stored as it
// is, and its `storedKey` emits nothing.

import { Emitter, LoopTarget } from "../../codegen/emit"
import { FactsTable } from "../../analysis/attributes"
import { internalErrorFor } from "../../support/ice"
import {
  chainReceiver,
  coalescesMaybe,
  intrinsicType,
  isOptionalChain,
  unwrapParens,
} from "../../codegen/util"
import { StringSet } from "../../support/map"
import { FLAG_OPTIONAL, Node, NodeKind } from "../../syntax/nodes"
import {
  CheckedProgram,
  FUSE_NONE,
  FUSE_PROBE,
  FUSE_UPDATE,
  FUSE_USE,
  FUSE_WRITE_FOUND,
  FunctionSig,
  MapCall,
  StructInfo,
} from "../../checker/program"
import { declareResultTypes, loadSlot, packResultObject, unpackReturnedResult } from "../../codegen/result"
import { resultLayout } from "../../checker/result"
import { isFindCall } from "../../checker/arrays"
import { referenceTag } from "../fnrefs/emit"
import { isMapOwner } from "../../checker/generics"
import { Local, STORAGE_PARAM } from "../../checker/symbols"
import { isUndefined } from "../../checker/validator"
import { HASH_KEY_GLOBAL } from "../../codegen/runtime"
import { isFreestandingWasmBuild, isWasmBuild } from "../../checker/visibility"
import {
  intBits,
  isFloat,
  T_BOOL,
  T_F32,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  TypeTable,
} from "../../checker/types"

/** The `MapCall` role of `sig`, or `MapCall.None` when it is not an instantiation of one of the two intrinsics. */
export const mapIntrinsicOf = (sig: FunctionSig): MapCall => {
  const instance = sig.instance
  return instance === null ? MapCall.None : instance.mapIntrinsic
}

/**
 * Whether `sig` is a `hashKey` instance whose key the process's secret hashes
 * (`hashOf`): a string, an integer, a `boolean` or an enum, each seeded before
 * `main` (`seedHashKey`). A float or a class key hashes its bits unkeyed.
 */
export const seedsHashKey = (table: TypeTable, sig: FunctionSig): boolean => {
  const instance = sig.instance
  if (instance === null || instance.mapIntrinsic !== MapCall.HashKey || instance.typeArgs.length !== 1) {
    return false
  }
  const key = instance.typeArgs[0]
  return key === T_STRING || (!isFloat(key) && !table.isStruct(key))
}

/**
 * A call of `hashKey` or `sameKey`, lowered in place: `values` are the lowered
 * arguments. The key type is the instantiation's one type argument.
 */
export const emitMapIntrinsic = (emitter: Emitter, sig: FunctionSig, values: string[]): string => {
  if (isMapRoute(sig)) {
    return emitMapRoute(emitter, sig, values)
  }
  const instance = sig.instance
  if (instance === null || instance.typeArgs.length !== 1 || values.length === 0) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not a key intrinsic`, emitter.opts.json))
  }
  const key = instance.typeArgs[0]
  if (instance.mapIntrinsic === MapCall.HashKey) {
    return nonZero(emitter, hashOf(emitter, key, values[0]))
  }
  if (values.length !== 2) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` compares two keys`, emitter.opts.json))
  }
  return sameKeyOf(emitter, key, values[0], values[1])
}

/**
 * A call of `storedKey`, lowered in place: `fadd` of +0 for a float key, and
 * the key itself for every other. The argument must be a parameter, which
 * lowers to no instruction and needs no coercion: it is lowered at the call's
 * own debug location, so under `-g` a key that is not a float adds no metadata
 * either, and its golden is the one it was before the intrinsic existed. Any
 * other argument would lose its own location, so it is an internal error.
 */
export const emitStoredKey = (emitter: Emitter, sig: FunctionSig, arg: Node): string => {
  const instance = sig.instance
  if (instance === null || instance.typeArgs.length !== 1) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not a key intrinsic`, emitter.opts.json))
  }
  const local: Local | null = arg.kind === NodeKind.Ident ? emitter.program.nodeLocals[arg.id] : null
  if (local === null || local.storage !== STORAGE_PARAM || emitter.program.nodeCoercions[arg.id] >= 0) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` takes a parameter`, emitter.opts.json))
  }
  const key = instance.typeArgs[0]
  const value = emitter.emitRawExpression(arg)
  return isFloat(key) ? emitter.fn.emitValue(`fadd ${emitter.llvm(key)} ${value}, 0.000000e+00`) : value
}

/** The 32-bit hash of `value`, a key of type `key`; it may still be 0. */
const hashOf = (emitter: Emitter, key: i32, value: string): string => {
  const fn = emitter.fn
  if (key === T_STRING) {
    return emitStringHash(emitter, value)
  }
  if (key === T_F64) {
    return fmix64(emitter, floatBits(emitter, value))
  }
  if (key === T_F32) {
    return fmix64(emitter, floatBits(emitter, fn.emitValue(`fpext float ${value} to double`)))
  }
  if (emitter.table.isStruct(key)) {
    return fmix64(emitter, fn.emitValue(`ptrtoint ${emitter.llvm(key)} ${value} to i64`))
  }
  const bits = intBits(key)
  if (bits === 64) {
    return foldedMultiply(emitter, value)
  }
  if (bits > 0 || key === T_BOOL || emitter.table.enumBase(key) >= 0) {
    return multiplyAddShift(emitter, fn.emitValue(`zext ${emitter.llvm(key)} ${value} to i64`))
  }
  process.exit(internalErrorFor(`emitter: no key hash for ${emitter.table.typeName(key)}`, emitter.opts.json))
}

/** A hash of 0 moved to 1: a stored hash of 0 is a deleted entry. */
const nonZero = (emitter: Emitter, h: string): string => {
  const zero = emitter.fn.emitValue(`icmp eq i32 ${h}, 0`)
  return emitter.fn.emitValue(`select i1 ${zero}, i32 1, i32 ${h}`)
}

/**
 * SipHash-1-3 of the string's bytes under the process's key `@nish_hash_key`,
 * folded to 32 bits by XORing the halves (JSON-13 in docs/security/json.md:
 * an unkeyed hash lets whoever chooses the keys choose their buckets). The
 * 8-byte words are read in the `hash.test` loop, the at most seven bytes left
 * over in the `hash.more` one, and the state lives in entry-block slots, as
 * every loop the emitter writes keeps its state, which `mem2reg` makes phis.
 * Reading the key is the one memory access the hash adds, and the key is
 * filled before `main` (`seedHashKey`), so a probe still writes nothing.
 * SipHash is Aumasson and Bernstein's, published with a CC0 reference.
 */
const emitStringHash = (emitter: Emitter, str: string): string => {
  const fn = emitter.fn
  seedHashKey(emitter, STRING_HASH_KEY)
  const a64 = emitter.alignSuffix(T_I64)
  const index = fn.emitAlloca("hash.i", "i64", emitter.align(T_I64))
  const slots: string[] = []
  for (let i = 0; i < 4; i++) {
    slots.push(fn.emitAlloca(`hash.v${i}`, "i64", emitter.align(T_I64)))
  }
  const last = fn.emitAlloca("hash.b", "i64", emitter.align(T_I64))
  const header = fn.emitValue(`bitcast i8* ${str} to i64*`)
  const len = fn.emitValue(`load i64, i64* ${header}${a64}`)
  const data = fn.emitValue(`getelementptr inbounds i8, i8* ${str}, i64 8`)
  const k0 = fn.emitValue(`load i64, i64* ${hashKeyWord(0, STRING_HASH_KEY)}${a64}`)
  const k1 = fn.emitValue(`load i64, i64* ${hashKeyWord(1, STRING_HASH_KEY)}${a64}`)
  // "somepseudorandomlygeneratedbytes", the four words SipHash starts from.
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${k0}, 8317987319222330741`)}, i64* ${slots[0]}${a64}`)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${k1}, 7237128888997146477`)}, i64* ${slots[1]}${a64}`)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${k0}, 7816392313619706465`)}, i64* ${slots[2]}${a64}`)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${k1}, 8387220255154660723`)}, i64* ${slots[3]}${a64}`)
  const words = fn.emitValue(`and i64 ${len}, -8`)
  fn.emit(`store i64 0, i64* ${index}${a64}`)
  const test = fn.newBlock("hash.test")
  const word = fn.newBlock("hash.word")
  const tail = fn.newBlock("hash.tail")
  const more = fn.newBlock("hash.more")
  const byte = fn.newBlock("hash.byte")
  const done = fn.newBlock("hash.done")
  fn.emit(`br label %${test.label}`)
  fn.placeBlock(test)
  const at = fn.emitValue(`load i64, i64* ${index}${a64}`)
  fn.emit(`br i1 ${fn.emitValue(`icmp ult i64 ${at}, ${words}`)}, label %${word.label}, label %${tail.label}`)
  fn.placeBlock(word)
  const address = fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${at}`)
  const m = fn.emitValue(`load i64, i64* ${fn.emitValue(`bitcast i8* ${address} to i64*`)}, align 1`)
  compress(emitter, slots, m, 1)
  fn.emit(`store i64 ${fn.emitValue(`add i64 ${at}, 8`)}, i64* ${index}${a64}`)
  fn.emit(`br label %${test.label}`)
  // The last word: the length's low byte on top, the leftover bytes below it.
  fn.placeBlock(tail)
  fn.emit(`store i64 ${fn.emitValue(`shl i64 ${len}, 56`)}, i64* ${last}${a64}`)
  fn.emit(`br label %${more.label}`)
  fn.placeBlock(more)
  const rest = fn.emitValue(`load i64, i64* ${index}${a64}`)
  fn.emit(`br i1 ${fn.emitValue(`icmp ult i64 ${rest}, ${len}`)}, label %${byte.label}, label %${done.label}`)
  fn.placeBlock(byte)
  const from = fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${rest}`)
  const wide = fn.emitValue(`zext i8 ${fn.emitValue(`load i8, i8* ${from}`)} to i64`)
  const shift = fn.emitValue(`shl i64 ${fn.emitValue(`sub i64 ${rest}, ${words}`)}, 3`)
  const b = fn.emitValue(`load i64, i64* ${last}${a64}`)
  fn.emit(
    `store i64 ${fn.emitValue(`or i64 ${b}, ${fn.emitValue(`shl i64 ${wide}, ${shift}`)}`)}, i64* ${last}${a64}`
  )
  fn.emit(`store i64 ${fn.emitValue(`add i64 ${rest}, 1`)}, i64* ${index}${a64}`)
  fn.emit(`br label %${more.label}`)
  fn.placeBlock(done)
  compress(emitter, slots, fn.emitValue(`load i64, i64* ${last}${a64}`), 1)
  const v2 = fn.emitValue(`load i64, i64* ${slots[2]}${a64}`)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${v2}, 255`)}, i64* ${slots[2]}${a64}`)
  const v = sipRounds(emitter, slots, 3)
  const x = fn.emitValue(
    `xor i64 ${fn.emitValue(`xor i64 ${v[0]}, ${v[1]}`)}, ${fn.emitValue(`xor i64 ${v[2]}, ${v[3]}`)}`
  )
  const low = fn.emitValue(`trunc i64 ${x} to i32`)
  const high = fn.emitValue(`trunc i64 ${fn.emitValue(`lshr i64 ${x}, 32`)} to i32`)
  return fn.emitValue(`xor i32 ${low}, ${high}`)
}

/** Word `i` of the hash key `key` (`STRING_HASH_KEY` or `INT_HASH_KEY`), as an `i64*` constant. */
const hashKeyWord = (i: i32, key: string): string =>
  `getelementptr inbounds ([2 x i64], [2 x i64]* ${key}, i64 0, i64 ${i})`

/**
 * The integer hashes' own 128-bit key, apart from SipHash's: multiply-add-shift
 * is linear in its key, so a key it shared with the string hash could be
 * learned from integer collisions and then used to collide strings
 * (docs/wp32-map.md §5.2). Every module that hashes an integer defines it, and
 * `linkonce_odr` keeps one copy per program, so a table built in one module is
 * probed in another under the same key; it is written once, before any thread
 * exists, for the reason `@nish_hash_key` is not thread-local.
 */
const INT_HASH_KEY: string = "@nish_int_hash_key"
const INT_HASH_KEY_GLOBAL: string =
  "@nish_int_hash_key = linkonce_odr global [2 x i64] zeroinitializer, align 8"
/** SipHash's key, `HASH_KEY_GLOBAL`, which only strings use; the runtime defines it. */
const STRING_HASH_KEY: string = "@nish_hash_key"
/**
 * The same key in a freestanding wasm build, whose runtime
 * (`runtime/runtime-wasm.c`) defines none: each module that hashes a string
 * does, as `INT_HASH_KEY_GLOBAL` does for integers.
 */
const HASH_KEY_GLOBAL_FREESTANDING: string =
  "@nish_hash_key = linkonce_odr global [2 x i64] zeroinitializer, align 8"

/** One SipHash compression of the word `m`: `v3 ^= m`, `rounds` rounds, `v0 ^= m`. */
const compress = (emitter: Emitter, slots: string[], m: string, rounds: i32): void => {
  const fn = emitter.fn
  const a64 = emitter.alignSuffix(T_I64)
  const v3 = fn.emitValue(`load i64, i64* ${slots[3]}${a64}`)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${v3}, ${m}`)}, i64* ${slots[3]}${a64}`)
  const v = sipRounds(emitter, slots, rounds)
  fn.emit(`store i64 ${fn.emitValue(`xor i64 ${v[0]}, ${m}`)}, i64* ${slots[0]}${a64}`)
}

/** `rounds` SipRounds over the four slots, stored back; answers the four new values. */
const sipRounds = (emitter: Emitter, slots: string[], rounds: i32): string[] => {
  const fn = emitter.fn
  const a64 = emitter.alignSuffix(T_I64)
  let v0 = fn.emitValue(`load i64, i64* ${slots[0]}${a64}`)
  let v1 = fn.emitValue(`load i64, i64* ${slots[1]}${a64}`)
  let v2 = fn.emitValue(`load i64, i64* ${slots[2]}${a64}`)
  let v3 = fn.emitValue(`load i64, i64* ${slots[3]}${a64}`)
  for (let r = 0; r < rounds; r++) {
    v0 = fn.emitValue(`add i64 ${v0}, ${v1}`)
    v1 = fn.emitValue(`xor i64 ${rotl(emitter, v1, 13)}, ${v0}`)
    v0 = rotl(emitter, v0, 32)
    v2 = fn.emitValue(`add i64 ${v2}, ${v3}`)
    v3 = fn.emitValue(`xor i64 ${rotl(emitter, v3, 16)}, ${v2}`)
    v0 = fn.emitValue(`add i64 ${v0}, ${v3}`)
    v3 = fn.emitValue(`xor i64 ${rotl(emitter, v3, 21)}, ${v0}`)
    v2 = fn.emitValue(`add i64 ${v2}, ${v1}`)
    v1 = fn.emitValue(`xor i64 ${rotl(emitter, v1, 17)}, ${v2}`)
    v2 = rotl(emitter, v2, 32)
  }
  const v = [v0, v1, v2, v3]
  for (let i = 0; i < v.length && i < slots.length; i++) {
    fn.emit(`store i64 ${v[i]}, i64* ${slots[i]}${a64}`)
  }
  return v
}

/** `x` rotated left by `by` bits, as a shift pair the optimiser folds into one rotate. */
const rotl = (emitter: Emitter, x: string, by: i32): string => {
  const fn = emitter.fn
  const up = fn.emitValue(`shl i64 ${x}, ${by}`)
  return fn.emitValue(`or i64 ${up}, ${fn.emitValue(`lshr i64 ${x}, ${64 - by}`)}`)
}

/**
 * Declare the hash key `key` and register the constructor that fills it, once
 * per module: an `internal` function in `@llvm.global_ctors`, which `appending`
 * linkage merges across the modules of a program, so every module that hashes
 * a string seeds `STRING_HASH_KEY` and every one that hashes an integer seeds
 * `INT_HASH_KEY`, each from its own `getentropy` call, and the first to run
 * does it. A key already filled is left alone — bit 0 of word 0 is set so a
 * filled one never reads as zero — and the priority, 101, is the first an
 * ordinary constructor may take, so a host's own constructor that fills a
 * table finds the key in place. There is no weaker source to fall back to when
 * `getentropy` fails, so it panics before `main` instead. `size_t` is 32 bits
 * on wasm32, which reaches `getentropy` through WASI's `random_get`; a wasm
 * build with no WASI under it asks its host instead (`seedFromHost`).
 */
const seedHashKey = (emitter: Emitter, key: string): void => {
  if (isFreestandingWasmBuild(emitter.opts)) {
    seedFromHost(emitter, key)
    return
  }
  const integer = key === INT_HASH_KEY
  emitter.declareGlobal(integer ? INT_HASH_KEY_GLOBAL : HASH_KEY_GLOBAL)
  const size = isWasmBuild(emitter.opts) ? "i32" : "i64"
  emitter.declare(`declare i32 @getentropy(i8* noundef, ${size} noundef)`)
  const panic = emitter.useRuntime("nish_panic")
  const message = emitter.stringConstant("Map: the system's entropy source failed")
  const word0 = hashKeyWord(0, key)
  const ctor = integer ? "@nish.int.hash.seed" : "@nish.hash.seed"
  emitter.addConstructor(ctor)
  emitter.module.addRawDefinition(`define internal void ${ctor}() nounwind {
entry:
  %k = load i64, i64* ${word0}, align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %got = call i32 @getentropy(i8* bitcast ([2 x i64]* ${key} to i8*), ${size} 16)
  %failed = icmp ne i32 %got, 0
  br i1 %failed, label %fail, label %mark
fail:
  call void ${panic}(i8* ${message})
  unreachable
mark:
${integer ? spreadIntKey(key) : ""}  %w = load i64, i64* ${word0}, align 8
  %set = or i64 %w, 1
  store i64 %set, i64* ${word0}, align 8
  br label %done
done:
  ret void
}`)
}

/**
 * `seedHashKey` for a page's module, which has no `getentropy`: the
 * constructor asks the host for four random words through the import
 * `nish.entropy`, which the generated loader answers from
 * `crypto.getRandomValues` (`seedsHashKeys` in `src/interop/wasm.ts`). The
 * import is declared here and not in `runtime/runtime-wasm.c`, so only a
 * module that hashes a key asks for it, and it takes no pointer, because the
 * page cannot write memory 0 of a two-memory module. A host that withholds it
 * cannot instantiate the module, and one whose source throws unwinds the call
 * before anything is stored, so the key is random or the module does not run.
 * `scripts/build.sh` holds up the other half: every link runs the constructor.
 */
const seedFromHost = (emitter: Emitter, key: string): void => {
  const integer = key === INT_HASH_KEY
  emitter.declareGlobal(integer ? INT_HASH_KEY_GLOBAL : HASH_KEY_GLOBAL_FREESTANDING)
  const group = emitter.module.attrGroupFor([`"wasm-import-module"="nish"`, `"wasm-import-name"="entropy"`])
  emitter.declare(`declare i32 @nish_entropy() ${group}`)
  const word0 = hashKeyWord(0, key)
  const ctor = integer ? "@nish.int.hash.seed" : "@nish.hash.seed"
  emitter.addConstructor(ctor)
  emitter.module.addRawDefinition(`define internal void ${ctor}() nounwind {
entry:
  %k = load i64, i64* ${word0}, align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %e0 = call i32 @nish_entropy()
  %e1 = call i32 @nish_entropy()
  %e2 = call i32 @nish_entropy()
  %e3 = call i32 @nish_entropy()
${pairWords(0, "%e0", "%e1", key)}${pairWords(1, "%e2", "%e3", key)}${integer ? spreadIntKey(key) : ""}  %w = load i64, i64* ${word0}, align 8
  %set = or i64 %w, 1
  store i64 %set, i64* ${word0}, align 8
  br label %done
done:
  ret void
}`)
}

/** `seedFromHost`'s lines that store the 32-bit words `low` and `high` as word `i` of `key`. */
const pairWords = (i: i32, low: string, high: string, key: string): string =>
  `  %l${i} = zext i32 ${low} to i64
  %h${i} = zext i32 ${high} to i64
  %u${i} = shl i64 %h${i}, 32
  %p${i} = or i64 %u${i}, %l${i}
  store i64 %p${i}, i64* ${hashKeyWord(i, key)}, align 8
`

/**
 * The constructor lines that pass each word of the integer key through
 * splitmix64's finalizer once `getentropy` has filled it. A bijection keeps a
 * uniform word uniform, so the universality `multiplyAddShift` claims is
 * unchanged, but a source whose bytes have structure no longer hands the
 * multiply a structured `a`: bench/fixed-key.c's sixteen 0x5a bytes left 9
 * home buckets for 65536 multiplicative-sequence keys, and 57914 once spread.
 */
const spreadIntKey = (key: string): string => `${spreadIntWord(0, key)}${spreadIntWord(1, key)}`

/** `spreadIntKey`'s lines for word `i`. */
const spreadIntWord = (i: i32, key: string): string => {
  const at = hashKeyWord(i, key)
  return `  %r${i} = load i64, i64* ${at}, align 8
  %r${i}.s1 = lshr i64 %r${i}, 30
  %r${i}.x1 = xor i64 %r${i}, %r${i}.s1
  %r${i}.m1 = mul i64 %r${i}.x1, -4658895280553007687
  %r${i}.s2 = lshr i64 %r${i}.m1, 27
  %r${i}.x2 = xor i64 %r${i}.m1, %r${i}.s2
  %r${i}.m2 = mul i64 %r${i}.x2, -7723592293110705685
  %r${i}.s3 = lshr i64 %r${i}.m2, 31
  %r${i}.x3 = xor i64 %r${i}.m2, %r${i}.s3
  store i64 %r${i}.x3, i64* ${at}, align 8
`
}

/** Seeds `INT_HASH_KEY` (`seedHashKey`) and loads its two words, `a` and `b`. */
const loadIntKey = (emitter: Emitter): string[] => {
  seedHashKey(emitter, INT_HASH_KEY)
  const a64 = emitter.alignSuffix(T_I64)
  const fn = emitter.fn
  return [
    fn.emitValue(`load i64, i64* ${hashKeyWord(0, INT_HASH_KEY)}${a64}`),
    fn.emitValue(`load i64, i64* ${hashKeyWord(1, INT_HASH_KEY)}${a64}`),
  ]
}

/**
 * Dietzfelbinger's multiply-add-shift of a key below 2^32 under the process's
 * key: `((a * x + b) mod 2^64) >> 32`, with `a` and `b` the two words of
 * `@nish_int_hash_key`. For random `a` and `b` it is strongly universal onto 32
 * bits (Thorup, "High Speed Hashing for Integers and Strings"), so any set of
 * its bits, the home bucket's among them, makes two keys collide with chance
 * 2^-bits, whoever chose the keys (docs/wp32-map.md §5.2). Word 0 has bit 0 set
 * (`seedHashKey`), which leaves bits 32 to 63 of `a * (x - y)` uniform for any
 * `x != y` below 2^32.
 */
const multiplyAddShift = (emitter: Emitter, x: string): string => {
  const fn = emitter.fn
  const key = loadIntKey(emitter)
  const a = key[0]
  const b = key[1]
  const h = fn.emitValue(`add i64 ${fn.emitValue(`mul i64 ${x}, ${a}`)}, ${b}`)
  return fn.emitValue(`trunc i64 ${fn.emitValue(`lshr i64 ${h}, 32`)} to i32`)
}

/**
 * A 64-bit key under the process's key: the 128-bit product of `x ^ a` and
 * `b`, its halves XORed and then folded to 32 bits, foldhash's mixer. Keyed,
 * so which keys share a bucket is not known in advance, but not provably
 * universal: two words of key are too few for a universal family on 64-bit
 * keys (docs/wp32-map.md §5.2).
 */
const foldedMultiply = (emitter: Emitter, x: string): string => {
  const fn = emitter.fn
  const key = loadIntKey(emitter)
  const a = key[0]
  const b = key[1]
  const wideX = fn.emitValue(`zext i64 ${fn.emitValue(`xor i64 ${x}, ${a}`)} to i128`)
  const wide = fn.emitValue(`mul i128 ${wideX}, ${fn.emitValue(`zext i64 ${b} to i128`)}`)
  const low = fn.emitValue(`trunc i128 ${wide} to i64`)
  const high = fn.emitValue(`trunc i128 ${fn.emitValue(`lshr i128 ${wide}, 64`)} to i64`)
  const folded = fn.emitValue(`xor i64 ${low}, ${high}`)
  const top = fn.emitValue(`trunc i64 ${fn.emitValue(`lshr i64 ${folded}, 32`)} to i32`)
  return fn.emitValue(`xor i32 ${fn.emitValue(`trunc i64 ${folded} to i32`)}, ${top}`)
}

/** murmur3's 64-bit finaliser, folded to 32 bits by XORing the halves. */
const fmix64 = (emitter: Emitter, x: string): string => {
  const fn = emitter.fn
  const a = fn.emitValue(`xor i64 ${x}, ${fn.emitValue(`lshr i64 ${x}, 33`)}`)
  const b = fn.emitValue(`mul i64 ${a}, -49064778989728563`)
  const c = fn.emitValue(`xor i64 ${b}, ${fn.emitValue(`lshr i64 ${b}, 33`)}`)
  const d = fn.emitValue(`mul i64 ${c}, -4265267296055464877`)
  const e = fn.emitValue(`xor i64 ${d}, ${fn.emitValue(`lshr i64 ${d}, 33`)}`)
  const low = fn.emitValue(`trunc i64 ${e} to i32`)
  const high = fn.emitValue(`trunc i64 ${fn.emitValue(`lshr i64 ${e}, 32`)} to i32`)
  return fn.emitValue(`xor i32 ${low}, ${high}`)
}

/**
 * A `double`'s bits after SameValueZero's normalisation: `fadd` of +0 turns
 * -0 into +0 and leaves everything else alone, and every NaN becomes the one
 * canonical quiet NaN, so keys that compare equal hash equal.
 */
const floatBits = (emitter: Emitter, value: string): string => {
  const fn = emitter.fn
  const plus = fn.emitValue(`fadd double ${value}, 0.000000e+00`)
  const nan = fn.emitValue(`fcmp uno double ${plus}, ${plus}`)
  const bits = fn.emitValue(`bitcast double ${plus} to i64`)
  return fn.emitValue(`select i1 ${nan}, i64 9221120237041090560, i64 ${bits}`)
}

/** SameValueZero on two keys of type `key`. */
const sameKeyOf = (emitter: Emitter, key: i32, a: string, b: string): string => {
  const fn = emitter.fn
  if (key === T_STRING) {
    return fn.emitValue(`call zeroext i1 ${emitter.useRuntime("nish_str_eq")}(i8* ${a}, i8* ${b})`)
  }
  if (isFloat(key)) {
    const ty = emitter.llvm(key)
    const equal = fn.emitValue(`fcmp oeq ${ty} ${a}, ${b}`)
    const aNaN = fn.emitValue(`fcmp uno ${ty} ${a}, ${a}`)
    const bNaN = fn.emitValue(`fcmp uno ${ty} ${b}, ${b}`)
    const both = fn.emitValue(`and i1 ${aNaN}, ${bNaN}`)
    return fn.emitValue(`or i1 ${equal}, ${both}`)
  }
  return fn.emitValue(`icmp eq ${emitter.llvm(key)} ${a}, ${b}`)
}

// ---- The library's code, in the module that uses it ------------------------------

/**
 * Every function of `library` that a function `emitter`'s module defines
 * reaches through calls, in `library`'s own order, less the intrinsics.
 * The call graph is the fixpoint's (`FunctionFacts.callees`), which lists every
 * user function a body calls by symbol, constructors and methods included.
 */
export const libraryReach = (emitter: Emitter, library: CheckedProgram): FunctionSig[] => {
  const facts: FactsTable = emitter.facts
  const bySymbol = new StringSet()
  for (const sig of library.functions) {
    if (sig.definedIn(library.source)) {
      bySymbol.add(sig.name)
    }
  }
  const reached = new StringSet()
  const pending: string[] = []
  for (const sig of emitter.program.functions) {
    if (sig.definedIn(emitter.program.source)) {
      noteCallees(facts, sig.name, bySymbol, reached, pending)
    }
  }
  let at = 0
  while (at < pending.length) {
    const name = pending[at]
    at = at + 1
    noteCallees(facts, name, bySymbol, reached, pending)
  }
  const out: FunctionSig[] = []
  for (const sig of library.functions) {
    if (reached.has(sig.name) && mapIntrinsicOf(sig) === MapCall.None) {
      out.push(sig)
    }
  }
  return out
}

/** Queue each library function `caller` calls that has not been reached yet. */
const noteCallees = (
  facts: FactsTable,
  caller: string,
  bySymbol: StringSet,
  reached: StringSet,
  pending: string[]
): void => {
  const callerFacts = facts.get(caller)
  if (callerFacts === null) {
    return
  }
  const callees = callerFacts.callees
  let i = 0
  while (i < callees.size()) {
    const callee = callees.at(i)
    if (bySymbol.has(callee) && reached.add(callee)) {
      pending.push(callee)
    }
    i = i + 1
  }
}

/**
 * Emit `sigs`, functions of `library`, into the emitter's module as `internal`
 * copies. The emitter reads the side tables of the program it is handed, so
 * the library's program is installed for the duration, and under `-g` each
 * copy's `DISubprogram` names `std/collections.ts`, the file its lines are in.
 */
export const emitLibraryCopies = (emitter: Emitter, library: CheckedProgram, sigs: FunctionSig[]): void => {
  if (sigs.length === 0) {
    return
  }
  const own = emitter.program
  emitter.program = library
  const debug = emitter.debug
  let savedFile = ""
  if (debug !== null) {
    savedFile = debug.file
    debug.program = library
    debug.source = library.source
    debug.file = debug.fileOf(library.source)
  }
  for (const sig of sigs) {
    const instance = sig.instance
    if (instance !== null) {
      library.enterInstance(instance)
    }
    emitter.module.addFunction(emitter.emitFunction(sig))
    if (instance !== null) {
      library.leaveInstance()
    }
  }
  if (debug !== null) {
    debug.program = own
    debug.source = own.source
    debug.file = savedFile
  }
  emitter.program = own
}

// ---- `m.get(k)` and `xs.find(f)`: a maybe, as two SSA values ---------------------

/**
 * A maybe as the emitter holds it: two SSA values, the probe's found bit and
 * the value. A `get` is its probe alone until the value is asked for
 * (`loadMaybeValue`), which is emitted only where the found bit is set, since
 * `valueAt` of an absent probe's index is not an entry; it keeps the map, the
 * packed answer and `valueAt` for that. A `const` bound to a `get` has read
 * its value already, under its own found test, and has no `read`; nor has a
 * `find`, whose template answers the element with the found bit.
 */
export class MaybeParts {
  found: string
  value: string
  receiver: string
  packed: string
  read: FunctionSig | null

  constructor(found: string, value: string, receiver: string, packed: string, read: FunctionSig | null) {
    this.found = found
    this.value = value
    this.receiver = receiver
    this.packed = packed
    this.read = read
  }
}

/**
 * The `valueAt` of the table whose `probe` a `get` was checked as a call of:
 * what reads the value the probe found. It is the one other function a `get`
 * calls, and the whole-program facts count it as a callee there
 * (`src/analysis/attributes.ts`), so it is copied into the module with `probe`.
 */
export const valueReaderOf = (probe: FunctionSig): FunctionSig | null => {
  const owner = probe.owner
  return owner?.method("valueAt") ?? null
}

/**
 * `xs.find(f)`: a call of its template, whose answer is read as a maybe with
 * no branch. An element held by reference comes back as a pointer, null for
 * "none", since the checker refuses an element that may itself be null. A
 * scalar comes back as a `Result`: two registers or one word where the ABI has
 * them (`passesResultByValue`), and otherwise the object, whose value slot is
 * there to load on either arm.
 */
const emitFind = (emitter: Emitter, call: Node): MaybeParts => {
  const fn = emitter.fn
  const answer = emitter.emitExpression(call)
  const table = emitter.table
  const elem = table.refOf(emitter.program.nodeTypes[call.id])
  const callee = emitter.program.nodeCallees[call.id]
  if (callee === null) {
    process.exit(internalErrorFor("emitter: a `find` with no template", emitter.opts.json))
  }
  if (table.isPointer(elem)) {
    const present = fn.emitValue(`icmp ne ${emitter.llvm(elem)} ${answer}, null`)
    return new MaybeParts(present, answer, "", "", null)
  }
  const type = callee.returnType
  const abi = callee.resultAbi(table)
  if (table.travelsAsArms(type, abi)) {
    const slot = table.resultByValue(type) ? "i32" : "i64"
    const arms = emitter.llvmAbi(type, abi)
    const ok = fn.emitValue(`extractvalue ${arms} ${answer}, 0`)
    const bits = fn.emitValue(`extractvalue ${arms} ${answer}, 1`)
    return new MaybeParts(ok, payloadOf(emitter, elem, bits, slot), "", "", null)
  }
  if (table.passesResultByValue(type, abi)) {
    const ok = fn.emitValue(`trunc i64 ${answer} to i1`)
    const high = fn.emitValue(`lshr i64 ${answer}, 32`)
    return new MaybeParts(ok, payloadOf(emitter, elem, high, "i64"), "", "", null)
  }
  declareResultTypes(emitter, type)
  const layout = resultLayout(table, type, emitter.pointerBytes())
  const ok = loadSlot(emitter, layout, answer, layout.okIndex, T_BOOL)
  const value = loadSlot(emitter, layout, answer, layout.valueIndex, elem)
  return new MaybeParts(ok, value, "", "", null)
}

/** The scalar of type `type` held in the low bits of `bits`, an integer of LLVM type `slot`. */
const payloadOf = (emitter: Emitter, type: i32, bits: string, slot: string): string => {
  const llvm = emitter.llvm(type)
  let to = llvm
  if (isFloat(type)) {
    to = llvm === "float" ? "i32" : "i64"
  }
  const low = to === slot ? bits : emitter.fn.emitValue(`trunc ${slot} ${bits} to ${to}`)
  return isFloat(type) ? emitter.fn.emitValue(`bitcast ${to} ${low} to ${llvm}`) : low
}

/**
 * Lower a maybe: `m.get(k)`, `xs.find(f)`, or a `const` bound to one, in
 * parentheses or not. A `get` is one call of the instance's `probe`, whose
 * packed answer is `>= 0` exactly when the key is there.
 */
const emitMaybe = (emitter: Emitter, maybe: Node): MaybeParts => {
  const expr = unwrapParens(maybe)
  const local = emitter.program.nodeLocals[expr.id]
  if (expr.kind === NodeKind.Ident && local !== null) {
    return emitter.maybeParts[maybeLocalIndex(emitter, local)]
  }
  // WP32 S5: the `get` of a fused update reads the update's probe.
  const fusion = emitter.program.fusion
  if (fusion.roleOf(expr.id) === FUSE_USE) {
    const probe = fusedProbeOf(emitter, fusion.partnerOf(expr.id))
    return new MaybeParts(
      probe.found,
      "",
      probe.receiver,
      probe.packed,
      tableMethod(emitter, probe.owner, "valueAt")
    )
  }
  if (isFindCall(expr)) {
    return emitFind(emitter, expr)
  }
  const probe = emitter.program.nodeCallees[expr.id]
  if (expr.kind !== NodeKind.Call || probe === null) {
    process.exit(
      internalErrorFor("emitter: a maybe that is neither `get`, `find` nor a `const`", emitter.opts.json)
    )
  }
  const receiver = emitter.emitExpression(expr.children[0].children[0])
  const key = emitter.emitExpression(expr.children[1].children[0])
  const parts = emitProbeCall(emitter, -1, probe, receiver, key)
  return new MaybeParts(parts.found, "", receiver, parts.packed, valueReaderOf(probe))
}

/**
 * The value of a maybe, emitted where its found bit is known to be set: a
 * `const`'s is already loaded, and a `get`'s is `valueAt` of the entry the
 * probe found, the index in the low half of its packed answer.
 */
const loadMaybeValue = (emitter: Emitter, parts: MaybeParts): string => {
  const read = parts.read
  if (read === null) {
    return parts.value
  }
  const fn = emitter.fn
  const index = fn.emitValue(`trunc i64 ${parts.packed} to i32`)
  return callValueAt(emitter, read, `${emitter.llvm(read.paramTypes[0])} ${parts.receiver}, i32 ${index}`)
}

/**
 * A call of `valueAt`, which answers `V`. A `V` that is a `Result` small
 * enough to pack comes back in a register, and is unpacked into the object
 * every other construct reads, as any other call's is (#233).
 */
const callValueAt = (emitter: Emitter, read: FunctionSig, operands: string): string => {
  const abi = read.resultAbi(emitter.table)
  const value = emitter.fn.emitValue(
    `call ${emitter.llvmAbi(read.returnType, abi)} @${read.name}(${operands}, ${noEntryOperand(emitter, read)})`
  )
  if (!emitter.table.passesResultByValue(read.returnType, abi)) {
    return value
  }
  return unpackReturnedResult(emitter, read.returnType, value, false, abi)
}

/**
 * The last operand of a `keyAt` or `valueAt` call: what it answers for an
 * index past the entries, `std/collections.ts`'s `none`. The compiler calls
 * either only at an index a probe or a walk just found, so it is never the
 * answer; it is the zero of its type, the same zero `emitMaybeLocal` gives the
 * edge where a `get` found nothing.
 */
export const noEntryOperand = (emitter: Emitter, read: FunctionSig): string => {
  const type = read.paramTypes[read.paramTypes.length - 1]
  return `${emitter.llvmAbi(type, read.resultAbi(emitter.table))} zeroinitializer`
}

/** A `V` handed to `setValueAt` or `insertAt` as parameter `index` of `sig`: a packable `Result` goes as its word. */
const valueOperand = (emitter: Emitter, sig: FunctionSig, index: i32, value: string): string => {
  const type = sig.paramTypes[index]
  const abi = sig.resultAbi(emitter.table)
  const passed = emitter.table.passesResultByValue(type, abi)
    ? packResultObject(emitter, type, value, abi)
    : value
  return `${emitter.llvmAbi(type, abi)} ${passed}`
}

/**
 * `const a = m.get(k)`: the probe, then `valueAt` on the found edge alone, and
 * a `phi` that is `V`'s zero where there was nothing to read. Nothing reads the
 * zero: the checker lets `a` be read as `V` only where a test proved it found.
 * The pair is remembered for `a`'s uses and is never stored: `a` is a `const`,
 * so each use sees the SSA values its declaration defined.
 */
export const emitMaybeLocal = (emitter: Emitter, local: Local, decl: Node): void => {
  let parts = emitMaybe(emitter, decl.children[2])
  if (parts.read !== null) {
    const fn = emitter.fn
    const entry = fn.currentBlock().label
    const found = fn.newBlock("get.found")
    const done = fn.newBlock("get.end")
    fn.emit(`br i1 ${parts.found}, label %${found.label}, label %${done.label}`)
    fn.placeBlock(found)
    const loaded = loadMaybeValue(emitter, parts)
    const foundEdge = fn.currentBlock().label
    fn.emit(`br label %${done.label}`)
    fn.placeBlock(done)
    const type = emitter.table.refOf(local.type)
    const value = fn.emitValue(
      `phi ${emitter.llvm(type)} [ ${loaded}, %${foundEdge} ], [ ${zeroOf(emitter, type)}, %${entry} ]`
    )
    parts = new MaybeParts(parts.found, value, "", "", null)
  }
  emitter.maybeLocals.push(local)
  emitter.maybeParts.push(parts)
  const debug = emitter.debug
  if (debug !== null) {
    // `-g`: the payload, which is what the variable reads as wherever a test
    // lets it be read; where it was not found, a debugger shows `V`'s zero.
    debug.describeValue(emitter.fn, local, emitter.table.refOf(local.type), parts.value, decl)
  }
}

/** Where `local`'s pair is in the emitter's list; a narrowed read of a maybe `const` is its value. */
export const maybeLocalIndex = (emitter: Emitter, local: Local): i32 => {
  let i = emitter.maybeLocals.length - 1
  while (i >= 0) {
    if (emitter.maybeLocals[i] === local) {
      return i
    }
    i = i - 1
  }
  process.exit(internalErrorFor(`emitter: no value for the maybe \`${local.name}\``, emitter.opts.json))
}

/** The constant zero of `type`, for the value of a maybe that was not found. */
const zeroOf = (emitter: Emitter, type: i32): string => {
  if (isFloat(type)) {
    return "0.000000e+00"
  }
  if (type === T_BOOL) {
    return "false"
  }
  if (emitter.table.isVector(type) || emitter.table.isMask(type) || emitter.table.fnRefWidth(type) > 0) {
    return "zeroinitializer"
  }
  // A `Result` is a pointer to its tagged box (#233).
  const stripped = emitter.table.stripNull(type)
  return emitter.table.isPointer(stripped) || emitter.table.isResult(stripped) ? "null" : "0"
}

/**
 * `a === undefined` / `a !== undefined`: the found bit, or its negation. A
 * `get` tested this way is its probe alone; the value is never read.
 */
export const emitUndefinedTest = (emitter: Emitter, expr: Node): string => {
  const operand = testsUndefined(emitter, expr.children[0]) ? expr.children[1] : expr.children[0]
  const parts = emitMaybe(emitter, operand)
  return expr.text === "!==" ? parts.found : emitter.fn.emitValue(`xor i1 ${parts.found}, true`)
}

/** Whether the `===` or `!==` `expr` tests a maybe against `undefined`. */
export const isUndefinedTest = (emitter: Emitter, expr: Node): boolean =>
  testsUndefined(emitter, expr.children[0]) || testsUndefined(emitter, expr.children[1])

/** The `undefined` side of a test, on which the checker records the maybe it is compared with. */
const testsUndefined = (emitter: Emitter, operand: Node): boolean =>
  isUndefined(operand) &&
  emitter.program.nodeLocals[operand.id] === null &&
  emitter.table.isMaybe(emitter.program.nodeTypes[operand.id])

/**
 * `a ?? d`. The default runs only where the value is missing, as JavaScript's
 * does, and for a nullable `V` where the value found is `null` as well. A
 * `get` reads its value only on the found edge, so it is a branch; a `const`'s
 * value is already loaded, so with a default that cannot have an effect it is
 * one `select`.
 */
export const emitCoalesce = (emitter: Emitter, expr: Node): string => {
  if (isOptionalChain(unwrapParens(expr.children[0]))) {
    return emitChainCoalesce(emitter, expr)
  }
  if (!coalescesMaybe(emitter.program, emitter.table, expr)) {
    // WP28 C1, `nullish`: a left operand that is never missing is the whole
    // value, and the default never runs, as in JavaScript; the checker warned.
    if (!emitter.table.isNullable(emitter.typeOf(expr.children[0]))) {
      return emitter.emitExpression(expr.children[0])
    }
    return emitNullableCoalesce(emitter, expr)
  }
  const fn = emitter.fn
  const type = intrinsicType(emitter.program, expr) // before an interface coercion, which `emitExpression` adds
  const ty = emitter.llvm(type)
  const nullable = emitter.table.isNullable(type)
  const parts = emitMaybe(emitter, expr.children[0])
  if (parts.read === null && isPlainOperand(emitter, expr.children[1])) {
    const fallback = emitter.emitExpression(expr.children[1])
    const present = nullable
      ? fn.emitValue(`and i1 ${parts.found}, ${isSet(emitter, type, parts.value)}`)
      : parts.found
    return fn.emitValue(`select i1 ${present}, ${ty} ${parts.value}, ${ty} ${fallback}`)
  }
  const found = fn.newBlock("nullish.value")
  const missing = fn.newBlock("nullish.default")
  const done = fn.newBlock("nullish.end")
  fn.emit(`br i1 ${parts.found}, label %${found.label}, label %${missing.label}`)
  fn.placeBlock(found)
  const value = loadMaybeValue(emitter, parts)
  const foundEdge = fn.currentBlock().label
  if (nullable) {
    fn.emit(`br i1 ${isSet(emitter, type, value)}, label %${done.label}, label %${missing.label}`)
  } else {
    fn.emit(`br label %${done.label}`)
  }
  fn.placeBlock(missing)
  const fallback = emitter.emitExpression(expr.children[1])
  const missingEdge = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi ${ty} [ ${value}, %${foundEdge} ], [ ${fallback}, %${missingEdge} ]`)
}

/**
 * `a ?? d`, where `a` is a `T | null`: `a` once, then `d` only where `a` is
 * `null`. With a default that cannot have an effect it is one `select`, as a
 * `const`'s maybe is; otherwise it is a branch to the default and a `phi`,
 * the blocks a `!== null` test written out by hand makes.
 */
const emitNullableCoalesce = (emitter: Emitter, expr: Node): string => {
  const fn = emitter.fn
  const type = intrinsicType(emitter.program, expr)
  const ty = emitter.llvm(type)
  const value = emitter.emitExpression(expr.children[0])
  const present = isSet(emitter, type, value)
  if (isPlainOperand(emitter, expr.children[1])) {
    const fallback = emitter.emitExpression(expr.children[1])
    return fn.emitValue(`select i1 ${present}, ${ty} ${value}, ${ty} ${fallback}`)
  }
  const valueEdge = fn.currentBlock().label
  const missing = fn.newBlock("nullish.default")
  const done = fn.newBlock("nullish.end")
  fn.emit(`br i1 ${present}, label %${done.label}, label %${missing.label}`)
  fn.placeBlock(missing)
  const fallback = emitter.emitExpression(expr.children[1])
  const missingEdge = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi ${ty} [ ${value}, %${valueEdge} ], [ ${fallback}, %${missingEdge} ]`)
}

/**
 * `a?.b?.c ?? d`: the chain's links in order, each `?.` link's receiver
 * tested for `null` the moment it is evaluated (`emitChainTest`) and branched
 * to `nullish.default`, which every test shares; the last link's value is
 * tested too when it is itself nullable. The blocks are the ones a
 * `!== null` test written out at each link makes, and the default runs only
 * where a link was `null`, as JavaScript's does.
 *
 * Each receiver is evaluated once, through `emitExpression`, which is where
 * the test is made. The count of tests is checked against the chain's `?.`
 * links, so a lowering that reached a receiver some other way stops the
 * compilation instead of reading through `null`.
 */
const emitChainCoalesce = (emitter: Emitter, expr: Node): string => {
  const fn = emitter.fn
  const chain = expr.children[0]
  const type = intrinsicType(emitter.program, expr)
  const ty = emitter.llvm(type)
  const missing = fn.newBlock("nullish.default")
  const done = fn.newBlock("nullish.end")
  emitter.chainDefaults.push(missing.label)
  emitter.chainTests.push(0)
  const value = emitter.emitExpression(chain)
  const tested = emitter.chainTests.pop()
  emitter.chainDefaults.pop()
  if (tested !== optionalLinks(unwrapParens(chain))) {
    process.exit(
      internalErrorFor("emitter: a `?.` link whose receiver was not tested for null", emitter.opts.json)
    )
  }
  if (emitter.table.isNullable(emitter.typeOf(chain))) {
    fn.emit(`br i1 ${isSet(emitter, type, value)}, label %${done.label}, label %${missing.label}`)
  } else {
    fn.emit(`br label %${done.label}`)
  }
  const valueEdge = fn.currentBlock().label
  fn.placeBlock(missing)
  const fallback = emitter.emitExpression(expr.children[1])
  const missingEdge = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi ${ty} [ ${value}, %${valueEdge} ], [ ${fallback}, %${missingEdge} ]`)
}

/**
 * WP28 C1, `optional-chaining`: a statement that is a `?.` chain, `a?.b.c()`.
 * Each `?.` link's receiver is tested the moment it is evaluated, as in a
 * `??` chain, and a `null` one branches to `chain.end`, past the rest of the
 * statement, which is what JavaScript skips. The value is discarded, so the
 * last link needs no test of its own, and the same count of tests guards the
 * lowering.
 */
export const emitChainStatement = (emitter: Emitter, chain: Node): void => {
  const fn = emitter.fn
  const end = fn.newBlock("chain.end")
  emitter.chainDefaults.push(end.label)
  emitter.chainTests.push(0)
  emitter.emitExpression(chain)
  const tested = emitter.chainTests.pop()
  emitter.chainDefaults.pop()
  if (tested !== optionalLinks(chain)) {
    process.exit(
      internalErrorFor("emitter: a `?.` link whose receiver was not tested for null", emitter.opts.json)
    )
  }
  fn.emit(`br label %${end.label}`)
  fn.placeBlock(end)
}

/**
 * How many `?.` links `chain` has, each of which tests its receiver once. A
 * call is one only where the checker rewrote a string method into it
 * (`checkCaseMethod`): Phase 0 refuses a `?.(` of the program's own.
 */
const optionalLinks = (chain: Node): i32 => {
  let count = 0
  let node = chain
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    if ((node.flags & FLAG_OPTIONAL) !== 0) {
      count = count + 1
    }
    node = chainReceiver(node)
  }
  return count
}

/**
 * The receiver of a `?.` link, just evaluated to `value`: where it is `null`,
 * branch to the default of the innermost chain being emitted, and go on in a
 * block where it is not. Called by `emitExpression` for every node Phase 0
 * marked (`nodeNullTests`).
 */
export const emitChainTest = (emitter: Emitter, receiver: Node, value: string): void => {
  const fn = emitter.fn
  const at = emitter.chainDefaults.length - 1
  if (at < 0 || emitter.chainTests.length !== emitter.chainDefaults.length) {
    process.exit(
      internalErrorFor("emitter: a `?.` receiver outside the `??` of its chain", emitter.opts.json)
    )
  }
  const ty = emitter.llvm(emitter.typeOf(receiver))
  const isNull = fn.emitValue(`icmp eq ${ty} ${value}, null`)
  const next = fn.newBlock("chain.next")
  fn.emit(`br i1 ${isNull}, label %${emitter.chainDefaults[at]}, label %${next.label}`)
  fn.placeBlock(next)
  emitter.chainTests[at] = emitter.chainTests[at] + 1
}

/**
 * Whether `value`, a found value of the nullable type `type`, is not the
 * stored `null` that `??` replaces too: the null pointer, or tag 0 of a
 * function reference, which names no function (WP51 stage 2).
 */
const isSet = (emitter: Emitter, type: i32, value: string): string => {
  if (emitter.table.isFnRef(emitter.table.stripNull(type))) {
    return emitter.fn.emitValue(`icmp ne i32 ${referenceTag(emitter, type, value)}, 0`)
  }
  return emitter.fn.emitValue(`icmp ne ${emitter.llvm(type)} ${value}, null`)
}

/** A literal, a local or a module constant: evaluating it has no effect, so it may be evaluated whether or not it is used. */
const isPlainOperand = (emitter: Emitter, expr: Node): boolean => {
  if (expr.kind === NodeKind.Ident) {
    return emitter.program.nodeLocals[expr.id] !== null || emitter.program.nodeConstants[expr.id] !== null
  }
  return (
    expr.kind === NodeKind.Number ||
    expr.kind === NodeKind.String ||
    expr.kind === NodeKind.True ||
    expr.kind === NodeKind.False ||
    expr.kind === NodeKind.Null
  )
}

// ---- `for (const k of m.keys())`: a walk ------------------------------------------

/**
 * A `for...of` over `m.keys()`, `m.values()`, a `Set` or its two iterators
 * (docs/wp32-map.md §6.2, §6.3), lowered to the table's four walk methods:
 *
 *     walkOpen(m)                   where the loop is entered: the count of live walks
 *     i = walkNext(m, 0)            the first live entry, or -1
 *   walk.cond:  i >= 0 ?
 *   walk.body:  x = keyAt(m, i)     (`valueAt` for `values()`), then the body
 *   walk.inc:   i = walkNext(m, i + 1)
 *   walk.end:   walkClose(m)
 *
 * `walkNext` reads the entry count on every call and skips a dead entry, and
 * no entry moves while the count is above zero, so each mutation of the table
 * during the walk has JavaScript's effect. `break` and the fall-through both
 * leave through `walk.end`; `continue` goes to `walk.inc` and stays inside;
 * a `return`, or an `orReturn()`, leaves every walk around it, and
 * `emitScopeExit` closes each (`emitWalkExits`). The receiver is evaluated
 * once, where the loop is entered, as JavaScript evaluates the iterable once.
 */
export const emitWalk = (emitter: Emitter, stmt: Node): void => {
  const decl = stmt.children[0].children[0].children[0]
  const local = emitter.program.nodeLocals[decl.id]
  if (local === null) {
    process.exit(internalErrorFor("emitter: a walk with no variable recorded", emitter.opts.json))
  }
  const read = emitter.program.nodeCallees[stmt.id]
  if (read === null) {
    process.exit(internalErrorFor("emitter: a walk with no reader recorded", emitter.opts.json))
  }
  const owner = read.owner
  if (owner === null) {
    process.exit(internalErrorFor("emitter: a walk reader outside its class", emitter.opts.json))
  }
  const open = owner.method("walkOpen")
  const next = owner.method("walkNext")
  const close = owner.method("walkClose")
  if (open === null || next === null || close === null) {
    process.exit(internalErrorFor("emitter: the global `Map` or `Set` has no walk", emitter.opts.json))
  }
  const fn = emitter.fn
  const elem = local.type
  const ty = emitter.llvm(elem)
  const condBlock = fn.newBlock("walk.cond")
  const bodyBlock = fn.newBlock("walk.body")
  const incBlock = fn.newBlock("walk.inc")
  const endBlock = fn.newBlock("walk.end")
  const slot = fn.emitAlloca(`${local.name}.addr`, ty, emitter.align(elem))
  emitter.setSlot(local, slot)
  const debug = emitter.debug
  if (debug !== null) {
    debug.declareLocal(fn, local, slot, decl) // `-g`
  }
  const idxSlot = fn.emitAlloca("walk.idx", "i32", emitter.align(T_I32))

  const iterable = unwrapParens(stmt.children[1])
  // `m.keys()` was checked as a call of `walkOpen`; any other iterable, a call
  // that answers a `Set` included, is the table itself.
  const recorded = emitter.program.nodeCallees[iterable.id]
  const isCall = iterable.kind === NodeKind.Call && recorded !== null && recorded === open
  const receiverExpr = isCall ? iterable.children[0].children[0] : iterable
  const receiver = `${emitter.llvm(open.paramTypes[0])} ${emitter.emitExpression(receiverExpr)}`
  fn.emit(`call void @${open.name}(${receiver})`)
  const first = fn.emitValue(`call i32 @${next.name}(${receiver}, i32 0)`)
  fn.emit(`store i32 ${first}, i32* ${idxSlot}${emitter.alignSuffix(T_I32)}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(condBlock)
  const at = fn.emitValue(`load i32, i32* ${idxSlot}${emitter.alignSuffix(T_I32)}`)
  const more = fn.emitValue(`icmp sge i32 ${at}, 0`)
  fn.emit(`br i1 ${more}, label %${bodyBlock.label}, label %${endBlock.label}`)

  fn.placeBlock(bodyBlock)
  const value = callValueAt(emitter, read, `${receiver}, i32 ${at}`)
  fn.emit(`store ${ty} ${value}, ${ty}* ${slot}${emitter.alignSuffix(elem)}`)
  const target = new LoopTarget(endBlock, incBlock)
  target.walkClose = `call void @${close.name}(${receiver})`
  emitter.loops.push(target)
  emitter.emitStatement(stmt.children[2])
  emitter.loops.pop()
  if (!fn.currentBlock().terminated()) {
    fn.emit(`br label %${incBlock.label}`)
  }

  fn.placeBlock(incBlock)
  const after = fn.emitValue(`add i32 ${at}, 1`) // `walk.cond`'s load dominates this block
  const found = fn.emitValue(`call i32 @${next.name}(${receiver}, i32 ${after})`)
  fn.emit(`store i32 ${found}, i32* ${idxSlot}${emitter.alignSuffix(T_I32)}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(endBlock)
  fn.emit(target.walkClose)
}

/**
 * The four methods a walk calls, given the reader its loop recorded: what
 * the whole-program facts count as its callees, so each is copied into the
 * module (`libraryReach`).
 */
export const walkMethodsOf = (read: FunctionSig): FunctionSig[] => {
  const out: FunctionSig[] = [read]
  for (const sig of methodsNamed(read.owner, ["walkOpen", "walkNext", "walkClose"])) {
    out.push(sig)
  }
  return out
}

/**
 * Close every walk a `return` leaves, innermost first: each enclosing loop
 * that is a walk decrements its table's count, so a compaction the walk
 * deferred can happen once it is over (docs/wp32-map.md §6.2). Every exit of
 * a function goes through `emitScopeExit`, which calls this.
 */
export const emitWalkExits = (emitter: Emitter): void => {
  for (let i = emitter.loops.length - 1; i >= 0; i--) {
    const close = emitter.loops[i].walkClose
    if (close.length > 0) {
      emitter.fn.emit(close)
    }
  }
}

// ---- Fused lookups, and `nish/map` ----------------------------------------------

/**
 * One probe a fused call made, kept for the write that goes through it: the
 * table and the key as lowered, the packed answer and its found bit, and the
 * table's class, whose `setValueAt` and `insertAt` the write calls. `id` is
 * the call that made it, which is what the write's recorded partner names.
 */
export class FusedProbe {
  id: i32
  receiver: string
  key: string
  packed: string
  found: string
  owner: StructInfo

  constructor(id: i32, receiver: string, key: string, packed: string, found: string, owner: StructInfo) {
    this.id = id
    this.receiver = receiver
    this.key = key
    this.packed = packed
    this.found = found
    this.owner = owner
  }
}

/** `name`, a method of the table class `owner`, which every instance of the global `Map` or `Set` has. */
const tableMethod = (emitter: Emitter, owner: StructInfo, name: string): FunctionSig => {
  const sig = owner.method(name)
  if (sig === null) {
    process.exit(
      internalErrorFor(`emitter: the global \`Map\` or \`Set\` has no \`${name}\``, emitter.opts.json)
    )
  }
  return sig
}

/** The probe the call `id` made earlier in this function; the checker only fuses a write its probe dominates. */
const fusedProbeOf = (emitter: Emitter, id: i32): FusedProbe => {
  for (let i = emitter.fusedProbes.length - 1; i >= 0; i--) {
    if (emitter.fusedProbes[i].id === id) {
      return emitter.fusedProbes[i]
    }
  }
  process.exit(internalErrorFor("emitter: a fused write before its probe", emitter.opts.json))
}

/**
 * A call the checker fused (`src/features/collections/fusion.ts`, docs/wp32-map.md §9.1), by its
 * role:
 *
 *     has, a guard's condition    probe(m, k), kept; the found bit
 *     has, inside an update       the update's found bit, and no call at all
 *     set, an update              probe(m, k), kept; then E; then the write below
 *     set, first under has        setValueAt(m, index, E)
 *     set or add, first under !has   insertAt(m, packed, k, E), or insertAt(m, packed, x)
 *
 * An update's write branches on its found bit, and a guarded write does not
 * need to: the guard already did. `insertAt` reuses the probe's hash and the
 * empty bucket it stopped at, which nothing between the two may have moved.
 * A `set` or `add` answers its receiver.
 */
export const emitFusedCall = (emitter: Emitter, call: Node): string => {
  const fusion = emitter.program.fusion
  const role = fusion.roleOf(call.id)
  const args = call.children[1].children
  if (role === FUSE_USE) {
    return fusedProbeOf(emitter, fusion.partnerOf(call.id)).found
  }
  if (role === FUSE_PROBE || role === FUSE_UPDATE) {
    const probe = emitFusedProbe(emitter, call)
    if (role === FUSE_PROBE) {
      return probe.found
    }
    emitFoundOrInsert(emitter, probe, emitter.emitExpression(args[1]))
    return probe.receiver
  }
  const probe = fusedProbeOf(emitter, fusion.partnerOf(call.id))
  if (role === FUSE_WRITE_FOUND) {
    emitSetValueAt(emitter, probe, emitter.emitExpression(args[1]))
  } else if (isMapOwner(probe.owner)) {
    emitInsertAt(emitter, probe, emitter.emitExpression(args[1]))
  } else {
    emitInsertAt(emitter, probe, "")
  }
  return probe.receiver
}

/** The one probe of a fused `has` or `set`, kept for its write: the receiver and key are evaluated once, here. */
const emitFusedProbe = (emitter: Emitter, call: Node): FusedProbe => {
  const recorded = emitter.program.nodeCallees[call.id]
  if (recorded === null) {
    process.exit(internalErrorFor("emitter: a fused call on no table", emitter.opts.json))
  }
  const receiver = emitter.emitExpression(call.children[0].children[0])
  const key = emitter.emitExpression(call.children[1].children[0])
  const kept = emitProbeCall(
    emitter,
    call.id,
    tableMethod(emitter, ownerOf(emitter, recorded), "probe"),
    receiver,
    key
  )
  emitter.fusedProbes.push(kept)
  return kept
}

/** The table class a method of the global `Map` or `Set` belongs to. */
const ownerOf = (emitter: Emitter, method: FunctionSig): StructInfo => {
  const owner = method.owner
  if (owner === null) {
    process.exit(internalErrorFor(`emitter: \`${method.name}\` is not a table's method`, emitter.opts.json))
  }
  return owner
}

/**
 * One call of a table's `probe` on `receiver` and `key`, already lowered, and
 * its found bit: the packed answer is `>= 0` exactly when the key is there.
 * Every lookup is this, fused or not; `id` is the call a fused write names.
 */
const emitProbeCall = (
  emitter: Emitter,
  id: i32,
  probe: FunctionSig,
  receiver: string,
  key: string
): FusedProbe => {
  const fn = emitter.fn
  const operands = `${emitter.llvm(probe.paramTypes[0])} ${receiver}, ${emitter.llvm(probe.paramTypes[1])} ${key}`
  const packed = fn.emitValue(`call i64 @${probe.name}(${operands})`)
  return new FusedProbe(
    id,
    receiver,
    key,
    packed,
    fn.emitValue(`icmp sge i64 ${packed}, 0`),
    ownerOf(emitter, probe)
  )
}

/** An update's write: `setValueAt` of the entry found, or `insertAt` the bucket the probe stopped at. */
const emitFoundOrInsert = (emitter: Emitter, probe: FusedProbe, value: string): void => {
  const fn = emitter.fn
  const found = fn.newBlock("set.found")
  const insert = fn.newBlock("set.insert")
  const done = fn.newBlock("set.end")
  fn.emit(`br i1 ${probe.found}, label %${found.label}, label %${insert.label}`)
  fn.placeBlock(found)
  emitSetValueAt(emitter, probe, value)
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(insert)
  emitInsertAt(emitter, probe, value)
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
}

/** `setValueAt(m, index, value)`, the index in the low half of a found probe's answer. */
const emitSetValueAt = (emitter: Emitter, probe: FusedProbe, value: string): void => {
  const write = tableMethod(emitter, probe.owner, "setValueAt")
  const index = emitter.fn.emitValue(`trunc i64 ${probe.packed} to i32`)
  const operands = `${emitter.llvm(write.paramTypes[0])} ${probe.receiver}, i32 ${index}, ${valueOperand(emitter, write, 2, value)}`
  emitter.fn.emit(`call void @${write.name}(${operands})`)
}

/** `insertAt(m, packed, key, value)` for a `Map`, and `insertAt(s, packed, key)` for a `Set` (`value` is `""`). */
const emitInsertAt = (emitter: Emitter, probe: FusedProbe, value: string): void => {
  const insert = tableMethod(emitter, probe.owner, "insertAt")
  const types = insert.paramTypes
  const operands = `${emitter.llvm(types[0])} ${probe.receiver}, i64 ${probe.packed}, ${emitter.llvm(types[2])} ${probe.key}`
  const stored = types.length > 3 ? `, ${valueOperand(emitter, insert, 3, value)}` : ""
  emitter.fn.emit(`call void @${insert.name}(${operands}${stored})`)
}

/**
 * `reserve(m, n)` and `getOrInsert(m, k, v)` from `nish/map`, lowered at the
 * call with their arguments already evaluated, in order (docs/wp32-map.md
 * §9.2). `reserve` is `reserveSlots(m, n)`. `getOrInsert` is one probe, then
 * `valueAt` where the key was found and `insertAt` of `v` where it was not:
 *
 *     packed = probe(m, k)
 *     br packed >= 0, get.found, get.insert
 *   get.found:   found = valueAt(m, index)
 *   get.insert:  insertAt(m, packed, k, v)
 *   get.end:     phi [found], [v]
 */
const emitMapRoute = (emitter: Emitter, sig: FunctionSig, values: string[]): string => {
  const owner = routeOwnerOf(emitter.table, sig)
  if (owner === null || values.length < 2) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not called on a \`Map\``, emitter.opts.json))
  }
  const fn = emitter.fn
  const table = `${emitter.llvm(sig.paramTypes[0])} ${values[0]}`
  if (mapIntrinsicOf(sig) === MapCall.Reserve) {
    const reserve = tableMethod(emitter, owner, "reserveSlots")
    fn.emit(`call void @${reserve.name}(${table}, ${emitter.llvm(reserve.paramTypes[1])} ${values[1]})`)
    return "void"
  }
  if (values.length !== 3) {
    process.exit(
      internalErrorFor("emitter: `getOrInsert` takes a table, a key and a value", emitter.opts.json)
    )
  }
  // A packable `Result` argument arrived as the call's word (or arms): made
  // the object again, it is what `insertAt` is handed and what the `phi` joins.
  let fallback = values[2]
  const abi = sig.resultAbi(emitter.table)
  if (emitter.table.passesResultByValue(sig.paramTypes[2], abi)) {
    fallback = unpackReturnedResult(emitter, sig.paramTypes[2], fallback, false, abi)
  }
  const kept = emitProbeCall(emitter, -1, tableMethod(emitter, owner, "probe"), values[0], values[1])
  const ty = emitter.llvm(sig.returnType)
  const found = fn.newBlock("get.found")
  const insert = fn.newBlock("get.insert")
  const done = fn.newBlock("get.end")
  fn.emit(`br i1 ${kept.found}, label %${found.label}, label %${insert.label}`)
  fn.placeBlock(found)
  const value = loadMaybeValue(
    emitter,
    new MaybeParts(kept.found, "", values[0], kept.packed, tableMethod(emitter, owner, "valueAt"))
  )
  const foundEdge = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(insert)
  emitInsertAt(emitter, kept, fallback)
  const insertEdge = fn.currentBlock().label
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi ${ty} [ ${value}, %${foundEdge} ], [ ${fallback}, %${insertEdge} ]`)
}

/**
 * The `Map` instance a `nish/map` call is on: its first parameter's class, as
 * `std/map.ts` itself resolved it when the call instantiated the template, so
 * it is found whether or not the calling module names `Map`.
 */
const routeOwnerOf = (table: TypeTable, sig: FunctionSig): StructInfo | null => {
  const instance = sig.instance
  if (instance === null || sig.paramTypes.length === 0 || !table.isStruct(sig.paramTypes[0])) {
    return null
  }
  const template = instance.template
  return template?.home.program.structByType(sig.paramTypes[0]) ?? null
}

/**
 * What a call the checker fused, or a `nish/map` call, calls instead of what
 * it was checked as: the table functions `emitFusedCall` and `emitMapRoute`
 * write calls of, for the whole-program facts to count as the caller's callees
 * and for `libraryReach` to copy. `null` for every other call, which calls what
 * it was checked as.
 */
export const fusedCalleesOf = (
  program: CheckedProgram,
  table: TypeTable,
  call: Node
): FunctionSig[] | null => {
  const sig = program.nodeCallees[call.id]
  if (sig === null) {
    return null
  }
  if (isMapRoute(sig)) {
    return routeCalleesOf(table, sig)
  }
  const role = program.fusion.roleOf(call.id)
  const owner = sig.owner
  if (role === FUSE_NONE || owner === null) {
    return null
  }
  if (role === FUSE_PROBE) {
    return methodsNamed(owner, ["probe"])
  }
  if (role === FUSE_USE) {
    // A `get` is a maybe, and reads its value only where it was found; a `has` reads nothing.
    const read: FunctionSig | null = table.isMaybe(program.nodeTypes[call.id]) ? valueReaderOf(sig) : null
    const out: FunctionSig[] = []
    if (read !== null) {
      out.push(read)
    }
    return out
  }
  if (role === FUSE_UPDATE) {
    return methodsNamed(owner, ["probe", "setValueAt", "insertAt"])
  }
  return methodsNamed(owner, [role === FUSE_WRITE_FOUND ? "setValueAt" : "insertAt"])
}

/** Whether `sig` is an instance of `nish/map`'s `reserve` or `getOrInsert`, lowered at every call. */
export const isMapRoute = (sig: FunctionSig): boolean => {
  const route = mapIntrinsicOf(sig)
  return route === MapCall.Reserve || route === MapCall.GetOrInsert
}

/** The table functions a call of the `nish/map` instance `sig` is lowered to (`emitMapRoute`). */
export const routeCalleesOf = (table: TypeTable, sig: FunctionSig): FunctionSig[] =>
  methodsNamed(
    routeOwnerOf(table, sig),
    mapIntrinsicOf(sig) === MapCall.Reserve ? ["reserveSlots"] : ["probe", "valueAt", "insertAt"]
  )

/** The methods of `owner` called `names`, those it has. */
const methodsNamed = (owner: StructInfo | null, names: string[]): FunctionSig[] => {
  const out: FunctionSig[] = []
  if (owner === null) {
    return out
  }
  for (const name of names) {
    const sig = owner.method(name)
    if (sig !== null) {
      out.push(sig)
    }
  }
  return out
}
