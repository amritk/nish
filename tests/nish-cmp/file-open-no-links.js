const changelog = "fileOpenNoLinks and fileMtime, and a served file is checked and opened in one call"

const calls = "The program calls one of the two new functions, so only the candidate compiles it."

const declares =
  "The runtime's declaration list gained `nish_file_open_no_links` and `nish_file_mtime`, and the entries after them moved down."

const serves =
  "`std/net/static.ts` opens a file with `fileOpenNoLinks` and reads its time from the descriptor; `StaticFiles` gained the field `outside`, so its struct type moved in every module and header that holds one."

/** The programs that call the new functions, which only the candidate compiles. */
const CALLS = [
  "docs/cookbook/builtin-file-no-links.ts",
  "tests/cases/caps_file_open_no_links.ts",
  "tests/cases/io_open_no_links.ts",
]

/** The files each program that imports `std/net/static.ts` moves. */
const MOVED = {
  "bench/httparena/main.ts": ["main.h", "main.ll", "server.ll", "static.ll"],
  "bench/std-net-static.ts": ["static.ll", "std-net-static.h", "std-net-static.ll"],
  "examples/game-net-chat/main.ts": ["main.h", "main.ll", "static.ll"],
  "examples/http-app/main.ts": ["app.ll", "main.h", "main.ll", "static.ll"],
  "tests/link/httparena_entry/main.ts": ["bench_httparena_server.ll", "main.h", "main.ll", "static.ll"],
  "tests/link/net_http_app/main.ts": ["app.ll", "main.h", "main.ll", "static.ll"],
  "tests/link/net_prefork_spread/main.ts": ["main.h", "main.ll", "server.ll", "static.ll"],
  "tests/link/net_static/main.ts": ["client.ll", "main.h", "main.ll", "rig.ll", "static.ll"],
  "tests/link/net_static_memory_rounds/main.ts": [
    "answers.ll",
    "client.ll",
    "main.h",
    "main.ll",
    "rig.ll",
    "static.ll",
  ],
  "tests/link/net_static_slow_reader/main.ts": ["client.ll", "main.h", "main.ll", "rig.ll", "static.ll"],
  "tests/link/net_static_started/main.ts": ["main.h", "main.ll", "static.ll"],
}

export const declared = [
  ...CALLS.map((program) => ({ program, file: "exit", changelog, why: calls })),
  {
    program: "docs/cookbook/runtime-prelude.ts",
    file: "runtime-prelude.ll",
    changelog,
    why: declares,
  },
  ...Object.entries(MOVED).flatMap(([program, files]) =>
    files.map((file) => ({ program, file, changelog, why: serves }))
  ),
]
