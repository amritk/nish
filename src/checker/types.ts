// The type model for stage1 (docs/wp14-selfhost.md, milestone S3),
// ported from stage0's `src/types.ts`.
//
// **A type is an `i32`.** stage0's `src/` writes a `StaticType` as a discriminated
// union of objects and compares them with a recursive `sameType`; here every
// type is *interned* into a `TypeTable` and named by its index, so two types
// are equal exactly when their ids are `===`. Three things fall out of that
// and all of them are why it is worth the table:
//
//   - The checker's hottest question — "are these the same type?" — is one
//     integer compare instead of a recursive walk, and it cannot answer
//     "different" for two spellings of one type.
//   - A type fits in the `i32` a `StringMap` stores, so a scope maps a name to
//     a type without a second table.
//   - `T[]` and `T[][]` cost one entry each, not one per mention. stage0's `src/`
//     allocates a fresh `{ kind: "array", elem }` at every annotation.
//
// It is the same model, not a smaller one: the scalar ids below are the union
// members of stage0's `src/types.ts` in order, and `tests/self/types_oracle.js` checks
// this file against that one over every type either can build.

import { internalErrorFor } from "../support/ice"
import { StringMap } from "../support/map"

// The scalar types, which are their own kind and have fixed ids so that a
// module can name them without asking the table.
export const T_ERROR: i32 = 0 // D1's sentinel: a type that failed to check
export const T_I32: i32 = 1
export const T_I64: i32 = 2
export const T_I8: i32 = 3
export const T_I16: i32 = 4
export const T_U8: i32 = 5
export const T_U16: i32 = 6
export const T_U32: i32 = 7
export const T_U64: i32 = 8
export const T_F32: i32 = 9
export const T_F64: i32 = 10
export const T_BOOL: i32 = 11
export const T_STRING: i32 = 12
export const T_VOID: i32 = 13
/**
 * `CPtr` (WP27 S2): an address a C function handed back, and nothing else.
 *
 * It is a scalar id rather than a kind because it has no parts — no element, no
 * inner type, no name to intern — and it sits at the end of the fixed block
 * because that is where a new one goes; `T_FIRST_DERIVED` and the `K_*` kinds
 * below moved up by one with it, which is why they are named constants.
 *
 * The compiler knows its width and nothing else. It is not arena memory, not a
 * `%struct`, not a `nish_str`, so nothing that reasons about memory this
 * compiler laid out may look at it: `isPointerParam` in `src/analysis/attributes.ts` is
 * an allow-list for exactly that reason.
 */
export const T_CPTR: i32 = 14
/**
 * How a program spells the foreign pointer.
 *
 * PascalCase, unlike every other type the language has, and that is the point:
 * `i32` and `string` are this language's types and `CPtr` is not — it is C's,
 * borrowed for the length of a call. The `C` is the reminder that its lifetime
 * belongs to whoever allocated it.
 *
 * The name is answered before any declared name is consulted, exactly as `i32`
 * and `Int32Array` are, so `builtinTypeName` refuses `type CPtr = ...` outright.
 */
export const CPTR_NAME: string = "CPtr"
/**
 * WP99 S25: `CAddress`, the type of a `declare const` whose C variable is an
 * array. It is a spelling and not a type of the table: the name it declares
 * reads as a `CPtr`, the array's address, so nothing else may be of it.
 */
export const CADDRESS_NAME: string = "CAddress"
/** The first id a `TypeTable` hands out; everything below is fixed. */
const T_FIRST_DERIVED: i32 = 15

/**
 * A type that crosses the C boundary as exactly one machine value (WP27 S1) —
 * no pointer, no length word, no layout this compiler had to agree with anyone
 * about. `T_ERROR` passes so a signature that already failed to resolve reports
 * once rather than twice.
 *
 * Deliberately not `interop-abi`'s scalar set, which leaves `i64` and `u64` out:
 * the C ABI spells both (`int64_t`, `uint64_t`), so excluding them would refuse
 * a signature the compiler can already write into a header.
 */
/**
 * A type a `declare function` may name (WP27 S2): a scalar, or the foreign
 * pointer in either the plain or the nullable spelling.
 *
 * `isForeignScalar` stays its own predicate rather than being folded in here.
 * It answers "does this cross as one machine value with nothing for the escape
 * analysis to be wrong about", which is the question S1 was sound by, and it is
 * still the question the parameter rule asks after this one lets `CPtr`
 * through. A nullable `CPtr` is a legal return type and, since WP27 S3.3, a
 * legal parameter whose argument is the literal `null` or a narrowed pointer;
 * `refuseForeignNullable` in `expressions.ts` holds the argument to that.
 */
export const isForeignType = (table: TypeTable, t: i32): boolean =>
  isForeignScalar(t) || table.stripNull(t) === T_CPTR

/**
 * A buffer a `declare function` takes (WP53 B1.1, WP89 S2): an array of `u8`,
 * `u16`, `u32`, `i32` or `f32`, readonly or not, which C sees as a pointer to
 * its elements and whose length is held to the count after it
 * (`docs/wp53-ffi-buffers-handles.md` §3a). Those five elements have one size
 * and alignment on every target Nish builds for; `f64` and `i64` are refused,
 * since i386's C aligns them to 4 inside a struct a buffer could be cast to.
 * It is kept out of `isForeignType` because it is not one value with nothing
 * to be wrong about: it is valid only in a run that a count closes, which is a
 * rule about the parameter list rather than about one type.
 */
export const isForeignBuffer = (table: TypeTable, t: i32): boolean => {
  if (t < 0 || table.kindOf(t) !== K_ARRAY) {
    return false
  }
  const e = table.refOf(t)
  return e === T_U8 || e === T_U16 || e === T_U32 || e === T_I32 || e === T_F32
}

/**
 * A buffer window a host function takes (WP50 S3, `docs/wp50-wasm-host.md`
 * §5.3): an array of `u8`, `u16`, `u32`, `i32`, `f32` or `f64`, readonly or
 * not, which the page reads through the loader's whole-memory view of its
 * element from `at` for `n` elements. It crosses as its data pointer, and the
 * two `u32` after it are held to its length (`hostSignatureProblems`).
 */
export const isHostWindow = (table: TypeTable, t: i32): boolean => {
  if (t < 0 || table.kindOf(t) !== K_ARRAY) {
    return false
  }
  const e = table.refOf(t)
  return e === T_U8 || e === T_U16 || e === T_U32 || e === T_I32 || e === T_F32 || e === T_F64
}

/**
 * A type a host function's signature carries (WP50 S2): a scalar, a ranged
 * integer or an enum, each one wasm value, and a `HostHandle`, an `i32`.
 * `void` passes, as a result; a parameter is refused it by its caller.
 */
export const isHostType = (table: TypeTable, t: i32): boolean =>
  isForeignScalar(t) || table.isRanged(t) || table.isEnum(t) || table.isHostHandle(t)

const isForeignScalar = (t: i32): boolean =>
  t === T_ERROR ||
  t === T_I32 ||
  t === T_I64 ||
  t === T_I8 ||
  t === T_I16 ||
  t === T_U8 ||
  t === T_U16 ||
  t === T_U32 ||
  t === T_U64 ||
  t === T_F32 ||
  t === T_F64 ||
  t === T_BOOL ||
  t === T_VOID

// The kinds of the types that are not scalars. `kindOf` answers one of these
// or the scalar id itself, so a `switch` over a kind is exhaustive.
export const K_ARRAY: i32 = 15
export const K_STRUCT: i32 = 16
export const K_NULLABLE: i32 = 17
/** `Result<T, E>` (WP16): a pointer to a monomorphised two-arm struct. */
export const K_RESULT: i32 = 18
/**
 * A numeric `enum` (WP23): a distinct type whose representation is `i32`.
 * `names[type]` is the declared name, which is its identity, exactly as a
 * struct's is — and `isInteger` is deliberately false for it, so arithmetic on
 * a discriminant is refused where arithmetic on an `i32` is not.
 */
export const K_ENUM: i32 = 19
/**
 * `V | undefined` (WP32, docs/wp32-map.md §3.2): what `Map.get` answers, a
 * *maybe*. It is not `T | null`: a maybe covers every `V`, scalars included,
 * so it is a found bit beside a payload rather than a pointer compared with
 * `null`, and the pair is two SSA values that never reach memory. `refs[type]`
 * is `V`. It exists only where a `get` result is bound, defaulted or tested,
 * so nothing asks for its layout: `llvmType` answers `V`'s, which is the type
 * of the payload half.
 */
const K_MAYBE: i32 = 20
/**
 * `integer<Lo, Hi>` (WP31, docs/wp31-ranged-integers.md §4): an `i32` the
 * compiler knows lies in `[Lo, Hi]`. `refs[type]` is `Lo` and `errs[type]` is
 * `Hi`, both as the values they denote, so `integer<0, 0xFF>` and
 * `integer<0, 255>` are one id. It is `i32` in IR, in memory and at the ABI;
 * the range is the checker's, and every write into one is checked.
 */
const K_RANGED: i32 = 21
/**
 * An enum member type, `Kind.Array`: the one value of the enum `refs[type]`
 * whose integer is `errs[type]`, spelled `names[type]`. It is keyed by the
 * value, as `tsc` keys an enum literal type, so two members of one value are
 * one type. In IR, in memory and at the ABI it is the enum, which is an
 * `i32`; what it adds is the checker's: a slot of this type holds that member
 * and nothing else, and a read of one is its enum everywhere a value is
 * computed with (`baseOf`).
 */
const K_ENUM_MEMBER: i32 = 22
/** The member values `TypeTable.enumMemberOf` keeps a table for, from 0; others are interned by key. */
const MEMBER_TABLE_LIMIT: i32 = 4096
/**
 * A discriminated union, `A | B` (docs/LANGUAGE.md, "Discriminated unions"):
 * a pointer to one of its variants, each a class or an interface whose first
 * field is the tag. `refs[type]` indexes `unions`, the variant ids in
 * ascending order, which is the type's identity; `errs[type]` is the tag's
 * enum and `names[type]` the tag field's name. Every union is one LLVM type,
 * `%union.tagged*`, whose one field is the `i32` every variant keeps at
 * offset 0, so a union converts to a wider one for nothing and a variant
 * enters one with a `bitcast`.
 */
