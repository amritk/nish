// `nish c-import --lang c++`: which of a C++ header's declarations a Nish
// module binds, and the module and the shim that bind them (WP99 S19,
// `docs/wp99-native-interop.md` §6.10).
//
// Like the C reader, it parses no C++: it walks the AST clang prints. Unlike
// it, the AST does not say which type a name inside another type means:
// clang spells `const Id *` as the header wrote it. So the walk records every
// type name with its scope, from every included file, and `lookup` finds a name
// the way C++ does, from the scope of its declaration outward. A scope whose
// names the walk cannot all know (one with a `using namespace`, or a class
// with a template for a base) is opaque: a name not found there is refused,
// since an outer type of the same name could be the wrong one.
//
// Nothing here is trusted to have read the header correctly. The shim is
// compiled before anything is written, with each argument converted to the
// type this file read, and a function whose wrapper clang refuses is listed
// as not bound.
//
// The security record is `docs/security/c-import.md`.

import { isCReservedSymbol } from "../../capabilities/c-symbols"
import { builtinTypeName } from "../../checker/annotations"
import { StringMap, StringSet } from "../../support/map"
import { StringBuilder, splitByte } from "../../support/strings"
import { AstNext, AstStream } from "./ast-stream"
import {
  CImportArgs,
  Importer,
  WordKind,
  clangText,
  isClassReserved,
  isIdent,
  nishName,
  reportLine,
  trimSpaces,
} from "./c-import"
import { closingParen } from "./companion"
import {
  CppKind,
  CppReference,
  CppType,
  cppPrefix,
  crossing,
  errorSymbol,
  lastName,
  madeSymbol,
  refusedCpp,
  scoped,
  scopeOf,
  shimDelete,
  shimHead,
  shimWrapper,
  spellCpp,
  suffixOf,
} from "./cpp"
import { indented, isHandleMember, unusedLocal } from "./handles"
import { CHAR_SIGN_LINE, charSignOf } from "./model"

/** How far an alias may lead to another: past any header, and short of the stack. */
const MAX_ALIASES: i32 = 64

/** What a name stands for. */
enum CppNameKind {
  Alias = 0,
  Class = 1,
  Enum = 2,
  Unknown = 3,
}

/** `lookup`'s answers besides an index: no such name in this scope, and a name that cannot be told. */
const NOT_HERE: i32 = -1
const UNTOLD: i32 = -2

/** The generated class whose methods hold the bodies that read a lent handle. */
const LENT_CLASS: string = "Lent"
const NOT_COMPILED: string = "clang does not compile a call of it from outside"

/** A name that stands for a type. Its index in `types` is its place in the header. */
class CppName {
  /** Without the leading `::`. */
  qualified: string
  /** The type an alias stands for, as its declaration spells it, and the scope that was read in. */
  spelling: string = ""
  scope: string = ""
  kind: CppNameKind
  /** The class or the enum it names, for those kinds. */
  index: i32 = -1

  constructor(kind: CppNameKind, qualified: string) {
    this.kind = kind
    this.qualified = qualified
  }
}

/** A function, member function or constructor. */
class CppFunc {
  /** Its own name: `add`, `operator==`. */
  name: string = ""
  /** The scope its parameter types are read in, which is its class for a member. */
  scope: string = ""
  /** How many type names came before it. */
  before: i32 = 0
  qualType: string = ""
  paramNames: string[]
  paramTypes: string[]
  line: i64 = 0
  doc: string = ""
  isStatic: boolean = false
  /** An operator written as a free function, whose first parameter is the object. */
  isFreeOperator: boolean = false
  /** Unique, so that what clang refused is known again in the next plan. */
  id: i32 = 0
  /** What `signatureOf` read, once it has. */
  signature: CppSignature | null = null

  constructor() {
    this.paramNames = []
    this.paramTypes = []
  }
}

/** A class or struct. */
class CppClass {
  qualified: string
  /** Whether a bound file defines it where the module can name it. */
  isBound: boolean = false
  isComplete: boolean = false
  /** Why the class has no handle whatever its members are, or empty. */
  why: string = ""
  /** Its bases, as indices in `classes`, and whether each is public. */
  bases: i32[]
  publicBases: boolean[]
  /** Every name a member declares, which hides a base's. */
  members: StringSet
  ctors: CppFunc[]
  /** Its public methods, a base's that it does not hide included. */
  methods: CppFunc[]
  line: i64 = 0
  doc: string = ""

  constructor(qualified: string) {
    this.qualified = qualified
    this.bases = []
    this.publicBases = []
    this.members = new StringSet()
    this.ctors = []
    this.methods = []
  }
}

/** A declaration the header holds and no module can bind. */
class CppNote {
  name: string
  why: string
  line: i64

  constructor(name: string, why: string, line: i64) {
    this.name = name
    this.why = why
    this.line = line
  }
}

/** A function's type, taken apart. */
class CppSignature {
  params: CppType[]
  result: CppType
  isConst: boolean = false
  /** Whether only an object about to go has it: `f() &&`, which overloads `f() &`. */
  isMoved: boolean = false
  /** Why no wrapper calls it, or empty. */
  why: string = ""

  constructor() {
    this.params = []
    this.result = refusedCpp("")
  }
}

/** How a wrapper and the Nish function over it are written for one `CppFunc`. */
class CppCall {
  /** What the module calls it. */
  name: string = ""
  /** How a message names it: `Counter.add`. */
  label: string = ""
  /** The name in the module of the class it belongs to, or empty. */
  owner: string = ""
  /** What its wrapper is dropped by. */
  key: string = ""
  /** The class it is a method of, or -1. */
  self: i32 = -1
  /** The class a constructor makes, or -1. */
  makes: i32 = -1
  /** The C++ before the arguments: `::app::f(`. */
  open: string = ""
  /** And after them. */
  close: string = ")"
}

const isBuiltinWord = (word: string): boolean =>
  word === "void" ||
  word === "bool" ||
  word === "char" ||
  word === "short" ||
  word === "int" ||
  word === "long" ||
  word === "signed" ||
  word === "unsigned" ||
  word === "float" ||
  word === "double" ||
  word === "auto" ||
  word === "wchar_t" ||
  word === "char8_t" ||
  word === "char16_t" ||
  word === "char32_t"

/** Whether `word` says in front of a type name which kind of type it names. */
const isTagWord = (word: string): boolean =>
  word === "struct" || word === "class" || word === "enum" || word === "union" || word === "typename"

/** Where `spelling` stops being words: at its first `*`, `&`, `(`, `[` or `<`. */
const endOfWords = (spelling: string): i32 => {
  for (let i = 0; i < spelling.length; i++) {
    const c = spelling.charCodeAt(i)
    if (c === 42 || c === 38 || c === 40 || c === 91 || c === 60) {
      return i
    }
  }
  return spelling.length
}

/** Where the first `(` of `spelling` outside any `<>` is, or -1. */
const openParen = (spelling: string): i32 => {
  let depth = 0
  for (let i = 0; i < spelling.length; i++) {
    const c = spelling.charCodeAt(i)
    if (c === 60) {
      depth += 1
    } else if (c === 62) {
      depth -= 1
    } else if (c === 40 && depth === 0) {
      return i
    }
  }
  return -1
}

/** Whether `c` is part of a word after a type: a letter or `_`. */
const isCppWordByte = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95

/** `qualified` as one identifier: `app_Counter`. */
const joinedWords = (qualified: string): string => {
  const scope = scopeOf(qualified)
  return scope.length > 0 ? `${joinedWords(scope)}_${lastName(qualified)}` : qualified
}

/**
 * Whether the generated module may not declare `name`: it is Nish's own, or the
 * module's text uses it, or an exported function of that name would take a
 * symbol the C library, the loader or the entry module has.
 */
const isTakenName = (name: string): boolean =>
  isClassReserved(name) ||
  builtinTypeName(name) ||
  isCReservedSymbol(name) ||
  name.startsWith("nish_") ||
  name === "Ok" ||
  name === "Err" ||
  name === "Function" ||
  name === "Proxy" ||
  name === "Reflect" ||
  name === "globalThis" ||
  name === "main" ||
  name === "memory" ||
  name === "layout" ||
  name === "views"

/** `name` as the generated module declares it: with a trailing `_` where the name alone is taken. */
const moduleName = (name: string): string => (isTakenName(name) ? `${name}_` : name)

/** Whether the last pointer of `type` is itself `const`. */
const isTopConst = (type: CppType): boolean => {
  const last = type.pointers.length - 1
  return last >= 0 && last < type.pointers.length && type.pointers[last]
}

const countLines = (text: string): i32 => splitByte(text, 10).length - 1

const isCppComparison = (name: string): boolean => name === "operator==" || name === "operator<"

/** Whether `name` is an operator's: `operator+`, `operator bool`, and not `operators`. */
const isOperator = (name: string): boolean => name.startsWith("operator") && !isIdent(name)

/** Whether `node` declares a template or one of its specialisations. */
const isTemplate = (c: Importer, node: i32): boolean =>
  c.kindIs(node, "ClassTemplateDecl") ||
  c.kindIs(node, "FunctionTemplateDecl") ||
  c.kindIs(node, "VarTemplateDecl") ||
  c.kindIs(node, "TypeAliasTemplateDecl") ||
  c.kindIs(node, "ClassTemplateSpecializationDecl") ||
  c.kindIs(node, "ClassTemplatePartialSpecializationDecl") ||
  c.kindIs(node, "VarTemplateSpecializationDecl") ||
  c.kindIs(node, "VarTemplatePartialSpecializationDecl")

