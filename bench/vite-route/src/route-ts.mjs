// The route in TypeScript's own terms: what an app writes when no Nish is
// involved, over the Web `Request` it is handed.
const plain = (status, body) => new Response(body, { status, headers: { "Content-Type": "text/plain" } })

const routes = {
  "/api/hello": { method: "GET", handle: () => Response.json({ message: "hello" }) },
  "/api/upload": {
    method: "POST",
    handle: async (req) => Response.json({ bytes: (await req.arrayBuffer()).byteLength }),
  },
  "/api/echo": {
    method: "POST",
    handle: async (req) =>
      new Response(await req.arrayBuffer(), { headers: { "Content-Type": "application/octet-stream" } }),
  },
}

/** Answers `req`, a Web `Request`, with a Web `Response`. */
export const route = (req) => {
  const found = routes[new URL(req.url).pathname]
  if (found === undefined) {
    return plain(404, "not found\n")
  }
  return found.method === req.method ? found.handle(req) : plain(405, "method not allowed\n")
}
