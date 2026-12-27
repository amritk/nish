/**
 * `nish/json-schema-file` — JSON Schemas kept in files: compile one by its
 * path, with every file its references lead to, each JSON or YAML.
 *
 *     import { SchemaCompiler } from "nish/json-schema"
 *     import { SchemaFileLoader } from "nish/json-schema-file"
 *
 *     const files = new SchemaFileLoader(new SchemaCompiler())
 *     if (!files.setRoot("schemas")) {
 *       return 1                                // no such directory
 *     }
 *     const compiled = files.compileFile("schemas/order.yaml")
 *     if (compiled.isErr()) {
 *       return 1                                // compiled.error names the file and what is wrong
 *     }
 *
 * It is the loop `nish/json-schema` describes: compile, load what `missing()`
 * lists, add it, and compile again. It is a module of its own because it opens
 * files (`fs.read`), and a program that only checks schemas it holds needs no
 * capability. The options are the compiler's: set them on it, before or after
 * it is given to the loader.
 *
 * **Which file.** A schema's file is its base URI, `file:///srv/schemas/order.yaml`,
 * so a relative reference is read beside the file that has it, or where that
 * file's `$id` says. An absolute `file:` URI is read as it stands: its host is
 * empty or `localhost`, and it has no query. A reference to any other scheme is
 * an error, unless the caller gave the compiler that resource with
 * `addResource`, and so is a file that cannot be read: a schema that reaches it
 * is not compiled.
 *
 * **JSON or YAML.** A file whose name ends in `.json` holds JSON. Any other,
 * `.yaml` and `.yml` included, holds JSON or YAML: what is not JSON is read as
 * YAML, one document. The case of the letters counts, and the name is the one
 * the reference has, not that of a file a link leads to.
 *
 * **The root.** After `setRoot`, only files under that directory are read, the
 * first one included. What is compared is the path with every symbolic link
 * resolved, so neither `../` nor a link leads out. A file outside and one that
 * does not exist get the same error. Without a root a reference may name any
 * file the process can read: set one when the schemas are not your own.
 *
 * The path is resolved and then opened by its name, so somebody who can change
 * the directories under the root while a schema is loaded can still swap one
 * for a link in between. Run with `--sandbox --allow fs.read=<root>` where that
 * matters.
 *
 * **Limits.** One `compile` or `compileFile` reads at most `maxBytes` bytes over
 * all its files, a file read under two names counting twice. Only a regular
 * file is opened: a directory, a pipe or a device is an error, and none is
 * waited for.
 *
 * What was loaded stays in the compiler, so a file is read once however many
 * schemas refer to it, and a change to it is not seen. Use a new compiler to
 * read the files again.
 *
 * Paths are POSIX paths, with `/` between their names.
 *
 * @packageDocumentation
 */
import { fileClose, fileOpen, fileReadAt, fileSize, isDirectorySync, realpathSync } from "nish:fs"
import { Schema, SchemaCompiler } from "nish/json-schema"
import { JSON_DEFAULT_MAX_TOTAL_BYTES, JsonLimits } from "nish/json-tokenizer"
import { JsonDocument, JsonValue } from "nish/json-value"
import { URL_ENCODE_COMPONENT, percentEncode, percentEncodedLength, urlDecode, urlParse } from "nish/net/url"
import { split } from "nish/text"
import { YamlStream, parseYaml } from "nish/yaml"
import { YamlJsonLoader } from "nish/yaml-json"
import { YamlLineIndex } from "nish/yaml-lines"

/** The most bytes one `compile` reads over all its files, unless `SchemaFileLoader.maxBytes` is set. */
export const JSON_SCHEMA_FILE_MAX_BYTES: i32 = JSON_DEFAULT_MAX_TOTAL_BYTES

/** The `file:` URI of an absolute path, or null for a path too long to write as one. */
const schemaFileUri = (path: string): string | null => {
  const bytes: u8[] = new Array<u8>(path.length)
  for (let i: i32 = 0; i < toI32(bytes.length) && i < toI32(path.length); i += 1) {
    bytes[i] = toU8(toI32(path.charCodeAt(i)))
  }
  const length: i32 = percentEncodedLength(bytes, 0, toI32(bytes.length), URL_ENCODE_COMPONENT)
  if (length < 0) {
    return null
  }
  const out: u8[] = new Array<u8>(length)
  const end: i32 = percentEncode(bytes, 0, toI32(bytes.length), out, 0, URL_ENCODE_COMPONENT)
  if (end !== length) {
    return null
  }
  // Only a `/` is encoded as `%2F`: a `%` in the path became `%25`.
  return `file://${split(String.fromBytes(out, 0, toI32(out.length)), "%2F").join("/")}`
}

