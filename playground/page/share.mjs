// Share links: the program's source in the URL hash, so a link needs no
// server and the source never reaches one (a browser does not send the
// hash). The source is compressed with `CompressionStream("deflate-raw")`
// and written in base64url: `#code=<base64url>`.
//
// A hash is input anyone can write. Reading one only ever yields text for
// the editor, or null: the decoded size is capped, so a small link cannot
// inflate into gigabytes, and a link that is not ours, not base64url or not
// deflate is refused rather than half-read. Nothing here runs anything: the
// page never presses Run on load (`docs/security/playground.md`).

/** The prefix of a share hash. */
const PREFIX = "#code="

/** The most source bytes a link may inflate to: far past any program typed by hand. */
const MAX_SOURCE_BYTES = 256 * 1024

/** The most base64url characters a hash may carry before it is read at all. */
const MAX_HASH_CHARS = 128 * 1024

/**
 * @param {Uint8Array} bytes
 * @returns {string}
 */
const toBase64url = (bytes) => {
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
}

/**
 * @param {string} text
 * @returns {Uint8Array | null} null when `text` is not base64url
 */
const fromBase64url = (text) => {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) {
    return null
  }
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"))
    return Uint8Array.from(binary, (char) => char.charCodeAt(0))
  } catch {
    return null
  }
}

/**
 * The hash that carries `source`, or null for a source no link could carry:
 * one past either cap `decodeShare` holds a link to, so every link the page
 * writes is one it reads back.
 *
 * @param {string} source
 * @returns {Promise<string | null>} `#code=...`
 */
export const encodeShare = async (source) => {
  const bytes = new TextEncoder().encode(source)
  if (bytes.length > MAX_SOURCE_BYTES) {
    return null
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))
  const text = toBase64url(new Uint8Array(await new Response(stream).arrayBuffer()))
  return text.length > MAX_HASH_CHARS ? null : `${PREFIX}${text}`
}

/**
 * The source a hash carries.
 *
 * @param {string} hash `location.hash`
 * @returns {Promise<{ source: string } | { error: string } | null>} null when the hash is no share link
 */
export const decodeShare = async (hash) => {
  if (!hash.startsWith(PREFIX)) {
    return null
  }
  const text = hash.slice(PREFIX.length)
  if (text.length > MAX_HASH_CHARS) {
    return { error: "this link is longer than any share link the playground writes" }
  }
  const bytes = fromBase64url(text)
  if (bytes === null) {
    return { error: "this link's code is not base64url" }
  }
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader()
  const chunks = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }
      size += value.length
      if (size > MAX_SOURCE_BYTES) {
        await reader.cancel()
        return { error: `this link's code inflates past ${MAX_SOURCE_BYTES / 1024} KiB` }
      }
      chunks.push(value)
    }
  } catch {
    return { error: "this link's code is not deflate data" }
  }
  try {
    return { source: new TextDecoder("utf-8", { fatal: true }).decode(await new Blob(chunks).arrayBuffer()) }
  } catch {
    return { error: "this link's code is not UTF-8 text" }
  }
}
