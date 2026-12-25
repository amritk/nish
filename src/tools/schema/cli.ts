// `nish schema <schema.json> -o <out.ts> [flags]`: one JSON Schema becomes one
// Nish module of typed JSON classes (docs/wp62-json-schema-classes.md §9). A
// refused schema writes nothing; `--check` writes nothing and says whether the
// module on disk is the one this run would write. `--emit-schema <module.ts>`
// goes the other way, from such a module to its schema (§8.1).

import { JsonDocument } from "nish/json-value"
import { JsonLimits } from "nish/json-tokenizer"
import { realPath } from "../../driver/files"
import { CLI } from "../../driver/branding"
import { basename, basenameWithout } from "../../support/paths"
import { splitByte } from "../../support/strings"
import { emitSchema, generateSchema, isRenameIdentifier, plainText, SchemaGen, SchemaOptions } from "./emit"
import { ModuleReader } from "./read-module"
import { SchemaWriter } from "./reverse"
import { sha256Hex } from "../../driver/run-cache"

const SCHEMA_USAGE: string = "schema <schema.json> -o <out.ts> [--check] [flags]"
const REVERSE_USAGE: string = "schema --emit-schema <module.ts> -o <schema.json> [--check]"

/** The parsed command line: `status` is the exit status when it is already answered, else -1. */
class SchemaArgs {
  input: string = ""
  out: string = ""
  status: i32 = -1
  check: boolean = false
  /** `--emit-schema`: the input is a generated module and the output its schema. */
  emitSchema: boolean = false
  /** The first flag given that only shapes a module, or "". */
  shapes: string = ""
  options: SchemaOptions = new SchemaOptions()
}

// Every message goes through here, because each quotes the command line or the
// input, and a control character in either must not reach the terminal.
const sayError = (message: string): void => {
  console.error(plainText(`schema: ${message}`, false))
}

/** The two forms of the command. */
const usageLines = (): string => `usage: ${CLI} ${SCHEMA_USAGE}\n       ${CLI} ${REVERSE_USAGE}`

/** A usage error: the message and the usage lines, status 2. */
const schemaUsage = (args: SchemaArgs, message: string): SchemaArgs => {
  sayError(message)
  console.error(usageLines())
  args.status = 2
  return args
}

const schemaHelp = (): void => {
  console.log(usageLines())
  console.log("  writes a Nish module of typed JSON classes from a JSON Schema (draft 2020-12 or draft-07)")
  console.log("  -o <file>                 the module to write; it may not be the schema itself")
  console.log(
    "  --check                   write nothing; exit 1 if the module is missing or not what this run would write"
  )
  console.log("  --root <Name>             the root class's name")
  console.log("  --defs-only               no root class; the classes of $defs alone")
  console.log("  --name <#pointer>=<Name>  the class or field name for the schema at a pointer")
  console.log("  --exact-numbers           JsonNumber for every number and integer")
  console.log("  --presence                a hasX field for each optional property with no default")
  console.log("  --camel                   snake_case properties as camelCase fields")
  console.log("  --coerce                  classes that repair what they can, read with jsonDecodeCoerce")
  console.log("  --omit <#pointer>         leave out the property at a pointer")
  console.log("  --allow-unknown <name>    keep an unknown keyword as a JSDoc tag")
  console.log("  --drop-vendor             drop x-* keywords")
  console.log("  --formats-as-tags         keep format as a @format tag, unchecked")
  console.log(
    "  --emit-schema             the other way: the schema of a module nish schema wrote; only with"
  )
  console.log("                            -o and --check")
}

/** The value after flag `i`, or "" when there is none. */
const flagValue = (argv: string[], i: i32): string => {
  if (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
    return argv[i + 1]
  }
  return ""
}