/** The path a `file:` URI names, or why this loader does not read it. */
const schemaFilePath = (uri: string): Result<string, string> => {
  const url = urlParse(uri)
  if (url === null || url.scheme !== "file") {
    return Err(`${uri}: only file: URIs are read`)
  }
  if (
    (url.host !== "" && url.host !== "localhost") ||
    url.port !== -1 ||
    url.username !== "" ||
    url.password !== ""
  ) {
    return Err(`${uri}: the file is on another host`)
  }
  if (url.query !== null) {
    return Err(`${uri}: a file has no query`)
  }
  const path = urlDecode(url.path, 0)
  // A NUL, which would end the path early at the system call, does not decode.
  if (path === null || !path.startsWith("/")) {
    return Err(`${uri}: the URI has no path to a file`)
  }
  return Ok(path)
}

/** All of `fd`, the file `uri` names, when that is `most` bytes or fewer. */
const schemaFileBytes = (uri: string, fd: i32, most: i32): Result<u8[], string> => {
  const size = fileSize(fd)
  if (size.isErr()) {
    return Err(`${uri}: the file could not be read (errno ${size.error})`)
  }
  if (size.value > toI64(most)) {
    return Err(`${uri}: the file is larger than the ${most} bytes left to read`)
  }
  const length: i32 = toI32(size.value)
  if (length <= 0) {
    return Err(`${uri}: the file is empty`)
  }
  const bytes: u8[] = new Array<u8>(length)
  let got: i32 = 0
  while (got < length) {
    const at: i32 = got
    const pos: i64 = toI64(at)
    // Never taken: it is where the prover reads that the range is in `bytes`.
    if (at < 0 || at > length || length > toI32(bytes.length)) {
      break
    }
    const n = fileReadAt(fd, bytes, at, length - at, pos)
    if (n.isErr()) {
      return Err(`${uri}: the file could not be read (errno ${n.error})`)
    }
    const read: i32 = n.value
    if (read <= 0 || read > length - at) {
      return Err(`${uri}: the file became shorter while it was read`)
    }
    // Worked in 64 bits: `read` is no more than what was left, so the sum fits.
    got = toI32(pos + toI64(read))
  }
  return Ok(bytes)
}

/** `line:column` of byte `at` of `text`, for an error message. */
const schemaFilePlace = (text: string, at: i32): string => {
  const lines: YamlLineIndex = new YamlLineIndex(text)
  return `${lines.line(at)}:${lines.column(at).unwrapOr(toI32(1))}`
}

/** What is wrong with a file `YamlJsonLoader.load` did not load. */
const schemaFileYamlError = (text: string, stream: YamlStream, loader: YamlJsonLoader): string => {
  for (let i: i32 = 0; i < stream.diagnosticCount(); i += 1) {
    if (!stream.diagnosticIsWarning(i)) {
      return `not YAML: ${schemaFilePlace(text, stream.diagnosticStart(i))}: ${stream.diagnosticMessage(i)}`
    }
  }
  return `cannot be read as JSON values: ${schemaFilePlace(text, loader.errorStart)} (code ${loader.failed})`
}

/** Compiles schemas with the files their references lead to. See the module's text. */
export class SchemaFileLoader {
  /** What compiles the schemas, and holds the files that were loaded. */
  private compiler: SchemaCompiler
  /** The resolved root with a `/` at its end; `""`, which nothing is under, after a `setRoot` that failed. */
  private under: string = ""
  /** The most bytes one `compile` or `compileFile` reads over all its files. */
  maxBytes: i32 = JSON_SCHEMA_FILE_MAX_BYTES
  /** The bytes the call in progress may still read. */
  private left: i32 = 0
  /** Whether `setRoot` was called. */
  private fenced: boolean = false

  /**
   * A loader over a compiler, with no root: any file may be read.
   * @param compiler - compiles the schemas, with its own options and resources
   */
  constructor(compiler: SchemaCompiler) {
    this.compiler = compiler
  }

  /**
   * Read only files under a directory from now on.
   *
   * @param path - the directory. It is resolved here, once: a relative path
   *   against the working directory, and a symbolic link to where it leads.
   * @returns `true`, or `false` when `path` is no directory, and then no file
   *   is read at all until a `setRoot` that succeeds.
   */
  setRoot(path: string): boolean {
    this.fenced = true
    this.under = ""
    if (!isDirectorySync(path)) {
      return false
    }
    const real: string = realpathSync(path).unwrapOr("")
    if (!real.startsWith("/")) {
      return false
    }
    this.under = real.endsWith("/") ? real : `${real}/`
    return true
  }

