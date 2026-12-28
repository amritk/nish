// `--emit-hpp <file.hpp>`: a C++17 header over the C one `--emit-header`
// writes (WP99 S18).
//
// It declares nothing of its own to link against. Every function is an inline
// call of the C function, in a namespace named after the file:
//   handle class -> a move-only class whose destructor calls `<Name>_free`;
//                   the methods the C header declares are its members
//   Result<T,E>  -> `nish::result<T, E>`, `std::expected<T, E>` where the
//                   library has it
//   string       -> `std::string_view`, copied into the arena on the way in
//   number arrays -> `nish::span<T>`, `std::span<T>` where the library has it
// and every other type is the C header's. What that header names as not
// declared is named here with the same words.
//
// Names are spelled from the global namespace (`::std`, `::nish`, `::add`):
// a library may export anything, `std_` and `span` among it, and a member of
// the generated namespace is found before what it hides.

import { HEADER_GUARD_PREFIX } from "../driver/branding"
import { Compilation, ModuleUnit } from "../driver/compilation"
import { basename, dirname, relativePath, resolvePath } from "../support/paths"
import {
  banner,
  cEnumMember,
  cEnumName,
  cFieldType,
  cFunctionName,
  cNamesBeside,
  cPrototype,
  cStructName,
  cType,
  declaredInC,
  describedStructs,
  endsWithFold,
  ExternalFunction,
  freeName,
  guardStem,
  headerEnums,
  headerHandles,
  headerLayouts,
  HeaderRecord,
  isCKeyword,
  isIncludedName,
  paramCTypes,
  POS_RETURN,
  pushAll,
  sigNameNode,
  spaceAfter,
  stripHeaderSuffix,
  tsSignatureLine,
  typedView,
} from "./abi"
import { elementNotes, NO_C_SPELLING, OWNED_MAIN } from "./header"
import { StructInfo } from "../checker/program"
import { isCReservedSymbol } from "../capabilities/c-symbols"
import { handleFreeSymbol, signatureHandle } from "../features/handles/handles"
import { K_RESULT, T_STRING, T_VOID, TypeTable } from "../checker/types"
import { Node, NodeKind } from "../syntax/nodes"
import { StringBuilder } from "../support/strings"
import { StringSet } from "../support/map"

const CHAR_ZERO: i32 = 48
const CHAR_NINE: i32 = 57
const CHAR_UPPER_A: i32 = 65
const CHAR_UPPER_Z: i32 = 90
const CHAR_UNDERSCORE: i32 = 95
const CHAR_LOWER_A: i32 = 97
const CHAR_LOWER_Z: i32 = 122

/**
 * What ISO C and the C++ library headers this one includes declare in the
 * global namespace, or define as a macro, and `src/capabilities/c-symbols.ts`
 * does not already rename. The list is not every such name: what POSIX or one
 * platform adds (`getline`, `random`) and what a header this one does not
 * include has (`setjmp`, `SIGINT`) are not refused, and the guide says so.
 */
const libraryNames = (): string[] => [
  "BUFSIZ",
  "CLOCKS_PER_SEC",
  "EDOM",
  "EILSEQ",
  "EOF",
  "ERANGE",
  "EXIT_FAILURE",
  "EXIT_SUCCESS",
  "FILE",
  "FILENAME_MAX",
  "FOPEN_MAX",
  "LC_ALL",
  "LC_COLLATE",
  "LC_CTYPE",
  "LC_MONETARY",
  "LC_NUMERIC",
  "LC_TIME",
  "L_tmpnam",
  "MB_CUR_MAX",
  "RAND_MAX",
  "SEEK_CUR",
  "SEEK_END",
  "SEEK_SET",
  "TIME_UTC",
  "TMP_MAX",
  "WEOF",
  "alloca",
  "asctime",
  "at_quick_exit",
  "bsearch",
  "btowc",
  "clock",
  "clock_t",
  "ctime",
  "difftime",
  "div",
  "div_t",
  "environ",
  "errno",
  "fgetwc",
  "fgetws",
  "fpos_t",
  "fputwc",
  "fputws",
  "freopen",
  "fwide",
  "fwprintf",
  "fwscanf",
  "getwc",
  "getwchar",
  "gmtime",
  "gmtime_r",
  "isalnum",
  "isalpha",
  "isblank",
  "iscntrl",
  "isgraph",
  "isinf",
  "islower",
  "isnan",
  "isprint",
  "ispunct",
  "isspace",
  "isupper",
  "isxdigit",
  "lconv",
  "ldiv",
  "ldiv_t",
  "linux",
  "lldiv",
  "lldiv_t",
  "locale_t",
  "localeconv",
  "localtime",
  "localtime_r",
  "mblen",
  "mbrlen",
  "mbrtowc",
  "mbsinit",
  "mbsnrtowcs",
  "mbsrtowcs",
  "mbstate_t",
  "mbstowcs",
  "mbtowc",
  "nish",
  "offsetof",
  "open_wmemstream",
  "putwc",
  "putwchar",
  "quick_exit",
  "rand",
  "setlocale",
  "srand",
  "std",
  "stderr",
  "stdin",
  "stdout",
  "strfromd",
  "strfromf",
  "strfroml",
  "strftime",
  "swprintf",
  "swscanf",
  "time_t",
  "timegm",
  "timespec",
  "timespec_get",
  "timespec_getres",
  "tm",
  "tmpnam",
  "tolower",
  "toupper",
  "ungetwc",
  "unix",
  "va_list",
  "vfwprintf",
  "vfwscanf",
  "vswprintf",
  "vswscanf",
  "vwprintf",
  "vwscanf",
  "wcpcpy",
  "wcpncpy",
  "wcrtomb",
  "wcscasecmp",
  "wcscasecmp_l",
  "wcscat",
  "wcschr",
  "wcscmp",
  "wcscoll",
  "wcscoll_l",
  "wcscpy",
  "wcscspn",
  "wcsdup",
  "wcsftime",
  "wcslcat",
  "wcslcpy",
  "wcslen",
  "wcsncasecmp",
  "wcsncasecmp_l",
  "wcsncat",
  "wcsncmp",
  "wcsncpy",
  "wcsnlen",
  "wcsnrtombs",
  "wcspbrk",
  "wcsrchr",
  "wcsrtombs",
  "wcsspn",
  "wcsstr",
  "wcstod",
  "wcstof",
  "wcstok",
  "wcstol",
  "wcstold",
  "wcstoll",
  "wcstombs",
  "wcstoul",
  "wcstoull",
  "wcswidth",
  "wcsxfrm",
  "wcsxfrm_l",
  "wctob",
  "wcwidth",
  "wint_t",
  "wmemchr",
  "wmemcmp",
  "wmemcpy",
  "wmemmove",
  "wmemset",
  "wprintf",
  "wscanf",
]