/** Reads `nish schema`'s arguments, which follow `schema` in `argv`. */
const schemaArgs = (argv: string[]): SchemaArgs => {
  const args = new SchemaArgs()
  const opts = args.options
  let i = 2
  while (i < argv.length) {
    const arg = argv[i]
    if (arg === "--help" || arg === "-h") {
      schemaHelp()
      args.status = 0
      return args
    }
    const value = flagValue(argv, i)
    if (args.shapes.length === 0 && arg.startsWith("--") && arg !== "--check" && arg !== "--emit-schema") {
      args.shapes = arg
    }
    if (arg === "-o") {
      if (value.length === 0) {
        return schemaUsage(args, "-o needs a value")
      }
      if (args.out.length > 0) {
        return schemaUsage(args, "one -o at most")
      }
      args.out = value
      i += 2
    } else if (arg === "--root") {
      if (value.length === 0) {
        return schemaUsage(args, "--root needs a class name")
      }
      if (opts.root.length > 0) {
        return schemaUsage(args, "one --root at most")
      }
      if (!isRenameIdentifier(value)) {
        return schemaUsage(args, `--root ${value}: the name is not an identifier`)
      }
      opts.root = value
      i += 2
    } else if (arg === "--name") {
      // A name is an identifier and holds no `=`, while a pointer's key may.
      let eq = value.length - 1
      while (eq >= 0 && value.charCodeAt(eq) !== 61) {
        eq--
      }
      if (eq < 1 || eq >= value.length - 1 || !value.startsWith("#")) {
        return schemaUsage(args, "--name needs <#pointer>=<Name>")
      }
      const pointer = value.substring(0, eq)
      const name = value.substring(eq + 1)
      if (!isRenameIdentifier(name)) {
        return schemaUsage(args, `--name ${value}: the name is not an identifier`)
      }
      if (opts.namePointers.indexOf(pointer) >= 0) {
        return schemaUsage(args, `--name ${pointer}: the pointer is named twice`)
      }
      opts.namePointers.push(pointer)
      opts.nameValues.push(name)
      i += 2
    } else if (arg === "--omit") {
      if (!value.startsWith("#")) {
        return schemaUsage(args, "--omit needs a <#pointer> to a property")
      }
      if (opts.omit.indexOf(value) >= 0) {
        return schemaUsage(args, `--omit ${value}: the pointer is named twice`)
      }
      opts.omit.push(value)
      i += 2
    } else if (arg === "--allow-unknown") {
      if (value.length === 0) {
        return schemaUsage(args, "--allow-unknown needs a keyword")
      }
      opts.allowUnknown.push(value)
      i += 2
    } else if (arg === "--check") {
      args.check = true
      i++
    } else if (arg === "--emit-schema") {
      args.emitSchema = true
      i++
    } else if (arg === "--defs-only") {
      opts.defsOnly = true
      i++
    } else if (arg === "--presence") {
      opts.presence = true
      i++
    } else if (arg === "--exact-numbers") {
      opts.exactNumbers = true
      i++
    } else if (arg === "--camel") {
      opts.camel = true
      i++
    } else if (arg === "--coerce") {
      opts.coerce = true
      i++
    } else if (arg === "--drop-vendor") {
      opts.dropVendor = true
      i++
    } else if (arg === "--formats-as-tags") {
      opts.formatsAsTags = true
      i++
    } else if (arg.startsWith("-")) {
      return schemaUsage(args, `unknown flag ${arg}`)
    } else if (args.input.length > 0) {
      return schemaUsage(args, "one schema file at most")
    } else {
      args.input = arg
      i++
    }
  }
  if (args.emitSchema && args.shapes.length > 0) {
    return schemaUsage(args, `${args.shapes} shapes a module, and --emit-schema writes a schema`)
  }
  if (opts.defsOnly && opts.root.length > 0) {
    return schemaUsage(args, "--root names the class --defs-only leaves out; give one of them")
  }
  if (args.input.length === 0) {
    return schemaUsage(args, args.emitSchema ? "no module given" : "no schema file given")
  }
  if (args.out.length === 0) {
    return schemaUsage(args, "no output file given (-o)")
  }
  return args
}

/**
 * `word` as one shell word: as it is when every byte is one a shell reads
 * literally, else in single quotes, so the Flags line pastes back into a
 * command line. A leading `#` starts a shell comment and a leading `~` a home
 * directory, so every `--name` pointer is quoted.
 */
const quotedWord = (word: string): string => {
  let plain = word.length > 0 && !word.startsWith("#") && !word.startsWith("~")
  let i = 0
  while (plain && i >= 0 && i < word.length) {
    const c = word.charCodeAt(i)
    plain =
      (c >= 48 && c <= 57) ||
      (c >= 65 && c <= 90) ||
      (c >= 97 && c <= 122) ||
      c === 35 ||
      c === 45 ||
      c === 46 ||
      c === 47 ||
      c === 61 ||
      c === 95 ||
      c === 126
    i++
  }
  return plain ? word : `'${splitByte(word, 39).join("'\\''")}'`
}

