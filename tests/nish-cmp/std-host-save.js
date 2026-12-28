// WP114 S5: nish/host/save is a module the seed's standard library lacks.
const changelog = "nish/host/save, one save on a page and on the desktop"
const why =
  "a case new in this change: it imports nish/host/save, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["tests/link/std_host_save/main.ts", "tests/link/std_host_save_wasm32/main.ts"].map(
  (program) => ({ program, file: "exit", changelog, why })
)
