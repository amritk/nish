// `dump_checked <file>`: the side tables stage1's checker filled in, printed in
// the format `nish --emit-checked` prints them.
//
// It takes the one flag the *checker* reads — `--number-mode`, which decides
// what `number` is — and refuses any other, because a flag it does not know must not become the file
// name (`tests/self/corpus.js`'s `checkerArgs` is the other half of this).
//
// This is how S3 is tested (docs/wp14-selfhost.md §6 rule 3):
// `tests/self/checked_oracle.js` runs stage0 with `--emit-checked` over the
// same program, keeps the lines the checker is responsible for, and diffs.
//
// The dump itself is `src/dump/dump.ts`, which `src/compile.ts --emit-checked`
// prints too: this file is only the command line the oracle spawns.

import { Compilation } from "../driver/compilation"
import { NUMBER_MODE_F64, NUMBER_MODE_I32 } from "../checker/context"
import { checkedText } from "./dump"
import { Options } from "../driver/options"

const USAGE: string = "usage: dump_checked [--number-mode f64] <file>"

export const main = (): number => {
  if (process.argv.length < 2) {
    console.error(USAGE)
    return 2
  }
  const opts = new Options()
  // A dump of the checked program, not a build: the goldens it writes cover
  // `src/` and the test corpus, which are not held to no panic, and a refusal
  // would leave a module out of the dump rather than say anything about it.
  opts.denyPanics = false
  let path = ""
  let arg = 1
  while (arg < process.argv.length) {
    const value = process.argv[arg]
    if (value === "--number-mode") {
      arg = arg + 1
      if (arg < process.argv.length && process.argv[arg] === "f64") {
        opts.numberMode = NUMBER_MODE_F64
      } else {
        opts.numberMode = NUMBER_MODE_I32
      }
      opts.numberModeFlag = true
    } else if (value.startsWith("-")) {
      // Refused rather than taken as the path, which is what the `else` below
      // used to do with it: a flag this entry point does not know silently
      // became a file name, the real file name overwrote it, and the run went
      // on with the flag dropped.
      console.error(`dump_checked: unknown flag \`${value}\`\n${USAGE}`)
      return 2
    } else {
      path = value
    }
    arg = arg + 1
  }
  if (path.length === 0) {
    console.error(USAGE)
    return 2
  }

  const compilation = new Compilation(opts)
  // `loadAll` parses every module, sweeps it with Phase 0 and collects its
  // signatures, so a forbidden construct or an unreadable module is answered
  // before anything is bound; `check` binds the imports and checks the bodies.
  if (!compilation.loadAll([path], false)) {
    if (compilation.sink.hasErrors()) {
      writeError(`${compilation.sink.format(20)}\n`)
    }
    return 1
  }
  if (!compilation.check()) {
    writeError(`${compilation.sink.format(20)}\n`)
    return 1
  }

  write(checkedText(compilation))
  return 0
}
