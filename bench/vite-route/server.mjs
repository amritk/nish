// One side of the bench: the built page and the built route behind `node:http`.
//
//   node bench/vite-route/server.mjs <dist> nish|ts [port]
//
// Started by run.mjs, which asks over IPC for the CPU time this process has
// used. The adapter between `node:http` and the Web `Request` and `Response`
// is the bench's own, and both sides go through it: a framework brings its own.
import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { Readable } from "node:stream"
import { pathToFileURL } from "node:url"

const [dist, side, port] = process.argv.slice(2)
const built = await import(pathToFileURL(path.resolve(dist, "server", "entry-server.js")).href)
const route = built[side]
if (typeof route !== "function") {
  console.error(`server.mjs: no side ${side}; pass nish or ts`)
  process.exit(2)
}
const client = path.resolve(dist, "client")

const requestFrom = (req) => {
  const headers = new Headers()
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    headers.append(req.rawHeaders[i], req.rawHeaders[i + 1])
  }
  const bodiless = req.method === "GET" || req.method === "HEAD"
  return new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers,
    body: bodiless ? undefined : Readable.toWeb(req),
    duplex: "half",
  })
}

const send = async (answer, res) => {
  const body = Buffer.from(await answer.arrayBuffer())
  answer.headers.set("Content-Length", String(body.byteLength))
  res.writeHead(answer.status, Object.fromEntries(answer.headers))
  res.end(body)
}

/** The page and its script, which only the browser check asks for. */
const file = (url, res) => {
  if (url === "/") {
    const html = fs.readFileSync(path.join(client, "index.html"), "utf8")
    res.writeHead(200, { "Content-Type": "text/html" })
    res.end(html.replace("<!--app-->", built.render()))
    return
  }
  const asset = path.join(client, "assets", path.basename(url))
  if (!url.startsWith("/assets/") || !fs.existsSync(asset)) {
    res.writeHead(404)
    res.end()
    return
  }
  res.writeHead(200, { "Content-Type": "text/javascript" })
  res.end(fs.readFileSync(asset))
}

const server = http.createServer(async (req, res) => {
  try {
    if (!req.url.startsWith("/api/")) {
      file(req.url, res)
      return
    }
    await send(await route(requestFrom(req)), res)
  } catch (e) {
    console.error(e)
    res.destroy()
  }
})
server.listen(Number(port ?? 0), "127.0.0.1", () => {
  const at = server.address().port
  if (process.send === undefined) {
    console.log(`http://127.0.0.1:${at}/ (${side})`)
    return
  }
  process.send({ port: at })
  process.on("message", () => process.send({ cpu: process.cpuUsage() }))
  process.on("disconnect", () => process.exit(0))
})
