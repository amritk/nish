// `HttpServer.trailers` on HTTP/1.1 and HTTP/3 ends the response without them.
export const declared = ["h1", "h3", "unsent"].map((name) => ({
  program: `tests/link/net_http_server_trailers_${name}/main.ts`,
  file: "exit",
  changelog: "finish a response without its trailers on HTTP/1.1 and HTTP/3, not a panic",
  why: "the program calls `HttpServer.whyRefused`, which the reference's nish/net/http-server does not have, so only the candidate compiles it",
}))