/** What a namespace may not be called besides: names one platform's library has, and `main`. */
const platformNames = (): string[] => [
  "clone",
  "daylight",
  "index",
  "main",
  "obstack",
  "random",
  "timeval",
  "timezone",
  "uint",
  "ulong",
  "ushort",
]

/** Lowercase macros of the C library, which would be replaced where a parameter is named so. */
const lowerMacros = (): string[] => [
  "alloca",
  "errno",
  "linux",
  "sched_priority",
  "stderr",
  "stdin",
  "stdout",
  "unix",
]

/** What every generated class has, so a class or a method called one of these cannot be spelled. */
const handleMembers = (): string[] => ["get", "handle_", "release", "reset"]

/** The tail every refusal here shares: the fragment its code hangs on. */
const WOULD_NOT_COMPILE: string = ", so the C++ header `--emit-hpp` writes would not compile: "

/**
 * The part that does not depend on the library, once per translation unit
 * however many of these headers it includes.
 *
 * What it aliases depends on the C++ library, so everything sits in an inline
 * namespace named after the choice: a C++17 object and a C++23 one link into
 * one program without two definitions of one name. The choice is read from
 * the feature-test macros and not from `__cplusplus`: clang 18 over libstdc++
 * says C++23 and has no `std::expected`, g++ 13 has it and says less.
 */
