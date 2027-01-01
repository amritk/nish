/**
 * The font the checks of `nish/gfx/lettering` read (WP117 S4). A wasm32 build
 * reads no file, so tests/fonts/roboto-subset-base64.ts holds
 * tests/fonts/roboto-subset.ttf as a string, and nothing else would say that the
 * two had come apart.
 */
import fs from "node:fs"
import path from "node:path"
import { ROBOTO_SUBSET } from "../../fonts/roboto-subset-base64.ts"

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, root }) => {
  const file = fs.readFileSync(path.join(root, "tests/fonts/roboto-subset.ttf"))
  check(
    "gfx: tests/fonts/roboto-subset-base64.ts is tests/fonts/roboto-subset.ttf",
    file.toString("base64") === ROBOTO_SUBSET,
    `the file is ${file.length} bytes, the string ${ROBOTO_SUBSET.length} characters`
  )
}
