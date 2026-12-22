// The cloud runs of bench/json-views, from a built bundle (bundle.mjs) whose
// Worker is deployed (wrangler deploy, in the bundle directory):
//
//   node cloud.mjs worker <worker-url> [--sizes ..] [--rounds 7] [--target-ms 60] --json <file>
//     walks every row through the Worker's /row
//   node cloud.mjs droplet <worker-url> [--size c-2] [--region nyc3] [--sizes ..] [--rounds 7] [--target-ms 60] --json <file>
//     creates a droplet whose cloud-init (droplet.sh) fetches the bundle from
//     the Worker's static assets and runs cli.mjs, reads its result over HTTP,
//     and destroys the droplet whatever happened
//
// Both call curl, which goes through the session's HTTPS proxy; the
// DigitalOcean token is the proxy's to add, so DIGITALOCEAN_TOKEN may be a
// placeholder.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { formatRow } from "./harness.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const opt = (name, def) => {
  const at = argv.indexOf(name)
  return at >= 0 ? argv[at + 1] : def
}
const sizes = opt("--sizes", "10,1000,10000").split(",").map(Number)
const rounds = Number(opt("--rounds", "7"))
const targetMs = Number(opt("--target-ms", "60"))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Runs curl and answers `{ status, body }`; `status` is the HTTP code, 0 on no answer. */
const curl = (args, timeoutS = 60) => {
  const r = spawnSync("curl", ["-sS", "-m", String(timeoutS), "-w", "\n%{http_code}", ...args], {
    encoding: "utf8",
    timeout: (timeoutS + 10) * 1000,
    maxBuffer: 64 << 20,
  })
  const out = r.stdout ?? ""
  const cut = out.lastIndexOf("\n")
  return { status: Number(out.slice(cut + 1)) || 0, body: out.slice(0, cut) }
}

const doApi = (method, route, body) => {
  const args = ["-X", method, "-H", `Authorization: Bearer ${process.env.DIGITALOCEAN_TOKEN ?? "placeholder"}`]
  if (body !== undefined) args.push("-H", "Content-Type: application/json", "--data-binary", JSON.stringify(body))
  const r = curl([...args, `https://api.digitalocean.com/v2${route}`])
  if (r.status < 200 || r.status >= 300) throw new Error(`DigitalOcean ${method} ${route}: HTTP ${r.status} ${r.body.slice(0, 300)}`)
  return r.body === "" ? null : JSON.parse(r.body)
}

const runWorker = async (base) => {
  const rows = []
  let env = null
  for (const mode of ["strict", "coerce"]) {
    for (const size of sizes) {
      for (const reader of ["readAll", "sparse"]) {
        const url = `${base}/row?mode=${mode}&size=${size}&reader=${reader}&rounds=${rounds}&target=${targetMs}`
        const r = curl([url], 600)
        if (r.status !== 200) throw new Error(`worker ${url}: HTTP ${r.status}\n${r.body}`)
        const got = JSON.parse(r.body)
        env ??= got.env
        rows.push(got.row)
        console.log(`${formatRow(got.row)}\n  (colo ${got.env.colo}, tick ${got.row.tickCost} ms)`)
      }
    }
  }
  return { env, rows }
}

const runDroplet = async (base) => {
  const args = `--sizes ${sizes.join(",")} --rounds ${rounds} --target-ms ${targetMs}`
  const userData = fs.readFileSync(path.join(here, "droplet.sh"), "utf8").replace("@BUNDLE_URL@", base).replace("@ARGS@", args)
  const size = opt("--size", "c-2")
  const region = opt("--region", "nyc3")
  const made = doApi("POST", "/droplets", {
    name: `nish-json-views-${Date.now()}`,
    region,
    size,
    image: "ubuntu-24-04-x64",
    user_data: userData,
    tags: ["nish-json-views"],
  })
  const id = made.droplet.id
  console.log(`droplet ${id} (${size}, ${region}) created`)
  try {
    let ip = null
    for (let k = 0; k < 60 && ip === null; k++) {
      await sleep(5000)
      const d = doApi("GET", `/droplets/${id}`).droplet
      ip = d.networks.v4.find((n) => n.type === "public")?.ip_address ?? null
    }
    if (ip === null) throw new Error("droplet: no public address in 5 minutes")
    console.log(`droplet ${id} at ${ip}`)
    const deadline = Date.now() + 90 * 60 * 1000
    let last = ""
    for (;;) {
      if (Date.now() > deadline) throw new Error(`droplet: no result in 90 minutes (last status ${last})`)
      await sleep(15000)
      const s = curl([`http://${ip}:8080/status.txt`], 10)
      if (s.status !== 200) continue
      const status = s.body.trim()
      if (status !== last) console.log(`droplet: ${status}`)
      last = status
      if (status.startsWith("failed")) {
        throw new Error(`droplet ${status}\n${curl([`http://${ip}:8080/log.txt`], 30).body}`)
      }
      if (status === "done") break
    }
    const result = JSON.parse(curl([`http://${ip}:8080/result.json`], 60).body)
    result.env.where = "digitalocean-droplet"
    result.env.droplet = { size, region }
    result.env.lscpu = curl([`http://${ip}:8080/lscpu.txt`], 30).body
    for (const row of result.rows) console.log(formatRow(row))
    return result
  } finally {
    doApi("DELETE", `/droplets/${id}`)
    console.log(`droplet ${id} destroyed`)
  }
}

const [what, base] = argv
if (!["worker", "droplet"].includes(what) || !base) {
  console.error("usage: node cloud.mjs worker|droplet <worker-url> [--json <file>] ...")
  process.exit(2)
}
const result = what === "worker" ? await runWorker(base.replace(/\/$/, "")) : await runDroplet(base.replace(/\/$/, ""))
const json = opt("--json", null)
if (json !== null) fs.writeFileSync(json, JSON.stringify(result, null, 1))
