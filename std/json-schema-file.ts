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
 *       return 1                                // compiled.error says where and what is wrong
 *     }
 *
 * It is the loop `nish/json-schema` describes: compile, load what `missing()`
 * lists, add it, and go on until none is missing. It is a module of its own
 * because it opens files (`fs.read`), and a program that only checks schemas it
 * holds needs no capability. The options are the compiler's: set them on it,
 * before or after it is given to the loader.
 *
 * **Which file.** A schema's file is its base URI, `file:///srv/schemas/order.yaml`,
 * so a relative reference is read beside the file that has it, or where that
 * file's `$id` says. An absolute `file:` URI is read as it stands: its host is
 * empty or `localhost`, and it has no query. Nothing is read for a reference to
 * any other scheme: give the compiler that document with `addResource`, or the
 * schema is not compiled. Do so for a file that has such a URI as its `$id`
 * too. A schema that reaches a file that cannot be read is not compiled either.
 *
 * **JSON or YAML.** A file whose name ends in `.json` holds JSON. Any other,
 * `.yaml` and `.yml` included, holds JSON or YAML: what is not JSON is read as
 * YAML, one document. The case of the letters counts, and the name is the one
 * the reference has, not that of a file a link leads to.
 *
 * **The root.** After `setRoot`, only files under that directory are read, the
 * first one included. What is compared is the path with every symbolic link
 * resolved, so neither `../` nor a link leads out. A file outside and one that
 * does not exist get the same error when a reference names them. A path that
 * leaves the root and comes back in through a link outside is read, so whoever
 * writes a schema can learn whether such a link exists.
 *
 * Without a root a reference may name any file the process can read: set one
 * when the schemas are not your own, and before the first of them is compiled.
 * What the compiler holds by then stays in reach of every schema, from under
 * the root or not.
 *
 * The path is resolved and then opened by its name, so somebody who can change
 * the directories under the root while a schema is loaded can still swap one
 * for a link in between. Run with `--sandbox --allow fs.read=<root>` where that
 * matters.
 *
 * **Limits.** One `compile` or `compileFile` reads at most `maxFiles` files and
 * `maxBytes` bytes over all of them, a file read under two names counting twice.
 * The compiler's own limits, on patterns and on the work of one compile, hold
 * over all of them together. A `.json` file is also held to what `JsonDocument`
 * takes with the default `JsonLimits`: 262,144 values, 64 levels, 1,048,576
 * bytes in a string and 256 in the text of a number. Only a regular file is
 * opened: a directory, a pipe or a device is an error, and none is waited for.
 *
 * A file that a reference led to stays in the compiler, so it is read once
 * however many schemas refer to it, and a change to it is not seen. Use a new
 * compiler to read those files again. The file given to `compileFile` is read
 * at each call.
 *
 * Paths are POSIX paths, with `/` between their names, and their bytes are
 * UTF-8. A path that resolves to one on a Windows drive, such as `C:/schemas`,
 * is refused: `setRoot` answers `false` and `compileFile` an error.
 *
 * @packageDocumentation
 */
import { fileClose, fileOpen, fileReadAt, fileSize, isDirectorySync, realpathSync } from "nish:fs"
import { Schema, SchemaCompiler } from "nish/json-schema"
import { JSON_DEFAULT_MAX_TOTAL_BYTES, JsonLimits } from "nish/json-tokenizer"
import { JsonDocument, JsonValue } from "nish/json-value"
import {
  URL_ENCODE_PATH_SEGMENT,
  percentEncode,
  percentEncodedLength,
  urlDecode,
  urlParse,
} from "nish/net/url"
import { replaceAll, split } from "nish/text"
import { YamlStream, parseYaml } from "nish/yaml"
import { YamlJsonLoader } from "nish/yaml-json"
import { YamlLineIndex } from "nish/yaml-lines"

/** The most bytes one `compile` reads over all its files, unless `SchemaFileLoader.maxBytes` is set. */
export const JSON_SCHEMA_FILE_MAX_BYTES: i32 = JSON_DEFAULT_MAX_TOTAL_BYTES

/** The most files one `compile` reads, unless `SchemaFileLoader.maxFiles` is set. */
export const JSON_SCHEMA_FILE_MAX_FILES: i32 = 256

/**
 * The `file:` URI of an absolute path, or null for a path too long to write as
 * one. It is spelled as a reference spells it, `@` and `+` as they are, so a
 * file has one URI from both, except where a reference has a character that no
 * URI may hold (`"`, `<`, `>`, `^`, `{`, `}` or a backquote) as it is: that is
 * another URI, and the file is read once for each.
 */
