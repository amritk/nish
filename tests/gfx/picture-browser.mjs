// What only a browser decides about a picture load, for
// tests/gfx/checks/picture.js: which origins may answer, what a cookie goes
// to, which files decode, and that a game draws while its picture is on the
// way. tests/gfx/picture-page.mjs holds every rule page-gfx-picture.mjs
// decides itself, over a stand-in decoder.
//
//   node tests/gfx/picture-browser.mjs files <page-gfx-picture.mjs>...
//   node tests/gfx/picture-browser.mjs game <dir with main.wasm and main.mjs>
//
// `files` answers a list with one `{ check: bool }` for each file named, all
// from one browser, so a mutant costs no launch of its own. `game` answers
// one. Each prints `{ skip }` when no Chromium is installed (or, for `game`,
// when no GPU answers) and `{ error }` when the run broke.
//
// Two servers run here, because an answer's headers, its redirects and when
// its body ends are what is tested. The page is in a frame of
// tests/gfx/chromium.js's own page, which is served by neither.
import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { inChromium } from "./chromium.js"
import { pixels, pngOf } from "./picture-make.mjs"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(HERE, "..", "..")

// The picture every good answer is, and one the browser decodes to 640 by 360.
const PNG = pngOf(2, 2, pixels)
const JPEG = fs.readFileSync(path.join(ROOT, "examples", "gfx", "demos", "web", "shots", "courtyard.jpg"))
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2"/></svg>'