const support = (): string[] => [
  "#ifndef NISH_HPP_SUPPORT",
  "#define NISH_HPP_SUPPORT",
  "#if defined(__cpp_lib_expected) && defined(__cpp_lib_span)",
  "#define NISH_HPP_ABI nish_hpp1_expected_span",
  "#elif defined(__cpp_lib_expected)",
  "#define NISH_HPP_ABI nish_hpp1_expected",
  "#elif defined(__cpp_lib_span)",
  "#define NISH_HPP_ABI nish_hpp1_span",
  "#else",
  "#define NISH_HPP_ABI nish_hpp1",
  "#endif",
  "",
  "namespace nish {",
  "inline namespace NISH_HPP_ABI {",
  "",
  "/* Ends the process the way a panic in the library does. */",
  "[[noreturn]] inline void panic(::std::string_view why) {",
  "  ::nish_panic(::nish_str_new(why.data(), why.size()));",
  "}",
  "",
  "#if defined(__cpp_lib_expected)",
  "template <class T, class E>",
  "using result = ::std::expected<T, E>;",
  "using ::std::unexpect;",
  "using ::std::unexpect_t;",
  "#else",
  "struct unexpect_t {",
  "  explicit unexpect_t() = default;",
  "};",
  "inline constexpr unexpect_t unexpect{};",
  "",
  "/* The part of std::expected a caller reads. Asking for the arm it does not",
  " * hold panics, where std::expected throws or is undefined. */",
  "template <class T, class E>",
  "class result {",
  " public:",
  "  template <class... A>",
  "  explicit result(::std::in_place_t, A &&...args)",
  "      : arm_(::std::in_place_index<0>, ::std::forward<A>(args)...) {}",
  "  template <class... A>",
  "  explicit result(unexpect_t, A &&...args)",
  "      : arm_(::std::in_place_index<1>, ::std::forward<A>(args)...) {}",
  "",
  "  bool has_value() const noexcept { return arm_.index() == 0; }",
  "  explicit operator bool() const noexcept { return has_value(); }",
  "",
  "  T &value() & { return *held(::std::get_if<0>(&arm_)); }",
  "  const T &value() const & { return *held(::std::get_if<0>(&arm_)); }",
  "  T &&value() && { return ::std::move(*held(::std::get_if<0>(&arm_))); }",
  "  T &operator*() & { return value(); }",
  "  const T &operator*() const & { return value(); }",
  "  T &&operator*() && { return ::std::move(*this).value(); }",
  "  T *operator->() { return &value(); }",
  "  const T *operator->() const { return &value(); }",
  "  template <class U>",
  "  T value_or(U &&other) const & {",
  "    return has_value() ? value() : static_cast<T>(::std::forward<U>(other));",
  "  }",
  "  template <class U>",
  "  T value_or(U &&other) && {",
  "    return has_value() ? ::std::move(*this).value() : static_cast<T>(::std::forward<U>(other));",
  "  }",
  "",
  "  E &error() & { return *failed(::std::get_if<1>(&arm_)); }",
  "  const E &error() const & { return *failed(::std::get_if<1>(&arm_)); }",
  "  E &&error() && { return ::std::move(*failed(::std::get_if<1>(&arm_))); }",
  "",
  " private:",
  "  template <class P>",
  "  static P *held(P *arm) {",
  "    if (arm == nullptr) {",
  '      ::nish::panic("value() of a nish::result that holds an error");',
  "    }",
  "    return arm;",
  "  }",
  "  template <class P>",
  "  static P *failed(P *arm) {",
  "    if (arm == nullptr) {",
  '      ::nish::panic("error() of a nish::result that holds a value");',
  "    }",
  "    return arm;",
  "  }",
  "  ::std::variant<T, E> arm_;",
  "};",
  "",
  "template <class E>",
  "class result<void, E> {",
  " public:",
  "  explicit result(::std::in_place_t) {}",
  "  template <class... A>",
  "  explicit result(unexpect_t, A &&...args)",
  "      : error_(::std::in_place, ::std::forward<A>(args)...) {}",
  "",
  "  bool has_value() const noexcept { return !error_.has_value(); }",
  "  explicit operator bool() const noexcept { return has_value(); }",
  "  void value() const {",
  "    if (!has_value()) {",
  '      ::nish::panic("value() of a nish::result that holds an error");',
  "    }",
  "  }",
  "  void operator*() const { value(); }",
  "",
  "  E &error() & { return *failed(this)->error_; }",
  "  const E &error() const & { return *failed(this)->error_; }",
  "  E &&error() && { return ::std::move(*failed(this)->error_); }",
  "",
  " private:",
  "  template <class R>",
  "  static R *failed(R *of) {",
  "    if (of->has_value()) {",
  '      ::nish::panic("error() of a nish::result that holds a value");',
  "    }",
  "    return of;",
  "  }",
  "  ::std::optional<E> error_;",
  "};",
  "#endif",
  "",
  "#if defined(__cpp_lib_span)",
  "template <class T>",
  "using span = ::std::span<T>;",
  "#else",
  "/* The part of std::span a buffer is passed and read with. */",
  "template <class T>",
  "class span {",
  "  template <class C>",
  "  using element_of = ::std::remove_pointer_t<decltype(::std::data(::std::declval<C &>()))>;",
  "",
  " public:",
  "  using element_type = T;",
  "  using value_type = ::std::remove_cv_t<T>;",
  "",
  "  constexpr span() noexcept = default;",
  "  constexpr span(T *data, ::std::size_t size) noexcept : data_(data), size_(size) {}",
  "  template <class C,",
  "            class = ::std::enable_if_t<",
  "                !::std::is_same_v<::std::remove_cv_t<::std::remove_reference_t<C>>, span> &&",
  "                (::std::is_lvalue_reference_v<C> || ::std::is_const_v<T>)>,",
  "            class = ::std::enable_if_t<::std::is_convertible_v<element_of<C> (*)[], T (*)[]>>,",
  "            class = decltype(::std::size(::std::declval<C &>()))>",
  "  constexpr span(C &&from) : data_(::std::data(from)), size_(::std::size(from)) {}",
  "",
  "  constexpr T *data() const noexcept { return data_; }",
  "  constexpr ::std::size_t size() const noexcept { return size_; }",
  "  constexpr bool empty() const noexcept { return size_ == 0; }",
  "  constexpr T &operator[](::std::size_t i) const { return data_[i]; }",
  "  constexpr T *begin() const noexcept { return data_; }",
  "  constexpr T *end() const noexcept { return data_ + size_; }",
  "",
  " private:",
  "  T *data_ = nullptr;",
  "  ::std::size_t size_ = 0;",
  "};",
  "#endif",
  "",
  "/* The text copied into the arena, by its length: a NUL inside is kept, and",
  " * a view with none at its end needs none. */",
  "inline ::nish_str *str(::std::string_view text) {",
  "  return ::nish_str_new(text.data(), text.size());",
  "}",
  "inline ::nish_str *maybe_str(::std::optional<::std::string_view> text) {",
  "  return text ? ::nish::str(*text) : nullptr;",
  "}",
  "/* The library's own bytes, valid until the arena they are in is reset. */",
  "inline ::std::string_view text(const ::nish_str *s) {",
  "  return ::std::string_view(s->data, static_cast<::std::size_t>(s->len));",
  "}",
  "inline ::std::optional<::std::string_view> maybe_text(const ::nish_str *s) {",
  "  return s == nullptr ? ::std::nullopt : ::std::make_optional(::nish::text(s));",
  "}",
  "/* An array over the caller's elements, which are not copied. The header of",
  " * it is in the arena, since the library may keep the array. */",
  "template <class T>",
  "::nish_array *array(span<T> items) {",
  "  auto *a = static_cast<::nish_array *>(::nish_alloc_struct(sizeof(::nish_array)));",
  "  a->len = items.size();",
  "  a->cap = items.size();",
  "  a->data = static_cast<char *>(",
  "      static_cast<void *>(const_cast<::std::remove_cv_t<T> *>(items.data())));",
  "  return a;",
  "}",
  "template <class T>",
  "::nish_array *maybe_array(::std::optional<span<T>> items) {",
  "  return items ? ::nish::array<T>(*items) : nullptr;",
  "}",
  "template <class T>",
  "span<T> view(const ::nish_array *a) {",
  "  return span<T>(static_cast<T *>(static_cast<void *>(a->data)),",
  "                 static_cast<::std::size_t>(a->len));",
  "}",
  "template <class T>",
  "::std::optional<span<T>> maybe_view(const ::nish_array *a) {",
  "  return a == nullptr ? ::std::nullopt : ::std::make_optional(::nish::view<T>(a));",
  "}",
  "",
  "namespace detail {",
  "/* A handle the library is about to use: it does not check for NULL. */",
  "template <class H>",
  "H *need(H *handle) {",
  "  if (handle == nullptr) {",
  '    ::nish::panic("a handle that is empty, moved from or released was used");',
  "  }",
  "  return handle;",
  "}",
  "/* An optional handle: a null pointer and an empty object are both `null`. */",
  "template <class H>",
  "auto raw(const H *handle) -> decltype(handle->get()) {",
  "  return handle == nullptr ? nullptr : handle->get();",
  "}",
  "}  // namespace detail",
  "",
  "}  // namespace NISH_HPP_ABI",
  "}  // namespace nish",
  "#endif",
]