/** Whether `node` declares a type, so that a `using` of it brings one in. */
const isTypeDecl = (c: Importer, node: i32): boolean =>
  c.kindIs(node, "CXXRecordDecl") ||
  c.kindIs(node, "EnumDecl") ||
  c.kindIs(node, "TypedefDecl") ||
  c.kindIs(node, "TypeAliasDecl") ||
  c.kindIs(node, "ClassTemplateDecl") ||
  c.kindIs(node, "TypeAliasTemplateDecl")

/** What the parameter types from `from` on add to an overload's name: `_int_const_char_ptr`. */
const overloadSuffix = (params: CppType[], from: i32): string => {
  const out = new StringBuilder()
  for (let i = 0; i < params.length; i++) {
    const type = params[i]
    if (i >= from) {
      out.add("_")
      out.add(suffixOf(type))
    }
  }
  return out.isEmpty() ? "_void" : out.toText()
}

/**
 * The name and parameter types of `f`, by which C++ tells it from its overloads
 * in `scope`: a friend's own scope is the class that names it, not where it is.
 */
const signatureKey = (f: CppFunc, signature: CppSignature, scope: string): string => {
  const out = new StringBuilder()
  out.add(scoped(scope, f.name))
  for (let i = 0; i < signature.params.length && i < f.paramTypes.length; i++) {
    const type = signature.params[i]
    out.add(i === 0 ? "(" : ", ")
    out.add(type.kind === CppKind.Refused ? f.paramTypes[i] : spellCpp(type, true))
  }
  if (signature.isMoved) {
    out.add(" &&")
  }
  return out.toText()
}

/** Why `node`, a member of a class, is not bound. */
const unboundMember = (c: Importer, node: i32): string => {
  // A member of an anonymous union or struct is an `IndirectFieldDecl` of the class around it.
  if (c.kindIs(node, "FieldDecl") || c.kindIs(node, "IndirectFieldDecl")) {
    return "a field"
  }
  if (c.kindIs(node, "VarDecl")) {
    return "a variable"
  }
  return c.kindIs(node, "CXXConversionDecl") ? "a conversion operator" : "a template"
}

/** What a type is whose spelling has the byte `c` where a word would be. */
const unreadableAt = (c: i32): string => {
  if (c === 40) {
    return "a function pointer"
  }
  return c === 91 ? "an array" : "a type c-import cannot read"
}

/** The Nish name of the C++ method `name`, which for an operator is what it does. */
const methodName = (name: string): string => {
  if (name === "operator==") {
    return "equals"
  }
  return name === "operator<" ? "lessThan" : name
}

/** Reads a C++ header through `c`'s clang and writes the module and its shim. */
export class CppImporter {
  c: Importer
  types: CppName[]
  /** Each qualified type name's index in `types`. */
  typeNames: StringMap
  /** And each type declaration's, by clang's id for it. */
  typeIds: StringMap
  /** Every namespace. */
  scopes: StringSet
  /** The inline ones, whose members are recorded in the namespace around them. */
  inlines: StringSet
  /** The names a `using` declaration brought in, each listed once however many overloads it has. */
  shadows: StringSet
  /** The scopes that hold names the walk does not know. */
  opaque: StringSet
  classes: CppClass[]
  funcs: CppFunc[]
  /** The operators written as free functions, and friends declared nowhere else. */
  operators: CppFunc[]
  friends: CppFunc[]
  notes: CppNote[]

  // ---- One plan, which `plan` starts over ----

  prefix: string = ""
  /** The keys of the wrappers clang refused, over every plan. */
  dropped: StringSet
  /** Whether each class has a handle. */
  usable: boolean[]
  names: StringMap
  owners: string[]
  /** What the report says already, since two classes inherit one method. */
  said: StringSet
  report: string[]
  reportLines: i64[]
  wrapTexts: string[]
  wrapKeys: string[]
  declares: StringBuilder
  classText: StringBuilder
  functionText: StringBuilder
  /** The methods of the class named `lentClass`, and their names. */
  lentText: StringBuilder
  lentTaken: StringSet
  lentClass: string
  constText: StringBuilder

  // ---- The numbers, last so that the object has no padding ----

  /** The id of the next function read, which no plan starts over. */
  nextId: i32 = 0
  plainChar: boolean = false

  constructor(c: Importer) {
    this.c = c
    this.types = []
    this.typeNames = new StringMap()
    this.typeIds = new StringMap()
    this.scopes = new StringSet()
    this.inlines = new StringSet()
    this.shadows = new StringSet()
    this.opaque = new StringSet()
    this.classes = []
    this.funcs = []
    this.operators = []
    this.friends = []
    this.notes = []
    this.dropped = new StringSet()
    this.usable = []
    this.names = new StringMap()
    this.owners = []
    this.said = new StringSet()
    this.report = []
    this.reportLines = []
    this.wrapTexts = []
    this.wrapKeys = []
    this.declares = new StringBuilder()
    this.classText = new StringBuilder()
    this.functionText = new StringBuilder()
    this.lentText = new StringBuilder()
    this.lentTaken = new StringSet()
    this.lentClass = LENT_CLASS
    this.constText = new StringBuilder()
  }

  // ---- Reading the AST ----

  readHeader(): void {
    const c = this.c
    const run = c.dumpAst(c.headerAbs)
    if (c.failure.length > 0) {
      return
    }
    if (run.status !== 0) {
      c.fail(`clang refused ${c.headerAbs}:\n${clangText(run.err)}`, 1)
      return
    }
    const cap = c.maxAstBytes
    const ast = new AstStream()
    if (!c.openDump(ast, c.headerAbs, cap)) {
      return
    }
    c.bindFile(c.headerAbs)
    let bound: i64 = 0
    let answer = ast.next()
    while (answer === AstNext.Item) {
      const node = c.parseItem(ast, c.headerAbs)
      if (node < 0) {
        break
      }
      this.enter(node)
      if (c.file >= 0) {
        bound += toI64(ast.size)
        if (bound > cap) {
          c.tooMuch(cap, "")
          break
        }
      }
      this.readDecl(node, "")
      answer = ast.next()
    }
    c.endDump(ast, answer, c.headerAbs)
  }

  /** Reads each declaration inside `node`, in `scope`. */
  readChildren(node: i32, scope: string): void {
    const c = this.c
    c.trackRange(node)
    const children = c.inner(node)
    for (let i = 0; i < c.count(children); i++) {
      const child = c.doc.at(children, i)
      this.enter(child)
      this.readDecl(child, scope)
    }
  }

  /** Moves the reader to `node`, so that `file` says whether a bound file holds it. */
  enter(node: i32): void {
    this.c.trackLoc(this.c.member(node, "loc"))
    this.c.file = this.c.boundFile(this.c.curFile)
  }

  /** Reads `node`, a declaration of namespace `scope`. */
  readDecl(node: i32, scope: string): void {
    const c = this.c
    if (c.kindIs(node, "NamespaceDecl")) {
      const name = c.text(node, "name")
      // The members of an inline namespace and of an unnamed one are found in
      // the namespace around it.
      const isInline = name.length > 0 && c.flag(node, "isInline")
      const inside = name.length === 0 || isInline ? scope : scoped(scope, name)
      this.scopes.add(inside)
      if (isInline) {
        this.scopes.add(scoped(scope, name))
        this.inlines.add(scoped(scope, name))
      }
      this.readChildren(node, inside)
    } else if (c.kindIs(node, "LinkageSpecDecl")) {
      this.readChildren(node, scope)
    } else if (c.kindIs(node, "FunctionDecl")) {
      this.readFunction(node, scope)
    } else if (c.kindIs(node, "UsingShadowDecl")) {
      this.noteShadow(node, scope)
      this.readShadow(node, scope)
    } else if (!this.readType(node, scope, true)) {
      if (c.kindIs(node, "UsingDirectiveDecl")) {
        // clang writes an implicit one for an unnamed namespace, whose names are already here.
        if (!c.flag(node, "isImplicit")) {
          this.opaque.add(scope)
        }
      } else if (c.kindIs(node, "NamespaceAliasDecl")) {
        this.scopes.add(scoped(scope, c.text(node, "name")))
      } else if (c.kindIs(node, "UsingEnumDecl")) {
        this.noteUsingEnum(node, scope)
      } else if (c.kindIs(node, "IndirectFieldDecl")) {
        // A member of an anonymous union, which C++ reads as a variable of the namespace.
        this.note(scoped(scope, c.text(node, "name")), "a variable")
      } else if (
        c.kindIs(node, "VarDecl") &&
        !c.flag(node, "isImplicit") &&
        c.member(node, "parentDeclContextId") < 0
      ) {
        this.note(scoped(scope, c.text(node, "name")), "a variable")
      } else if (isTemplate(c, node)) {
        this.note(scoped(scope, c.text(node, "name")), "a template")
      }
      c.trackRest(node)
    }
  }

  /** Lists what a bound file declares at the reader's place and nothing here binds. */
  note(name: string, why: string): void {
    if (this.c.file >= 0 && lastName(name).length > 0) {
      this.notes.push(new CppNote(name, why, this.c.here()))
    }
  }

