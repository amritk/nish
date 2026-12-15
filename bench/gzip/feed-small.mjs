// The user-shaped small feed: 20 posts of about 180 bytes each, about 3.6 KB
// of JSON, the response an HTTP server compresses most often. Seeded, so every
// run writes the same bytes: numeric ids, `adjective_noun_NNN` authors, 2026
// timestamps, a short sentence of content and a `like_count` of 0 to 9.
// small.mjs runs it next to feed.mjs's sizes.
//
//   node bench/gzip/feed-small.mjs    # prints its length and zlib -1's size
import { fileURLToPath } from "node:url"
import zlib from "node:zlib"

/** The 20-post feed, from the same seed every call. */
export const feedSmallJson = () => {
  let seed = 2026
  const r = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const pick = (a) => a[Math.floor(r() * a.length)]
  const adjectives = "quiet brave lucky sunny misty rapid gentle clever silver golden".split(" ")
  const nouns = "otter falcon maple river comet badger willow harbor lantern pebble".split(" ")
  const verbs = "shipped tried found fixed wrote shared built read liked tested".split(" ")
  const things =
    "a new parser|the release notes|a faster build|my first patch|the docs|a bug in the cache|the benchmark|a small demo".split(
      "|"
    )
  const ends = "today|this morning|again|at last|with the team|for the meetup".split("|")
  const posts = []
  let t = Date.UTC(2026, 2, 14, 9, 0, 0) / 1000
  for (let i = 0; i < 20; i++) {
    t += 60 + Math.floor(r() * 3600)
    posts.push({
      id: 48_000 + i * 7 + Math.floor(r() * 7),
      author: `${pick(adjectives)}_${pick(nouns)}_${String(Math.floor(r() * 1000)).padStart(3, "0")}`,
      content: `Just ${pick(verbs)} ${pick(things)} ${pick(ends)}, and it ${pick(verbs)} ${pick(things)} too.`,
      // biome-ignore lint/style/useNamingConvention: the feed's field name
      created_at: new Date(t * 1000).toISOString(),
      // biome-ignore lint/style/useNamingConvention: the feed's field name
      like_count: Math.floor(r() * 10),
    })
  }
  return JSON.stringify({ posts })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = feedSmallJson()
  console.log(`${text.length} bytes; zlib -1 ${zlib.gzipSync(text, { level: 1 }).length}`)
}
