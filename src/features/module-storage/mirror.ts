/**
 * WP114 S7: what a page call copies of `std/gfx`'s large arrays
 * (`docs/wp59-wasm-arena-memory.md` §4.1).
 *
 * A two-memory build keeps module storage in memory 0 and shows the page a
 * mirror of it in memory 1, synced at the edges of a call. The large arrays of
 * `std/gfx` (`hulledIn`) have a hull, `@<symbol>.hull`: the bytes `[lo, hi)` of
 * one that this call has brought into memory 0, which are the only ones synced.
 * So a function touches such a storage before it uses it: `@nish_touch`
 * (`runtime/runtime-wasm.c`) copies in what the hull lacks and widens it. Every
 * other storage is copied whole at every call.
 *
 * **A function touches a storage at its entry**, whole, wherever it names one
 * except for its `.length`. The runtime refuses a page's call into a module that
 * is inside one, so the first touch of a call is the only one that copies and
 * the rest are one load and one compare. Nothing else has to touch: a reference
 * to a storage lives in the function that names it and in the calls that function
 * makes (`storage.ts`), and a hull never shrinks before the call ends.
 *
 * **A touch is a write.** It stores into the storage's bytes and its hull, so
 * a function that touches is not `readonly`, nor is any caller of one: LLVM could
 * otherwise carry an element across the host import that changes it
 * (`FactCollector.collectStorageTouch`, `src/analysis/attributes.ts`).
 *
 * **Two arrays are touched by element**, `touchesByElement`: gfx sizes its pass
 * recorder for the largest frame, and most frames fill a little of it.
 */
import { CheckedProgram, ConstInfo, elementStride } from "../../checker/program"
import { isGfxModule } from "../../checker/std-modules"
import { TypeTable } from "../../checker/types"
import { crossesPage, Emitter } from "../../codegen/emit"
import { unwrapParens } from "../../codegen/util"
import { Options } from "../../driver/options"
import { Node, NodeKind } from "../../syntax/nodes"

/** An element's size in bytes, read in the module that declares the storage: only there is its class sure to be known. */
const storageStride = (program: CheckedProgram, table: TypeTable, info: ConstInfo): i32 =>
  elementStride(info.scope ?? program, table, info.storageElem)

/** The storage's size in bytes. */
const storageBytes = (program: CheckedProgram, table: TypeTable, info: ConstInfo): i64 =>
  info.intValue * toI64(storageStride(program, table, info))

/**
 * The part of `std/gfx` that declares the hulled storage `name`, or "" when no
 * storage of that name has a hull.
 *
 * **Every hull is a line here.** A touch costs about a nanosecond each time a
 * function runs, so a small function called for every element of an array can
 * cost more in touches than copying the array does. These are the arrays
 * `std/gfx` records a frame in, for the runner to read: its functions index them
 * at most once a sprite or a command, beside work that outweighs the touch. A
 * program's own array has none whatever its size, and neither has an array of
 * `std/gfx` a program has a reason to index: the framebuffer, mesh instances,
 * texels and sound samples (`docs/wp59-wasm-arena-memory.md` §4.1).
 */
const hulledIn = (name: string): string => {
  if (name === "GFX_INSTANCES" || name === "GFX_RUNS" || name === "GFX_STAGE") {
    return "sprite"
  }
  if (name === "GFX_PASS_COMMANDS" || name === "GFX_PASS_UNIFORMS") {
    return "pass"
  }
  return name === "GFX_PASS_SHADER_BYTES" || name === "GFX_PASS_WRITES" ? "pass" : ""
}

/**
 * Whether storage `info` has a hull, so a use of it needs a touch. The name is
 * matched with the module that declares it, so an array of that name in another
 * program has none.
 */
export const hasHull = (opts: Options, info: ConstInfo): boolean => {
  if (!info.storage || !crossesPage(opts)) {
    return false
  }
  const part = hulledIn(info.name)
  const home = info.scope
  return part.length > 0 && home !== null && isGfxModule(part, home.packageName, home.source.path)
}

/**
 * Whether an element of the hulled storage `info` is touched where it is used,
 * not the whole storage at the function's entry. Only an indexed read or write
 * is by element: any other use still touches the whole.
 */
const touchesByElement = (info: ConstInfo): boolean =>
  info.name === "GFX_PASS_COMMANDS" || info.name === "GFX_PASS_UNIFORMS"

/**
 * WP59 S2: a two-memory build mirrors each block a page reads at the same
 * offset of memory 1 (`docs/wp59-wasm-arena-memory.md` §5.3). `scripts/build.sh`
 * needs its size in bytes, which the `[N x %struct.P]` spelling does not say,
 * and its hull when it has one, empty until a call touches it. A comment
 * carries both: code generation drops it.
 */