/** How one C type crosses: its C++ type, and what goes around the expression that converts it. */
class Crossing {
  cpp: string
  before: string
  after: string

  constructor(cpp: string, before: string, after: string) {
    this.cpp = cpp
    this.before = before
    this.after = after
  }
}

/** The C++ header, over the C one `--emit-header` writes in the same run. */
export const generateHpp = (compilation: Compilation, fns: ExternalFunction[], outFile: string): string => {
  const table = compilation.table
  const guard = `${HEADER_GUARD_PREFIX}_${guardStem(outFile)}_HPP`
  const space = namespaceName(outFile)
  const handles = headerHandles(compilation, fns)
  const base = compilation.workingDir
  const cHeader = relativePath(
    dirname(resolvePath(base, outFile)),
    resolvePath(base, compilation.opts.emitHeader)
  )
  const lines: string[] = []
  lines.push(banner(compilation, "--emit-hpp", "/* "))
  lines.push(" *")
  lines.push(" * C++17 over the C header it includes: build and link as that one says.")
  if (handles.length > 0) {
    lines.push(" * An object of a class below owns a handle and closes it when it goes away,")
    lines.push(" * so it can be moved and not copied. Close a child before what it was opened")
    lines.push(" * from, and every handle before the arena is reset.")
  }
  lines.push(" * A returned std::string_view or nish::span is a view of memory the library")
  lines.push(" * does not give away: the arena's, gone at nish_reset_arena() or")
  lines.push(" * nish_arena_release(), or that of a span passed in. Copy what has to live")
  lines.push(" * longer. An array passed in is the caller's own memory: keep it alive while")
  lines.push(" * the library or a returned span may hold it. */")
  lines.push(`#ifndef ${guard}`)
  lines.push(`#define ${guard}`)
  lines.push("")
  lines.push("#if (defined(_MSVC_LANG) ? _MSVC_LANG : __cplusplus) < 201703L")
  lines.push('#error "this header needs C++17 or later"')
  lines.push("#endif")
  lines.push("")
  lines.push(`#include "${cHeader}"`)
  lines.push("")
  lines.push("#include <cstddef>")
  lines.push("#include <cstdint>")
  lines.push("#include <iterator>")
  lines.push("#include <optional>")
  lines.push("#include <string_view>")
  lines.push("#include <type_traits>")
  lines.push("#include <utility>")
  lines.push("#include <variant>")
  lines.push("#if __has_include(<version>)")
  lines.push("#include <version>")
  lines.push("#endif")
  lines.push("#if defined(__cpp_lib_expected)")
  lines.push("#include <expected>")
  lines.push("#endif")
  lines.push("#if defined(__cpp_lib_span)")
  lines.push("#include <span>")
  lines.push("#endif")
  lines.push("")
  pushAll(lines, support())
  lines.push("")
  lines.push(`namespace ${space} {`)
  lines.push("inline namespace NISH_HPP_ABI {")
  pushAll(lines, borrowedNames(compilation, fns))
  if (handles.length > 0) {
    lines.push("")
    pushAll(
      lines,
      handles.map((h) => `class ${cStructName(h.info.symbol)};`)
    )
  }
  for (const h of handles) {
    pushAll(lines, handleClass(table, fns, h.info, space))
  }

  let lastPath = ""
  let anyModule = false
  for (const fn of fns) {
    if (!anyModule || fn.unit.name !== lastPath) {
      lines.push("")
      lines.push(`/* ${fn.unit.name} */`)
      lastPath = fn.unit.name
      anyModule = true
    }
    if (fn.sig.name === "main") {
      lines.push(tsSignatureLine(table, fn.sig, "/* ", OWNED_MAIN))
      continue
    }
    if (cPrototype(table, fn).length === 0) {
      lines.push(tsSignatureLine(table, fn.sig, "/* ", NO_C_SPELLING))
      continue
    }
    const owner = fn.sig.owner
    if (owner !== null && owner.handle && fn.sig.decl.kind === NodeKind.Constructor) {
      lines.push(tsSignatureLine(table, fn.sig, "/* ", NOT_WRAPPED))
      continue
    }
    lines.push(tsSignatureLine(table, fn.sig, "/* ", `${elementNotes(table, fn)} */`))
    pushAll(lines, wrapper(table, fn, space))
  }
  if (!anyModule) {
    lines.push("")
    lines.push("/* No callable functions: every function is internal or the entry point. */")
  }

  lines.push("")
  lines.push("}  // namespace NISH_HPP_ABI")
  lines.push(`}  // namespace ${space}`)
  lines.push("")
  lines.push(`#endif /* ${guard} */`)
  lines.push("")
  return lines.join("\n")
}

