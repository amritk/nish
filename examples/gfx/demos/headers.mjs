// Reads the gallery's _headers file (examples/gfx/demos/web/_headers) the way
// Cloudflare's static assets apply it, so a local server, the screenshot script and
// tests/gfx-demos/check.mjs send the headers the deployed gallery sends
// (docs/wp89-gfx.md §23). A rule is a path pattern on an unindented line and
// its `Name: value` lines indented under it; a `*` in the pattern matches any
// run of characters, slashes included, and a path takes the headers of every
// rule it matches, in file order. Detached (`! Name`) headers and
// placeholders are not used by the file, and a line using one is refused.

import fs from "node:fs"

/**
 * The rules of a _headers text, in file order.
 * @param {string} text the file's contents
 * @returns {{ pattern: string, headers: [string, string][] }[]} each rule's path pattern and its headers, names lower-cased
 */
export const parseHeaders = (text) => {
  const rules = []
  for (const [i, line] of text.split("\n").entries()) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) {
      continue
    }
    if (!/^\s/.test(line)) {
      if (!/^\/[\w./*-]*$/.test(line.trim()) || line.split("*").length > 2) {
        throw new Error(`_headers:${i + 1}: not a path this reader takes: ${line}`)
      }
      rules.push({ pattern: line.trim(), headers: [] })
      continue
    }
    const header = /^\s+([A-Za-z][\w-]*):\s*(\S.*)$/.exec(line)
    if (header === null || rules.length === 0) {
      throw new Error(`_headers:${i + 1}: not a header line under a path: ${line}`)
    }
    rules.at(-1).headers.push([header[1].toLowerCase(), header[2].trim()])
  }
  return rules
}

/**
 * The headers `rules` give `pathname`, as name and values: a name two rules
 * both set has both values, as Pages would join them.
 * @param {{ pattern: string, headers: [string, string][] }[]} rules from parseHeaders
 * @param {string} pathname a request's path, starting with "/"
 * @returns {Map<string, string[]>} each header name the path gets, with every value it is given
 */
export const headersFor = (rules, pathname) => {
  const found = new Map()
  for (const { pattern, headers } of rules) {
    const [head, tail] = pattern.split("*")
    const matches =
      tail === undefined
        ? pathname === head
        : pathname.length >= head.length + tail.length && pathname.startsWith(head) && pathname.endsWith(tail)
    if (matches) {
      for (const [name, value] of headers) {
        found.set(name, [...(found.get(name) ?? []), value])
      }
    }
  }
  return found
}

/**
 * The headers a file of `file`'s rules gives `pathname`, joined as one
 * response would carry them.
 * @param {string} file the path of a _headers file
 * @returns {(pathname: string) => Record<string, string>} a function from a request's path to its response headers
 */
export const servedHeaders = (file) => {
  const rules = parseHeaders(fs.readFileSync(file, "utf8"))
  return (pathname) =>
    Object.fromEntries([...headersFor(rules, pathname)].map(([name, values]) => [name, values.join(", ")]))
}
