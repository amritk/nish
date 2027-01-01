// The two programs that landed with the sixteen-byte WebSocket unmask reach the
// codecs, so the byte-buffer grow moves the same files in them as in the
// programs `grow-atom.js` lists. That list was written before they existed.
const changelog = "the byte-buffer grow"

const NEW =
  "a new module nish/net/websocket imports, so a program that reaches it writes its IR and the reference writes none"

const WHY = {
  "bytes.ll":
    "the names of the two module-level tables carry their module's place in the program, and nish/net/websocket now imports nish/bytes before its crypto modules, so the number is 3 where the reference's is 5 and nothing else moves",
  "std_atoms_grow.ll": NEW,
  "std_molecules_grow.ll": NEW,
}

const PROGRAMS = ["bench/websocket-decode/main.ts", "tests/link/net_websocket_unmask/main.ts"]

export const declared = PROGRAMS.flatMap((program) =>
  Object.entries(WHY).map(([file, why]) => ({ program, file, changelog, why }))
)