const K_UNION: i32 = 23
/**
 * A 128-bit vector from `nish:simd` (WP38 S3): `refs[type]` is the lane type,
 * one of `u8`, `u16`, `i32`, `u32`, `f32` and `f64`, and the lane count is
 * sixteen bytes over the lane's width, so the six vectors are six ids with no
 * name of their own. It is a value, as an `f64` is: an LLVM `<N x T>` in a
 * register, sixteen bytes in memory and sixteen-byte aligned there.
 */
const K_VECTOR: i32 = 24
/**
 * A region handle from `nish:region`, `Region<T>` (docs/LANGUAGE.md,
 * "Regions"): `refs[type]` is the root's type. It is a value, an `i64` the
 * runtime issued, and never a pointer, so a handle stored anywhere keeps
 * nothing in the region alive and points at nothing a `free` could leave
 * dangling.
 */
const K_REGION: i32 = 25
/**
 * A lane mask from `nish:simd` (WP38 S3): what a lane-wise compare answers,
 * one truth per lane of the vectors it compared. `refs[type]` is the unsigned
 * integer as wide as one lane (`u8`, `u16`, `u32` or `u64`), so `laneCount`
 * reads it as it reads a vector, and the four masks are four ids. It lowers to
 * `<N x i1>`, which has no layout a C compiler, the arena or Node agree on, so
 * a mask is a value only: a local, a parameter or a return of a function this
 * module keeps, and never a field, an element, a type argument or an export
 * (`rejectStoredMask` in `src/features/simd/simd.ts`).
 */
const K_MASK: i32 = 26
/**
 * A `HostHandle<"kind">` (WP50 S2, `docs/wp50-wasm-host.md` §4): an `i32` the
 * page's TypeScript gave out, naming something only the page holds. `names`
 * is the kind, so `HostHandle<"canvas">` and `HostHandle<"socket">` are two
 * ids and neither is assignable to the other or to a number. It is a value
 * the program stores and compares and hands back, never one it computes with.
 */
const K_HOST_HANDLE: i32 = 27
/**
 * A function reference (WP51 S1, `docs/wp51-function-references.md` §2): a
 * `(a: A, b: B) => R` written outside a parameter of a top-level function. It
 * is an `i32` tag naming one capture-free top-level function of that
 * signature, numbered from 1 in declaration order; 0 is kept for stage 2's
 * `null`. `refs[type]` indexes `fnRefParams`, the parameter types, and
 * `errs[type]` is the return type. It is interned by its signature, so two
 * spellings of one signature are one type and assignable both ways.
 */
const K_FNREF: i32 = 28
/**
 * WP60 S2: `Dyn<I>`, an instance of any class that declares `implements I`,
 * carried with the tag of its class. `refs[type]` is the interface's struct
 * type. Its value is `{ i32, %struct.I* }`: the tag a dispatcher switches on,
 * numbered from 1 in the order the program's conversions name the classes
 * (`dynMembersOf`), and the object.
 */
const K_DYN: i32 = 29

// What the checker has proved about a `Result` at one use site. The state is
// part of the *id* because narrowing maps a variable to a type, and it is
// ignored by `assignable` and `typeName` because the LLVM value is the same
// pointer whatever has been proved about it.
export const R_UNKNOWN: i32 = 0
export const R_OK: i32 = 1
export const R_ERR: i32 = 2

/** WP17: bit position of the payload in the packed `Result` word; the tag owns the low half. */
export const RESULT_PAYLOAD_SHIFT: i32 = 32

/**
 * The ABI every function no host calls uses for a packable `Result`: the
 * discriminant and one slot per arm rather than one packed word. The dead
 * arm's slot is `undef`, which is what keeps it out of the live arm's
 * arithmetic, and neither side spends the shifts and masks of the word
 * (`docs/wp17-result-abi.md`, "The module ABI takes the arms too").
 */
export const RESULT_ARMS: string = "{ i1, i32, i32 }"

/**
 * The slot of an arm whose payload is a pointer, in a `Result` with exactly one
 * such arm (`TypeTable.resultOnePointer`). The slot stays a pointer, never an
 * integer, so what the optimiser knows about where it points survives the call.
 */
export const RESULT_POINTER_SLOT: string = "i8*"

/**
 * Who may call a function, as the `Result` ABI reads it (`TypeTable.resultAbi`).
 * Only this module's own functions call an `ABI_PRIVATE` one.
 */
export const ABI_PRIVATE: i32 = 0
/** Other modules of this program call it too, all of them Nish: a by-value `Result` takes its arms, as for `ABI_PRIVATE`. */
const ABI_MODULE: i32 = 1
/**
 * A host may call it: a `--no-strict-exports` build, or an export of a build
 * that describes its exports to a host (a sidecar, or a wasm module). A
 * packable `Result` is the packed word there and a wide one keeps its arena
 * pointer, which is what the header says.
 */
export const ABI_HOST: i32 = 2

/**
 * The one type every discriminated union is: a pointer to the `i32` tag every
 * variant keeps first (`structTypeDeclarations` declares it).
 */
export const UNION_TYPE: string = "%union.tagged*"

/** The one header type every array shares; `ARRAY_TYPE` in stage0's `src/codegen/runtime.ts`. */
export const ARRAY_STRUCT: string = "%struct.nish_array"

/**
 * IEEE-754 types. Every float lowering is the same instruction at both
 * widths; only the LLVM type name and the constant encoding differ.
 */
export const isFloat = (type: i32): boolean => type === T_F32 || type === T_F64

/** `i8` and `i16`: checked like `i32`, and sign-extended wherever they widen. */
export const isNarrowSigned = (type: i32): boolean => type === T_I8 || type === T_I16

/** Unsigned integers: the predicate that picks `udiv`, `icmp ult`, `lshr`, `zext`, `uitofp`. */
export const isUnsigned = (type: i32): boolean =>
  type === T_U8 || type === T_U16 || type === T_U32 || type === T_U64

/** Width in bits of an integer type; 0 for everything else, which is also the membership test. */
export const intBits = (type: i32): i32 => {
  switch (type) {
    case T_I8:
      return 8
    case T_I16:
      return 16
    case T_U8:
      return 8
    case T_U16:
      return 16
    case T_I32:
      return 32
    case T_U32:
      return 32
    case T_I64:
      return 64
    case T_U64:
      return 64
    default:
      return 0
  }
}

export const isInteger = (type: i32): boolean => intBits(type) > 0

export const isNumeric = (type: i32): boolean => isInteger(type) || isFloat(type)

/** The closed interval a declaration allows, `lo <= v <= hi` (`TypeTable.declaredRange`). */
export class DeclaredRange {
  lo: i64
  hi: i64

  constructor(lo: i64, hi: i64) {
    this.lo = lo
    this.hi = hi
  }
}

/**
 * The alignment a memory access may claim for a value laid out at `align`:
 * at most 8, the arena's (`nish_alloc_struct`). Only a `nish:simd` vector
 * lays out wider, at 16, and only it is ever lowered by this.
 */
export const accessAlign = (align: i32): i32 => (align > 8 ? 8 : align)

/**
 * Every type in one program, interned.
 *
 * The parallel arrays are indexed by type id: `kinds[t]` is the kind, `refs`
 * is the element type of an array and the inner type of a nullable, and
 * `names` is a struct's symbol, its identity and its spelling in the IR
 * (WP57 S3a; equal to its source name until S3d qualifies a clashing private
 * one). The scalars occupy 0..11 and are filled in
 * by the constructor so that `T_I32` and friends are usable before anything
 * has been interned.
 */
