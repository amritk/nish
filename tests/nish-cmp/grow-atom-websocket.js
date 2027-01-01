// WP68 S8's byte-buffer grow (grow-atom.js) and the WebSocket unmask
// (websocket-unmask-vectors.js) landed side by side. These two programs came
// with the second and reach nish/net/http1-codec, so they also write the two
// modules the first added.
const changelog = "the byte-buffer grow"

const NEW =
  "a new module nish/net/http1-codec imports, so a program that reaches the codec writes its IR and the reference writes none"

const WHY = {
  "std_atoms_grow.ll": NEW,
  "std_molecules_grow.ll": NEW,
  "bytes.ll":
    "the symbol of a module-level table has its module's place in the program in its name, and the modules now loaded before this one are not the reference's, so the number moves and nothing else does",
}

export const declared = ["bench/websocket-decode/main.ts", "tests/link/net_websocket_unmask/main.ts"].flatMap(
  (program) => Object.entries(WHY).map(([file, why]) => ({ program, file, changelog, why }))
)
