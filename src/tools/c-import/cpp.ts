// The text half of `nish c-import --lang c++` (WP99 S19): a C++ type as the
// shim and the module each spell it, and what the shim starts with.
//
// A C++ function has a mangled name, may throw, and passes a class by rules of
// its own, so no `declare function` names one. The shim is the `.cpp` file that
// stands between: one `extern "C"` function per C++ one, whose parameters are
// scalars and pointers, and which lets no exception out (WP99 D8). `noexcept`
// is there for what the `catch` cannot reach, and never for an exception.

import { basename } from "../../support/paths"
import { StringBuilder } from "../../support/strings"
import { defineLines } from "./companion"

/** What is under a C++ type's pointers. */
export enum CppKind {
  /** The type is refused, and `why` says how. */
  Refused = 0,
  Void = 1,
  /** A number, a `bool` or an enum, whose Nish type is `scalar`. */
  Scalar = 2,
  /** Plain `char`: a number by value, and text behind a pointer to a `const` one. */
  Char = 3,
  /** A class, whose qualified name is `name`. */
  Class = 4,
}

/** No reference, `&`, and `&&`. */
export enum CppReference {
  None = 0,
  Lvalue = 1,
  Rvalue = 2,
}

/** One C++ type: what is under its pointers, then the pointers, then the reference. */
export class CppType {
  /** Why the type is refused, or empty. */
  why: string = ""
  /** The type under the pointers, as any scope spells it: `unsigned int`, `::app::Mode`. */
  spelled: string = ""
  /** The Nish scalar of a `CppKind.Scalar` or `CppKind.Char`. */
  scalar: string = ""
  /** The qualified name of a `CppKind.Class`, without the leading `::`. */
  name: string = ""
  /** Per pointer, the one nearest the base first, whether the pointer is itself `const`. */
  pointers: boolean[]
  kind: CppKind = CppKind.Refused
  reference: CppReference = CppReference.None
  /** Whether what is under the pointers is `const`. */
  isConst: boolean = false

  constructor() {
    this.pointers = []
  }
}

/** A refused type, for the reason `why`. */
export const refusedCpp = (why: string): CppType => {
  const type = new CppType()
  type.why = why
  return type
}

/**
 * The type as any scope of the shim spells it. `isParameter` drops the
 * outermost `const` of a type passed by value, which is no part of the
 * function's own type: `f(const int)` and `f(int)` are one function.
 */
export const spellCpp = (type: CppType, isParameter: boolean): string => {
  const out = new StringBuilder()
  const byValue = isParameter && type.reference === CppReference.None
  if (type.isConst && !(byValue && type.pointers.length === 0)) {
    out.add("const ")
  }
  out.add(type.spelled)
  for (let i = 0; i < type.pointers.length; i++) {
    out.add(i === 0 ? " *" : "*")
    if (type.pointers[i] && !(byValue && i === type.pointers.length - 1)) {
      out.add("const ")
    }
  }
  if (type.reference !== CppReference.None) {
    out.add(type.reference === CppReference.Lvalue ? " &" : " &&")
  }
  return out.toText()
}

/** The last name of a qualified one: `Mode` of `::app::Counter::Mode`. */
export const lastName = (qualified: string): string => {
  let from = 0
  let at = qualified.indexOf("::")
  while (at >= 0) {
    from = at + 2
    at = qualified.indexOf("::", from)
  }
  return qualified.slice(from)
}

/** The scope a qualified name is in: `app::Counter` of `app::Counter::Mode`, and empty at the top. */
export const scopeOf = (qualified: string): string => {
  const last = lastName(qualified)
  return last.length + 2 <= qualified.length ? qualified.slice(0, qualified.length - last.length - 2) : ""
}

/** `name` inside `scope`. */
export const scoped = (scope: string, name: string): string =>
  scope.length === 0 ? name : `${scope}::${name}`

/** `text` with each byte no name holds a `_`, for a name made of a type or a path. */
const underscores = (text: string): string => {
  const out = new StringBuilder()
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    const kept = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
    out.addChar(kept ? c : 95)
  }
  return out.toText()
}

/** A parameter type as the part of an overload's name: `unsigned_int`, `const_char_ptr`, `Counter_ref`. */
export const suffixOf = (type: CppType): string => {
  const out = new StringBuilder()
  if (type.isConst && type.kind !== CppKind.Class && type.pointers.length > 0) {
    out.add("const_")
  }
  out.add(underscores(type.spelled.startsWith("::") ? lastName(type.spelled) : type.spelled))
  for (let i = 0; i < type.pointers.length; i++) {
    out.add("_ptr")
  }
  if (type.reference !== CppReference.None) {
    out.add(type.reference === CppReference.Lvalue ? "_ref" : "_rref")
  }
  return out.toText()
}

