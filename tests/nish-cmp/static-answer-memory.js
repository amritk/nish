/** The files each program that serves static files moves. */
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

/**
 * STATIC-18: `StaticFiles` holds the header fields it used to make for every
 * answer, so the module and the programs that import it move.
 */
export const declared = Object.entries(MOVED).flatMap(([program, files]) =>
  files.map((file) => ({
    program,
    file,
    changelog: "Static file answers no longer keep memory after each request",
    why: "nish/net/static gains the class `StaticWords` and a field of it in `StaticFiles`, and `serveHandler` does the work `tryServeHandler` wraps, so static.ll has new functions and every module that names these classes has a new struct type and renumbered types and strings",
  }))
)