export class TypeTable {
  kinds: i32[]
  refs: i32[]
  names: string[]
  /** The error arm of a `Result`; -1 for every other kind. */
  errs: i32[]
  /** The proof carried by a `Result` id; `R_UNKNOWN` for every other kind. */
  states: i32[]
  /**
   * `true` for the `readonly T[]` spelling of an array id, `false` for every
   * other id. It is a flag beside the kind rather than a kind of its own so
   * that every site asking `kindOf(t) === K_ARRAY` — the length, the element,
   * `for...of`, the layout, the emitter — keeps working unchanged, and only
   * the three that write have to ask the extra question.
   */
  readonlys: boolean[]
  /**
   * The source spelling of a struct (its source name, or `Box<i32>` for the
   * instantiation `Box$i32`, WP18 §6.7) or of a second enum of one name
   * (`Kind` for `Kind.2`), or empty. Read only by `typeName`; symbols keep the
   * name. Every declared struct has one (WP57 S3a), so `typeName` prints what
   * the user wrote once a struct's symbol differs from it.
   */
  displays: string[]
  /** The source name of a struct (`sourceNameOf`), or empty when it is `names`. */
  sources: string[]
  /**
   * The module that declares a struct whose name another module also declares
   * (WP57 S3d), an instantiation's template included, or empty.
   */
  homes: string[]
  /** An instantiated struct's type arguments, or `noArgs`. */
  structArgs: i32[][]
  /** The one empty list of every type that is no instantiated struct. */
  noArgs: i32[]
  /**
   * The module being checked, or empty between modules. `typeName` adds a
   * clashing struct's module to its name for every reader but that module:
   * `expected Shape (b.ts), got Shape`.
   */
  viewer: string
  /**
   * WP66 S3: whether a struct id names an opaque `declare class`, one with no
   * members, which C hands out and takes back. It is a flag beside the kind,
   * as `readonlys` is, so the checker keeps every struct rule it already has
   * for a layout class, and only `llvmType` asks: the value is a C pointer, so
   * it lowers as `CPtr` does, to `i8*`.
   */
  opaques: boolean[]
  /**
   * Per struct id: whether it is a handle class (WP89 S5a). A flag on the
   * shared table, as `opaques` is, because a module lays out a field typed by
   * a handle class it imports before its import binds that class.
   */
  handles: boolean[]
  /** The interning index: a key built by `derivedKey` -> the id it names. */
  index: StringMap
  /**
   * `enumMemberOf`'s answers without the interning key: `memberEnums[i]` is
   * an enum and `memberTables[i]` its member ids plus one by value, for the
   * values from 0 below `MEMBER_TABLE_LIMIT`; 0 is not asked yet.
   */
  memberEnums: i32[]
  memberTables: i32[][]
  /**
   * Every string enum, and `stringEnumTexts[i]` the strings of `stringEnums[i]`'s
   * members by ordinal: the table `String(r)` loads from and typed JSON matches
   * against, kept here because a value reaches a module that never named its enum.
   */
  stringEnums: i32[]
  stringEnumTexts: string[][]
  /** The member names of `stringEnums[i]`, by ordinal, for a refusal that names one. */
  stringEnumNames: string[][]
  /** `WaitOutcome` of `std/async.ts`, the type of a bounded wait's answer, or `T_ERROR` while no module of the program declares it. */
  waitOutcome: i32
  /** The enum `enumMemberOf` last looked up and its `memberTables` index: runs ask for one enum. */
  lastMemberEnum: i32
  lastMemberAt: i32
  /**
   * `nish:secret`: the struct id of every `Secret<T>` instance -> the id of
   * its `T`, recorded when the instance is laid out (`src/checker/generics.ts`). On the
   * table rather than on a module, because a `Secret` crosses modules as any
   * struct does and every module asks the same question of the same id.
   */
  secrets: StringMap
  /**
   * `Options.json`, copied here by `Compilation` because the table is what
   * `llvmType` and the N-API generator can reach when an invariant breaks, and
   * the report they make has to know whether it is owed as a `--json` object.
   */
  json: boolean
  /**
   * The build's half of `resultAbi`, copied from `Options` by `Compilation`
   * as `json` is, because escape analysis, the attributes and the emitter all
   * ask it and not all of them hold the options. `hostCallsAll`: under
   * `--no-strict-exports` every function has external linkage, so a host may
   * call any of them. `hostCallsExports`: the build describes its exports to a
   * host (`hostDescribesExports`), so a host may call an exported one.
   */
  hostCallsAll: boolean
  hostCallsExports: boolean
  /**
   * Whether any module imports `nish:dyn`, which is what a program without a
   * `Dyn<I>` tests, once, on the paths every expression takes. The import sets
   * it, not the first `Dyn<I>` resolved: a template's annotations wait for its
   * first instance, and the layouts a module is owed are closed before that.
   */
  hasDyn: boolean
  /** Whether any struct has a home, so `structName` can answer without asking. */
  hasHomes: boolean
  /**
   * Whether `mangle` spells a struct by its source name. Set only while
   * `instanceStructType` writes one: such a name is no identity.
   */
  manglesSource: boolean
  /** The variant ids of each union, ascending; a union's `refs` entry indexes this. */
  unions: i32[][]
  /** Each union's tags, parallel to `unions`. */
  unionTags: i32[][]
  /** The parameter types of each function reference type; its `refs` entry indexes this. */
  fnRefParams: i32[][]
  /**
   * Parallel to `fnRefParams`: the names of the functions a reference of that
   * type may hold, in tag order (tag `k + 1` is `fnRefMembers[..][k]`), once
   * `resolveReferences` has numbered them. `-g` names its enumerators from it.
   */
  fnRefMembers: string[][]
  /**
   * WP93 S4: parallel to `fnRefParams`, the 8-byte slots a value of that type
   * carries after its tag: the most captures any closure of the type reads,
   * 0 while none does. A type with no slots stays a bare `i32` tag.
   */
  fnRefWidths: i32[]
  /**
   * WP60 S2: each interface struct type a conversion to `Dyn` has named, and
   * parallel to it the class struct types converted, in tag order (tag
   * `k + 1` is `[k]`). The checker adds a class where it records a conversion.
   */
  dynIfaces: i32[]
  dynMembers: i32[][]
  /** What `dynMembersOf` answers for an interface nothing was converted to; never written. */
  dynNone: i32[]

  constructor() {
    this.json = false
    this.hostCallsAll = false
    this.hostCallsExports = false
    this.unions = []
    this.unionTags = []
    this.fnRefParams = []
    this.fnRefMembers = []
    this.fnRefWidths = []
    this.dynIfaces = []
    this.dynMembers = []
    this.dynNone = []
    this.hasDyn = false
    this.kinds = []
    this.refs = []
    this.names = []
    this.errs = []
    this.states = []
    this.readonlys = []
    this.displays = []
    this.sources = []
    this.homes = []
    this.hasHomes = false
    this.structArgs = []
    this.noArgs = []
    this.viewer = ""
    this.manglesSource = false
    this.opaques = []
    this.handles = []
    this.index = new StringMap()
    this.memberEnums = []
    this.stringEnums = []
    this.stringEnumTexts = []
    this.stringEnumNames = []
    this.waitOutcome = T_ERROR
    this.memberTables = []
    this.lastMemberEnum = -1
    this.lastMemberAt = -1
    this.secrets = new StringMap()
    let scalar = 0
    while (scalar < T_FIRST_DERIVED) {
      this.kinds.push(scalar)
      this.refs.push(-1)
      this.names.push("")
      this.errs.push(-1)
      this.states.push(R_UNKNOWN)
      this.readonlys.push(false)
      this.displays.push("")
      this.sources.push("")
      this.homes.push("")
      this.structArgs.push(this.noArgs)
      this.opaques.push(false)
      this.handles.push(false)
      scalar = scalar + 1
    }
  }

  /** How many types the table holds, scalars included. */
  size(): i32 {
    return this.kinds.length
  }

  kindOf(type: i32): i32 {
    return this.kinds[type]
  }

  /** The element type of an array, the inner type of a nullable; -1 otherwise. */
  refOf(type: i32): i32 {
    return this.refs[type]
  }

  /** The name of a struct type, its symbol (WP57 S3a); the empty string otherwise. */
  nameOf(type: i32): string {
    return this.names[type]
  }

  /**
   * The symbol of a struct type (WP57 S3a): what the IR spells it and what
   * interns it. It is the source name except for a private class or interface
   * that would clash (S3d, `a$.Node`); `typeName` gives the display and
   * `sourceNameOf` the source name.
   */
  symbolOf(type: i32): string {
    return this.names[type]
  }

  /**
   * The key a derived type is interned under. Kind, then the payload: a
   * reference is a decimal id and a struct is its name, and neither can
   * collide with the other because the kind leads.
   */
  derivedKey(kind: i32, ref: i32, name: string): string {
    return kind === K_STRUCT || kind === K_ENUM || kind === K_HOST_HANDLE
      ? `${kind}:${name}`
      : `${kind}:${ref}`
  }

  /** The id for a derived type, interning it the first time it is asked for. */
  intern(kind: i32, ref: i32, name: string): i32 {
    return this.internAll(kind, ref, name, -1, R_UNKNOWN, false)
  }

  /** `intern` with the two `Result` payloads and the array `readonly` flag. */
  internAll(kind: i32, ref: i32, name: string, err: i32, state: i32, ro: boolean): i32 {
    // `readonly T[]` and `T[]` are two types, so they are two ids and the key
    // has to tell them apart; the suffix is only added for the readonly one so
    // that every key already in the table keeps its spelling.
    const base =
      kind === K_RESULT || kind === K_RANGED || kind === K_ENUM_MEMBER
        ? `${kind}:${ref}:${err}:${state}`
        : this.derivedKey(kind, ref, name)
    const key = ro ? `${base}:ro` : base
    const existing = this.index.get(key, -1)
    if (existing >= 0) {
      return existing
    }
    const id = this.kinds.length
    this.kinds.push(kind)
    this.refs.push(ref)
    this.names.push(name)
    this.errs.push(err)
    this.states.push(state)
    this.readonlys.push(ro)
    this.displays.push("")
    this.sources.push("")
    this.homes.push("")
    this.structArgs.push(this.noArgs)
    this.opaques.push(false)
    this.handles.push(false)
    this.index.set(key, id)
    return id
  }

  arrayOf(elem: i32): i32 {
    return this.intern(K_ARRAY, elem, "")
  }

  /** `readonly T[]` / `ReadonlyArray<T>`: `T[]`'s id space, with every write refused. */
  readonlyArrayOf(elem: i32): i32 {
    return this.internAll(K_ARRAY, elem, "", -1, R_UNKNOWN, true)
  }

  /** True for the `readonly T[]` spelling; false for every other id, -1 included. */
  isReadonlyArray(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_ARRAY && this.readonlys[type]
  }

  /** The struct type interned under the symbol `symbol`. */
  structOf(symbol: string): i32 {
    return this.intern(K_STRUCT, -1, symbol)
  }

  /**
   * The struct type a declaration names (WP57 S3a): interned under `symbol`,
   * with `display`, its source name, as the spelling `typeName` gives it.
   */
  declaredStructOf(symbol: string, display: string): i32 {
    const type = this.structOf(symbol)
    this.setDisplayName(type, display)
    this.sources[type] = display
    return type
  }

  /**
   * The name of a struct type as its module wrote it (WP57 S3d), with no
   * module qualifier: `Node` for `a$.Node`, and `Box$$Node` for an
   * instantiation. What a `.d.ts` prints, and never an identity: two structs
   * may share it.
   */
  sourceNameOf(type: i32): string {
    return this.sources[type].length > 0 ? this.sources[type] : this.names[type]
  }

  /** Records the source name of the struct id `type` (WP57 S3d). */
  setSourceName(type: i32, name: string): void {
    this.sources[type] = name
  }

  /** Records whether the struct id `type` is an opaque `declare class` (WP66 S3). */
  setOpaque(type: i32, opaque: boolean): void {
    this.opaques[type] = opaque
  }

  /** Whether `type` is an opaque `declare class` (WP66 S3); -1 is not. */
  isOpaque(type: i32): boolean {
    return type >= 0 && this.opaques[type]
  }