/** Serves `routes[pathname](request, response)`, a 404 for any other path. */
const serve = async (routes) => {
  const server = http.createServer((req, res) => {
    const found = routes[new URL(req.url, "http://127.0.0.1").pathname]
    if (found === undefined) {
      res.writeHead(404).end()
    } else {
      found(req, res)
    }
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  return { server, origin: `http://127.0.0.1:${server.address().port}` }
}

const sends =
  (body, type, headers = {}) =>
  (_, res) =>
    res.writeHead(200, { "content-type": type, ...headers }).end(body)

const HTML = "text/html"
const SCRIPT = "text/javascript"

/** What `page`, shown in a frame, posts to the page around it. */
const framed = async (page, webgpu) => {
  const html = `<!doctype html><script>
window.__done = new Promise((resolve) => addEventListener("message", (e) => resolve(e.data)));
</script><iframe src="${page}" width="600" height="400"></iframe>`
  const answer = await inChromium({
    route: (at) => (at === "/" ? { html } : null),
    expression: "window.__done",
    webgpu,
  })
  return answer.value ?? answer
}

/** A page whose module's `body` is an async function's, its answer posted. */
const posting = (body) => `<!doctype html><meta charset="utf-8"><script type="module">
(async () => {${body}})().then(
  (value) => parent.postMessage(value, "*"),
  (error) => parent.postMessage({ error: String((error && error.stack) || error) }, "*"));
</script>`

// One version of page-gfx-picture.mjs against every address. `load` answers
// the state, reason and size a row ends with.
const filesPage = (versions, other) =>
  posting(`
  const png = await (await fetch("/good.png")).blob();
  const inData = "data:image/png;base64," + btoa(String.fromCharCode(...new Uint8Array(await png.arrayBuffer())));
  const run = async ({ createGfxPictures }) => {
    const load = async (address, side = [2, 2]) => {
      const rows = new Int32Array(64 * 8);
      const paths = new Uint8Array(16384);
      const { written } = new TextEncoder().encodeInto(address, paths);
      rows.set([1, 0, 1, 0, 0, 0, 0, written]);
      const pictures = createGfxPictures({
        images: { fits: (_, width, height) => width === side[0] && height === side[1], picture: () => 1 },
        storage: () => ({ GFX_PICTURES: rows, GFX_PICTURE_PATHS: paths }),
        base: document.baseURI,
      });
      pictures.take();
      const deadline = performance.now() + 10000;
      while (rows[2] === 1 && performance.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 2));
        pictures.step();
      }
      pictures.destroy();
      return rows.slice(2, 6).join(" ");
    };
    const ready = "2 0 2 2";
    const inBlob = URL.createObjectURL(png);
    const other = ${JSON.stringify(other)};
    const asked = {
      "a PNG is ready": [ready, "good.png"],
      "a JPEG is ready": ["2 0 640 360", "photo.jpg", [640, 360]],
      "the page's own server is sent the page's cookie": [ready, "cookie.png"],
      "another server that lets the page read it is": [ready, other + "/shared.png"],
      "another server is sent no cookie": [ready, other + "/no-cookie.png"],
      "another server that does not let the page read it is not": ["3 3 0 0", other + "/closed.png"],
      "a redirect to a server that lets the page read it is followed": [ready, "to-shared"],
      "a redirect to one that does not is not": ["3 3 0 0", "to-closed"],
      "a redirect to a data: address is not": ["3 3 0 0", "to-data"],
      "a data: address of a picture is refused": ["3 2 0 0", inData],
      "a blob: address of a picture is refused": ["3 2 0 0", inBlob],
      "a page of HTML called a picture is not one": ["3 5 0 0", "page.png"],
      "an SVG is not a picture": ["3 5 0 0", "drawing.svg"],
      "a PNG cut in its header is not a picture": ["3 5 0 0", "cut.png"],
      "a PNG that says it is 16384 by 16384 does not become one": [null, "huge.png"],
      "a picture of another size fails with both its sides": ["3 6 640 360", "photo.jpg"],
    };
    const checks = {};
    const got = {};
    for (const [name, [want, address, side]] of Object.entries(asked)) {
      got[name] = await load(address, side);
      checks[name] = want === null ? got[name].startsWith("3 ") : got[name] === want;
    }
    return { checks, got };
  };
  const answers = [];
  for (let i = 0; i < ${versions}; i++) answers.push(await run(await import("/version/" + i)));
  return answers;`)

const files = async (versions) => {
  const other = await serve({
    "/shared.png": sends(PNG, "image/png", { "access-control-allow-origin": "*" }),
    "/closed.png": sends(PNG, "image/png"),
    // Lets a page read it with cookies as well, so nothing but the load's own
    // choice keeps the cookie from being sent. The cookie is for 127.0.0.1,
    // whatever the port.
    "/no-cookie.png": (req, res) =>
      res
        .writeHead(req.headers.cookie === undefined ? 200 : 403, {
          "access-control-allow-origin": req.headers.origin ?? "*",
          "access-control-allow-credentials": "true",
        })
        .end(PNG),
  })
  const to = (location) => (_, res) => res.writeHead(302, { location }).end()
  const own = await serve({
    "/": sends(filesPage(versions.length, other.origin), HTML, { "set-cookie": "seen=1; Path=/" }),
    "/good.png": sends(PNG, "image/png"),
    "/photo.jpg": sends(JPEG, "image/jpeg"),
    "/cookie.png": (req, res) => res.writeHead(req.headers.cookie === "seen=1" ? 200 : 403).end(PNG),
    "/page.png": sends("<!doctype html><title>Sign in</title>", "image/png"),
    "/drawing.svg": sends(SVG, "image/svg+xml"),
    "/cut.png": sends(PNG.subarray(0, 20), "image/png"),
    "/huge.png": sends(pngOf(2, 2, pixels, { claims: [16384, 16384] }), "image/png"),
    "/to-shared": to(`${other.origin}/shared.png`),
    "/to-closed": to(`${other.origin}/closed.png`),
    "/to-data": to(`data:image/png;base64,${PNG.toString("base64")}`),
    ...Object.fromEntries(
      versions.map((file, i) => [`/version/${i}`, sends(fs.readFileSync(file), SCRIPT)])
    ),
  })
  return framed(`${own.origin}/`, false)
}

// How many frames the game draws with half of its picture sent.
const FRAMES = 12

// Starts tests/gfx/picture-busy.ts on a canvas that is not one: a real WebGPU
// canvas loses a software device in headless Chromium.
const GAME_PAGE = posting(`
  const { startGfx } = await import("/runtime/page-gfx.mjs");
  const loader = await import("/app/main.mjs");
  globalThis.ResizeObserver = undefined;
  let texture;
  const context = {
    configure({ device, format, viewFormats = [] }) {
      texture = device.createTexture({ size: [64, 64], format, usage: GPUTextureUsage.RENDER_ATTACHMENT, viewFormats });
    },
    getCurrentTexture: () => texture,
  };
  const nothing = () => {};
  const canvas = {
    width: 64, height: 64, tabIndex: 0, setAttribute: nothing, focus: nothing,
    addEventListener: nothing, removeEventListener: nothing, getContext: () => context,
  };
  const failures = [];
  let game;
  try {
    game = await startGfx(canvas, "/app/main.wasm", { loader, onError: (e) => failures.push(String(e)) });
  } catch (e) {
    if (e && e.code === "no-adapter") return { skip: "no GPU adapter answered (Chromium's WebGPU)" };
    throw e;
  }
  const until = async (f) => {
    const deadline = performance.now() + 20000;
    while (game.running && !f() && performance.now() < deadline) await new Promise((r) => setTimeout(r, 5));
    return f();
  };
  // Answers once the picture has been asked for and half of it is sent.
  const asked = await Promise.race([
    fetch("/half-sent").then(() => true),
    new Promise((resolve) => setTimeout(resolve, 20000, false)),
  ]);
  if (!asked) return { error: "the game never asked for its picture: state " + game.module.picture() };
  const from = game.stats.frames;
  const drew = await until(() => game.stats.frames >= from + ${FRAMES});
  const during = game.module.picture();
  await fetch("/send-the-rest");
  const ready = await until(() => game.module.picture() === 2);
  const running = game.running;
  game.stop();
  return {
    checks: {
      "the game draws ${FRAMES} frames with half of its picture sent": drew && during === 1,
      "the picture is ready once the rest is": ready && running && failures.length === 0,
    },
    got: { from, during, failures, frames: game.stats.frames },
  };`)

const game = async (dir) => {
  let half
  const halfSent = new Promise((resolve) => {
    half = resolve
  })
  const from = (folder, name, type) => sends(fs.readFileSync(path.join(folder, name)), type)
  const runtime = path.join(ROOT, "runtime")
  const own = await serve({
    "/": sends(GAME_PAGE, HTML),
    "/app/main.mjs": from(dir, "main.mjs", SCRIPT),
    "/app/main.wasm": from(dir, "main.wasm", "application/wasm"),
    "/busy.png": (_, res) => {
      res.writeHead(200, { "content-type": "image/png" })
      res.write(PNG.subarray(0, 40), () => half(res))
    },
    "/half-sent": (_, res) => halfSent.then(() => res.end()),
    "/send-the-rest": (_, res) =>
      halfSent.then((picture) => {
        picture.end(PNG.subarray(40))
        res.end()
      }),
    ...Object.fromEntries(
      fs
        .readdirSync(runtime)
        .filter((name) => name.endsWith(".mjs"))
        .map((name) => [`/runtime/${name}`, from(runtime, name, SCRIPT)])
    ),
  })
  return framed(`${own.origin}/`, true)
}

const [what, ...args] = process.argv.slice(2)
const answer = await (what === "game" ? game(args[0]) : files(args))
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