  /**
   * Lists the function, variable or template that a namespace's `using`
   * declaration brings in. A `using` has a shadow for each thing it names, so
   * this sees a function that shares its name with a class, and it sees each
   * overload, of which it lists one.
   */
  noteShadow(node: i32, scope: string): void {
    const c = this.c
    const target = c.member(node, "target")
    if (isTypeDecl(c, target) || c.kindIs(target, "EnumConstantDecl")) {
      return
    }
    const name = scoped(scope, c.text(target, "name"))
    if (!this.shadows.has(name)) {
      this.shadows.add(name)
      this.note(name, "a name a `using` declaration brings in")
    }
  }

  /** Lists the enum whose enumerators `node`, a `using enum`, brings into `scope`. */
  noteUsingEnum(node: i32, scope: string): void {
    const target = this.c.member(node, "target")
    this.note(scoped(scope, this.c.text(target, "name")), "an enum a `using enum` declaration brings in")
  }

  /** Reads `node` when it declares a type, which `isPublic` says the module can name. */
  readType(node: i32, scope: string, isPublic: boolean): boolean {
    const c = this.c
    if (c.kindIs(node, "CXXRecordDecl")) {
      this.readClass(node, scope, isPublic)
      return true
    }
    if (c.kindIs(node, "EnumDecl")) {
      this.readEnum(node, scope, isPublic)
      return true
    }
    if (c.kindIs(node, "TypedefDecl") || c.kindIs(node, "TypeAliasDecl")) {
      this.readAlias(node, scope)
      return true
    }
    if (c.kindIs(node, "UsingShadowDecl")) {
      this.readShadow(node, scope)
      return true
    }
    return false
  }

  /** Records the type name `qualified`, whose first declaration stands. */
  addName(name: CppName): i32 {
    const seen = this.typeNames.get(name.qualified, -1)
    if (seen >= 0) {
      return seen
    }
    const at = this.types.length
    this.types.push(name)
    this.typeNames.set(name.qualified, at)
    return at
  }

  /** The type that `node` declares again, inside its scope or outside, or -1. */
  declaredBefore(node: i32, qualified: string): i32 {
    const previous = this.typeIds.get(this.c.text(node, "previousDecl"), -1)
    return previous >= 0 ? previous : this.typeNames.get(qualified, -1)
  }

  readAlias(node: i32, scope: string): void {
    const c = this.c
    const name = c.text(node, "name")
    const qualified = scoped(scope, name)
    const inner = c.inner(node)
    // `typedef enum { … } Mode;` gives an unnamed enum the only name it has.
    const tag = this.ownedTag(inner)
    const owned = this.typeIds.get(tag, -1)
    if (owned >= 0 && owned < this.types.length && this.types[owned].qualified.length === 0) {
      this.types[owned].qualified = qualified
      if (this.typeNames.get(qualified, -1) < 0) {
        this.typeNames.set(qualified, owned)
      }
      this.typeIds.set(c.text(node, "id"), owned)
    } else {
      if (tag.length > 0 && owned < 0) {
        this.note(qualified, "a class with no name but its `typedef`")
      }
      const alias = new CppName(CppNameKind.Alias, qualified)
      alias.spelling = c.qualType(node)
      alias.scope = scope
      this.typeIds.set(c.text(node, "id"), this.addName(alias))
    }
    c.trackRest(node)
  }

  /** The id of the enum or class a typedef with the children `inner` defines in place, or empty. */
  ownedTag(inner: i32): string {
    const c = this.c
    for (let i = 0; i < c.count(inner); i++) {
      const id = c.text(c.member(c.doc.at(inner, i), "ownedTagDecl"), "id")
      if (id.length > 0) {
        return id
      }
    }
    return ""
  }

  /** Reads the name a `using` declaration brings into `scope`. */
  readShadow(node: i32, scope: string): void {
    const c = this.c
    const target = c.member(node, "target")
    if (isTypeDecl(c, target)) {
      const at = this.typeIds.get(c.text(target, "id"), -1)
      const known = at >= 0 && at < this.types.length
      const name = new CppName(
        known ? CppNameKind.Alias : CppNameKind.Unknown,
        scoped(scope, c.text(target, "name"))
      )
      if (at >= 0 && at < this.types.length) {
        name.spelling = `::${this.types[at].qualified}`
      }
      this.addName(name)
    }
    c.trackRest(node)
  }

  readEnum(node: i32, scope: string, isPublic: boolean): void {
    const c = this.c
    const name = c.text(node, "name")
    const qualified = name.length > 0 ? scoped(scope, name) : ""
    const seen = name.length > 0 ? this.declaredBefore(node, qualified) : -1
    if (seen >= 0) {
      this.typeIds.set(c.text(node, "id"), seen)
      if (!c.hasEnumerators(node)) {
        c.trackRest(node)
        return
      }
    }
    const index = c.enums.length
    const isScoped = c.text(node, "scopedEnumTag").length > 0
    const written = c.text(c.member(node, "fixedUnderlyingType"), "desugaredQualType")
    c.readEnum(node, c.file >= 0 && isPublic)
    // The C reader knows an enum by its tag alone, and here another
    // namespace's enum has the same one.
    c.enumTags.set(`enum ${name}`, -1)
    if (index < c.enums.length) {
      const e = c.enums[index]
      if (written.length > 0) {
        e.underlying = written
      }
      if (isScoped) {
        e.constNames = e.constNames.map((constant) => `${name}_${constant}`)
      }
    }
    if (seen >= 0 && seen < this.types.length) {
      this.types[seen].index = index
      return
    }
    const entry = new CppName(CppNameKind.Enum, qualified)
    entry.index = index
    if (name.length > 0) {
      this.typeIds.set(c.text(node, "id"), this.addName(entry))
    } else {
      this.typeIds.set(c.text(node, "id"), this.types.length)
      this.types.push(entry)
    }
  }

  readClass(node: i32, scope: string, isPublic: boolean): void {
    const c = this.c
    const name = c.text(node, "name")
    if (name.length === 0 || c.flag(node, "isImplicit")) {
      c.trackRest(node)
      return
    }
    let at = this.declaredBefore(node, scoped(scope, name))
    if (at < 0 || at >= this.types.length || this.types[at].kind !== CppNameKind.Class) {
      const entry = new CppName(CppNameKind.Class, scoped(scope, name))
      entry.index = this.classes.length
      this.classes.push(new CppClass(entry.qualified))
      at = this.addName(entry)
    }
    this.typeIds.set(c.text(node, "id"), at)
    const index = at >= 0 && at < this.types.length ? this.types[at].index : -1
    if (index < 0 || index >= this.classes.length) {
      c.trackRest(node)
      return
    }
    const owner = this.classes[index]
    if (!c.flag(node, "completeDefinition")) {
      if (!owner.isComplete && c.file >= 0 && isPublic) {
        // Bound, so that the report names it when no definition follows.
        owner.isBound = true
        owner.line = c.here()
      }
      c.trackRest(node)
      return
    }
    owner.isComplete = true
    owner.isBound = c.file >= 0 && isPublic
    owner.line = c.here()
    owner.doc = c.file >= 0 ? c.docOf(node) : ""
    if (c.textIs(node, "tagUsed", "union")) {
      owner.why = "a union"
    } else if (c.flag(c.member(node, "definitionData"), "isAbstract")) {
      owner.why = "an abstract class, which no wrapper can make"
    }
    this.readBases(node, owner)
    this.readMembers(node, owner)
    this.inherit(owner)
  }

  readBases(node: i32, owner: CppClass): void {
    const c = this.c
    const bases = c.member(node, "bases")
    for (let i = 0; i < c.count(bases); i++) {
      const base = c.doc.at(bases, i)
      const spelling = c.qualType(base)
      const type = this.parse(spelling, scopeOf(owner.qualified), this.types.length, 0)
      const at = type.kind === CppKind.Class ? this.classAt(type.name) : -1
      if (c.flag(base, "isVirtual")) {
        owner.why = "a class with virtual inheritance"
      }
      const isPublic = c.textIs(base, "access", "public")
      if (at < 0 || at >= this.classes.length) {
        this.opaque.add(owner.qualified)
        if (owner.isBound && isPublic) {
          this.note(
            owner.qualified,
            "what it inherits from a template or a class c-import cannot name is not bound"
          )
        }
      } else {
        const from = this.classes[at]
        owner.bases.push(at)
        owner.publicBases.push(isPublic)
        if (owner.why.length === 0 && from.why === "a class with virtual inheritance") {
          owner.why = from.why
        }
        if (owner.isBound && isPublic && !from.isBound) {
          this.note(
            owner.qualified,
            `what it inherits from \`${from.qualified}\` is not bound: no bound header defines that class`
          )
        }
      }
    }
  }