  /** Records whether the struct id `type` is a handle class (WP89 S5a). */
  setHandle(type: i32, handle: boolean): void {
    this.handles[type] = handle
  }

  /** Whether `type` is a handle class (WP89 S5a); -1 is not. */
  isHandleClass(type: i32): boolean {
    return type >= 0 && this.handles[type]
  }

  /** Record `display` as the spelling `typeName` gives the struct id `type`. */
  setDisplayName(type: i32, display: string): void {
    this.displays[type] = display
  }

  /** Records that `path` declares the clashing struct `type` (WP57 S3d). */
  setHome(type: i32, path: string): void {
    this.homes[type] = path
    this.hasHomes = true
  }

  /** Records what the instantiated struct `type` was instantiated with. */
  setStructArgs(type: i32, args: i32[]): void {
    this.structArgs[type] = args
  }

  /** `typeName` for a spelling that outlives the module being checked: never a module's name. */
  plainTypeName(type: i32): string {
    const viewer = this.viewer
    this.viewer = ""
    const out = this.typeName(type)
    this.viewer = viewer
    return out
  }

  /** The struct `type` as a diagnostic in `viewer` spells it: `Node`, `Node (b.ts)`, `Box<Node (b.ts)>`. */
  structName(type: i32): string {
    const plain = this.displays[type].length > 0 ? this.displays[type] : this.names[type]
    if (!this.hasHomes || this.viewer.length === 0) {
      return plain
    }
    const args = this.structArgs[type]
    let shown = plain
    if (args.length > 0) {
      const table = this
      const parts = args.map((arg) => table.typeName(arg))
      shown = `${plain.slice(0, plain.indexOf("<"))}<${parts.join(", ")}>`
    }
    const home = this.homes[type]
    return home.length === 0 || home === this.viewer ? shown : `${shown} (${home})`
  }

  /** The enum type interned under the symbol `name` (WP23). A declaration asks `declaredEnumOf`. */
  enumOf(name: string): i32 {
    return this.intern(K_ENUM, -1, name)
  }

  /**
   * The type one `enum` declaration names: a new id for every declaration.
   *
   * An enum crosses a module boundary, so one program can hold `a.ts`'s `Kind`
   * and `b.ts`'s own `Kind` at once, and they are two types (docs/LANGUAGE.md,
   * Enums) — keyed on the name alone they were one, and a value of either was
   * accepted where the other was declared. The first `Kind` keeps its name as
   * its symbol, so a program with one enum per name interns and mangles exactly
   * as it did; a later one is `Kind.2`, which no declared name can spell, and
   * `typeName` still says `Kind`.
   */
  declaredEnumOf(name: string): i32 {
    let symbol = name
    let n = 2
    while (this.index.has(this.derivedKey(K_ENUM, -1, symbol))) {
      symbol = `${name}.${n}`
      n = n + 1
    }
    const id = this.enumOf(symbol)
    this.setDisplayName(id, name)
    return id
  }

  /** Record the enum `enumType` as a string enum whose members, by ordinal, are `texts`. */
  markStringEnum(enumType: i32, texts: string[], names: string[]): void {
    this.stringEnums.push(enumType)
    this.stringEnumTexts.push(texts)
    this.stringEnumNames.push(names)
  }

  /**
   * `Role.Admin`: the member of the string enum `type` whose string is `text`,
   * or its first member when none is, for a refusal to suggest.
   */
  stringEnumMember(type: i32, text: string): string {
    const base = this.enumBase(type)
    const at = this.stringEnums.indexOf(base)
    const texts = this.stringEnumTexts[at]
    const names = this.stringEnumNames[at]
    const found = texts.indexOf(text)
    const index = found < 0 ? 0 : found
    const member = names.length === 0 ? "" : names[index]
    return `${this.typeName(base)}.${member}`
  }

  /** The member strings of the string enum that `type` is or is a member of, by ordinal; `null` for any other type. */
  enumStrings(type: i32): string[] | null {
    const base = this.enumBase(type)
    const at = base < 0 ? -1 : this.stringEnums.indexOf(base)
    return at < 0 ? null : this.stringEnumTexts[at]
  }

  isEnum(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_ENUM
  }

  /**
   * The member type of the enum `enumType` whose value is `value`; `name` is
   * the member it is spelled by, which the first request for that value
   * decides, so the caller passes the first member declared with it.
   */
  enumMemberOf(enumType: i32, value: i32, name: string): i32 {
    if (value < 0 || value >= MEMBER_TABLE_LIMIT) {
      return this.internAll(K_ENUM_MEMBER, enumType, name, value, R_UNKNOWN, false)
    }
    let at = this.lastMemberAt
    if (enumType !== this.lastMemberEnum) {
      at = this.memberEnums.indexOf(enumType)
    }
    if (at < 0) {
      at = this.memberEnums.length
      this.memberEnums.push(enumType)
      const fresh: i32[] = []
      this.memberTables.push(fresh)
    }
    this.lastMemberEnum = enumType
    this.lastMemberAt = at
    const ids = this.memberTables[at]
    while (ids.length <= value) {
      ids.push(0)
    }
    if (ids[value] === 0) {
      ids[value] = this.internAll(K_ENUM_MEMBER, enumType, name, value, R_UNKNOWN, false) + 1
    }
    return ids[value] - 1
  }

  /**
   * Whether `enumMemberOf` gives one id per enum and `value` whatever the
   * name: values below `MEMBER_TABLE_LIMIT` are looked up by value alone.
   */
  internsByValue(value: i32): boolean {
    return value >= 0 && value < MEMBER_TABLE_LIMIT
  }

  /** Whether `type` is an enum member type; -1, a node with no recorded type, is not. */
  isEnumMemberType(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_ENUM_MEMBER
  }

  /** Whether `type` is a member type of the enum `enumType`. */
  isMemberOf(type: i32, enumType: i32): boolean {
    return type >= 0 && this.kinds[type] === K_ENUM_MEMBER && this.refs[type] === enumType
  }

  /**
   * Whether a slot of `type` is a sink its value is checked into, rather than
   * a width a literal might take: a range, which a value enters with a check,
   * and an enum member type, which only its member enters. A sink that passes
   * no contextual type to a plain value passes one of these down anyway.
   */
  isEntered(type: i32): boolean {
    return this.isRanged(type) || this.isEnumMemberType(type)
  }

  /** The integer an enum member type holds. */
  memberValue(type: i32): i32 {
    return this.errs[type]
  }

  /** The enum a value of `type` is: the enum itself, or a member type's enum; -1 for anything else. */
  enumBase(type: i32): i32 {
    if (this.isEnum(type)) {
      return type
    }
    return this.isEnumMemberType(type) ? this.refs[type] : -1
  }

  /** Whether `type` is what a bounded wait answers: `WaitOutcome`, or one of its members a value was narrowed to. */
  isWaitOutcome(type: i32): boolean {
    return this.waitOutcome !== T_ERROR && this.enumBase(type) === this.waitOutcome
  }

  /**
   * The union of `variants`, interned by its variant set, so `A | B` and
   * `B | A` are one id. `tags` are the variants' tags, as member types,
   * `tagEnum` is the enum every one is a member of and `tagName` the field
   * that holds it, which the resolver has checked
   * agree. Two or more distinct struct ids, the caller's to ensure.
   */
  unionOf(variants: i32[], tags: i32[], tagEnum: i32, tagName: string): i32 {
    const sorted: i32[] = []
    const sortedTags: i32[] = []
    let i = 0
    while (i < variants.length && i < tags.length) {
      const variant = variants[i]
      const tag = tags[i]
      sorted.push(variant)
      sortedTags.push(tag)
      let at = sorted.length - 1
      while (at > 0 && at < sortedTags.length && sorted[at - 1] > sorted[at]) {
        const swap = sorted[at - 1]
        sorted[at - 1] = sorted[at]
        sorted[at] = swap
        const swapTag = sortedTags[at - 1]
        sortedTags[at - 1] = sortedTags[at]
        sortedTags[at] = swapTag
        at = at - 1
      }
      i = i + 1
    }
    const parts: string[] = [`${K_UNION}:u`]
    for (const variant of sorted) {
      parts.push(`${variant}`)
    }
    const key = parts.join(":")
    const existing = this.index.get(key, -1)
    if (existing >= 0) {
      return existing
    }
    this.unions.push(sorted)
    this.unionTags.push(sortedTags)
    const id = this.intern(K_UNION, this.unions.length - 1, tagName)
    this.errs[id] = tagEnum
    this.index.set(key, id)
    return id
  }

  /** Whether `type` is a discriminated union; -1 is not. */
  isUnion(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_UNION
  }

  /** A union's variant ids, ascending. */
  variantsOf(type: i32): i32[] {
    return this.unions[this.refs[type]]
  }

  /** A union's variants' tags, as enum member types, in `variantsOf`'s order. */
  tagsOf(type: i32): i32[] {
    return this.unionTags[this.refs[type]]
  }

  /** The enum a union's tag is a member of. */
  tagEnumOf(type: i32): i32 {
    return this.errs[type]
  }

  /** The name of a union's tag field. */
  tagNameOf(type: i32): string {
    return this.names[type]
  }

