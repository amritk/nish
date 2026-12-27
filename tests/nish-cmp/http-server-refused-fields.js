// `HttpServer.whyRefused`, and the program that checks refused response fields.
export const declared = [
  {
    program: "tests/link/net_http_server_refused/main.ts",
    file: "exit",
    changelog: "Answer 500 when a response field is refused, not a panic",
    why: "a program new in this change: it calls `HttpServer.whyRefused`, which the reference's nish/net/http-server does not have, so only the candidate compiles it",
  },
]