  readMembers(node: i32, owner: CppClass): void {
    const c = this.c
    c.trackRange(node)
    let isPublic = !c.textIs(node, "tagUsed", "class")
    let declaresCtor = false
    let deletesDefault = false
    const children = c.inner(node)
    for (let i = 0; i < c.count(children); i++) {
      const child = c.doc.at(children, i)
      this.enter(child)
      const isImplicit = c.flag(child, "isImplicit")
      const isDeleted =
        c.flag(child, "explicitlyDeleted") || c.textIs(child, "explicitlyDefaulted", "deleted")
      if (c.kindIs(child, "AccessSpecDecl")) {
        isPublic = c.textIs(child, "access", "public")
      }
      if (this.readType(child, owner.qualified, owner.isBound && isPublic)) {
        continue
      }
      if (c.kindIs(child, "CXXConstructorDecl")) {
        declaresCtor = declaresCtor || !isImplicit
        deletesDefault = deletesDefault || (isImplicit && isDeleted && this.takesNothing(child))
        if (owner.isBound && isPublic && !isImplicit && !isDeleted) {
          owner.ctors.push(this.functionOf(child, owner.qualified))
        }
      } else if (c.kindIs(child, "CXXDestructorDecl")) {
        // clang appends an implicit destructor after the last access specifier, which is not its own.
        if (isDeleted || (!isPublic && !isImplicit)) {
          owner.why = `a class whose destructor is ${isDeleted ? "deleted" : "not public"}`
        }
      } else {
        const isWritten = !isImplicit || c.kindIs(child, "IndirectFieldDecl")
        this.readMember(child, owner, isPublic && isWritten && !isDeleted)
      }
      c.trackRest(child)
    }
    if (owner.isBound && !declaresCtor && !deletesDefault) {
      const ctor = new CppFunc()
      ctor.qualType = "void ()"
      ctor.scope = owner.qualified
      ctor.before = this.types.length
      ctor.line = owner.line
      ctor.id = this.nextId
      this.nextId += 1
      owner.ctors.push(ctor)
    }
  }

  /** Whether the constructor `node` has no parameters. */
  takesNothing(node: i32): boolean {
    const children = this.c.inner(node)
    for (let i = 0; i < this.c.count(children); i++) {
      if (this.c.kindIs(this.c.doc.at(children, i), "ParmVarDecl")) {
        return false
      }
    }
    return true
  }

  /** Reads a member that is no type, constructor or destructor. `isPublic`: a caller can use it. */
  readMember(node: i32, owner: CppClass, isPublic: boolean): void {
    const c = this.c
    const name = c.text(node, "name")
    const qualified = scoped(owner.qualified, name)
    const isListed = owner.isBound && isPublic
    if (c.kindIs(node, "CXXMethodDecl")) {
      owner.members.add(name)
      if (isListed && isOperator(name) && !isCppComparison(name)) {
        this.note(qualified, "an operator other than `==` and `<`")
      } else if (isListed) {
        const f = this.functionOf(node, owner.qualified)
        f.isStatic = c.textIs(node, "storageClass", "static")
        owner.methods.push(f)
      }
    } else if (c.kindIs(node, "UsingDecl")) {
      this.readUsing(name, owner, isListed)
    } else if (c.kindIs(node, "UsingEnumDecl")) {
      if (isListed) {
        this.noteUsingEnum(node, owner.qualified)
      }
    } else if (c.kindIs(node, "FriendDecl")) {
      this.readFriend(node, owner)
    } else if (
      c.kindIs(node, "FieldDecl") ||
      c.kindIs(node, "IndirectFieldDecl") ||
      c.kindIs(node, "VarDecl") ||
      c.kindIs(node, "CXXConversionDecl") ||
      isTemplate(c, node)
    ) {
      owner.members.add(name)
      if (isListed) {
        this.note(qualified, unboundMember(c, node))
      }
    }
  }

  /** Reads the class member `using Base::name`, which makes the base's methods of that name `owner`'s. */
  readUsing(name: string, owner: CppClass, isListed: boolean): void {
    const base = this.lookup(scopeOf(name), owner.qualified, this.types.length)
    const last = lastName(name)
    const from =
      base >= 0 && base < this.types.length && this.types[base].kind === CppNameKind.Class
        ? this.types[base].index
        : -1
    let bound = 0
    // clang spells `using Base::Base` with the name of the constructor it makes, which is `owner`'s.
    const isCtor = last === lastName(owner.qualified) || last === lastName(scopeOf(name))
    if (!isCtor) {
      owner.members.add(last)
    }
    if (!isCtor && isListed && from >= 0 && from < this.classes.length) {
      for (const method of this.classes[from].methods) {
        if (method.name === last && !method.isStatic) {
          owner.methods.push(method)
          bound += 1
        }
      }
    }
    const isType = this.lookup(name, owner.qualified, this.types.length) >= 0
    if (bound === 0 && !isType && isListed) {
      this.note(`${owner.qualified}::${last}`, "a constructor or a member a `using` declaration inherits")
    }
  }

  /** Reads a `friend` declaration, which declares a function of the namespace around the class. */
  readFriend(node: i32, owner: CppClass): void {
    const c = this.c
    const children = c.inner(node)
    for (let i = 0; i < c.count(children); i++) {
      const child = c.doc.at(children, i)
      if (owner.isBound && c.file >= 0 && c.kindIs(child, "FunctionDecl")) {
        // The class is where its types are read, and only an argument finds
        // the function itself.
        const f = this.functionOf(child, owner.qualified)
        if (isCppComparison(f.name) && f.paramTypes.length === 2) {
          f.isFreeOperator = true
          this.operators.push(f)
        } else if (c.member(child, "previousDecl") < 0) {
          // One with an earlier declaration is read, or left out, there.
          this.friends.push(f)
        }
      } else if (owner.isBound && c.kindIs(child, "FunctionTemplateDecl")) {
        this.note(scoped(owner.qualified, c.text(child, "name")), "a template")
      }
    }
  }

  readFunction(node: i32, scope: string): void {
    const c = this.c
    const name = c.text(node, "name")
    if (c.file >= 0 && !c.flag(node, "isImplicit") && c.member(node, "parentDeclContextId") < 0) {
      const f = this.functionOf(node, scope)
      if (c.flag(node, "explicitlyDeleted")) {
        this.note(scoped(scope, name), "a deleted function")
      } else if (!isOperator(name)) {
        this.funcs.push(f)
      } else if (isCppComparison(name) && f.paramTypes.length === 2) {
        f.isFreeOperator = true
        this.operators.push(f)
      } else {
        this.note(scoped(scope, name), "an operator other than `==` and `<`")
      }
    }
    c.trackRest(node)
  }

  functionOf(node: i32, scope: string): CppFunc {
    const c = this.c
    const f = new CppFunc()
    f.name = c.text(node, "name")
    f.scope = scope
    f.before = this.types.length
    f.qualType = c.qualType(node)
    f.line = c.here()
    f.doc = c.docOf(node)
    f.id = this.nextId
    this.nextId += 1
    const children = c.inner(node)
    for (let i = 0; i < c.count(children); i++) {
      const child = c.doc.at(children, i)
      if (c.kindIs(child, "ParmVarDecl")) {
        f.paramNames.push(c.text(child, "name"))
        f.paramTypes.push(c.qualType(child))
      }
    }
    return f
  }

  /** Gives `owner` the methods of its public bases that it neither hides nor finds in two of them. */
  inherit(owner: CppClass): void {
    if (!owner.isBound) {
      return
    }
    const from = new StringMap()
    for (const base of owner.bases) {
      if (base >= 0 && base < this.classes.length) {
        for (const method of this.classes[base].methods) {
          const other = from.get(method.name, base)
          from.set(method.name, other === base ? base : -1)
        }
      }
    }
    for (let i = 0; i < owner.bases.length && i < owner.publicBases.length; i++) {
      const base = owner.bases[i]
      if (owner.publicBases[i] && base >= 0 && base < this.classes.length) {
        for (const method of this.classes[base].methods) {
          if (!method.isStatic && !owner.members.has(method.name)) {
            if (from.get(method.name, -1) === base) {
              owner.methods.push(method)
            } else {
              this.note(`${owner.qualified}::${method.name}`, "a method two of its bases have")
            }
          }
        }
      }
    }
  }

  // ---- Types ----

  /** The index in `classes` of the class named `qualified`, or -1. */
  classAt(qualified: string): i32 {
    const at = this.typeNames.get(qualified, -1)
    return at >= 0 && at < this.types.length && this.types[at].kind === CppNameKind.Class
      ? this.types[at].index
      : -1
  }

  /** `qualified` without the inline namespaces it names, as `typeNames` has it. */
  withoutInlines(qualified: string): string {
    let out = ""
    let rest = qualified
    let colons = rest.indexOf("::")
    while (colons >= 0) {
      const next = scoped(out, rest.slice(0, colons))
      if (!this.inlines.has(next)) {
        out = next
      }
      rest = rest.slice(colons + 2)
      colons = rest.indexOf("::")
    }
    return scoped(out, rest)
  }

  /**
   * The index in `types` of what `name` means in `scope`, among the `before`
   * names declared so far, or `UNTOLD`.
   */
  lookup(name: string, scope: string, before: i32): i32 {
    if (name.startsWith("::")) {
      const at = this.typeNames.get(this.withoutInlines(name.slice(2)), -1)
      return at >= 0 && at < before ? at : UNTOLD
    }
    let around = scope
    const visited = new StringSet()
    let found = this.lookupIn(name, around, before, visited)
    while (found === NOT_HERE && around.length > 0) {
      around = scopeOf(around)
      found = this.lookupIn(name, around, before, visited)
    }
    return found === NOT_HERE ? UNTOLD : found
  }