/** Pushes `flag word` onto `flags`, with `word` quoted as one shell word. */
const pushFlag = (flags: string[], flag: string, word: string): void => {
  flags.push(`${flag} ${quotedWord(word)}`)
}

/** `Flags:`'s text: every flag that shapes the module, in §9.2's order, with its arguments. */
const flagsLine = (opts: SchemaOptions): string => {
  const flags: string[] = []
  if (opts.root.length > 0) {
    pushFlag(flags, "--root", opts.root)
  }
  if (opts.defsOnly) {
    flags.push("--defs-only")
  }
  for (let i = 0; i < opts.namePointers.length; i++) {
    pushFlag(flags, "--name", `${opts.namePointers[i]}=${opts.nameValues[i]}`)
  }
  if (opts.exactNumbers) {
    flags.push("--exact-numbers")
  }
  if (opts.presence) {
    flags.push("--presence")
  }
  if (opts.camel) {
    flags.push("--camel")
  }
  if (opts.coerce) {
    flags.push("--coerce")
  }
  for (const el of opts.omit) {
    pushFlag(flags, "--omit", el)
  }
  for (const x of opts.allowUnknown) {
    pushFlag(flags, "--allow-unknown", x)
  }
  if (opts.dropVendor) {
    flags.push("--drop-vendor")
  }
  if (opts.formatsAsTags) {
    flags.push("--formats-as-tags")
  }
  return flags.join(" ")
}

/** The module of the schema `text`, or "" after a refusal, which it reports. */
const moduleOfSchema = (args: SchemaArgs, text: string): string => {
  const doc = new JsonDocument(new JsonLimits())
  const root = doc.parseText(text)
  if (root < 0) {
    sayError(`${args.input}: not JSON (at byte ${doc.errorAt})`)
    return ""
  }
  const gen = new SchemaGen(doc, args.options)
  generateSchema(gen, root, basenameWithout(basename(args.input), ".json"))
  if (gen.failure.length > 0) {
    sayError(`${args.input}: ${gen.failure}`)
    return ""
  }
  for (const warning of gen.warnings) {
    sayError(`${args.input}: warning: ${warning}`)
  }
  return emitSchema(gen, basename(args.input), sha256Hex(text), flagsLine(args.options))
}

/** The schema of the generated module `text`, or "" after a refusal, which it reports. */
const schemaOfModule = (args: SchemaArgs, text: string): string => {
  const reader = new ModuleReader(text)
  if (!reader.read()) {
    sayError(`${args.input}: ${reader.failure}`)
    return ""
  }
  const writer = new SchemaWriter(reader)
  const schema = writer.write(text)
  if (writer.failure.length > 0) {
    sayError(`${args.input}: ${writer.failure}`)
  }
  return schema
}

/** Runs `nish schema`; its exit status. */
export const schemaCommand = (argv: string[]): i32 => {
  const args = schemaArgs(argv)
  if (args.status >= 0) {
    return args.status
  }
  const inAbs = realPath(args.input)
  const read = readFileSync(args.input)
  if (inAbs === null || read.isErr()) {
    // As for a compile, an input that is not there is a refused run, not a
    // usage error: the command line itself was well formed.
    sayError(`cannot read ${args.input}`)
    return 1
  }
  const text = read.value
  const outAbs = realPath(args.out)
  if (outAbs !== null && outAbs === inAbs) {
    const what = args.emitSchema
      ? "the module itself, which the schema would overwrite"
      : "the schema itself, which the module would overwrite"
    schemaUsage(args, `-o ${args.out} is ${what}`)
    return 2
  }
  const written = args.emitSchema ? schemaOfModule(args, text) : moduleOfSchema(args, text)
  if (written.length === 0) {
    return 1
  }
  if (args.check) {
    const old = readFileSync(args.out)
    if (old.isErr() || old.value !== written) {
      sayError(`${args.out} is stale; regenerate it`)
      return 1
    }
    return 0
  }
  // Not `writeTextFile`, whose message prints the path as it was given.
  if (writeFileSync(args.out, written).isErr()) {
    sayError(`cannot write ${args.out}`)
    return 1
  }
  return 0
}