/** What the header says after a handle class's constructor, which needs an allocated object. */
const NOT_WRAPPED: string = ": not wrapped; call an exported function that opens one. */"

/** `using ::Point;` for each struct, enum and enum member of the C header, so the namespace has them all. */
const borrowedNames = (compilation: Compilation, fns: ExternalFunction[]): string[] => {
  const table = compilation.table
  // C keeps a struct's tag apart from a function of the same name; a
  // using-declaration would bring in both, beside the wrapper.
  const taken = new StringSet()
  const declared = fns.filter((fn) => declaredInC(table, fn))
  for (const ident of declared.map((fn) => cFunctionName(fn.sig.name).ident)) {
    taken.add(ident)
  }
  const lines: string[] = [""]
  for (const layout of headerLayouts(compilation)) {
    pushUsing(lines, taken, cStructName(layout.info.symbol))
  }
  for (const info of describedStructs(compilation)) {
    pushUsing(lines, taken, cStructName(info.symbol))
  }
  for (const e of headerEnums(compilation, fns)) {
    const name = cEnumName(e.info.symbol)
    pushUsing(lines, taken, name)
    for (const member of e.info.memberNames) {
      pushUsing(lines, taken, cEnumMember(name, member))
    }
  }
  return lines.length > 1 ? lines : []
}

const pushUsing = (lines: string[], taken: StringSet, name: string): void => {
  if (taken.add(name)) {
    lines.push(`using ::${name};`)
  }
}

/** The class that owns one handle, its methods declared and defined further down. */
const handleClass = (
  table: TypeTable,
  fns: ExternalFunction[],
  info: StructInfo,
  space: string
): string[] => {
  const name = cStructName(info.symbol)
  const free = cFunctionName(handleFreeSymbol(info)).ident
  const raw = `struct ::${name} *`
  const lines: string[] = []
  lines.push("")
  lines.push(`/* Owns one ${info.name}: ${free} closes it. */`)
  lines.push(`class ${name} {`)
  lines.push(" public:")
  lines.push(`  ${name}() noexcept = default;`)
  lines.push(`  explicit ${name}(${raw}handle) noexcept : handle_(handle) {}`)
  lines.push(`  ${name}(const ${name} &) = delete;`)
  lines.push(`  ${name} &operator=(const ${name} &) = delete;`)
  lines.push(`  ${name}(${name} &&other) noexcept : handle_(other.release()) {}`)
  lines.push(`  ${name} &operator=(${name} &&other) noexcept {`)
  lines.push("    reset(other.release());")
  lines.push("    return *this;")
  lines.push("  }")
  lines.push(`  ~${name}() { reset(); }`)
  lines.push("")
  lines.push("  explicit operator bool() const noexcept { return handle_ != nullptr; }")
  lines.push(`  ${raw}get() const noexcept { return handle_; }`)
  lines.push(`  ${raw}release() noexcept { return ::std::exchange(handle_, nullptr); }`)
  lines.push(`  void reset(${raw}handle = nullptr) noexcept {`)
  lines.push(`    ${raw}old = ::std::exchange(handle_, handle);`)
  lines.push(`    ::${free}(old);`)
  lines.push("  }")
  const methods: string[] = []
  for (const fn of fns) {
    const owner = methodOwner(fn)
    if (owner !== null && owner.symbol === info.symbol && declaredInC(table, fn)) {
      methods.push(`  ${heading(table, fn, space, memberName(fn, name))};`)
    }
  }
  if (methods.length > 0) {
    lines.push("")
    pushAll(lines, methods)
  }
  lines.push("")
  lines.push(" private:")
  lines.push(`  ${raw}handle_ = nullptr;`)
  lines.push("};")
  return lines
}

/** The handle class `fn` is a method of, or `null`: a static method and a constructor are not. */
const methodOwner = (fn: ExternalFunction): StructInfo | null => {
  const { owner, paramNames, decl } = fn.sig
  if (owner === null || !owner.handle || decl.kind === NodeKind.Constructor) {
    return null
  }
  return paramNames.length > 0 && paramNames[0] === "this" ? owner : null
}