  /** `lookup` in `scope` and, when that is a class, its bases, and no further out. */
  lookupIn(name: string, scope: string, before: i32, visited: StringSet): i32 {
    // A base reached twice says nothing new, and a lattice of virtual bases
    // reaches one by more paths than a walk could take.
    if (!visited.add(scope)) {
      return NOT_HERE
    }
    const at = this.typeNames.get(this.withoutInlines(scoped(scope, name)), -1)
    if (at >= 0 && at < before) {
      return at
    }
    const colons = name.indexOf("::")
    const own = scope.length > 0 ? this.typeNames.get(scope, -1) : -1
    if (
      own >= 0 &&
      this.classAt(scope) >= 0 &&
      lastName(scope) === (colons > 0 ? name.slice(0, colons) : name)
    ) {
      // A class's own name is a member of it, which a derived class inherits.
      if (colons < 0) {
        return own < before ? own : UNTOLD
      }
      const member = this.lookupIn(name.slice(colons + 2), scope, before, new StringSet())
      return member === NOT_HERE ? UNTOLD : member
    }
    if (colons > 0) {
      const first = scoped(scope, name.slice(0, colons))
      if (this.scopes.has(first) || this.typeNames.get(first, -1) >= 0) {
        return UNTOLD
      }
    }
    const index = scope.length > 0 ? this.classAt(scope) : -1
    if (index >= 0 && index < this.classes.length) {
      for (const base of this.classes[index].bases) {
        const found =
          base >= 0 && base < this.classes.length
            ? this.lookupIn(name, this.classes[base].qualified, before, visited)
            : UNTOLD
        if (found !== NOT_HERE) {
          return found
        }
      }
    }
    return this.opaque.has(scope) ? UNTOLD : NOT_HERE
  }

  /** The type clang spells `spelling` for a declaration in `scope`, after `before` type names. */
  parse(spelling: string, scope: string, before: i32, aliases: i32): CppType {
    const end = endOfWords(spelling)
    const tail = spelling.slice(end)
    const head = trimSpaces(spelling.slice(0, end))
    if (head.endsWith("decltype") || head.endsWith("typeof") || head.endsWith("typeof__")) {
      return refusedCpp("a type written with `decltype` or `typeof`")
    }
    if (tail.startsWith("<")) {
      return refusedCpp("a template specialisation")
    }
    if (tail.startsWith("(")) {
      return refusedCpp(tail.indexOf(")[") >= 0 ? "an array" : "a function pointer")
    }
    const words: string[] = []
    let isConst = false
    for (const word of splitByte(spelling.slice(0, end), 32)) {
      if (word === "volatile") {
        return refusedCpp("a `volatile` type")
      }
      if (word === "const") {
        isConst = true
      } else if (word.length > 0 && !isTagWord(word)) {
        words.push(word)
      }
    }
    const type = this.parseWords(words, scope, before, aliases)
    if (type.kind === CppKind.Refused) {
      return type
    }
    if (isConst && type.reference === CppReference.None) {
      if (type.pointers.length > 0) {
        type.pointers[type.pointers.length - 1] = true
      } else {
        type.isConst = true
      }
    }
    return this.parseTail(type, tail)
  }

  /** The type that `words`, without its qualifiers, name. */
  parseWords(words: string[], scope: string, before: i32, aliases: i32): CppType {
    if (words.length === 0) {
      return refusedCpp("a type c-import cannot read")
    }
    const name = words[0]
    const type = new CppType()
    if (words.length > 1 || isBuiltinWord(name)) {
      type.spelled = words.join(" ")
      if (type.spelled === "void") {
        type.kind = CppKind.Void
        return type
      }
      const scalar = this.c.valueType(this.c.resolve(type.spelled))
      if (scalar.startsWith("!")) {
        return refusedCpp(isIdent(name) ? `the type \`${type.spelled}\`` : "a type c-import cannot read")
      }
      type.kind = type.spelled === "char" ? CppKind.Char : CppKind.Scalar
      type.scalar = scalar
      return type
    }
    const at = this.lookup(name, scope, before)
    if (
      at < 0 ||
      at >= this.types.length ||
      this.types[at].kind === CppNameKind.Unknown ||
      aliases > MAX_ALIASES
    ) {
      return refusedCpp(isIdent(lastName(name)) ? `the type \`${name}\`` : "a type c-import cannot read")
    }
    const entry = this.types[at]
    if (entry.kind === CppNameKind.Alias) {
      return this.parse(
        entry.spelling,
        entry.scope,
        entry.spelling.startsWith("::") ? before : at,
        aliases + 1
      )
    }
    type.spelled = `::${entry.qualified}`
    if (entry.kind === CppNameKind.Class) {
      type.kind = CppKind.Class
      type.name = entry.qualified
      return type
    }
    const scalar =
      entry.index >= 0 && entry.index < this.c.enums.length
        ? this.c.valueType(this.c.enumScalar(this.c.enums[entry.index]))
        : "!"
    if (scalar.startsWith("!")) {
      return refusedCpp(`the enum \`${entry.qualified}\``)
    }
    type.kind = CppKind.Scalar
    type.scalar = scalar
    return type
  }

  /** Adds to `type` the pointers and the reference that `tail` spells after its name. */
  parseTail(type: CppType, tail: string): CppType {
    let at = 0
    while (at >= 0 && at < tail.length) {
      const c = tail.charCodeAt(at)
      if (c === 32) {
        at += 1
      } else if (c === 42) {
        type.pointers.push(false)
        at += 1
      } else if (c === 38) {
        const isRvalue = at + 1 < tail.length && tail.charCodeAt(at + 1) === 38
        // `T & &&` is `T &`: a reference to an alias of a reference.
        type.reference =
          isRvalue && type.reference !== CppReference.Lvalue ? CppReference.Rvalue : CppReference.Lvalue
        at += isRvalue ? 2 : 1
      } else {
        let end = at
        while (end < tail.length && isCppWordByte(tail.charCodeAt(end))) {
          end += 1
        }
        const word = tail.slice(at, end)
        if (word === "const" && type.pointers.length > 0) {
          type.pointers[type.pointers.length - 1] = true
        } else if (word !== "__restrict" && word !== "_Nullable" && word !== "_Nonnull") {
          return refusedCpp(unreadableAt(c))
        }
        at = end
      }
    }
    return type
  }

  /** The type of `f`, taken apart. */
  signatureOf(f: CppFunc): CppSignature {
    const known = f.signature
    if (known !== null) {
      return known
    }
    const signature = this.readSignature(f)
    f.signature = signature
    return signature
  }

  readSignature(f: CppFunc): CppSignature {
    const out = new CppSignature()
    const self = this
    out.params = f.paramTypes.map((spelling) => self.parse(spelling, f.scope, f.before, 0))
    const open = openParen(f.qualType)
    const close = closingParen(f.qualType, open)
    if (open < 0 || close < 0) {
      out.why = "a function type c-import cannot read"
      return out
    }
    const next = f.qualType.slice(open + 1, open + 2)
    const suffix = f.qualType.slice(close + 1)
    const arrow = suffix.indexOf(" -> ")
    out.isConst = suffix.startsWith(" const")
    // Only here is `&&` the method's own: a `noexcept` or a result after it can hold one.
    const unqualified = out.isConst ? suffix.slice(6) : suffix
    const reference = unqualified.startsWith(" volatile") ? unqualified.slice(9) : unqualified
    out.isMoved = reference.startsWith(" &&")
    if (next === "*" || next === "&") {
      out.result = refusedCpp("a function pointer")
    } else {
      out.result = this.parse(
        arrow >= 0 ? suffix.slice(arrow + 4) : f.qualType.slice(0, open),
        f.scope,
        f.before,
        0
      )
    }
    if (f.qualType.slice(open, close + 1).endsWith("...)")) {
      out.why = "a variadic function"
    } else if (out.isMoved) {
      out.why = "a method of an object about to go"
    }
    return out
  }

  // ---- What binds ----

  /** Whether the module has a handle for the class `name`. */
  hasHandle(name: string): boolean {
    const at = this.classAt(name)
    return at >= 0 && at < this.usable.length && this.usable[at]
  }

  /** Why an argument of type `type` cannot be passed, or empty. */
  paramWhy(type: CppType): string {
    if (type.kind === CppKind.Refused) {
      return type.why
    }
    const depth = type.pointers.length
    if (type.kind === CppKind.Class) {
      if (!this.hasHandle(type.name)) {
        return `the class \`${type.name}\`, which is not bound`
      }
      if (depth === 0 && type.reference === CppReference.None) {
        return "a class passed by value"
      }
      if (depth === 0 && type.reference === CppReference.Rvalue) {
        return "a reference that moves out of its argument"
      }
      if (depth === 1 && type.reference === CppReference.None) {
        return type.isConst ? "" : "a pointer the function may keep or free"
      }
      return depth === 0 ? "" : "a pointer to a pointer"
    }
    // A `T &` that is not const is written to, and Nish passes a value.
    const isWritten = type.reference === CppReference.Lvalue && !(depth > 0 ? isTopConst(type) : type.isConst)
    if (isWritten) {
      return "a reference the function may write through"
    }
    if (depth > 0) {
      return type.kind === CppKind.Char && type.isConst && depth === 1 ? "" : "a raw pointer"
    }
    return type.kind === CppKind.Void || crossing(type.scalar).length === 0
      ? "a type with no Nish scalar"
      : ""
  }

