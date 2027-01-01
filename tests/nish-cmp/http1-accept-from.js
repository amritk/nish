// `Http1Server.acceptFrom` is new, and `accept` calls it. Every program that
// reaches `Http1Server` moves, in the module that defines the class and in each
// module that imports it, so those are `undo`s: each covers a file only while
// the new method is all that moved in it.
const changelog = "Http1Server.acceptFrom answers a connection with its client's address"

const ACCEPT = "define noundef i32 @nish.Http1Server.accept("
const ACCEPT_FROM = "define noundef i32 @nish.Http1Server.acceptFrom("

/** A module that imports `Http1Server`, without the declaration of the new method. */
const withoutDeclaration = (text) =>
  text.replace(/^declare noundef i32 @nish\.Http1Server\.acceptFrom\([^\n]*\n/m, "")

/**
 * The module that defines `Http1Server`, with the body of `acceptFrom` back in
 * `accept`. There the peer was `this.peer`, read after the listener: two more
 * values, so each value numbered from `%2` moves up by two.
 */
const withOneAccept = (text) => {
  const start = text.indexOf(ACCEPT)
  const next = text.indexOf(ACCEPT_FROM)
  const end = text.indexOf("\n}\n", next)
  if (start === -1 || next < start || end === -1) {
    return text
  }
  const forward = text.slice(start, next).split("\n")
  const [signature, entry, field, load] = forward
  const peer = [field.replace("%0", "%2"), load.replace("%0", "%2").replace("%1", "%3")]
  const body = text
    .slice(text.indexOf(`\n${entry}\n`, next) + entry.length + 2, end)
    .replace(/%(\d+)\b/g, (value, n) => (Number(n) < 2 ? value : `%${Number(n) + 2}`))
    .replace(/%peer\b/g, "%3")
    .split("\n")
  const call = body.findIndex((line) => line.includes("@nish_tcp_accept("))
  return (
    [text.slice(0, start) + signature, entry, ...body.slice(0, call), ...peer, ...body.slice(call)].join(
      "\n"
    ) + text.slice(end)
  )
}

export const declared = [
  {
    program: "tests/link/net_http1_accept_from/main.ts",
    file: "exit",
    changelog,
    why: "a program new in this change that calls `acceptFrom`, which the reference's `Http1Server` does not have",
  },
  {
    changelog,
    why: "the module imports `Http1Server`, so it declares the new method `acceptFrom`, and nothing else of it moves",
    undo: withoutDeclaration,
  },
  {
    changelog,
    why: "`accept` calls the new method `acceptFrom` with `this.peer`, and `acceptFrom` has the body `accept` had, reading its parameter instead of that field",
    undo: withOneAccept,
  },
]