/**
 * How the shim spells a Nish scalar where the two sides meet, or empty for one
 * it has no spelling for. The call itself converts to the C++ type, so an enum
 * or a `long` crosses as the number of its width.
 */
export const crossing = (scalar: string): string => {
  if (scalar === "i8") {
    return "signed char"
  }
  if (scalar === "u8") {
    return "unsigned char"
  }
  if (scalar === "i16") {
    return "short"
  }
  if (scalar === "u16") {
    return "unsigned short"
  }
  if (scalar === "i32") {
    return "int"
  }
  if (scalar === "u32") {
    return "unsigned int"
  }
  if (scalar === "i64") {
    return "long long"
  }
  if (scalar === "u64") {
    return "unsigned long long"
  }
  if (scalar === "f32") {
    return "float"
  }
  if (scalar === "f64") {
    return "double"
  }
  return scalar === "boolean" ? "bool" : ""
}

/**
 * What every symbol of a header's shim starts with. `cxx_` keeps it apart from
 * the header's own names, and from `nish_`, which the runtime reserves.
 */
export const cppPrefix = (header: string): string => {
  const base = basename(header)
  const dot = base.indexOf(".")
  return `cxx_${underscores(dot > 0 ? base.slice(0, dot) : base)}`
}

/** The shim's function that gives the message of the exception the last call caught, once. */
export const errorSymbol = (prefix: string): string => `${prefix}_error`

/** The shim's function that gives the object the last constructor made, once. */
export const madeSymbol = (prefix: string): string => `${prefix}_made`

/**
 * What the shim keeps between two calls, and the one place an exception ends.
 * Both are `thread_local`, since a Nish worker calls the same shim. The text is
 * a fixed buffer because `what()` may answer from an exception that says there
 * is no memory left.
 *
 * A message too long is cut before the UTF-8 sequence it would split.
 */
const SHIM_STATE: string = `
#include <exception>
#include <type_traits>

namespace {

thread_local void *nish_made = nullptr;
thread_local bool nish_failed = false;
thread_local char nish_text[1024];

void nish_keep(const char *text) noexcept {
  unsigned long n = 0;
  while (n + 1 < sizeof nish_text && text[n] != 0) {
    nish_text[n] = text[n];
    n += 1;
  }
  if (text[n] != 0) {
    while (n > 0 && (static_cast<unsigned char>(text[n]) & 0xC0) == 0x80) {
      n -= 1;
    }
  }
  nish_text[n] = 0;
  nish_failed = true;
}

// Called from a catch (...) alone, so there is an exception to throw again.
void nish_caught() noexcept {
  try {
    throw;
  } catch (const ::std::exception &error) {
    const char *text = error.what();
    nish_keep(text != nullptr ? text : "a std::exception without a message");
  } catch (...) {
    nish_keep("a C++ exception that is not a std::exception");
  }
}

} // namespace
`

/**
 * What comes before the shim's wrappers: the `-D` macros the import read the
 * header under, the header, which comes first so that it compiles as the import
 * read it, and what every wrapper calls.
 */
export const shimHead = (header: string, defines: string[], prefix: string): string => {
  const out = new StringBuilder()
  out.add(defineLines(defines))
  out.add(`#include "${header}"\n${SHIM_STATE}`)
  out.add(`
extern "C" const char *${errorSymbol(prefix)}() noexcept {
  const bool failed = nish_failed;
  nish_failed = false;
  return failed ? nish_text : nullptr;
}

extern "C" void *${madeSymbol(prefix)}() noexcept {
  void *made = nish_made;
  nish_made = nullptr;
  return made;
}
`)
  return out.toText()
}

/**
 * One wrapper: `signature`, whose body is `call` under a `catch` of everything.
 * `gives` is what it returns after an exception, which the module does not read.
 */
export const shimWrapper = (signature: string, call: string, gives: string): string => `
extern "C" ${signature} noexcept {
  try {
    ${call}
  } catch (...) {
    nish_caught();
  }
${gives.length > 0 ? `  return ${gives};\n` : ""}}
`

/**
 * The wrapper that destroys one object. It has no `catch`: a destructor that
 * may throw has nobody to tell, so its class does not compile here, and the
 * module does not bind it.
 */
export const shimDelete = (symbol: string, spelled: string): string => `
extern "C" void ${symbol}(void *nish_self) noexcept {
  static_assert(::std::is_nothrow_destructible<${spelled}>::value, "the destructor may throw");
  delete static_cast<${spelled} *>(nish_self);
}
`