/** `open`, of `Pair.open`: a method's own name. */
const ownName = (sourceName: string): string => {
  const dot = sourceName.indexOf(".")
  return dot < 0 ? sourceName : sourceName.substring(dot + 1)
}

/** What a method is called in its class: its own name, unless C++ or the class has that. */
const memberName = (fn: ExternalFunction, className: string): string => {
  const name = ownName(fn.sig.sourceName)
  if (!isCppIdentifier(name)) {
    return cFunctionName(fn.sig.name).ident
  }
  const clashes =
    name === className ||
    handleMembers().indexOf(name) >= 0 ||
    isCKeyword(name) ||
    isIncludedName(name) ||
    isLibraryMacro(name)
  if (!clashes) {
    return name
  }
  const taken = new StringSet()
  taken.add(className)
  for (const member of handleMembers()) {
    taken.add(member)
  }
  const owner = fn.sig.owner
  if (owner !== null) {
    for (const child of owner.methodSigs) {
      taken.add(ownName(child.sourceName))
    }
  }
  return freeName(`${name}_`, taken)
}

/** One parameter of a wrapper: its name, and how it is taken and passed on. */
class CppParam {
  name: string
  way: Crossing

  constructor(name: string, way: Crossing) {
    this.name = name
    this.way = way
  }
}

/** The parameters a wrapper lists: a method's receiver is the object it is called on. */
const cppParams = (table: TypeTable, fn: ExternalFunction, space: string): CppParam[] => {
  const sig = fn.sig
  const method = methodOwner(fn) !== null
  const types = paramCTypes(table, fn)
  const names = paramNames(sig.paramNames, types)
  const out: CppParam[] = []
  let i = 0
  while (i < names.length && i < types.length && i < sig.paramTypes.length) {
    if (i > 0 || !method) {
      out.push(new CppParam(names[i], goingIn(table, fn, sig.paramTypes[i], types[i], space)))
    }
    i = i + 1
  }
  return out
}

/** `::std::int32_t tryPair(::std::string_view name)`: a declaration, and a definition's first line. */
const heading = (table: TypeTable, fn: ExternalFunction, space: string, name: string): string => {
  const params = cppParams(table, fn, space).map((p): string => {
    const t = p.way.cpp
    return `${t}${t.endsWith("&") ? "" : spaceAfter(t)}${p.name}`
  })
  const ret = returned(table, fn, space)
  return `${ret}${spaceAfter(ret)}${name}(${params.join(", ")})${methodOwner(fn) === null ? "" : " const"}`
}

/** The definition of one wrapper: convert, call the C function, convert back. */
const wrapper = (table: TypeTable, fn: ExternalFunction, space: string): string[] => {
  const sig = fn.sig
  const owner = methodOwner(fn)
  const ident = cFunctionName(sig.name).ident
  const given = cppParams(table, fn, space).map((p): string => `${p.way.before}${p.name}${p.way.after}`)
  const own = owner === null ? "" : `::nish::detail::need(this->handle_)${given.length === 0 ? "" : ", "}`
  const call = `::${ident}(${own}${given.join(", ")})`
  const className = owner === null ? "" : cStructName(owner.symbol)
  const name = owner === null ? ident : `${className}::${memberName(fn, className)}`
  const lines: string[] = []
  lines.push(`inline ${heading(table, fn, space, name)} {`)
  const t = sig.returnType
  if (table.kindOf(t) !== K_RESULT) {
    const way = comingOut(table, fn, t, cType(table, t, POS_RETURN, false), space)
    lines.push(`  ${t === T_VOID ? "" : "return "}${way.before}${call}${way.after};`)
    lines.push("}")
    return lines
  }
  const word = table.resultByValue(t)
  const read = word ? "result.as." : "result->"
  const whole = returned(table, fn, space)
  const bad = armOut(table, fn, table.errOf(t), space)
  lines.push(`  const auto result = ${call};`)
  lines.push(`  if (!${word ? "result.ok" : "result->ok"}) {`)
  lines.push(`    return ${whole}(::nish::unexpect, ${bad.before}${read}error${bad.after});`)
  lines.push("  }")
  if (table.okOf(t) === T_VOID) {
    lines.push(`  return ${whole}(::std::in_place);`)
  } else {
    const good = armOut(table, fn, table.okOf(t), space)
    lines.push(`  return ${whole}(::std::in_place, ${good.before}${read}value${good.after});`)
  }
  lines.push("}")
  return lines
}

/** How the value or the error of a `Result`, a field of the C struct, is given back. */
const armOut = (table: TypeTable, fn: ExternalFunction, t: i32, space: string): Crossing =>
  comingOut(table, fn, t, cFieldType(table, t), space)

/** The C++ type a wrapper returns. */
const returned = (table: TypeTable, fn: ExternalFunction, space: string): string => {
  const t = fn.sig.returnType
  if (table.kindOf(t) !== K_RESULT) {
    return comingOut(table, fn, t, cType(table, t, POS_RETURN, false), space).cpp
  }
  const ok = table.okOf(t)
  const err = table.errOf(t)
  const good = ok === T_VOID ? "void" : armOut(table, fn, ok, space).cpp
  const bad = armOut(table, fn, err, space).cpp
  return `::nish::result<${good}, ${bad}>`
}