  /** Why the result of `f`, of type `type`, cannot be given back, or empty. `self` is the class it is called on. */
  resultWhy(f: CppFunc, type: CppType, self: i32): string {
    if (type.kind === CppKind.Refused) {
      return type.why
    }
    if (this.givesItself(f, type, self)) {
      return ""
    }
    const depth = type.pointers.length
    if (type.kind === CppKind.Class) {
      return depth === 0 && type.reference === CppReference.None
        ? "a class returned by value"
        : "a class, and nothing says who frees it"
    }
    if (depth > 0) {
      const isText =
        type.kind === CppKind.Char && type.isConst && depth === 1 && type.reference === CppReference.None
      return isText ? "" : "a raw pointer"
    }
    if (type.reference !== CppReference.None && !type.isConst) {
      return "a reference the caller may write through"
    }
    return type.kind === CppKind.Void || crossing(type.scalar).length > 0 ? "" : "a type with no Nish scalar"
  }

  /**
   * Whether `type` is how a method lets calls be chained: a reference to its
   * own class that the caller may write through. The wrapper checks that it is
   * the object itself. A `const` method, or a `const` reference, gives an
   * object to read, which is as often another one (`larger(a, b)`).
   */
  givesItself(f: CppFunc, type: CppType, self: i32): boolean {
    return (
      self >= 0 &&
      self < this.classes.length &&
      type.kind === CppKind.Class &&
      type.pointers.length === 0 &&
      type.reference === CppReference.Lvalue &&
      !type.isConst &&
      !this.signatureOf(f).isConst &&
      (type.name === this.classes[self].qualified || type.name === f.scope)
    )
  }

  /** Why no wrapper calls `f`, whose arguments start at parameter `from`, or empty. */
  whyNot(f: CppFunc, signature: CppSignature, key: string, from: i32, self: i32, makes: boolean): string {
    if (signature.why.length > 0) {
      return signature.why
    }
    for (let i = 0; i < signature.params.length; i++) {
      const why = i >= from ? this.paramWhy(signature.params[i]) : ""
      if (why.length > 0) {
        const name =
          i < f.paramNames.length && isIdent(f.paramNames[i]) ? `\`${f.paramNames[i]}\`` : `${i + 1}`
        return `its parameter ${name} is ${why}`
      }
    }
    const why = makes ? "" : this.resultWhy(f, signature.result, self)
    if (why.length > 0) {
      return `its result is ${why}`
    }
    return this.dropped.has(key) ? NOT_COMPILED : ""
  }

  /** Why the class `index` has no handle whatever its constructors take, or empty. */
  classWhy(index: i32, owner: CppClass): string {
    if (!owner.isComplete) {
      return "a class the header declares and does not define"
    }
    if (owner.why.length > 0) {
      return owner.why
    }
    return this.dropped.has(`${index}~`)
      ? "a class whose destructor is not public, is deleted or may throw"
      : ""
  }

  /** Whether a constructor of `owner`, the class `index`, binds. */
  isMade(index: i32, owner: CppClass): boolean {
    const self = this
    return owner.ctors.some(
      (ctor) => self.whyNot(ctor, self.signatureOf(ctor), `${index}:${ctor.id}`, 0, -1, true).length === 0
    )
  }

  /**
   * Settles which classes have a handle: those a constructor makes. One may
   * take another class, so the answer grows from no class at all until it
   * stands still, and two classes that only make each other stay out.
   */
  decideClasses(): void {
    this.usable = this.classes.map((_) => false)
    let grew = true
    while (grew) {
      grew = false
      for (let i = 0; i < this.classes.length && i < this.usable.length; i++) {
        const owner = this.classes[i]
        if (!this.usable[i] && owner.isBound && this.classWhy(i, owner).length === 0) {
          const makes = this.isMade(i, owner)
          this.usable[i] = makes
          grew = grew || makes
        }
      }
    }
  }

  // ---- The plan: the module's parts and the wrappers ----

  /** Lists `name` as not bound, once. */
  list(name: string, why: string, line: i64): void {
    const text = reportLine(name, why)
    if (this.said.add(text)) {
      this.report.push(text)
      this.reportLines.push(line)
    }
  }

  /**
   * The Nish name of the C++ `qualified` with `suffix`: its last part, or all
   * of it where that is taken. Empty when both are, and then it is listed.
   */
  claim(before: string, qualified: string, suffix: string, claimant: string, line: i64): string {
    const short = moduleName(`${before}${lastName(qualified)}${suffix}`)
    const c = this.c
    let why = "its name is not an ASCII identifier"
    if (isIdent(short)) {
      // A `_` at the end does not take a name out of C's reserved prefixes.
      if (short.startsWith("nish_")) {
        why = "a name Nish reserves for its runtime"
      } else {
        why = isTakenName(short)
          ? "a name C reserves for itself"
          : c.claimName(short, this.names, this.owners, claimant)
      }
    }
    if (why.length === 0) {
      return short
    }
    const long = moduleName(`${before}${joinedWords(qualified)}${suffix}`)
    if (
      isIdent(long) &&
      long !== short &&
      !isTakenName(long) &&
      c.claimName(long, this.names, this.owners, claimant).length === 0
    ) {
      return long
    }
    this.list(qualified, why, line)
    return ""
  }

  /** A symbol that starts with the shim's prefix and that nothing in the module has. */
  symbol(name: string): string {
    return this.reserve(`${this.prefix}_${name}`, "a wrapper")
  }

  /** Takes `name` for `owner`, with a `_` for each time it is taken already. */
  reserve(name: string, owner: string): string {
    if (this.names.get(name, -1) >= 0) {
      return this.reserve(`${name}_`, owner)
    }
    this.names.set(name, this.owners.length)
    this.owners.push(owner)
    return name
  }

  /** Starts a plan and makes all of it: the module's text and every wrapper it calls. */
  plan(): void {
    this.names = new StringMap()
    this.owners = []
    this.said = new StringSet()
    this.report = []
    this.reportLines = []
    this.wrapTexts = []
    this.wrapKeys = []
    this.declares = new StringBuilder()
    this.classText = new StringBuilder()
    this.functionText = new StringBuilder()
    this.lentText = new StringBuilder()
    this.lentTaken = new StringSet()
    this.constText = new StringBuilder()
    this.plainChar = false
    this.prefix = cppPrefix(this.c.headerAbs)
    this.names.set(errorSymbol(this.prefix), 0)
    this.names.set(madeSymbol(this.prefix), 0)
    this.owners.push("a wrapper")
    this.decideClasses()
    for (const note of this.notes) {
      this.list(note.name, note.why, note.line)
    }
    const classNames: string[] = []
    for (let i = 0; i < this.classes.length && i < this.usable.length; i++) {
      const owner = this.classes[i]
      let name = ""
      if (this.usable[i]) {
        name = this.claim("", owner.qualified, "", "a class", owner.line)
        // A class without a name has no handle, so nothing may take one.
        this.usable[i] = name.length > 0
      } else if (owner.isBound) {
        const why = this.classWhy(i, owner)
        this.list(
          owner.qualified,
          why.length > 0 ? why : "a class with no constructor c-import binds",
          owner.line
        )
      }
      classNames.push(name)
    }
    this.lentClass = this.reserve(LENT_CLASS, "a class this module keeps to itself")
    for (let i = 0; i < this.classes.length && i < classNames.length; i++) {
      if (this.classes[i].isBound) {
        this.planClass(i, this.classes[i], classNames[i], classNames)
      }
    }
    this.planOverloads(this.funcs, -1, "", classNames)
    this.planUnheld()
    const constants = this.c.emitConsts(
      this.names,
      this.owners,
      this.constText,
      this.report,
      this.reportLines
    )
    this.plainChar = constants || this.plainChar
  }

  /** Lists the operators and friends that no class took. */
  planUnheld(): void {
    for (const f of this.operators) {
      const signature = this.signatureOf(f)
      const params = signature.params
      const isHeld = params.length > 0 && params[0].kind === CppKind.Class && this.hasHandle(params[0].name)
      if (isHeld && this.compares(f, this.classAt(params[0].name))) {
        continue
      }
      // A left side that is a bound class is still no handle's when it is
      // copied, moved from or a pointer.
      const why = isHeld ? this.whyNot(f, signature, "", 0, -1, false) : ""
      const shown = why.length > 0 ? why : "an operator whose left side is no bound class"
      this.list(scoped(f.scope, f.name), shown, f.line)
    }
    const declared = new StringSet()
    for (const f of this.funcs) {
      declared.add(signatureKey(f, this.signatureOf(f), f.scope))
    }
    for (const f of this.friends) {
      this.planFriend(f, declared)
    }
  }

  /** Lists the friend `f` when it is none of the functions `declared`. */
  planFriend(f: CppFunc, declared: StringSet): void {
    let scope = scopeOf(f.scope)
    while (this.classAt(scope) >= 0) {
      scope = scopeOf(scope)
    }
    if (!declared.has(signatureKey(f, this.signatureOf(f), scope))) {
      this.list(scoped(scope, f.name), "a friend function its namespace does not declare", f.line)
    }
  }

