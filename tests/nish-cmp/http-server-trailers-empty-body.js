// `HttpServer.trailers` on HTTP/2 after a head that declared a body length of 0.
export const declared = [
  {
    program: "tests/link/net_http_server_trailers_ended/main.ts",
    file: "exit",
    changelog: "finish an empty HTTP/2 response without its trailers, not a panic",
    why: "the program calls `HttpServer.whyRefused`, which the reference's nish/net/http-server does not have, so only the candidate compiles it",
  },
]