/** The C prototype's parameter names, less the macros only the C++ library brings. */
const paramNames = (names: string[], types: string[]): string[] => {
  const spelled = cNamesBeside(names, types)
  const taken = new StringSet()
  for (const name of spelled) {
    taken.add(name)
  }
  return spelled.map((name): string => (isLibraryMacro(name) ? freeName(`${name}_`, taken) : name))
}

/** `cpp` through the `::nish` function `helper`, or for `| null` an optional through its `maybe_` one. */
const converted = (maybe: boolean, cpp: string, helper: string): Crossing =>
  maybe
    ? new Crossing(`::std::optional<${cpp}>`, `::nish::maybe_${helper}(`, ")")
    : new Crossing(cpp, `::nish::${helper}(`, ")")

/** How an argument of type `t`, `c` in the C prototype, is taken and passed on. */
const goingIn = (table: TypeTable, fn: ExternalFunction, t: i32, c: string, space: string): Crossing => {
  const bare = table.stripNull(t)
  const maybe = table.isNullable(t)
  const handle = handleIn(table, fn, t)
  if (handle !== null) {
    const name = `const ::${space}::${cStructName(handle.symbol)}`
    return maybe
      ? new Crossing(`${name} *`, "::nish::detail::raw(", ")")
      : new Crossing(`${name} &`, "::nish::detail::need(", ".get())")
  }
  if (bare === T_STRING) {
    return converted(maybe, "::std::string_view", "str")
  }
  // The C header's `const` does not follow a write made once `| null` is ruled out.
  const elem = cppElementOf(table, bare, maybe ? "" : c)
  if (elem.length > 0) {
    return converted(maybe, `::nish::span<${elem}>`, `array<${elem}>`)
  }
  return new Crossing(qualified(c), "", "")
}

/** How a result of type `t`, `c` in the C header, is given back. */
const comingOut = (table: TypeTable, fn: ExternalFunction, t: i32, c: string, space: string): Crossing => {
  const bare = table.stripNull(t)
  const maybe = table.isNullable(t)
  const handle = handleIn(table, fn, t)
  if (handle !== null) {
    const name = `::${space}::${cStructName(handle.symbol)}`
    return new Crossing(name, `${name}(`, ")")
  }
  if (bare === T_STRING) {
    return converted(maybe, "::std::string_view", "text")
  }
  const elem = cppElementOf(table, bare, c)
  if (elem.length > 0) {
    return converted(maybe, `::nish::span<${elem}>`, `view<${elem}>`)
  }
  return new Crossing(qualified(c), "", "")
}

/** The handle class `t` is, `| null` or not. One inside a `Result` is that `Result`'s to unwrap. */
const handleIn = (table: TypeTable, fn: ExternalFunction, t: i32): StructInfo | null =>
  table.kindOf(table.stripNull(t)) === K_RESULT ? null : signatureHandle(fn.unit.checker.program, table, t)

/** `const double` for an array of numbers the host only reads, or "" for any other type. */
const cppElementOf = (table: TypeTable, bare: i32, c: string): string => {
  const view = typedView(table, bare)
  if (view === null) {
    return ""
  }
  // A parameter may be called `uint8_t`, and hides the type inside the wrapper.
  const elem = qualified(view.cElem)
  return c.startsWith("const ") || table.isReadonlyArray(bare) ? `const ${elem}` : elem
}

/** A C type spelled from the global namespace, where the C header declared it. */
const qualified = (c: string): string => {
  const lead = c.startsWith("const ") ? "const " : ""
  const rest = c.substring(lead.length)
  if (rest.startsWith("struct ")) {
    return `${lead}struct ::${rest.substring(7)}`
  }
  const star = rest.indexOf(" ")
  const word = star < 0 ? rest : rest.substring(0, star)
  return word === "void" || word === "bool" || word === "double" || word === "float" ? c : `${lead}::${rest}`
}

/** Whether the C++ library, not the C header's includes, may define `name` as a macro. */
const isLibraryMacro = (name: string): boolean => {
  if (lowerMacros().indexOf(name) >= 0 || name.startsWith("L_") || name.startsWith("P_")) {
    return true
  }
  let i = 0
  while (i < name.length) {
    const c = name.charCodeAt(i)
    if (c >= CHAR_LOWER_A && c <= CHAR_LOWER_Z) {
      return false
    }
    i = i + 1
  }
  // A lone capital is no macro of a library's, and is what a matrix is called.
  return name.length > 1
}

const isCppLetter = (c: i32): boolean =>
  (c >= CHAR_LOWER_A && c <= CHAR_LOWER_Z) || (c >= CHAR_UPPER_A && c <= CHAR_UPPER_Z)

const isCppIdentifierByte = (c: i32): boolean =>
  isCppLetter(c) || (c >= CHAR_ZERO && c <= CHAR_NINE) || c === CHAR_UNDERSCORE

const isCppIdentifier = (name: string): boolean => {
  let i = 0
  while (i < name.length) {
    if (!isCppIdentifierByte(name.charCodeAt(i))) {
      return false
    }
    i = i + 1
  }
  return name.length > 0
}

