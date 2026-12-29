// `Http1Server.acceptFrom` is new. The one program that calls it is refused by
// the reference. A module that imports `Http1Server` declares each of its
// methods, so its IR gains a line and every value after it renumbers; the rows
// below are those that no earlier entry covers.
const changelog = "Http1Server.acceptFrom answers a connection with its client's address"

const importers = [
  ["net_grpc_memory", ["handler.ll"]],
  [
    "net_http_server_block_edges",
    ["handler.ll", "main.ll", "net_http_server_carriers_client.ll", "pattern.ll", "rig.ll", "rows.ll"],
  ],
  [
    "net_http_server_refused",
    ["handler.ll", "main.ll", "net_http_server_carriers_client.ll", "rig.ll", "rows.ll"],
  ],
  [
    "net_http_server_trailers_unsent",
    ["handler.ll", "main.ll", "net_http_server_carriers_client.ll", "rig.ll", "rows.ll"],
  ],
  ["net_http_server_turn_bound", ["handler.ll", "main.ll", "peers.ll", "rig.ll", "taken.ll"]],
  [
    "net_static_memory_rounds",
    [
      "client.ll",
      "handler.ll",
      "main.ll",
      "net_http_server_h2c_preface_rig.ll",
      "peers.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ],
  ],
]

export const declared = [
  {
    program: "tests/link/net_http1_accept_from/main.ts",
    file: "exit",
    changelog,
    why: "a new program that calls `Http1Server.acceptFrom`, which the reference's nish/net/http1-server does not have, so the reference refuses it",
  },
  ...importers.flatMap(([name, files]) =>
    files.map((file) => ({
      program: `tests/link/${name}/main.ts`,
      file,
      changelog,
      why: "the module reaches `Http1Server`, so it declares the new method `acceptFrom` and the lines after it renumber",
    }))
  ),
]