  /** Whether `f` compares an object of class `index` with something. */
  compares(f: CppFunc, index: i32): boolean {
    const params = this.signatureOf(f).params
    return (
      params.length === 2 &&
      params[0].kind === CppKind.Class &&
      this.classAt(params[0].name) === index &&
      params[0].pointers.length === 0 &&
      params[0].reference === CppReference.Lvalue
    )
  }

  /** Plans the class `index`, which the module calls `name`, or nothing when it has no handle. */
  planClass(index: i32, owner: CppClass, name: string, classNames: string[]): void {
    const statics = owner.methods.filter((method) => method.isStatic)
    if (name.length > 0) {
      const spelled = `::${owner.qualified}`
      const free = this.symbol(`${name}_delete`)
      this.wrapTexts.push(shimDelete(free, spelled))
      this.wrapKeys.push(`${index}~`)
      this.declares.add(`declare function ${free}(self: CPtr | null): void\n`)
      this.classText.add(this.c.docComment(owner.doc))
      this.classText.add(`export class ${name} {
  readonly ptr: CPtr | null

  /** Takes the object a \`new${name}\` function just made; anywhere else it is an empty handle. */
  constructor() {
    this.ptr = ${madeSymbol(this.prefix)}()
  }

  /** Runs the C++ destructor and frees the object. */
  [Symbol.dispose](): void {
    const self = this.ptr
    if (self !== null) {
      ${free}(self)
    }
  }
`)
      const members = owner.methods.filter((method) => !method.isStatic)
      for (const f of this.operators) {
        if (!this.compares(f, index)) {
          continue
        }
        members.push(f)
      }
      this.planOverloads(members, index, name, classNames)
      this.classText.add("}\n\n")
      this.planCtors(index, owner, name, classNames)
    }
    this.planOverloads(statics, -1, name.length > 0 ? name : joinedWords(owner.qualified), classNames)
  }

  planCtors(index: i32, owner: CppClass, name: string, classNames: string[]): void {
    const shown = `${owner.qualified}::${lastName(owner.qualified)}`
    for (const ctor of owner.ctors) {
      const signature = this.signatureOf(ctor)
      const call = new CppCall()
      call.key = `${index}:${ctor.id}`
      call.makes = index
      call.owner = name
      const why = this.whyNot(ctor, signature, call.key, 0, -1, true)
      if (why.length > 0) {
        this.list(shown, why, ctor.line)
        continue
      }
      const suffix = owner.ctors.length > 1 ? overloadSuffix(signature.params, 0) : ""
      call.name = this.claim("new", name, suffix, "a constructor", ctor.line)
      if (call.name.length > 0) {
        call.label = call.name
        call.open = `nish_made = new ::${owner.qualified}(`
        this.write(ctor, signature, call, classNames)
      }
    }
  }

  /**
   * Plans `funcs`, the methods of class `self`, or free functions and static
   * methods when that is -1. Those of one name get a suffix from their
   * parameters, counting the ones that do not bind: a later version that binds
   * one of them then renames nothing.
   */
  planOverloads(funcs: CppFunc[], self: i32, owner: string, classNames: string[]): void {
    const taken = new StringSet()
    const importer = this
    const signatures = funcs.map((f) => importer.signatureOf(f))
    // Each name's number of parameter lists, and the const method of each list.
    const lists = new StringMap()
    const seen = new StringMap()
    const keys: string[] = []
    const names: string[] = []
    for (let i = 0; i < funcs.length && i < signatures.length; i++) {
      const f = funcs[i]
      const signature = signatures[i]
      const key = signatureKey(f, signature, f.isFreeOperator ? "" : f.scope)
      const name = scoped(f.isFreeOperator || self >= 0 ? "" : f.scope, f.name)
      keys.push(key)
      names.push(name)
      const before = seen.get(key, -1)
      if (before < 0 && !signature.isMoved) {
        lists.set(name, lists.get(name, 0) + 1)
      }
      if (before < 0 || (signature.isConst && before < signatures.length && !signatures[before].isConst)) {
        seen.set(key, i)
      }
    }
    for (let i = 0; i < funcs.length && i < signatures.length && i < keys.length && i < names.length; i++) {
      const f = funcs[i]
      const signature = signatures[i]
      const name = names[i]
      const from = f.isFreeOperator ? 1 : 0
      const chosen = seen.get(keys[i], -1)
      if (chosen !== i) {
        // The same function again says nothing new; the method a const one
        // stands in for does.
        if (
          self >= 0 &&
          !signature.isConst &&
          chosen >= 0 &&
          chosen < signatures.length &&
          signatures[chosen].isConst
        ) {
          this.list(scoped(f.scope, f.name), "a method with a `const` overload", f.line)
        }
        continue
      }
      const call = new CppCall()
      call.key = `${self}:${f.id}`
      call.self = self
      call.owner = owner
      const why = this.whyNot(f, signature, call.key, from, self, false)
      if (why.length > 0) {
        // clang refuses an inherited method for the class that inherits it.
        const isOwn = !this.dropped.has(call.key) || self < 0 || self >= this.classes.length
        const scope = isOwn ? f.scope : this.classes[self].qualified
        this.list(scoped(f.isFreeOperator ? "" : scope, f.name), why, f.line)
        continue
      }
      const suffix = lists.get(name, 0) > 1 ? overloadSuffix(signature.params, from) : ""
      if (self >= 0) {
        const base = methodName(f.name)
        if (!isIdent(base)) {
          this.list(scoped(f.scope, f.name), "its name is not an ASCII identifier", f.line)
          continue
        }
        const wanted = nishName(`${base}${suffix}`)
        call.name = unusedLocal(isHandleMember(wanted) ? `${wanted}_` : wanted, taken)
        call.label = `${owner}.${call.name}`
        const spelled = self < this.classes.length ? `::${this.classes[self].qualified}` : ""
        const object = `static_cast<${signature.isConst ? "const " : ""}${spelled} *>(nish_self)`
        const operator = f.name === "operator==" ? "==" : "<"
        call.open = isCppComparison(f.name) ? `(*${object} ${operator} ` : `${object}->${f.name}(`
      } else {
        this.nameFree(call, f, suffix)
      }
      if (call.name.length > 0) {
        this.write(f, signature, call, classNames)
      }
    }
  }

  /** Names `call`, of the free function `f`, or of the static method `f` of `call.owner`. */
  nameFree(call: CppCall, f: CppFunc, suffix: string): void {
    const name = scoped(f.scope, f.name)
    call.name =
      call.owner.length > 0
        ? this.claim(`${call.owner}_`, f.name, suffix, "a static method", f.line)
        : this.claim("", name, suffix, "a function", f.line)
    call.label = call.name
    call.open = `::${name}(`
  }

