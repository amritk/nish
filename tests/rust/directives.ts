// Prints what a static library leaves its host to link, for macOS and then for
// Linux. A macOS library is linked on macOS alone, and the `rust` job is a
// Linux one, so tests/rust/check.js asks `cargoDirectives` here and not `nish`.
import { LinkSet } from "../../src/driver/run-cache"
import { cargoDirectives } from "../../src/interop/cargo"

const show = (platform: string, extension: string, darwin: boolean): void => {
  const links = new LinkSet()
  links.addSource(`/pkg/part.${extension}`, [])
  links.rpaths.push("$ORIGIN/lib")
  links.rpaths.push("/opt/lib")
  if (darwin) {
    links.frameworks.push("Metal")
  }
  console.log(platform)
  for (const line of cargoDirectives([], links, darwin, darwin)) {
    console.log(line)
  }
}

export const main = (): i32 => {
  show("macOS", "cpp", true)
  show("Linux", "cc", false)
  return 0
}
