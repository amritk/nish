// `nish/release`'s network check, called from a package with no `noPanic` and
// built with no flag (`strict`): every module of this package is held to no
// panic, and `nish/release`'s own imports are the `nish` package's, so the
// caller contracts of `HttpBodyReader.read` and `toFixed` no call reaches stay
// with their callers. A relative import in `std/release.ts` made those modules
// this package's, and the build was refused at both checks.
import { releaseLatest } from "nish/release"

const said = (v: string | null): string => (v === null ? "null" : v)

export const main = (): void => {
  // Refused before any request: plain http to a host that is not this machine.
  console.log(`plain: ${said(releaseLatest("http://example.com/owner/tool", 100))}`)
  // Port 1 on this machine answers nothing, so the request fails and the answer is null.
  console.log(`closed: ${said(releaseLatest("http://127.0.0.1:1/owner/tool", 1000))}`)
}