  /** Writes the wrapper of `f`, its `declare` and the Nish function or method that calls it. */
  write(f: CppFunc, signature: CppSignature, call: CppCall, classNames: string[]): void {
    const from = f.isFreeOperator ? 1 : 0
    const symbol = this.symbol(call.self >= 0 ? `${call.owner}_${call.name}` : call.name)
    const result = signature.result
    const isMethod = call.self >= 0
    const isMaker = call.makes >= 0
    const isChained = !isMaker && this.givesItself(f, result, call.self)
    const isEmpty = isMaker || isChained || (result.kind === CppKind.Void && result.pointers.length === 0)
    const isText = !isEmpty && result.pointers.length > 0
    const taken = new StringSet()
    taken.add("Ok")
    taken.add("Err")
    taken.add(symbol)
    taken.add(errorSymbol(this.prefix))
    taken.add(this.lentClass)
    if (isMaker) {
      taken.add(call.owner)
    }
    const names: string[] = []
    for (let i = from; i < signature.params.length; i++) {
      const given = i < f.paramNames.length ? f.paramNames[i] : ""
      names.push(unusedLocal(isIdent(given) ? nishName(given) : `a${i - from}`, taken))
    }

    const nishParams: string[] = []
    const rawParams: string[] = []
    const passed: string[] = []
    let isLent = false
    const shimParams: string[] = []
    const shimArgs: string[] = []
    const guards = new StringBuilder()
    if (isMethod) {
      const self = unusedLocal("self", taken)
      guards.add(
        `const ${self} = this.ptr\nif (${self} === null) {\n  return Err("${call.label}: an empty handle")\n}\n`
      )
      rawParams.push(`${self}: CPtr | null`)
      passed.push(self)
      shimParams.push(`${signature.isConst ? "const " : ""}void *nish_self`)
    }
    for (let i = 0; i < names.length && i + from < signature.params.length; i++) {
      const type = signature.params[i + from]
      const name = names[i]
      const argument = `nish_arg${i}`
      let nishType = type.scalar
      let rawType = type.scalar
      let given = name
      if (type.kind === CppKind.Class) {
        const at = this.classAt(type.name)
        nishType = at >= 0 && at < classNames.length ? classNames[at] : ""
        isLent = true
        rawType = "CPtr | null"
        given = unusedLocal(`${name}_ptr`, taken)
        guards.add(
          `const ${given} = ${name}.ptr\nif (${given} === null) {\n  return Err("${call.label}: \`${name}\` is an empty handle")\n}\n`
        )
        const constness = type.isConst ? "const " : ""
        shimParams.push(`${constness}void *${argument}`)
        shimArgs.push(
          `${type.pointers.length === 0 ? "*" : ""}static_cast<${constness}${type.spelled} *>(${argument})`
        )
      } else if (type.pointers.length > 0) {
        nishType = "string"
        rawType = "string"
        guards.add(
          `if (${name}.indexOf("\\u0000") >= 0) {\n  return Err("${call.label}: \`${name}\` holds a NUL, where C++ would end it")\n}\n`
        )
        shimParams.push(`const char *${argument}`)
        // The argument is a name C++ may write through, which an overload that
        // takes a `const char *&` would be chosen for.
        shimArgs.push(
          type.reference === CppReference.None
            ? argument
            : `static_cast<${spellCpp(type, true)}>(${argument})`
        )
      } else {
        this.plainChar = this.plainChar || type.kind === CppKind.Char
        shimParams.push(`${crossing(type.scalar)} ${argument}`)
        const cast = `static_cast<${type.spelled}>(${argument})`
        // A cast to the type alone is a temporary, which an overload that takes
        // a `T &&` is chosen for before the one that takes a `const T &`.
        shimArgs.push(
          type.reference === CppReference.Lvalue ? `static_cast<${spellCpp(type, true)}>(${cast})` : cast
        )
      }
      nishParams.push(`${name}: ${nishType}`)
      rawParams.push(`${name}: ${rawType}`)
      passed.push(given)
    }
    this.plainChar = this.plainChar || (!isEmpty && !isText && result.kind === CppKind.Char)

    const expression = `${call.open}${shimArgs.join(", ")}${call.close}`
    // How the result crosses the C ABI: no result, text or a scalar.
    let abi = "void "
    let opens = ""
    let closes = ""
    let missing = ""
    let rawResult = "void"
    if (isChained) {
      opens = "if (__builtin_addressof("
      const self = call.self < this.classes.length ? this.classes[call.self].qualified : ""
      closes = `) != static_cast<::${self} *>(nish_self)) { nish_keep("${call.label}: it gave another object, which c-import does not bind"); }`
    } else if (isText) {
      abi = "const char *"
      opens = "return "
      missing = "nullptr"
      rawResult = "string | null"
    } else if (!isEmpty) {
      const crossed = crossing(result.scalar)
      abi = `${crossed} `
      opens = `return static_cast<${crossed}>(`
      closes = ")"
      missing = result.scalar === "boolean" ? "false" : "0"
      rawResult = result.scalar
    }
    const returned = `${opens}${expression}${closes}${isChained ? "" : ";"}`
    this.wrapTexts.push(shimWrapper(`${abi}${symbol}(${shimParams.join(", ")})`, returned, missing))
    this.wrapKeys.push(call.key)

    this.declares.add(`declare function ${symbol}(${rawParams.join(", ")}): ${rawResult}\n`)

    const gives = isMaker ? call.owner : rawResult
    const error = unusedLocal("error", taken)
    const value = unusedLocal("result", taken)
    const body = new StringBuilder()
    body.add(guards.toText())
    body.add(`${isEmpty ? "" : `const ${value} = `}${symbol}(${passed.join(", ")})\n`)
    body.add(
      `const ${error} = ${errorSymbol(this.prefix)}()\nif (${error} !== null) {\n  return Err(${error})\n}\n`
    )
    const doc = this.c.docComment(
      isChained
        ? `${f.doc.length > 0 ? `${f.doc}\n\n` : ""}In C++ it returns the object it is called on. Another object is an \`Err\`.`
        : f.doc
    )
    const parameters = nishParams.join(", ")
    const answer = isEmpty ? "return Ok()\n" : `return Ok(${value})\n`
    if (isMethod) {
      body.add(answer)
      this.classText.add(
        indented(
          `\n${doc}${call.name}(${parameters}): Result<${gives}, string> {\n${indented(body.toText())}}\n`
        )
      )
      return
    }
    const heading = `${doc}export const ${call.name} = (${parameters}): Result<${gives}, string> =>`
    if (!isLent) {
      body.add(isMaker ? `return Ok(new ${gives}())\n` : answer)
      this.functionText.add(`${heading} {\n${indented(body.toText())}}\n\n`)
      return
    }
    // Nish reads a handle's pointer in a method and nowhere else, so the body
    // of a function that is lent one goes in a class that has nothing but methods.
    const method = unusedLocal(call.name === "constructor" ? "constructor_" : call.name, this.lentTaken)
    body.add(answer)
    this.lentText.add(
      indented(
        `\n${method}(${parameters}): Result<${isMaker ? "void" : gives}, string> {\n${indented(body.toText())}}\n`
      )
    )
    const lent = `new ${this.lentClass}().${method}(${names.join(", ")})`
    if (isMaker) {
      const made = unusedLocal("made", taken)
      this.functionText.add(
        `${heading} {\n  const ${made} = ${lent}\n  if (${made}.isErr()) {\n    return Err(${made}.error)\n  }\n  return Ok(new ${gives}())\n}\n\n`
      )
    } else {
      this.functionText.add(`${heading}\n  ${lent}\n\n`)
    }
  }

  // ---- Compiling the shim ----

  /** Compiles the wrappers from `from` up to `to`: what clang said, or empty when it took them. */
  compile(from: i32, to: i32): string {
    const c = this.c
    const text = new StringBuilder()
    const head = shimHead(c.headerAbs, c.defines, this.prefix)
    text.add(head)
    for (let i = from; i >= 0 && i < to && i < this.wrapTexts.length; i++) {
      text.add(this.wrapTexts[i])
    }
    const argv = c.plainArgs()
    argv.push("-fsyntax-only")
    argv.push("-fno-caret-diagnostics")
    argv.push("-ferror-limit=0")
    c.addSource(argv, c.probePath())
    const run = c.clang(argv, text.toText(), false)
    if (c.failure.length > 0 || run.status === 0) {
      return ""
    }
    const said = clangText(run.err)
    let line = countLines(head)
    const errors = c.probeErrors(run.err)
    for (let i = from; i >= 0 && i < to && i < this.wrapTexts.length && i < this.wrapKeys.length; i++) {
      const start = line
      const end = start + countLines(this.wrapTexts[i])
      if (errors.some((error) => error.line > start && error.line <= end)) {
        this.dropped.add(this.wrapKeys[i])
      }
      line = end
    }
    return said.length > 0 ? said : "clang gave no reason"
  }

  /**
   * Drops the wrappers between `from` and `to` that clang refuses for an error
   * it places in the header, by compiling halves of them.
   */
  search(from: i32, to: i32): void {
    if (to - from === 1 && from >= 0 && from < this.wrapKeys.length) {
      this.dropped.add(this.wrapKeys[from])
    } else if (to - from > 1) {
      const middle = from + (to - from) / 2
      if (this.c.failure.length === 0 && this.compile(from, middle).length > 0) {
        this.search(from, middle)
      }
      if (this.c.failure.length === 0 && this.compile(middle, to).length > 0) {
        this.search(middle, to)
      }
    }
  }

  /**
   * Plans the module until clang compiles every wrapper it needs: one that it
   * refuses is dropped and the plan made again, since a class can lose its
   * last constructor and with it every function that takes one.
   */
  bind(): void {
    const c = this.c
    this.plan()
    let isHeadTried = false
    let settled = this.wrapTexts.length === 0
    while (!settled && c.failure.length === 0) {
      const before = this.dropped.size()
      const said = this.compile(0, this.wrapTexts.length)
      if (said.length > 0 && !isHeadTried) {
        isHeadTried = true
        const head = this.compile(0, 0)
        if (head.length > 0) {
          c.fail(`clang refused the head of the C++ shim:\n${head}`, 1)
        }
      }
      if (said.length > 0 && this.dropped.size() === before) {
        this.search(0, this.wrapTexts.length)
        if (this.dropped.size() === before && c.failure.length === 0) {
          c.fail(`clang refused the C++ shim:\n${said}`, 1)
        }
      }
      settled = said.length === 0
      if (!settled) {
        this.plan()
        settled = this.wrapTexts.length === 0
      }
    }
    for (const text of this.wrapTexts) {
      c.wrappers.add(text)
    }
  }

  /** The whole module. */
  emit(args: CImportArgs): string {
    const c = this.c
    const out = new StringBuilder()
    out.add(c.headText(args))
    if (this.plainChar) {
      out.add(`${CHAR_SIGN_LINE}${charSignOf(c.triple)}\n`)
    }
    if (this.wrapTexts.length > 0) {
      out.add(c.companionText(args))
    }
    out.add(c.regenerateText(args))
    if (!this.constText.isEmpty()) {
      out.add(this.constText.toText())
      out.add("\n")
    }
    if (this.wrapTexts.length > 0) {
      out.add(`declare function ${c.word(errorSymbol(this.prefix), WordKind.Ident)}(): string | null\n`)
      if (!this.classText.isEmpty()) {
        out.add(`declare function ${c.word(madeSymbol(this.prefix), WordKind.Ident)}(): CPtr | null\n`)
      }
      out.add(this.declares.toText())
      out.add("\n")
    }
    const lent = this.lentText.isEmpty()
      ? ""
      : `/** Holds what reads the pointer of a handle it is lent, which Nish allows in a method only. */\nclass ${this.lentClass} {${this.lentText.toText()}}\n\n`
    const code = `${this.classText.toText()}${lent}${this.functionText.toText()}`
    out.add(code.endsWith("\n\n") ? code.slice(0, code.length - 1) : code)
    out.add(c.reportText(this.report, this.reportLines))
    return out.toText()
  }
}