  /**
   * Whether the union `type` has `variant` among its variants: a binary search,
   * since `variantsOf` is ascending and a switch over a 200-variant union asks
   * once for every variant of every case (`tests/cases/union_scale.ts`).
   */
  hasVariant(type: i32, variant: i32): boolean {
    const variants = this.variantsOf(type)
    let lo = 0
    let hi = variants.length
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1)
      // Never taken, since `lo <= mid < hi <= variants.length`, but the bounds
      // pass cannot follow `lo` and `hi` through the loop. This test proves the
      // read below in range, so it replaces that read's bounds check and its
      // `nish_panic_index`, and adds no other check.
      if (mid < 0 || mid >= variants.length) {
        return false
      }
      const at = variants[mid]
      if (at === variant) {
        return true
      }
      if (at < variant) {
        lo = mid + 1
      } else {
        hi = mid
      }
    }
    return false
  }

  /** Whether every variant of the union `from` is a variant of the union `to`. */
  unionWithin(from: i32, to: i32): boolean {
    if (!this.isUnion(from) || !this.isUnion(to)) {
      return false
    }
    const variants = this.variantsOf(from)
    let i = 0
    while (i < variants.length) {
      if (!this.hasVariant(to, variants[i])) {
        return false
      }
      i = i + 1
    }
    return true
  }

  /** `T | null`, which is already itself for a `T | null`, as in stage0's `src/types.ts`. */
  nullableOf(inner: i32): i32 {
    if (this.kinds[inner] === K_NULLABLE) {
      return inner
    }
    return this.intern(K_NULLABLE, inner, "")
  }

  /** `T` for `T | null`; any other type unchanged. */
  stripNull(type: i32): i32 {
    return this.kinds[type] === K_NULLABLE ? this.refs[type] : type
  }

  /**
   * `T` for `T | null` and for `T | undefined`, the type of `m.get(k)`; any
   * other type unchanged. A union local a test can narrow by its tag is
   * declared as one of the three (#3263).
   */
  stripAbsent(type: i32): i32 {
    return this.kinds[type] === K_MAYBE ? this.stripNull(this.refs[type]) : this.stripNull(type)
  }

  /** WP32: `V | undefined`, the type of `m.get(k)`. */
  maybeOf(value: i32): i32 {
    return this.intern(K_MAYBE, value, "")
  }

  /** Whether `type` is a maybe; -1, a node with no recorded type, is not. */
  isMaybe(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_MAYBE
  }

  // ---- `nish:simd` (WP38 S3) -----------------------------------------------

  /** The vector whose lanes are `lane`; the caller passes one of the six lane types. */
  vectorOf(lane: i32): i32 {
    return this.intern(K_VECTOR, lane, "")
  }

  /** Whether `type` is a `nish:simd` vector; -1, a node with no recorded type, is not. */
  isVector(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_VECTOR
  }

  /** The mask whose lanes are as wide as `lane`, one of `u8`, `u16`, `u32` and `u64`. */
  maskOf(lane: i32): i32 {
    return this.intern(K_MASK, lane, "")
  }

  /** Whether `type` is a `nish:simd` mask; -1, a node with no recorded type, is not. */
  isMask(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_MASK
  }

  /** The mask a lane-wise compare of two `vector`s answers: one lane per lane, of the same width. */
  maskFor(vector: i32): i32 {
    const width = this.alignOf(this.refs[vector])
    if (width === 1) {
      return this.maskOf(T_U8)
    }
    if (width === 2) {
      return this.maskOf(T_U16)
    }
    return this.maskOf(width === 4 ? T_U32 : T_U64)
  }

  /** A mask anywhere in `type`: itself, an element, a nullable's value or a `Result` arm. */
  holdsMask(type: i32): boolean {
    if (type < 0) {
      return false
    }
    const kind = this.kinds[type]
    if (kind === K_MASK) {
      return true
    }
    if (kind === K_ARRAY || kind === K_NULLABLE || kind === K_MAYBE) {
      return this.holdsMask(this.refs[type])
    }
    if (kind === K_RESULT) {
      return this.holdsMask(this.refs[type]) || this.holdsMask(this.errs[type])
    }
    return false
  }

  // ---- `nish:region` (WP46) -------------------------------------------------

  /** The handle of a region whose root is a `root`. */
  regionOf(root: i32): i32 {
    return this.intern(K_REGION, root, "")
  }

  /** Whether `type` is a `nish:region` handle; -1, a node with no recorded type, is not. */
  isRegion(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_REGION
  }

  /** The host handle of the kind `kind`, e.g. `canvas` for `HostHandle<"canvas">`. */
  hostHandleOf(kind: string): i32 {
    return this.intern(K_HOST_HANDLE, -1, kind)
  }

  /** Whether `type` is a `HostHandle<"kind">`; -1 is not. */
  isHostHandle(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_HOST_HANDLE
  }

  // ---- Function references (WP51) ------------------------------------------

  /**
   * The function reference type of the signature `(params) => result`,
   * interned by the signature, so every spelling of it is one id.
   */
  fnRefOf(params: i32[], result: i32): i32 {
    const parts: string[] = [`${K_FNREF}:f`]
    for (const param of params) {
      parts.push(`${param}`)
    }
    parts.push(`>${result}`)
    const key = parts.join(":")
    const existing = this.index.get(key, -1)
    if (existing >= 0) {
      return existing
    }
    const copy: i32[] = []
    for (const param of params) {
      copy.push(param)
    }
    this.fnRefParams.push(copy)
    const named: string[] = []
    this.fnRefMembers.push(named)
    this.fnRefWidths.push(0)
    const id = this.intern(K_FNREF, this.fnRefParams.length - 1, "")
    this.errs[id] = result
    this.index.set(key, id)
    return id
  }

  /** Whether `type` is a function reference; -1 is not. */
  isFnRef(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_FNREF
  }

  /** Whether a `declare function`'s parameter of `type` is a callback: `F`, or `F | null` (WP99 S25). */
  isCallback(type: i32): boolean {
    return this.isFnRef(this.stripNull(type))
  }

  // ---- Dynamic dispatch (WP60 S2) -----------------------------------------

  /** `Dyn<iface>`, where `iface` is an interface's struct type. */
  dynOf(iface: i32): i32 {
    return this.intern(K_DYN, iface, "")
  }

  /** Whether `type` is a `Dyn<I>`; -1 is not. */
  isDyn(type: i32): boolean {
    return this.hasDyn && type >= 0 && this.kinds[type] === K_DYN
  }

  /**
   * The `Dyn<I>` anywhere in `type`, as `holdsMask` looks: itself, an
   * element, a nullable's value or a `Result` arm; -1 for none.
   */
  findDyn(type: i32): i32 {
    if (!this.hasDyn || type < 0) {
      return -1
    }
    const kind = this.kinds[type]
    if (kind === K_DYN) {
      return type
    }
    if (kind === K_ARRAY || kind === K_NULLABLE || kind === K_MAYBE) {
      return this.findDyn(this.refs[type])
    }
    if (kind === K_RESULT) {
      const ok = this.findDyn(this.refs[type])
      return ok >= 0 ? ok : this.findDyn(this.errs[type])
    }
    return -1
  }

  /** The interface struct type of a `Dyn<I>`. */
  dynInterface(type: i32): i32 {
    return this.refs[type]
  }

  /**
   * Adds class `cls` to `Dyn<iface>`'s set. The set is kept in the order the
   * classes were declared, as a hand-written `kind` numbers them, with generic
   * instances after them in the order they were made, so neither a tag nor the
   * order of a dispatcher's arms depends on which conversion the checker met
   * first. A class's tag is final once every body has checked.
   */
  addDynMember(iface: i32, cls: i32): void {
    let at = this.dynIfaces.indexOf(iface)
    if (at < 0) {
      this.dynIfaces.push(iface)
      const fresh: i32[] = []
      this.dynMembers.push(fresh)
      at = this.dynIfaces.length - 1
    }
    const members = this.dynMembers[at]
    if (members.indexOf(cls) >= 0) {
      return
    }
    members.push(cls)
    let i = members.length - 1
    while (i > 0 && members[i - 1] > cls) {
      members[i] = members[i - 1]
      members[i - 1] = cls
      i = i - 1
    }
  }

  /** The classes converted to `Dyn<iface>`, in tag order; empty for none. */
  dynMembersOf(iface: i32): i32[] {
    const at = this.dynIfaces.indexOf(iface)
    return at < 0 ? this.dynNone : this.dynMembers[at]
  }

  /**
   * The one class ever converted to `Dyn<iface>`, whose own pointer the value
   * then is (WP60 §2.3), or -1 when there are several or none.
   */
  dynSole(iface: i32): i32 {
    const members = this.dynMembersOf(iface)
    return members.length === 1 ? members[0] : -1
  }

  /**
   * WP93 S4: the capture slots a reference of `type` carries after its tag,
   * looked through `| null`; 0 for a bare tag and for any other type.
   */
  fnRefWidth(type: i32): i32 {
    let inner = type
    while (inner >= 0 && this.kinds[inner] === K_NULLABLE) {
      inner = this.refs[inner]
    }
    return this.isFnRef(inner) ? this.fnRefWidths[this.refs[inner]] : 0
  }

  /** WP93 S4: widen reference type `type` to carry at least `slots` capture slots. */
  widenFnRef(type: i32, slots: i32): void {
    const at = this.refs[type]
    if (this.fnRefWidths[at] < slots) {
      this.fnRefWidths[at] = slots
    }
  }

  /** WP93 S4: whether any reference type of the program carries capture slots. */
  anyClosure(): boolean {
    for (const width of this.fnRefWidths) {
      if (width > 0) {
        return true
      }
    }
    return false
  }

  /**
   * The bytes a value of `type` occupies in memory: its alignment, as for
   * every scalar, except a reference that carries capture slots, whose tag is
   * padded to one 8-byte slot ahead of its captures (WP93 S4).
   */
  byteSize(type: i32): i32 {
    const width = this.fnRefWidth(type)
    return width > 0 ? 8 + 8 * width : this.alignOf(type)
  }

  /** A function reference's parameter types, in order. */
  fnRefParamsOf(type: i32): i32[] {
    return this.fnRefParams[this.refs[type]]
  }

  /** A function reference's return type. */
  fnRefResultOf(type: i32): i32 {
    return this.errs[type]
  }

  /** `(i32, string) => boolean`: a function reference's signature as a diagnostic spells it. */
  fnRefName(type: i32): string {
    const parts: string[] = []
    for (const param of this.fnRefParamsOf(type)) {
      parts.push(this.typeName(param))
    }
    return `(${parts.join(", ")}) => ${this.typeName(this.fnRefResultOf(type))}`
  }

  /** `fr2.i32.str.bool`: a function reference's mangle, its arity first so it reads one way. */
  fnRefMangle(type: i32): string {
    const params = this.fnRefParamsOf(type)
    const parts: string[] = [`fr${params.length}`]
    for (const param of params) {
      parts.push(this.mangle(param))
    }
    parts.push(this.mangle(this.fnRefResultOf(type)))
    return parts.join(".")
  }

  /** A vector's or a mask's lane count: sixteen bytes over its lane's width. */
  laneCount(type: i32): i32 {
    return 16 / this.alignOf(this.refs[type])
  }

  // ---- `integer<Lo, Hi>` (WP31) --------------------------------------------

  /** The ranged type `integer<lo, hi>`; the caller has checked `lo <= hi` and both in `i32`. */
  rangedOf(lo: i32, hi: i32): i32 {
    return this.internAll(K_RANGED, lo, "", hi, R_UNKNOWN, false)
  }

  /** Whether `type` is a ranged integer; -1, a node with no recorded type, is not. */
  isRanged(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_RANGED
  }

  /** The lower bound of a ranged type. */
  rangeLo(type: i32): i32 {
    return this.refs[type]
  }

  /** The upper bound of a ranged type. */
  rangeHi(type: i32): i32 {
    return this.errs[type]
  }

  /**
   * Whether a value of type `from` enters the range `to` with no check: `from`
   * is a range inside `to`, or `to` is all of `i32` (WP31 §6). The emitter and
   * the attribute pass both ask, so what is emitted and what the attributes
   * are told it calls cannot disagree.
   */
  entryIsFree(from: i32, to: i32): boolean {
    if (this.isRanged(from) && this.refs[from] >= this.refs[to] && this.errs[from] <= this.errs[to]) {
      return true
    }
    return this.refs[to] === -2147483648 && this.errs[to] === 2147483647
  }

  /**
   * The type an operator reads a value as: `i32` for a ranged type (WP31 §7,
   * "every operator reads a ranged value as its base") and the type itself for
   * everything else.
   */
  baseOf(type: i32): i32 {
    if (this.isEnumMemberType(type)) {
      return this.refs[type] // a member reads as its enum, as a range reads as `i32`
    }
    return this.isRanged(type) ? T_I32 : type
  }

  /**
   * The values `type`'s declaration allows, or `null` for a type that states
   * no range (WP31 §8): `[Lo, Hi]` for `integer<Lo, Hi>`, and the unsigned
   * widths' own. `src/analysis/bounds.ts` reads it where it used to ask `isUnsigned`,
   * so the type answers and no fact has to be stored or forgotten: every write
   * into a ranged place is an entry, and an unsigned one cannot hold anything
   * else. `hi` stops at the `i64` maximum for `u64`, which is past every
   * bound an `i32` fact can carry, and that is the only question it answers.
   */
  declaredRange(type: i32): DeclaredRange | null {
    if (this.isRanged(type)) {
      return new DeclaredRange(toI64(this.refs[type]), toI64(this.errs[type]))
    }
    switch (type) {
      case T_U8:
        return new DeclaredRange(0, 255)
      case T_U16:
        return new DeclaredRange(0, 65535)
      case T_U32:
        return new DeclaredRange(0, 4294967295)
      case T_U64: {
        // 2^63 - 1, built from two halves because a literal past 2^53 is refused.
        const high: i64 = 2147483647
        const shift: i64 = 4294967296
        const low: i64 = 4294967295
        return new DeclaredRange(0, high * shift + low)
      }
      default:
        return null
    }
  }

  // ---- `Result<T, E>` (WP16) ----------------------------------------------

  resultOf(ok: i32, err: i32, state: i32): i32 {
    return this.internAll(K_RESULT, ok, "", err, state, false)
  }

  /**
   * The side tables hand out -1 for a node whose type was never recorded (a
   * callee position, a node the checker rejected), and this predicate is asked
   * about those, so it answers rather than indexing past the table.
   */
  isResult(type: i32): boolean {
    return type >= 0 && this.kinds[type] === K_RESULT
  }

  /** The success arm of a `Result`; `refOf` under another name, for readers. */
  okOf(type: i32): i32 {
    return this.refs[type]
  }

  errOf(type: i32): i32 {
    return this.errs[type]
  }

  stateOf(type: i32): i32 {
    return this.states[type]
  }

  /** The same `Result` read under a different proof; anything else unchanged. */
  withState(type: i32, state: i32): i32 {
    if (this.kinds[type] !== K_RESULT) {
      return type
    }
    return this.resultOf(this.refs[type], this.errs[type], state)
  }

  /**
   * A prefix-coded name for a type, so one LLVM struct is monomorphised per
   * distinct `Result<T, E>` and two different ones can never share a layout.
   * Every constructor writes its tag before its operands, which makes the
   * encoding unambiguous without separators of its own: `res.res.i32.str.str`
   * can only be read one way. A class name is prefixed with `$`, which no
   * constructor tag starts with, so a `Result` over a class called `res` cannot
   * collide with the constructor. `$` is legal in a TypeScript identifier; it is
   * the checker that refuses it in a declared name, which is what keeps the
   * instantiation symbols of `instanceSymbol` apart from every written one.
   */
  mangle(type: i32): string {
    switch (this.kinds[type]) {
      case T_STRING:
        return "str"
      case T_BOOL:
        return "bool"
      case K_ARRAY:
        // `readonly T[]` and `T[]` are two types (`sameType` says so), so they
        // need two names: without the tag `identity<readonly i32[]>` and
        // `identity<i32[]>` would be one symbol (WP18 §3c).
        return this.readonlys[type]
          ? `roarr.${this.mangle(this.refs[type])}`
          : `arr.${this.mangle(this.refs[type])}`
      case K_NULLABLE:
        return `opt.${this.mangle(this.refs[type])}`
      case K_STRUCT:
        return this.manglesSource ? `$${this.sourceNameOf(type)}` : `$${this.names[type]}`
      // An enum is an `i32` in memory but not an `i32` in the type system, so
      // it mangles apart from one: `Result<Kind, string>` and
      // `Result<i32, string>` share a layout and must not share a layout name.
      case K_ENUM:
        return `en$${this.names[type]}`
      // The value rather than the member's name, because the value is the
      // type's identity, and `em.` apart from `en$` so a member type never
      // shares a symbol with its enum.
      case K_ENUM_MEMBER:
        return `em.${signedBound(this.errs[type])}.${this.mangle(this.refs[type])}`
      case K_RESULT:
        return `res.${this.mangle(this.refs[type])}.${this.mangle(this.errs[type])}`
      // WP31 §4: each bound is `p` or `m` and its decimal value, so a run of
      // digits always follows a letter and never a separator, which is what
      // keeps `cStructName`'s escape injective.
      case K_RANGED:
        return `rng.${signedBound(this.refs[type])}.${signedBound(this.errs[type])}`
      // The count leads, and each variant is a struct's own `$` name, so the
      // encoding reads one way however the names run.
      case K_UNION:
        return this.unionMangle(type)
      case K_VECTOR:
        return `vec.${this.scalarName(this.refs[type])}`
      case K_MASK:
        return `msk.${this.scalarName(this.refs[type])}`
      case K_REGION:
        return `rgn.${this.mangle(this.refs[type])}`
      case K_HOST_HANDLE:
        return `hh.${this.names[type]}`
      case K_FNREF:
        return this.fnRefMangle(type)
      case K_DYN:
        return `dyn.${this.mangle(this.refs[type])}`
      default:
        return this.scalarName(type)
    }
  }

  unionMangle(type: i32): string {
    const variants = this.variantsOf(type)
    return `un${variants.length}${this.joinedMangles(variants, 0, variants.length)}`
  }

  /**
   * `.` and each variant's mangle in `[from, to)`, recursively so that nothing
   * is written, and halving as `joinedNames` does.
   */
  joinedMangles(variants: i32[], from: i32, to: i32): string {
    if (from < 0 || to > variants.length || from >= to) {
      return ""
    }
    if (to - from === 1) {
      return `.${this.mangle(variants[from])}`
    }
    const mid = from + ((to - from) >> 1)
    return `${this.joinedMangles(variants, from, mid)}${this.joinedMangles(variants, mid, to)}`
  }

  /** An array's element as its type spells it: a union or a function in parentheses, `(A | B)[]`, `((i32) => i32)[]`. */
  elementName(element: i32): string {
    const name = this.typeName(element)
    const inner = this.stripNull(element)
    return this.isUnion(inner) || this.isFnRef(inner) ? `(${name})` : name
  }

  /** The variant names joined as the source joins them, ascending by id. */
  unionName(type: i32): string {
    const variants = this.variantsOf(type)
    return this.joinedNames(variants, 0, variants.length)
  }

  /**
   * The names in `[from, to)`, joined by ` | `, recursively so that nothing is
   * written. Halving keeps the copying to O(n log n): peeling one name at a
   * time copied the tail once per variant, quadratic in a union of hundreds
   * that `checkOperator` names for every `!== null` (`union_scale`).
   */
  joinedNames(variants: i32[], from: i32, to: i32): string {
    if (from < 0 || to > variants.length || from >= to) {
      return ""
    }
    if (to - from === 1) {
      return this.typeName(variants[from])
    }
    const mid = from + ((to - from) >> 1)
    return `${this.joinedNames(variants, from, mid)} | ${this.joinedNames(variants, mid, to)}`
  }

  /** The LLVM struct name (without the `%struct.` prefix) backing a `Result`. */
  resultStructName(type: i32): string {
    return `nish_result.${this.mangle(this.refs[type])}.${this.mangle(this.errs[type])}`
  }

  /** The types that may be nullable: every value that is an LLVM pointer. */
  isPointer(type: i32): boolean {
    const kind = this.kinds[type]
    // `T_CPTR` is here because `CPtr | null` is the *only* way a foreign call
    // can report failure: C says "no" with a null pointer and has no second
    // channel to say it through (WP27 S2).
    return kind === K_STRUCT || kind === K_ARRAY || kind === K_UNION || type === T_STRING || type === T_CPTR
  }

  /**
   * Whether the value's LLVM type is a pointer: a class, array, string,
   * union, `Result` or `CPtr`, nullable or not. Its width is the target's,
   * four bytes under wasm32's `p:32:32` and eight natively, where every other
   * value's is `alignOf`'s, which no target moves.
   */
  isPointerValue(type: i32): boolean {
    const kind = this.kinds[type]
    if (kind === K_NULLABLE || kind === K_MAYBE) {
      return this.isPointerValue(this.refs[type])
    }
    return kind === K_RESULT || this.isPointer(type)
  }

  /**
   * `alignOf` on a target whose pointer is `pointer` bytes (`isPointerValue`).
   * A pointer's size equals its alignment on every target, so this is also
   * the bytes the value occupies in a struct field.
   */
  alignWithPointer(type: i32, pointer: i32): i32 {
    return this.isPointerValue(type) ? pointer : this.alignOf(type)
  }

  /** `byteSize` on a target whose pointer is `pointer` bytes: the bytes a field of `type` occupies. */
  widthWithPointer(type: i32, pointer: i32): i32 {
    return this.isPointerValue(type) ? pointer : this.byteSize(type)
  }

  isNullable(type: i32): boolean {
    return this.kinds[type] === K_NULLABLE
  }

  isArray(type: i32): boolean {
    return this.kinds[type] === K_ARRAY
  }

  isStruct(type: i32): boolean {
    return this.kinds[type] === K_STRUCT
  }

  /** Record that the struct id `secret` is `Secret<inner>` (`nish:secret`). */
  markSecret(secret: i32, inner: i32): void {
    this.secrets.set(`${secret}`, inner)
  }

  /** The `T` of `Secret<T>`, or -1 when `type` is not a `Secret`, a nullable one included. */
  secretInner(type: i32): i32 {
    return type >= 0 && this.kinds[type] === K_STRUCT ? this.secrets.get(`${type}`, -1) : -1
  }

  /** Whether `type` is `Secret<T>` or `Secret<T> | null`. */
  isSecret(type: i32): boolean {
    return type >= 0 && this.secretInner(this.stripNull(type)) >= 0
  }

  /**
   * Whether `type` holds a `Secret` anywhere a value of it could reach: the
   * type itself, an element, a nullable's inner type, or either arm of a
   * `Result`. A struct is not looked inside: the one field that may be a
   * `Secret`, a holder's (`admitsSecretField`), is ended by the holder's own
   * `wipe()`, so the holder itself travels as a value.
   */
  holdsSecret(type: i32): boolean {
    if (type < 0) {
      return false
    }
    if (this.isSecret(type)) {
      return true
    }
    const kind = this.kinds[type]
    if (kind === K_ARRAY || kind === K_NULLABLE || kind === K_MAYBE) {
      return this.holdsSecret(this.refs[type])
    }
    if (kind === K_RESULT) {
      return this.holdsSecret(this.refs[type]) || this.holdsSecret(this.errs[type])
    }
    return false
  }

  /**
   * WP49 stage 5, part 3: an object, array, `Map` or `Set` a spawned task
   * reaches in place, its spawner's, rather than in a copy. A `Secret`, or
   * anything that holds one, is not shared: its wipe is the holder's, and a
   * region handle names memory a task may not enter.
   */
  sharedWithTask(type: i32): boolean {
    return (this.isStruct(type) || this.isArray(type)) && !this.holdsSecret(type) && !this.isRegion(type)
  }

  /**
   * A union anywhere in `type`: itself, an element, a nullable's value or a
   * `Result` arm. What a type argument may not hold (docs/LANGUAGE.md,
   * Discriminated unions).
   */
  holdsUnion(type: i32): boolean {
    if (type < 0) {
      return false
    }
    const kind = this.kinds[type]
    if (kind === K_UNION) {
      return true
    }
    if (kind === K_ARRAY || kind === K_NULLABLE || kind === K_MAYBE) {
      return this.holdsUnion(this.refs[type])
    }
    if (kind === K_RESULT) {
      return this.holdsUnion(this.refs[type]) || this.holdsUnion(this.errs[type])
    }
    return false
  }

  /**
   * WP17: the payload types the packed by-value `Result` word can carry — a
   * scalar of at most four bytes, so a discriminant word and a payload word
   * together are one `i64`. `i64`, `u64` and `f64` are four bytes too many; a
   * string, an array, a class, a nullable or a nested `Result` is a pointer,
   * and a pointer payload would need the whole word on its own.
   */
  packablePayload(type: i32): boolean {
    const kind = this.kinds[type]
    return (
      kind === T_VOID ||
      kind === T_BOOL ||
      kind === T_I8 ||
      kind === T_I16 ||
      kind === T_U8 ||
      kind === T_U16 ||
      kind === T_I32 ||
      kind === T_U32 ||
      kind === T_F32 ||
      // WP23: an enum is an `i32`, so it packs exactly as one does — every
      // widening on that path goes through `llvmType`, which already says `i32`.
      kind === K_ENUM ||
      kind === K_ENUM_MEMBER ||
      kind === K_RANGED
    )
  }

  /**
   * WP17: whether a `Result` is returned by value, in one `i64`, rather than
   * as the WP16 pointer to an arena struct.
   *
   *   bits  0..31   the discriminant: 1 for `Ok`, 0 for `Err`
   *   bits 32..63   the live arm's payload, zero-extended
   *
   * The dead arm is not represented, which is what makes `Result<i32, i32>` —
   * twelve bytes as a struct — fit in a word. Eight bytes is not a tuning
   * knob: `i64` is the only return width whose C-ABI lowering is the same LLVM
   * type on all six supported triples. `docs/wp17-result-abi.md` has the
   * measurements; stage0's `src/types.ts` has the same predicate.
   */
  resultByValue(type: i32): boolean {
    if (!this.isResult(type)) {
      return false
    }
    return this.packablePayload(this.refs[type]) && this.packablePayload(this.errs[type])
  }

  /**
   * Whether both payloads of a `Result` are scalars: a packable one
   * (`packablePayload`), or an `i64`, `u64` or `f64`. Such a `Result` holds no
   * pointer, so a copy of its three fields is the whole value, and it can
   * travel in registers (`resultArmsType`) where the word is too narrow.
   */
  resultAllScalar(type: i32): boolean {
    if (!this.isResult(type)) {
      return false
    }
    return this.scalarPayload(this.refs[type]) && this.scalarPayload(this.errs[type])
  }

  /** A `packablePayload`, or one of the three eight-byte scalars. */
  scalarPayload(type: i32): boolean {
    const kind = this.kinds[type]
    return kind === T_I64 || kind === T_U64 || kind === T_F64 || this.packablePayload(type)
  }

  /** Whether a payload is one pointer: a string, an array, a class, a nullable or a nested `Result`. */
  pointerPayload(type: i32): boolean {
    return !this.packablePayload(type) && this.llvmType(type).endsWith("*")
  }

  /**
   * Whether exactly one arm of a `Result` is a pointer and the other a scalar.
   * Such a `Result` travels in registers as the all-scalar ones do, but a copy
   * of its fields is not the whole value: what the pointer arm points at has a
   * lifetime of its own, which the escape analysis follows across the call
   * (`docs/wp17-result-abi.md` §4).
   */
  resultOnePointer(type: i32): boolean {
    if (!this.isResult(type)) {
      return false
    }
    const ok = this.refs[type]
    const err = this.errs[type]
    return (
      (this.pointerPayload(ok) && this.scalarPayload(err)) ||
      (this.scalarPayload(ok) && this.pointerPayload(err))
    )
  }

  /** The LLVM type of one arm's slot, where a `Result` travels as its arms. */
  resultArmSlot(type: i32, isOk: boolean): string {
    if (this.resultByValue(type)) {
      return "i32"
    }
    return this.pointerPayload(isOk ? this.refs[type] : this.errs[type]) ? RESULT_POINTER_SLOT : "i64"
  }

  /** The LLVM type of a `Result` that travels as its arms: the tag, then one slot per arm. */
  resultArmsType(type: i32): string {
    return `{ i1, ${this.resultArmSlot(type, true)}, ${this.resultArmSlot(type, false)} }`
  }

  /**
   * The LLVM type at a call boundary — a parameter or a return slot. It
   * differs from `llvmType` for exactly one shape, a `Result` that travels
   * by value: a packable one as its arms, or as the packed `i64` where a host
   * may call (`ABI_HOST`), and an all-scalar one, or one with a single pointer
   * arm, as its arms where no host may. None is a pointer to arena memory.
   */
  llvmAbiType(type: i32, abi: i32): string {
    if (this.resultByValue(type)) {
      return abi === ABI_HOST ? "i64" : RESULT_ARMS
    }
    if (this.travelsAsArms(type, abi)) {
      return this.resultArmsType(type)
    }
    return this.llvmType(type)
  }

  /**
   * The `Result` ABI of a function whose own module is (`visibleOutside`
   * false) or is not the only one that may call it. A host may call it only
   * where `hostCallsAll` says so, or where `hostCallsExports` does and the
   * build's description of its exports lists it (`described`,
   * `FunctionSig.described`); everywhere else every caller is a Nish function
   * this compilation emits.
   */
  resultAbi(visibleOutside: boolean, described: boolean): i32 {
    if (this.hostCallsAll) {
      return ABI_HOST
    }
    if (!visibleOutside) {
      return ABI_PRIVATE
    }
    return this.hostCallsExports && described ? ABI_HOST : ABI_MODULE
  }

  /**
   * Whether a `Result` crosses a call boundary of ABI `abi` in registers
   * rather than as a pointer to an arena struct: a packable one always (the
   * word or the arms), an all-scalar one or one with a single pointer arm
   * everywhere a host cannot call. The caller materialises what it receives,
   * so the callee allocates no object for it.
   */
  passesResultByValue(type: i32, abi: i32): boolean {
    return (
      this.resultByValue(type) ||
      (abi !== ABI_HOST && (this.resultAllScalar(type) || this.resultOnePointer(type)))
    )
  }

  /**
   * Whether a `Result` crosses an `abi` boundary in registers and carries a
   * pointer in one of them, so what it points at must outlive the crossing.
   */
  passesPointerArm(type: i32, abi: i32): boolean {
    return abi !== ABI_HOST && this.resultOnePointer(type)
  }

  /**
   * Whether a `Result` crossing an `abi` boundary does so as its arms
   * (`resultArmsType`), whose dead slot is `undef`, rather
   * than as the packed word or a pointer.
   */
  travelsAsArms(type: i32, abi: i32): boolean {
    return abi !== ABI_HOST && this.passesResultByValue(type, abi)
  }

  /** The LLVM type of a `Dyn<iface>`: a set of one is its member's pointer, untagged (§2.3). */
  dynLlvmType(iface: i32): string {
    const sole = this.dynSole(iface)
    return sole >= 0 ? this.llvmType(sole) : `{ i32, ${this.llvmType(iface)} }`
  }

  /** The LLVM textual type. A nullable is its inner type: `null` is a pointer value, not a type. */
  llvmType(type: i32): string {
    switch (this.kinds[type]) {
      case T_ERROR:
        return "i32" // never reached in emitted IR; the program failed to check
      case T_I32:
        return "i32"
      case T_I64:
        return "i64"
      case T_I8:
        return "i8"
      case T_I16:
        return "i16"
      case T_U8:
        return "i8"
      case T_U16:
        return "i16"
      case T_U32:
        return "i32"
      case T_U64:
        return "i64"
      case T_F32:
        return "float"
      case T_F64:
        return "double"
      case T_BOOL:
        return "i1"
      case T_STRING:
        return "i8*"
      case T_VOID:
        return "void"
      // The foreign pointer is `i8*` and deliberately nothing more specific:
      // this compiler laid out nothing behind it, so there is no pointee type
      // it could honestly name (WP27 S2).
      case T_CPTR:
        return "i8*"
      case K_ARRAY:
        return `${ARRAY_STRUCT}*`
      case K_STRUCT:
        return this.opaques[type] ? "i8*" : `%struct.${this.symbolOf(type)}*`
      case K_ENUM:
        return "i32"
      case K_ENUM_MEMBER:
        return "i32"
      case K_RANGED:
        return "i32"
      case K_NULLABLE:
        return this.llvmType(this.refs[type])
      case K_MAYBE:
        return this.llvmType(this.refs[type]) // the payload; the found bit is an `i1` beside it
      case K_RESULT:
        return `%struct.${this.resultStructName(type)}*`
      case K_UNION:
        return UNION_TYPE
      case K_VECTOR:
        return `<${this.laneCount(type)} x ${this.llvmType(this.refs[type])}>`
      case K_MASK:
        return `<${this.laneCount(type)} x i1>`
      case K_REGION:
        return "i64"
      case K_HOST_HANDLE:
        return "i32"
      case K_FNREF:
        // The tag its dispatcher switches on (WP51 §2.4), and after it the
        // captures of a closure the type may hold (WP93 S4).
        return this.fnRefWidths[this.refs[type]] > 0
          ? `{ i32, [${this.fnRefWidths[this.refs[type]]} x i64] }`
          : "i32"
      case K_DYN:
        return this.dynLlvmType(this.refs[type])
      default:
        process.exit(internalErrorFor(`internal error: llvmType of kind ${this.kinds[type]}`, this.json))
    }
  }

  /** Natural alignment in bytes, as clang and rustc use for the same LLVM types. */
  alignOf(type: i32): i32 {
    switch (this.kinds[type]) {
      case T_I8:
        return 1
      case T_U8:
        return 1
      case T_BOOL:
        return 1
      case T_VOID:
        return 1
      case T_I16:
        return 2
      case T_U16:
        return 2
      case T_I32:
        return 4
      case T_U32:
        return 4
      case T_F32:
        return 4
      case K_ENUM:
        return 4 // an i32
      case K_ENUM_MEMBER:
        return 4 // its enum's i32
      case K_RANGED:
        return 4 // an i32 (WP31 §5)
      case K_HOST_HANDLE:
        return 4 // an i32
      case K_FNREF:
        return this.fnRefWidths[this.refs[type]] > 0 ? 8 : 4 // an i32 tag, then any i64 capture slots
      case K_NULLABLE:
        return this.alignOf(this.refs[type]) // its llvmType is its inner type's
      case K_MAYBE:
        return this.alignOf(this.refs[type]) // the payload's; the found bit is apart
      case K_VECTOR:
        return 16 // and sixteen bytes in size, as clang's `vector_size(16)` is
      default:
        return 8 // i64, u64, f64, and every pointer
    }
  }

  /** The type as a diagnostic spells it: `i32[]`, `Node | null`, `boolean`. */
  typeName(type: i32): string {
    switch (this.kinds[type]) {
      case T_ERROR:
        return "error"
      case T_BOOL:
        return "boolean"
      case K_ARRAY:
        return this.readonlys[type]
          ? `readonly ${this.elementName(this.refs[type])}[]`
          : `${this.elementName(this.refs[type])}[]`
      case K_STRUCT:
        return this.structName(type)
      case K_ENUM:
        return this.displays[type].length > 0 ? this.displays[type] : this.names[type]
      case K_ENUM_MEMBER:
        return `${this.typeName(this.refs[type])}.${this.names[type]}`
      case K_RANGED:
        return `integer<${this.refs[type]}, ${this.errs[type]}>`
      case K_NULLABLE:
        return `${this.typeName(this.refs[type])} | null`
      case K_MAYBE:
        return `${this.typeName(this.refs[type])} | undefined`
      case K_RESULT:
        // The proof is not part of the name: a narrowed `Result` reads the
        // same in a diagnostic as the value it was narrowed from.
        return `Result<${this.typeName(this.refs[type])}, ${this.typeName(this.errs[type])}>`
      case K_UNION:
        return this.unionName(type)
      case K_VECTOR:
        return `${this.scalarName(this.refs[type])}x${this.laneCount(type)}`
      case K_MASK:
        return `mask${(16 / this.laneCount(type)) * 8}x${this.laneCount(type)}`
      case K_REGION:
        return `Region<${this.typeName(this.refs[type])}>`
      case K_HOST_HANDLE:
        return `HostHandle<"${this.names[type]}">`
      case K_FNREF:
        return this.fnRefName(type)
      case K_DYN:
        return `Dyn<${this.typeName(this.refs[type])}>`
      default:
        return this.scalarName(type)
    }
  }

  /** The spelling of a scalar type, which is its own name in the language. */
  scalarName(type: i32): string {
    switch (type) {
      case T_I32:
        return "i32"
      case T_I64:
        return "i64"
      case T_I8:
        return "i8"
      case T_I16:
        return "i16"
      case T_U8:
        return "u8"
      case T_U16:
        return "u16"
      case T_U32:
        return "u32"
      case T_U64:
        return "u64"
      case T_F32:
        return "f32"
      case T_F64:
        return "f64"
      // Spelled as the source spells it: `cptr` is the tag and `CPtr` is the
      // name a program writes (WP27 S2).
      case T_CPTR:
        return CPTR_NAME
      case T_STRING:
        return "string"
      case T_VOID:
        return "void"
      default:
        return "error"
    }
  }

  /**
   * `from` may be stored where `to` is expected: the same type, or a `T`
   * where `T | null` is expected — the pointer is the same LLVM value. Every
   * value sink asks this: initializers, assignments, returns, arguments,
   * fields, pushes, elements.
   *
   * `T_ERROR` is assignable in both directions, which is D1's error-value
   * threading doing its job: a type that already produced a diagnostic must
   * not produce a second one at every site it reaches.
   */
  assignable(from: i32, to: i32): boolean {
    if (from === T_ERROR || to === T_ERROR) {
      return true
    }
    if (from === to) {
      return true
    }
    // WP31 §7: a ranged value leaves its range into an `i32` for nothing. The
    // other direction is an entry, which `checkExpression` records where the
    // value is checked into its sink, so it never reaches this question.
    if (to === T_I32 && this.kinds[from] === K_RANGED) {
      return true
    }
    // A member type converts to its enum, the same `i32`. Nothing converts
    // the other way: a slot of a member type is entered only by that member's
    // constant, which `checkExpression` records where the slot is known.
    if (this.kinds[from] === K_ENUM_MEMBER && this.refs[from] === to) {
      return true
    }
    // `state` is a proof about one use site, not part of the type: a `Result`
    // narrowed to its ok arm is the same value, and the same LLVM pointer, as
    // the un-narrowed one it came from (WP16).
    if (this.kinds[from] === K_RESULT && this.kinds[to] === K_RESULT) {
      return this.refs[from] === this.refs[to] && this.errs[from] === this.errs[to]
    }
    if (this.widensToReadonlyArray(from, to)) {
      return true
    }
    // Every union is the one `%union.tagged*`, so a union enters a wider one
    // as the same pointer. A variant entering a union is a `bitcast`, which
    // `coercesTo` records where the value is checked into its sink.
    if (this.unionWithin(from, to)) {
      return true
    }
    if (this.kinds[to] === K_NULLABLE) {
      return (
        this.refs[to] === from ||
        this.widensToReadonlyArray(from, this.refs[to]) ||
        this.unionWithin(from, this.refs[to])
      )
    }
    return false
  }

  /**
   * A `T[]` where a `readonly T[]` is wanted. One direction only: handing a
   * mutable array to something that promises not to write through it is safe,
   * and the reverse would launder the promise away. The two ids name the same
   * pointer, so nothing is emitted for the conversion.
   */
  widensToReadonlyArray(from: i32, to: i32): boolean {
    if (!this.isReadonlyArray(to) || this.kinds[from] !== K_ARRAY) {
      return false
    }
    return this.refs[from] === this.refs[to]
  }
}

/** A bound as `mangle` spells it: `p255`, `m128`. */
const signedBound = (value: i32): string => (value < 0 ? `m${-toI64(value)}` : `p${value}`)