  /**
   * Compile the schema in a file, with every file it leads to.
   *
   * @param path - the file's path, relative to the working directory or
   *   absolute. The compiler's base URI is this file's from now on.
   * @returns the schema, or why it cannot be used: `compile`'s own error, or
   *   the URI of a file that could not be loaded and what is wrong with it.
   */
  compileFile(path: string): Result<Schema, string> {
    this.left = this.maxBytes
    const from: string = path.startsWith("/") ? "" : `${realpathSync(".").unwrapOr("")}/`
    const uri = schemaFileUri(from + path)
    if (uri === null || !this.compiler.setBaseUri(uri)) {
      return Err(`${path}: the path cannot be written as a URI`)
    }
    const doc: JsonDocument = new JsonDocument(this.limits())
    const root = this.load(uri, doc)
    if (root.isErr()) {
      return Err(root.error)
    }
    return this.complete(doc, root.value)
  }

  /**
   * Compile a schema that is already in a document, with every file it leads
   * to. Give the compiler the schema's own URI first (`setBaseUri`): its
   * relative references resolve against that, and against `json-schema:///`,
   * where there is no file, without it.
   *
   * @param doc - the document the schema is in. Leave it as it is while the
   *   compiled schema is used.
   * @param value - the schema's handle.
   * @returns what `compileFile` does.
   */
  compile(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    this.left = this.maxBytes
    return this.complete(doc, value)
  }

  /** Compile, and load what is missing, until nothing is. */
  private complete(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    while (true) {
      const compiled = this.compiler.compile(doc, value)
      const missing: string[] = this.compiler.missing()
      if (missing.length === 0) {
        return compiled
      }
      for (const uri of missing) {
        const other: JsonDocument = new JsonDocument(this.limits())
        const root = this.load(uri, other)
        if (root.isErr()) {
          return Err(root.error)
        }
        if (!this.compiler.addResource(uri, other, root.value)) {
          return Err(`${uri}: the compiler does not take this URI`)
        }
      }
    }
  }

  /** The document limits, which let through every file `maxBytes` does. */
  private limits(): JsonLimits {
    const limits: JsonLimits = new JsonLimits()
    limits.maxTotalBytes = this.maxBytes
    return limits
  }

  /** Read the file `uri` names into `doc`: its root, or the URI and what is wrong. */
  private load(uri: string, doc: JsonDocument): Result<JsonValue, string> {
    const path: string = schemaFilePath(uri).orReturn()
    const bytes: u8[] = this.readFile(uri, path).orReturn()
    return schemaFileParse(uri, path, bytes, doc)
  }

  /** The bytes of the file at `path`, when the root and `maxBytes` allow it. */
  private readFile(uri: string, path: string): Result<u8[], string> {
    let real: string = path
    if (this.fenced) {
      real = realpathSync(path).unwrapOr("")
      // One answer for both, so a schema cannot ask which files exist outside.
      if (this.under === "" || !real.startsWith(this.under)) {
        return Err(`${uri}: no such file under the root`)
      }
    }
    const fd = fileOpen(real)
    if (fd.isErr()) {
      return Err(`${uri}: the file could not be opened (errno ${fd.error})`)
    }
    const left: i32 = Math.max(this.left, 0)
    const bytes = schemaFileBytes(uri, fd.value, left)
    // A descriptor that was only read from has nothing left to lose at its close.
    fileClose(fd.value).isOk()
    if (bytes.isOk()) {
      this.left = toI32(toI64(left) - toI64(bytes.value.length))
    }
    return bytes
  }
}

/** Parse a file's bytes into `doc` by the rule for its name: the root, or what is wrong. */
const schemaFileParse = (
  uri: string,
  path: string,
  bytes: u8[],
  doc: JsonDocument
): Result<JsonValue, string> => {
  const text: string = String.fromBytes(bytes, 0, bytes.length)
  const json: JsonValue = doc.parse(bytes, 0, toI32(bytes.length))
  if (json >= 0) {
    return Ok(json)
  }
  if (path.endsWith(".json")) {
    return Err(`${uri}: not JSON: ${schemaFilePlace(text, doc.errorAt)} (code ${doc.failed})`)
  }
  const stream: YamlStream = parseYaml(text)
  if (stream.documentCount() > 1) {
    return Err(`${uri}: the file holds more than one YAML document`)
  }
  const loader: YamlJsonLoader = new YamlJsonLoader()
  const root: JsonValue = loader.load(stream, 0, doc)
  return root < 0 ? Err(`${uri}: ${schemaFileYamlError(text, stream, loader)}`) : Ok(root)
}
