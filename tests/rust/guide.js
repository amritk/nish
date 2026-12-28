// Reads the guide's Rust page the way a reader follows it.

const fences = (text) => [...text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)].map((m) => [m[1], m[2]])

/** Each fence with a path after its language, as `[path, body]`. */
export const titledFences = (text) =>
  fences(text)
    .map(([info, body]) => [info.split(" ")[1], body])
    .filter(([name]) => name !== undefined && name.includes("."))

/**
 * Each `$ ` line of a `console` fence with what the page prints under it.
 *
 * A command whose tool the suite has no copy of (`cbindgen`) is left out: the
 * page prints the file it writes, and that is the file the next command reads.
 */
export const transcripts = (text) => {
  const out = []
  for (const [info, body] of fences(text)) {
    if (info !== "console") {
      continue
    }
    for (const line of body.split("\n").slice(0, -1)) {
      if (line.startsWith("$ ")) {
        out.push([line.slice(2), ""])
      } else {
        out[out.length - 1][1] += `${line}\n`
      }
    }
  }
  return out.filter(([command]) => !command.startsWith("cbindgen "))
}
