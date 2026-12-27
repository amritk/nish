// `Http1Server.acceptFrom` is new, and the last release does not have it. The
// one program that calls it is refused by the reference; the method it adds to
// http1-server.ll is covered by entries that already name that file.
const changelog = "Http1Server.acceptFrom answers a connection with its client's address"

export const declared = [
  {
    program: "tests/link/net_http1_accept_from/main.ts",
    file: "exit",
    changelog,
    why: "a new program that calls `Http1Server.acceptFrom`, which the reference's nish/net/http1-server does not have, so the reference refuses it",
  },
]
