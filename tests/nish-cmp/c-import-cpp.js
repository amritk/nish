const changelog = "WP99 S19 — c-import reads a C++ header through a generated extern C shim"
const why =
  "the last release refuses a `.cpp` source in `nish.link`, and this one compiles it as C++ and links it"

export const declared = [
  { program: "tests/link/cpp_class/main.ts", file: "exit", changelog, why },
  { program: "tests/link/cpp_refs/main.ts", file: "exit", changelog, why },
  { program: "tests/link/pkg_link_cpp/main.ts", file: "exit", changelog, why },
  // A program new to the corpus: what differs in it is what `main` has changed since the release.
  {
    program: "src/tools/c-import/cpp-import.ts",
    file: "json-format.ll",
    changelog: "Refuse a hostname label IDNA reserves and run every format test of the suite",
    why: "it imports nish/json-format, which refuses more hostname labels than the release's; nothing in this program's own code differs",
  },
  {
    program: "src/tools/c-import/cpp-import.ts",
    file: "cpp-import.h",
    changelog: "the C header writes enums, handle classes and declare class structs",
    why: "the header writes the numeric enums its laid-out classes name, which the release's skips; nothing in this program's own code differs",
  },
  ...["cpp-import.mjs", "fault-eval.ll"].map((file) => ({
    program: "src/tools/c-import/cpp-import.ts",
    file,
    changelog: "hex decoder from std/atoms/hex.ts",
    why: "std/atoms/hex.ts keeps its table in a module-level constant, which numbers the storage and constant symbols after it one higher",
  })),
  {
    program: "src/tools/c-import/cpp-import.ts",
    file: "regex.ll",
    changelog: "hex decoder from std/atoms/hex.ts",
    why: "nish/regex declares and calls std/atoms/hex.ts's decoder in place of its own",
  },
]
