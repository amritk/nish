// `nish/release`'s parsing and cache functions called from a module held to no
// panic (package.json's `noPanic`): each slice they take is proven (WP87 S3),
// so the calls build; a guard removed from one of those slices refuses them.
import {
  ReleaseCache,
  releaseBaseAllowed,
  releaseCacheParse,
  releaseCacheRead,
  releaseCacheWrite,
  releaseTagFromLocation,
} from "nish/release";

const said = (v: string | null): string => (v === null ? "null" : v)

const cacheSaid = (c: ReleaseCache | null): string => (c === null ? "null" : `${c.checkedMs} [${c.latest}]`)

export const main = (): void => {
  const base: string = "https://github.com/owner/tool"
  console.log(`tag: ${said(releaseTagFromLocation(base, `${base}/releases/tag/v1.2.3`))}`)
  console.log(`tag short: ${said(releaseTagFromLocation(base, base))}`)
  console.log(`tag other: ${said(releaseTagFromLocation(base, "https://example.com/releases/tag/v1.2.3"))}`)
  console.log(`base https: ${releaseBaseAllowed(base)}`)
  console.log(`base loopback: ${releaseBaseAllowed("http://127.0.0.1:8080/x")}`)
  console.log(`base loopback bare: ${releaseBaseAllowed("http://localhost")}`)
  console.log(`base short: ${releaseBaseAllowed("http://")}`)
  console.log(`base plain: ${releaseBaseAllowed("http://example.com")}`)
  console.log(`parse: ${cacheSaid(releaseCacheParse("checked 1700\nlatest 1.2.3\n"))}`)
  console.log(`parse none: ${cacheSaid(releaseCacheParse("checked 5\nlatest \n"))}`)
  console.log(`parse short: ${cacheSaid(releaseCacheParse("checked\nlatest"))}`)
  console.log(`parse wrong: ${cacheSaid(releaseCacheParse("check 1\nlatest 1.0.0"))}`)
  console.log(`read missing: ${cacheSaid(releaseCacheRead("/nonexistent-nish-release/latest"))}`)
  console.log(`write missing parent: ${releaseCacheWrite("/nonexistent-nish-release/sub/latest", "1.0.0", 1)}`)
}