/** `lib` for `build/lib.hpp`, moved off a word C++ or its library has. */
const namespaceName = (outFile: string): string => {
  const file = basename(outFile)
  let stem = stripHeaderSuffix(file)
  if (endsWithFold(file, ".hh")) {
    stem = file.substring(0, file.length - 3)
  } else if (endsWithFold(file, ".hxx")) {
    stem = file.substring(0, file.length - 4)
  }
  const out = new StringBuilder()
  // C++ reserves a global name that starts with `_`.
  if (stem.length === 0 || !isCppLetter(stem.charCodeAt(0))) {
    out.add("n")
  }
  let i = 0
  while (i < stem.length) {
    const c = stem.charCodeAt(i)
    out.addChar(isCppIdentifierByte(c) ? c : CHAR_UNDERSCORE)
    i = i + 1
  }
  const name = out.toText()
  const taken =
    isCKeyword(name) ||
    isLibraryName(name) ||
    isLibraryMacro(name) ||
    platformNames().indexOf(name) >= 0 ||
    isCReservedSymbol(name)
  return taken ? `${name}_` : name
}

/** Whether every platform's C++ library has `name` where the C header would declare it. */
const isLibraryName = (name: string): boolean => isIncludedName(name) || libraryNames().indexOf(name) >= 0

/** One name the C header puts in the global namespace, and where it was declared. */
class GlobalName {
  unit: ModuleUnit
  at: Node
  ident: string
  /** The source name, for the message. */
  shown: string

  constructor(unit: ModuleUnit, at: Node, ident: string, shown: string) {
    this.unit = unit
    this.at = at
    this.ident = ident
    this.shown = shown
  }
}

/**
 * Whether the header `generateHpp` would write compiles: false, with each
 * reason reported, when the C header declares a name the namespace, the C++
 * library or a handle class's own members have.
 */
export const acceptsHpp = (compilation: Compilation, fns: ExternalFunction[]): boolean => {
  const file = basename(compilation.opts.emitHpp)
  const space = namespaceName(file)
  const handles = headerHandles(compilation, fns)
  let ok = true
  for (const g of globalNames(compilation, fns, handles)) {
    let why = ""
    let fix = "rename it"
    if (g.ident === space) {
      why = `\`${g.shown}\` is \`${g.ident}\` in C, and so is the namespace ${file} is named after`
      fix = "give the file another name"
    } else if (!g.ident.startsWith("nish_") && isLibraryName(g.ident)) {
      // The C header's own `nish_` spellings are no C++ library's.
      why = `\`${g.shown}\` is \`${g.ident}\` in C, and the C++ library has that name`
    }
    if (why.length > 0) {
      compilation.sink.report(g.unit.source, g.at.start, g.at.end, `${why}${WOULD_NOT_COMPILE}${fix}`)
      ok = false
    }
  }
  for (const h of handles) {
    const at = h.info.decl.children[0]
    if (isWrapperMember(h.info.symbol)) {
      const why = `every handle's class has a member \`${h.info.name}\``
      compilation.sink.report(h.unit.source, at.start, at.end, `${why}${WOULD_NOT_COMPILE}rename it`)
      ok = false
    }
  }
  return ok
}

/** Whether every wrapper class has a member of the C name `symbol` has. */
const isWrapperMember = (symbol: string): boolean => handleMembers().indexOf(cStructName(symbol)) >= 0

/** Every name the C header declares at file scope. */
const globalNames = (
  compilation: Compilation,
  fns: ExternalFunction[],
  handles: HeaderRecord[]
): GlobalName[] => {
  const table = compilation.table
  const out: GlobalName[] = []
  const declared = fns.filter((fn) => declaredInC(table, fn))
  const idents = declared.map((fn) => cFunctionName(fn.sig.name).ident)
  let i = 0
  while (i < declared.length && i < idents.length) {
    const fn = declared[i]
    out.push(new GlobalName(fn.unit, sigNameNode(fn.sig), idents[i], fn.sig.sourceName))
    i = i + 1
  }
  const layouts = new StringSet()
  for (const layout of headerLayouts(compilation)) {
    layouts.add(layout.info.symbol)
  }
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      // An imported class is in its importer's list too.
      if (info.origin !== unit.source || (info.layout && !layouts.has(info.symbol))) {
        continue
      }
      out.push(new GlobalName(unit, info.decl.children[0], cStructName(info.symbol), info.name))
    }
  }
  const frees = handles.map((h) => cFunctionName(handleFreeSymbol(h.info)).ident)
  i = 0
  while (i < handles.length && i < frees.length) {
    const h = handles[i]
    out.push(new GlobalName(h.unit, h.info.decl.children[0], frees[i], `${h.info.name}[Symbol.dispose]`))
    i = i + 1
  }
  for (const e of headerEnums(compilation, fns)) {
    const at = e.info.decl.children[0]
    const name = cEnumName(e.info.symbol)
    out.push(new GlobalName(e.unit, at, name, e.info.name))
    for (const member of e.info.memberNames) {
      const ident = cEnumMember(name, member)
      out.push(new GlobalName(e.unit, at, ident, `${e.info.name}.${member}`))
    }
  }
  return out
}
