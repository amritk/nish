// Release checks (std/release.ts) under an instruction count: the parts of
// `nish upgrade` (src/driver/upgrade.ts) and releaseCheckCached that touch no
// network or file. Each of `n` rounds checks a base URL with
// releaseBaseAllowed, reads the version a redirect names with
// releaseTagFromLocation, parses a cache file's text with releaseCacheParse
// and asks releaseIsNewer of it against the running version, over versions
// with prerelease and build parts and some that do not parse. A later rewrite
// of the module shows here as a count that holds or falls. It prints a sum
// over what it decided.
import {
  releaseBaseAllowed,
  releaseCacheFresh,
  releaseCacheParse,
  releaseCompare,
  releaseIsNewer,
  releaseTagFromLocation,
} from "nish/release"

export const main = (): i32 => {
  const n: i32 = 20000 // bench:n
  const base = "https://github.com/owner/repo"
  const bases: string[] = [base, "http://127.0.0.1:8080/r", "http://example.com", "https://"]
  const versions: string[] = [
    "0.73.0",
    "0.74.0-rc.1",
    "0.74.0",
    "1.2.3+build.5",
    "0.73",
    "v0.73.1",
    "0.100.2-alpha.10",
  ]
  const t0: i64 = 1700000000000
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const k = round % 7
    const j = (round + 3) % 7
    const b = round % 4
    if (k < 0 || k >= versions.length || j < 0 || j >= versions.length || b < 0 || b >= bases.length) {
      return 1
    }
    const v = versions[k]
    const current = versions[j]
    sum += releaseBaseAllowed(bases[b]) ? 1 : 0
    const tag = releaseTagFromLocation(base, `${base}/releases/tag/v${v}`)
    sum += tag === null ? 0 : toU64(tag.length)
    const cache = releaseCacheParse(`checked ${t0 + toI64(round)}\nlatest ${v}\n`)
    if (cache !== null && releaseCacheFresh(cache, t0 + toI64(round) + 5, 86400000)) {
      sum += releaseIsNewer(cache.latest, current) ? 2 : 3
    }
    const order = releaseCompare(v, current)
    if (order < 0) {
      sum += 1
    } else {
      sum += order > 0 ? 3 : 2
    }
  }
  console.log(`${sum}`)
  return 0
}
