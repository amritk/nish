/**
 * `nish/json-schema-http` — JSON Schemas kept at URLs: compile a schema with
 * every `http` or `https` document its references lead to, each JSON or YAML.
 *
 *     import { SchemaCompiler } from "nish/json-schema"
 *     import { SchemaHttpLoader } from "nish/json-schema-http"
 *
 *     const web = new SchemaHttpLoader(new SchemaCompiler())
 *     web.allowedHosts = ["schemas.example.com"]
 *     const compiled = web.compile(doc, value)
 *     if (compiled.isErr()) {
 *       return 1                                // compiled.error names the URL and what is wrong
 *     }
 *
 * It is the loop `nish/json-schema` describes: compile, load what `missing()`
 * lists, add it, and go on until none is missing. It is a module of its own
 * because it opens connections (`net`), and a program that only checks schemas
 * it holds needs no capability. The options are the compiler's: set them on it,
 * before or after it is given to the loader. To compile a schema that is itself
 * at a URL, compile `{ "$ref": "https://schemas.example.com/order.json" }`.
 *
 * **Off until it is turned on.** Whoever writes a schema chooses the URLs in it,
 * so a new loader fetches nothing: a reference that needs a fetch is an error.
 * Name the hosts schemas come from in `allowedHosts`, or set `remote` to fetch
 * from any public one.
 *
 * **Which hosts.** Every fetch goes through an `OutboundPolicy`
 * (`nish/net/outbound`). The host is held to `allowedHosts`, and then each
 * address its name resolves to must be a public one: a private, loopback,
 * link-local or other special-purpose address is refused, on the first request
 * and on every redirect. `allowPrivateHosts` lifts the check of the address and
 * keeps that of the host. The proxy variables of the environment are not read.
 *
 * With `remote` alone a name is looked up before its address can be refused, so
 * whoever writes a schema can make this process ask the DNS for a name they
 * chose. With `allowedHosts` a name that is not listed is not looked up. The
 * port is not checked: a listed host is reached at any port.
 *
 * **What is fetched.** Only `http` and `https` URLs, with `GET`. Give the
 * compiler a document at any other URI with `addResource`. Up to 5 redirects are
 * followed, to another origin too, and none from `https` to `http`. The answer
 * must have the status 200. A URL whose path ends in `.json` holds JSON. Any
 * other holds JSON or YAML: what is not JSON is read as YAML, one document. The
 * path is the one in the reference, not that of a redirect, and the
 * `Content-Type` is not read.
 *
 * A relative reference in a document is resolved against the URL the document
 * was asked for at, or the `$id` in it, and not against the one a redirect led
 * to. Where the two differ, name the final URL, or give the document an `$id` that
 * is a whole URL.
 *
 * **Limits.** One `compile` fetches at most `maxFetches` documents and
 * `maxBytes` bytes over all of them, and no fetch goes on past `timeoutMs`
 * milliseconds after `compile` began. Finding a host and connecting to it have
 * 10 seconds of that at most. A redirect is not counted as a fetch, nor its body
 * as bytes, but a redirect whose `Content-Length` is over `maxBytes` fails. The
 * compiler's own limits, on patterns and on the work of one compile, hold over
 * all the documents together.
 *
 * What the documents of one `compile` hold is capped over all of them too, once
 * the aliases of a YAML document are copied out: 262,144 values, and `maxBytes`
 * bytes of text in their strings, keys and numbers. Each is held to 64 levels,
 * 1,048,576 bytes in a string or a key and 256 in the text of a number, however
 * it is written.
 *
 * A fetched document stays in the compiler, so a URL is fetched once however
 * many schemas refer to it, and a change to it is not seen. Use a new compiler
 * to fetch it again.
 *
 * **Errors.** An error can hold the address a name resolved to, a private one
 * included. Do not show it to whoever wrote the schema. It also holds the whole
 * URL a reference stands for, a password or a token in it included, so take care
 * where it is logged. A user name and password in a URL are not sent to the
 * server.
 *
 * It uses the blocking client, so a fetch stops the whole thread, and it does
 * not run under `--emit-ts`.
 *
 * @packageDocumentation
 */