export const declareMirror = (emitter: Emitter, info: ConstInfo): void => {
  if (info.root || !crossesPage(emitter.opts)) {
    return
  }
  const symbol = info.storageSymbol
  const bytes = storageBytes(emitter.program, emitter.table, info)
  let hull = ""
  if (hasHull(emitter.opts, info)) {
    emitter.declareGlobal(`@${symbol}.hull = global [2 x i32] zeroinitializer, align 8`)
    hull = ` ${symbol}.hull`
  }
  emitter.declareGlobal(`; nish.mirror ${symbol}.data ${bytes}${hull}`)
}

/**
 * The end of a touch of `info`, from inside its `copy` block: copies `[from, to)`
 * in, declaring what that calls and names. The data's address is loaded from the
 * storage's header, which is what an importing module already declares, and LLVM
 * folds the load where it can see the header.
 */
const copyIn = (emitter: Emitter, info: ConstInfo, from: string, to: string): string => {
  const symbol = info.storageSymbol
  emitter.declare("declare void @nish_touch(i32*, i8*, i32, i32, i32)")
  if (info.origin !== emitter.program.source) {
    emitter.declareGlobal(`@${symbol}.hull = external global [2 x i32], align 8`)
  }
  const bytes = storageBytes(emitter.program, emitter.table, info)
  const hull = `i32* getelementptr inbounds ([2 x i32], [2 x i32]* @${symbol}.hull, i32 0, i32 0)`
  return `  %data = load i8*, i8** getelementptr inbounds (%struct.nish_array, %struct.nish_array* @${symbol}, i32 0, i32 2), align 8
  call void @nish_touch(${hull}, i8* %data, i32 ${bytes}, i32 ${from}, i32 ${to})
  br label %done

done:
  ret void
}`
}

/**
 * Touches the whole of storage `info` at the entry of the function being
 * emitted, once however often it is named. The hull is read as one `i64`, `lo`
 * in its low half, so a storage already in costs one load and one compare.
 */
export const touchStorage = (emitter: Emitter, info: ConstInfo): void => {
  if (!hasHull(emitter.opts, info)) {
    return
  }
  const name = `nish.touch.${info.storageSymbol}`
  const bytes = storageBytes(emitter.program, emitter.table, info)
  emitter.module.addRawDefinition(`define internal void @${name}() alwaysinline nounwind willreturn {
entry:
  %held = load i64, i64* bitcast ([2 x i32]* @${info.storageSymbol}.hull to i64*), align 8
  %in = icmp eq i64 %held, ${bytes * 4294967296}
  br i1 %in, label %done, label %copy

copy:
${copyIn(emitter, info, "0", `${bytes}`)}`)
  emitter.fn.addEntryTouch(`call void @${name}()`)
}

/**
 * Touches element `idx`, an in-range `i64`, of storage `info`, or does nothing
 * for `null`: `elementTouched` says which it is. It stands after the bounds
 * check, which is what keeps a hull inside its storage. Its one test holds for
 * the whole element because both edges of a hull are multiples of its size:
 * the two arrays hold numbers, whose sizes divide 4 KiB.
 */
export const touchElement = (emitter: Emitter, info: ConstInfo | null, idx: string): void => {
  if (info === null) {
    return
  }
  const name = `nish.touch.at.${info.storageSymbol}`
  const stride = storageStride(emitter.program, emitter.table, info)
  const hull = `@${info.storageSymbol}.hull, i32 0`
  emitter.module.addRawDefinition(`define internal void @${name}(i64 %i) alwaysinline nounwind willreturn {
entry:
  %n = trunc i64 %i to i32
  %at = mul i32 %n, ${stride}
  %lo = load i32, i32* getelementptr inbounds ([2 x i32], [2 x i32]* ${hull}, i32 0), align 8
  %hi = load i32, i32* getelementptr inbounds ([2 x i32], [2 x i32]* ${hull}, i32 1), align 4
  %from = sub i32 %at, %lo
  %held = sub i32 %hi, %lo
  %in = icmp ult i32 %from, %held
  br i1 %in, label %done, label %copy

copy:
  %end = add i32 %at, ${stride}
${copyIn(emitter, info, "%at", "%end")}`)
  emitter.fn.emit(`call void @${name}(i64 ${idx})`)
}

/** The storage `receiver` names when an index into it is touched by element, or `null`. */
export const elementTouched = (emitter: Emitter, receiver: Node): ConstInfo | null => {
  const info = storageNamed(emitter, receiver)
  return info !== null && touchesByElement(info) && hasHull(emitter.opts, info) ? info : null
}

/** The module storage `expr` names, or `null`. */
export const storageNamed = (emitter: Emitter, expr: Node): ConstInfo | null => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return null
  }
  const constant = emitter.program.nodeConstants[e.id]
  return constant !== null && constant.storage ? constant : null
}
