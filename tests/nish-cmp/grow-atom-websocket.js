// WP68 S8 (#4587) gave std/net/websocket.ts the modules std/atoms/grow.ts and
// std/molecules/grow.ts. The two programs here reach that module and landed
// with #4622, after the list in grow-atom.js was written, so neither change
// declared what they move against the last release.
const changelog = "the byte-buffer grow"

const NEW =
  "a new module nish/net/websocket imports, so a program that reaches it writes its IR and the reference writes none"
const RENUMBERED =
  "the symbol of a module-level table has its module's place in the program in its name, and nish/net/websocket now imports nish/bytes ahead of nish/crypto/base64url and nish/crypto/sha1, which it used to follow, so the number is lower and nothing else moves"

const WHY = {
  "bytes.ll": RENUMBERED,
  "std_atoms_grow.ll": NEW,
  "std_molecules_grow.ll": NEW,
}

const PROGRAMS = ["bench/websocket-decode/main.ts", "tests/link/net_websocket_unmask/main.ts"]

export const declared = PROGRAMS.flatMap((program) =>
  Object.entries(WHY).map(([file, why]) => ({ program, file, changelog, why }))
)
