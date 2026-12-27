const changelog = "WP99 S19 — c-import reads a C++ header through a generated extern C shim"
const why =
  "the last release refuses a `.cpp` source in `nish.link`, and this one compiles it as C++ and links it"

export const declared = [
  { program: "tests/link/cpp_class/main.ts", file: "exit", changelog, why },
  { program: "tests/link/cpp_refs/main.ts", file: "exit", changelog, why },
  { program: "tests/link/pkg_link_cpp/main.ts", file: "exit", changelog, why },
  // A program new to the corpus, which reaches a `std/` module `main` has changed since the release.
  {
    program: "src/tools/c-import/cpp-import.ts",
    file: "json-format.ll",
    changelog: "Refuse a hostname label IDNA reserves and run every format test of the suite",
    why: "it imports nish/json-format, which refuses more hostname labels than the release's; nothing in this program's own code differs",
  },
]