import { Schema, SchemaCompiler } from "nish/json-schema"
import {
  JSON_DEFAULT_MAX_NUMBER_BYTES,
  JSON_DEFAULT_MAX_STRING_BYTES,
  JSON_DEFAULT_MAX_TOTAL_BYTES,
  JsonLimits,
} from "nish/json-tokenizer"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_DEFAULT_MAX_VALUES,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
  JsonValue,
} from "nish/json-value"
import { FetchSyncClient, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch"
import { OutboundPolicy } from "nish/net/outbound"
import { Url, urlParse } from "nish/net/url"
import { monotonicNanos } from "nish:process"
import { YamlStream, parseYaml } from "nish/yaml"
import { YamlJsonLoader } from "nish/yaml-json"
import { YamlLineIndex } from "nish/yaml-lines"

/** The most bytes one `compile` fetches over all its documents, unless `SchemaHttpLoader.maxBytes` is set. */
export const JSON_SCHEMA_HTTP_MAX_BYTES: i32 = JSON_DEFAULT_MAX_TOTAL_BYTES

/** The most documents one `compile` fetches, unless `SchemaHttpLoader.maxFetches` is set. */
export const JSON_SCHEMA_HTTP_MAX_FETCHES: i32 = 64

/** How long one `compile` may go on fetching, in milliseconds, unless `SchemaHttpLoader.timeoutMs` is set. */
export const JSON_SCHEMA_HTTP_TIMEOUT_MS: i32 = 30000

/** Nanoseconds in a millisecond. */
const SCHEMA_HTTP_MS: i64 = 1000000

/** 2^62 - 1, over any time in milliseconds: a mask by it changes none, and lets the compiler prove a difference fits. */
const SCHEMA_HTTP_LOW62: i64 = 4611686018427387903

/** The line and column of the byte `at` of `text`, as `line:column`. */
const schemaHttpPlace = (text: string, at: i32): string => {
  const lines: YamlLineIndex = new YamlLineIndex(text)
  return `${lines.line(at)}:${lines.column(at).unwrapOr(toI32(1))}`
}

/** Why `loader` gave no value for `stream`: the first error of the YAML, or the limit it is past. */
const schemaHttpYamlError = (text: string, stream: YamlStream, loader: YamlJsonLoader): string => {
  for (let i: i32 = 0; i < stream.diagnosticCount(); i += 1) {
    if (!stream.diagnosticIsWarning(i)) {
      return `not YAML: ${schemaHttpPlace(text, stream.diagnosticStart(i))}: ${stream.diagnosticMessage(i)}`
    }
  }
  return `cannot be read as JSON values: ${schemaHttpPlace(text, loader.errorStart)} (code ${loader.failed})`
}

/**
 * Which of the limits on one string, key or number `v` or a value in it is past,
 * or "". `YamlJsonLoader` bounds the text of a document and not of one value.
 */
const schemaHttpLong = (doc: JsonDocument, v: JsonValue): string => {
  const kind: i32 = doc.kind(v)
  if (kind === JSON_VALUE_NUMBER) {
    return toI32(doc.numberText(v).length) > JSON_DEFAULT_MAX_NUMBER_BYTES
      ? `a number of more than ${JSON_DEFAULT_MAX_NUMBER_BYTES} bytes`
      : ""
  }
  // No string is longer than all the text, so most documents have none copied.
  const wordy: boolean = doc.byteTop > JSON_DEFAULT_MAX_STRING_BYTES
  if (kind === JSON_VALUE_STRING) {
    return wordy && toI32(doc.string(v).length) > JSON_DEFAULT_MAX_STRING_BYTES
      ? `a string of more than ${JSON_DEFAULT_MAX_STRING_BYTES} bytes`
      : ""
  }
  if (kind !== JSON_VALUE_ARRAY && kind !== JSON_VALUE_OBJECT) {
    return ""
  }
  for (let i: i32 = 0; i < doc.length(v); i += 1) {
    if (wordy && toI32(doc.keyAt(v, i).length) > JSON_DEFAULT_MAX_STRING_BYTES) {
      return `a key of more than ${JSON_DEFAULT_MAX_STRING_BYTES} bytes`
    }
    const long: string = schemaHttpLong(doc, doc.at(v, i))
    if (long !== "") {
      return long
    }
  }
  return ""
}

/**
 * Reads `bytes`, the body fetched for `uri`, into `doc`: JSON, or YAML unless
 * `path` ends in `.json`. YAML may hold `textLeft` bytes of text once its
 * aliases are copied out.
 */
const schemaHttpParse = (
  uri: string,
  path: string,
  bytes: u8[],
  doc: JsonDocument,
  textLeft: i32
): Result<JsonValue, string> => {
  const json: JsonValue = doc.parse(bytes, 0, toI32(bytes.length))
  if (json >= 0) {
    return Ok(json)
  }
  const text: string = String.fromBytes(bytes, 0, bytes.length)
  if (path.endsWith(".json")) {
    return Err(`${uri}: not JSON: ${schemaHttpPlace(text, doc.errorAt)} (code ${doc.failed})`)
  }
  const stream: YamlStream = parseYaml(text)
  if (stream.documentCount() > 1) {
    return Err(`${uri}: the answer holds more than one YAML document`)
  }
  doc.tok.maxTotalBytes = textLeft
  const loader: YamlJsonLoader = new YamlJsonLoader()
  const root: JsonValue = loader.load(stream, 0, doc)
  if (root < 0) {
    return Err(`${uri}: ${schemaHttpYamlError(text, stream, loader)}`)
  }
  const long: string = schemaHttpLong(doc, root)
  return long === "" ? Ok(root) : Err(`${uri}: cannot be read as JSON values: ${long}`)
}

/** Compiles schemas with the documents at `http` and `https` URLs that their references name. */
export class SchemaHttpLoader {
  /**
   * The only hosts fetched from, by a reference or a redirect, or any when the
   * list is empty. `schemas.example.com` is that host, `.example.com` is
   * `example.com` and every host under it, and an address is itself only. An
   * entry has no scheme and no port.
   */
  allowedHosts: string[] = []

  private readonly compiler: SchemaCompiler
  /** When `compile` began, in milliseconds. */
  private began: i64 = 0

  /**
   * The most bytes one `compile` fetches, over all its documents, and the most
   * bytes of text they hold. At 0 or less none is fetched.
   */
  maxBytes: i32 = JSON_SCHEMA_HTTP_MAX_BYTES

  /** The most documents one `compile` fetches. At 0 or less none is fetched. */
  maxFetches: i32 = JSON_SCHEMA_HTTP_MAX_FETCHES

  /** How long after it began one `compile` may still be fetching, in milliseconds. At 0 or less nothing is fetched. */
  timeoutMs: i32 = JSON_SCHEMA_HTTP_TIMEOUT_MS

  private bytesLeft: i32 = 0
  private fetchesLeft: i32 = 0
  /** The bytes of text, and the values, the documents still to come may hold: the compiler keeps every one. */
  private textLeft: i32 = 0
  private valuesLeft: i32 = 0

  /** Whether to fetch from any public host. A host in `allowedHosts` turns fetching on by itself. */
  remote: boolean = false

  /** Whether a host may be at a private, loopback or other special-purpose address. It does not turn fetching on. */
  allowPrivateHosts: boolean = false

  /**
   * A loader that is off, and fetches for `compiler` once it is on.
   * @param compiler The compiler to use, with its options, and the documents given to it.
   */
  constructor(compiler: SchemaCompiler) {
    this.compiler = compiler
  }

  /**
   * Compiles a schema, fetching the documents its references name that the
   * compiler does not hold.
   * @param doc The document that holds the schema.
   * @param value The schema in it.
   * @returns The schema, or why there is none: the URL that could not be loaded, or the compiler's own error.
   */
  compile(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    this.bytesLeft = this.maxBytes
    this.fetchesLeft = this.maxFetches
    this.textLeft = this.maxBytes
    this.valuesLeft = JSON_VALUE_DEFAULT_MAX_VALUES
    this.began = monotonicNanos() / SCHEMA_HTTP_MS
    // One client, so the documents of one host come over one connection.
    const client: FetchSyncClient = new FetchSyncClient(this.clientOptions())
    const compiled = this.complete(client, doc, value)
    client.close()
    return compiled
  }

  /** Compiles until no document is missing, loading each that is. */
  private complete(client: FetchSyncClient, doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    const builder = this.compiler.start(doc, value).orReturn()
    while (true) {
      const compiled = this.compiler.advance(builder)
      const missing: string[] = this.compiler.missing()
      if (missing.length === 0) {
        return compiled
      }
      for (const uri of missing) {
        const other: JsonDocument = new JsonDocument(this.limits())
        const root: JsonValue = this.load(client, uri, other).orReturn()
        if (!this.compiler.addResource(uri, other, root)) {
          return Err(`${uri}: the compiler does not take this URI`)
        }
      }
    }
  }

  /** The limits of one fetched document: the default ones, and `maxBytes`. */
  private limits(): JsonLimits {
    const limits: JsonLimits = new JsonLimits()
    limits.maxTotalBytes = this.maxBytes
    return limits
  }

  /**
   * What the client is held to: the loader's hosts and caps, and no proxy of the
   * environment, which would do the lookup out of the policy's sight.
   * @returns The options of every fetch of one `compile`, but for the time left.
   * @internal
   */
  clientOptions(): HttpOptions {
    const policy: OutboundPolicy = new OutboundPolicy()
    for (const host of this.allowedHosts) {
      policy.allowHost(host)
    }
    if (this.allowPrivateHosts) {
      policy.permit("0.0.0.0/0")
      policy.permit("::/0")
    }
    // The client takes the lower of the policy's caps and its own, and `fetch`
    // sets the time left on the options alone.
    policy.maxBodyBytes = toI64(this.maxBytes)
    policy.totalTimeoutMs = 0
    const options: HttpOptions = new HttpOptions()
    options.maxBodyBytes = toI64(this.maxBytes)
    // A quiet server is waited for as long as the compile has, not the client's 30 s.
    options.readTimeoutMs = 0
    options.useEnvProxy = false
    options.outbound = policy
    options.followRedirects = true
    options.crossOriginRedirects = true
    return options
  }

  /** Loads the document at `uri` into `doc`. */
  private load(client: FetchSyncClient, uri: string, doc: JsonDocument): Result<JsonValue, string> {
    const url: Url | null = urlParse(uri)
    if (url === null || (url.scheme !== "http" && url.scheme !== "https")) {
      return Err(
        `${uri}: only http and https URLs are fetched; give the compiler this document with addResource`
      )
    }
    if (!this.remote && this.allowedHosts.length === 0) {
      return Err(`${uri}: not fetched: the loader is off until allowedHosts or remote is set`)
    }
    const bytes: u8[] = this.fetch(client, uri).orReturn()
    const { textLeft, valuesLeft } = this
    doc.maxValues = valuesLeft
    const root: JsonValue = schemaHttpParse(uri, url.path, bytes, doc, textLeft).orReturn()
    // JSON holds no more text than its bytes, but YAML before it may have left less.
    const text: i64 = toI64(textLeft) - toI64(doc.byteTop)
    const values: i64 = toI64(valuesLeft) - toI64(doc.top)
    if (text < 0 || values < 0) {
      return Err(`${uri}: the documents hold more text than maxBytes allows (${this.maxBytes})`)
    }
    this.textLeft = toI32(text)
    this.valuesLeft = toI32(values)
    return Ok(root)
  }

  /** The body at `uri`, within what is left of the fetches, the bytes and the time. */
  private fetch(client: FetchSyncClient, uri: string): Result<u8[], string> {
    const fetchesLeft: i32 = this.fetchesLeft
    if (fetchesLeft <= 0) {
      return Err(`${uri}: more documents than maxFetches allows (${this.maxFetches})`)
    }
    const bytesLeft: i32 = this.bytesLeft
    if (bytesLeft <= 0) {
      return Err(`${uri}: more bytes than maxBytes allows (${this.maxBytes})`)
    }
    // Checked here because the client reads a budget of 0 as none.
    const spent: i64 = monotonicNanos() / SCHEMA_HTTP_MS - (this.began & SCHEMA_HTTP_LOW62)
    const msLeft: i64 = toI64(this.timeoutMs) - spent
    if (msLeft <= 0) {
      return Err(`${uri}: not fetched within timeoutMs (${this.timeoutMs})`)
    }
    this.fetchesLeft = fetchesLeft - 1
    client.options.totalTimeoutMs = toI32(msLeft)
    const res: HttpResponse | null = client.fetch(new HttpRequest("GET", uri))
    if (res === null) {
      return Err(`${uri}: ${client.errorText}`)
    }
    if (res.status !== 200) {
      return Err(`${uri}: the server answered with the status ${res.status}`)
    }
    const body: u8[] | null = res.body.readAll(bytesLeft)
    if (body === null) {
      return Err(`${uri}: ${client.errorText}`)
    }
    if (body.length === 0) {
      return Err(`${uri}: the answer is empty`)
    }
    this.bytesLeft = toI32(toI64(bytesLeft) - toI64(body.length))
    return Ok(body)
  }
}
