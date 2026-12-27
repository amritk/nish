const changelog = "WP99 S19 — c-import reads a C++ header through a generated extern C shim"
const why =
  "the last release refuses a `.cpp` source in `nish.link`, and this one compiles it as C++ and links it"

export const declared = [
  { program: "tests/link/cpp_class/main.ts", file: "exit", changelog, why },
  { program: "tests/link/pkg_link_cpp/main.ts", file: "exit", changelog, why },
]
