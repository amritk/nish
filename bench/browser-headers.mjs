// The request headers a desktop browser sends with a page, as `h2load -H`
// takes them: a user agent, the accept lines, a referer and a cookie of
// 1.2 KB. `hpack-huffman.ts` decodes the same kind of header.

/** `n` letters and digits, the same on every run: a session token's length and alphabet. */
const token = (n, seed) => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  let state = seed
  let out = ""
  for (let i = 0; i < n; i++) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0
    out += alphabet[(state >>> 16) & 63]
  }
  return out
}

/** One browser's header lines, each `name: value`. */
export const browserHeaders = [
  "user-agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  "accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "accept-language: en-GB,en;q=0.9",
  "accept-encoding: gzip, deflate, br, zstd",
  "referer: https://shop.example/products/list?page=3&sort=price",
  `cookie: session=${token(900, 7)}; prefs=${token(120, 8)}; visitor=${token(180, 9)}`,
]