const schemaFileUri = (path: string): string | null => {
  const bytes: u8[] = new Array<u8>(path.length)
  for (let i: i32 = 0; i < toI32(bytes.length) && i < toI32(path.length); i += 1) {
    bytes[i] = toU8(toI32(path.charCodeAt(i)))
  }
  const length: i32 = percentEncodedLength(bytes, 0, toI32(bytes.length), URL_ENCODE_PATH_SEGMENT)
  if (length < 0) {
    return null
  }
  const out: u8[] = new Array<u8>(length)
  const end: i32 = percentEncode(bytes, 0, toI32(bytes.length), out, 0, URL_ENCODE_PATH_SEGMENT)
  if (end !== length) {
    return null
  }
  // Only a `/` is encoded as `%2F`: a `%` in the path became `%25`.
  const encoded: string = replaceAll(String.fromBytes(out, 0, toI32(out.length)), "%2F", "/")
  // The path set leaves `\`, which a URI cannot hold.
  return `file://${replaceAll(encoded, "\\", "%5C")}`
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
  // A NUL, which would end the path early at the system call, does not decode. A
  // `..` is there only behind a `%2F`, and says whether the directory it leaves exists.
  if (path === null || !path.startsWith("/") || `${path}/`.indexOf("/../") >= 0) {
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

/**
 * What the path of every file under a directory starts with: the directory with
 * a `/` at its end. A path with a drive (`C:/schemas`) has no such prefix here,
 * because it has no `file:` URI in this module either.
 *
 * @internal
 * @param real - the directory's path, resolved
 * @returns the prefix, or `""` when `real` does not start with `/`
 */
export const schemaFilePrefix = (real: string): string => {
  if (!real.startsWith("/")) {
    return ""
  }
  return real.endsWith("/") ? real : `${real}/`
}

/** The resolved path of a directory with a `/` at its end, or `""` where there is none. */
const schemaFileDirectory = (path: string): string => schemaFilePrefix(realpathSync(path).unwrapOr(""))

/** Compiles schemas with the files their references lead to. See the module's text. */
export class SchemaFileLoader {
  /** What compiles the schemas, and holds the files that were loaded. */
  private compiler: SchemaCompiler
  /** The resolved root with a `/` at its end: `null` without a root, `""` after a `setRoot` that failed. */
  private under: string | null = null
  /** The most bytes one `compile` or `compileFile` reads over all its files. */
  maxBytes: i32 = JSON_SCHEMA_FILE_MAX_BYTES
  /** The most files one `compile` or `compileFile` reads. */
  maxFiles: i32 = JSON_SCHEMA_FILE_MAX_FILES
  /** The bytes the call in progress may still read. */
  private left: i32 = 0
  /** The files the call in progress may still read. */
  private filesLeft: i32 = 0

  /**
   * A loader over a compiler, with no root: any file may be read.
   * @param compiler - compiles the schemas, with its own options and resources
   */
  constructor(compiler: SchemaCompiler) {
    this.compiler = compiler
  }

  /**
   * Read only files under a directory from now on. What the compiler already
   * holds is not taken away: call this before anything is compiled.
   *
   * @param path - the directory. It is resolved here, once: a relative path
   *   against the working directory, and a symbolic link to where it leads.
   * @returns `true`, or `false` when `path` is no directory, and then no file
   *   is read at all until a `setRoot` that succeeds.
   */
  setRoot(path: string): boolean {
    const under: string = isDirectorySync(path) ? schemaFileDirectory(path) : ""
    this.under = under
    return under !== ""
  }

  /**
   * Compile the schema in a file, with every file it leads to.
   *
   * @param path - the file's path, relative to the working directory or
   *   absolute, followed as the system follows it: a link before a `..` first.
   *   The compiler's base URI is this file's from now on, its directory with
   *   every link resolved.
   * @returns the schema, or why it cannot be used: `compile`'s own error, or
   *   the URI of a file that could not be loaded and what is wrong with it.
   */
  compileFile(path: string): Result<Schema, string> {
    this.left = this.maxBytes
    this.filesLeft = this.maxFiles
    let name: string = ""
    for (const part of split(path, "/")) {
      name = part
    }
    const directory: string = path.substring(0, path.length - name.length)
    const real: string = schemaFileDirectory(directory === "" ? "." : directory)
    if (real === "") {
      return Err(`${path}: its directory cannot be found`)
    }
    const uri = schemaFileUri(real + name)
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
   * to. Give the compiler the schema's own URI first (`setBaseUri`). Its
   * relative references resolve against the last one the compiler was given, by
   * `setBaseUri` or by a `compileFile` that found its directory. With none
   * they resolve against `json-schema:///`, where there is no file.
   *
   * @param doc - the document the schema is in. Leave it as it is while the
   *   compiled schema is used.
   * @param value - the schema's handle.
   * @returns what `compileFile` does.
   */
  compile(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    this.left = this.maxBytes
    this.filesLeft = this.maxFiles
    return this.complete(doc, value)
  }

  /** Compile, and load what is missing, until nothing is. */
  private complete(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    const builder = this.compiler.start(doc, value).orReturn()
    while (true) {
      const compiled = this.compiler.advance(builder)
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

  /**
   * The default document limits, with `maxBytes` for the whole text: what they
   * say of one string, one number and the depth still holds.
   */
  private limits(): JsonLimits {
    const limits: JsonLimits = new JsonLimits()
    limits.maxTotalBytes = this.maxBytes
    return limits
  }

  /** Read the file `uri` names into `doc`: its root, or the URI and what is wrong. */
  private load(uri: string, doc: JsonDocument): Result<JsonValue, string> {
    const path: string = schemaFilePath(uri).orReturn()
    const filesLeft: i32 = this.filesLeft
    if (filesLeft <= 0) {
      return Err(`${uri}: more files than maxFiles allows (${this.maxFiles})`)
    }
    this.filesLeft = filesLeft - 1
    const bytes: u8[] = this.readFile(uri, path).orReturn()
    return schemaFileParse(uri, path, bytes, doc)
  }

  /** The bytes of the file at `path`, when the root and `maxBytes` allow it. */
  private readFile(uri: string, path: string): Result<u8[], string> {
    let real: string = path
    const under: string | null = this.under
    if (under !== null) {
      real = realpathSync(path).unwrapOr("")
      // One answer for both, so a schema cannot ask which files exist outside.
      if (under === "" || !real.startsWith(under)) {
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
  const json: JsonValue = doc.parse(bytes, 0, toI32(bytes.length))
  if (json >= 0) {
    return Ok(json)
  }
  const text: string = String.fromBytes(bytes, 0, bytes.length)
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
