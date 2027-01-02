// A hostile directory for `nish/net/static`, and everything a client can ask of
// it. Two servers of the same tree must answer every request with the same
// status, fields and bytes: `tests/suite/net.js` compares the no-links open of
// `std/net/static.ts` with the same binary on a kernel that refuses `openat2`,
// and a change to how a file is found is compared with the compiler before it
// by pointing `askTree` at a binary of each.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"

/** What a file outside the served directory holds. No answer may carry it. */
export const OUTSIDE = "OUTSIDE-THE-ROOT"

/** The mtime of every file, so the same tree built twice has the same ETags. */
const WHEN = new Date("2026-03-04T05:06:07.250Z")

/** A file `name` of `text` under `dir`, its directories made, with the fixed time. */
const put = (dir, name, text, mode = 0o644) => {
  const at = path.join(dir, name)
  fs.mkdirSync(path.dirname(at), { recursive: true })
  fs.rmSync(at, { force: true })
  fs.writeFileSync(at, text)
  fs.chmodSync(at, mode)
  fs.utimesSync(at, WHEN, WHEN)
}

/** A link `name` under `dir` that holds `to` as it is written. */
const link = (dir, name, to) => {
  const at = path.join(dir, name)
  fs.mkdirSync(path.dirname(at), { recursive: true })
  fs.rmSync(at, { force: true })
  fs.symlinkSync(to, at)
}

/**
 * Gives every directory at and under `at` back to its owner. The tree holds one
 * nobody may list, which only root can remove as it is. A link is never
 * followed, so nothing outside the tree changes.
 */
const openDirectories = (at) => {
  if (fs.lstatSync(at, { throwIfNoEntry: false })?.isDirectory() !== true) {
    return
  }
  fs.chmodSync(at, 0o700)
  for (const entry of fs.readdirSync(at, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      openDirectories(path.join(at, entry.name))
    }
  }
}

/** Removes the tree at `dir` and what the changes moved out of it, whole or left by a run that was stopped. */
export const clearTree = (dir) => {
  for (const at of [`${dir}-moved`, dir]) {
    openDirectories(at)
    fs.rmSync(at, { recursive: true, force: true })
  }
}

/**
 * Builds the tree afresh at `dir`: `www` is served, `out` is beside it, and
 * `via/site` leads to `www` through a linked parent.
 */
const buildTree = (dir) => {
  clearTree(dir)
  const www = path.join(dir, "www")
  const out = path.join(dir, "out")
  put(out, "secret.txt", `${OUTSIDE} secret\n`)
  put(out, "secret.txt.br", `${OUTSIDE} secret br\n`)
  put(out, "deep/secret.txt", `${OUTSIDE} deep\n`)

  put(www, "plain.txt", "plain\n")
  put(www, "empty.txt", "")
  put(www, "big.bin", Buffer.alloc(3_000_000, "0123456789abcdef"))
  put(www, "both.css", "body { color: red }\n")
  put(www, "both.css.br", "a br sibling")
  put(www, "both.css.gz", "a gz sibling, longer")
  put(www, "only.js.br", "a br with no file")
  put(www, "sub/index.html", "<p>sub</p>\n")
  put(www, "sub/deep/er/file.json", "{}\n")
  put(www, "a b.txt", "a space\n")
  put(www, "ü.txt", "two bytes\n")
  put(www, ".hidden", "hidden\n")
  put(www, "unreadable.txt", "nobody reads this\n", 0)
  put(www, "shut/inside.txt", "behind a shut directory\n")
  fs.chmodSync(path.join(www, "shut"), 0)

  // Links that stay inside.
  link(www, "in.txt", "plain.txt")
  link(www, "in-dot.txt", "./sub/../plain.txt")
  link(www, "in-absolute.txt", path.join(www, "plain.txt"))
  link(www, "in-round.txt", "../www/plain.txt")
  link(www, "in-chain.txt", "in-chain-2.txt")
  link(www, "in-chain-2.txt", "in.txt")
  link(www, "in-dir", "sub")
  link(www, "in-dir-chain", "in-dir")
  link(www, "in.css", "both.css")
  link(www, "in-hidden.txt", ".hidden")
  link(www, "in-unreadable.txt", "unreadable.txt")
  put(www, "mixed.css", "mixed\n")
  link(www, "mixed.css.br", "both.css.br")
  link(www, "mixed.css.gz", "missing.gz")

  // Links that leave, by every kind of path.
  link(www, "out.txt", "../out/secret.txt")
  link(www, "out-absolute.txt", path.join(out, "secret.txt"))
  link(www, "out-chain.txt", "out-chain-2.txt")
  link(www, "out-chain-2.txt", "out.txt")
  link(www, "out-dir", "../out")
  link(www, "sub/out-dir", "../../out/deep")
  link(www, "out-in.txt", "out-dir/../www/plain.txt")
  link(www, "out-passwd", "/etc/passwd")
  link(www, "out-proc", "/proc/self/root/etc/passwd")
  link(www, "out-fd", "/proc/self/fd/0")
  link(www, "out-null", "/dev/null")
  link(www, "out-prefix.txt", "../www-beside/file.txt")
  put(path.join(dir, "www-beside"), "file.txt", `${OUTSIDE} prefix\n`)
  put(www, "leak.css", "no leak\n")
  link(www, "leak.css.br", "../out/secret.txt.br")
  put(www, "leak2.css.br", "a br beside a link that leaves")
  link(www, "leak2.css", "../out/secret.txt")

  // Links that lead nowhere.
  link(www, "dangling.txt", "nothing-here")
  link(www, "dangling-out.txt", "../nothing-here")
  link(www, "loop-a", "loop-b")
  link(www, "loop-b", "loop-a")
  link(www, "loop-self", "loop-self")
  link(www, "loop-dir", ".")

  // What is not a file. A blocking open of the FIFO would hang the server.
  spawnSync("mkfifo", [path.join(www, "fifo"), path.join(www, "fifo.css.br")])
  put(www, "fifo.css", "beside a fifo\n")
  link(www, "in-fifo", "fifo")
  spawnSync(process.execPath, [
    "-e",
    "require('net').createServer().listen(process.argv[1], () => process.exit())",
    path.join(www, "socket"),
  ])
  fs.mkdirSync(path.join(www, "dir.css.br"))
  put(www, "dir.css", "beside a directory\n")

  link(dir, "via/real", "..")
  return { www, out, via: path.join(dir, "via", "real", "www") }
}

/** Every request target asked of the tree, some of them not written as a path of it. */
const targets = () => {
  const names = [
    "plain.txt empty.txt both.css only.js sub sub/ sub/index.html sub/deep/er/file.json a%20b.txt %C3%BC.txt",
    ".hidden unreadable.txt shut/inside.txt shut in.txt in-dot.txt in-absolute.txt in-round.txt in-chain.txt",
    "in-dir in-dir/ in-dir/index.html in-dir/deep/er/file.json in-dir-chain/index.html in.css in-hidden.txt",
    "in-unreadable.txt mixed.css out.txt out-absolute.txt out-chain.txt out-dir out-dir/secret.txt",
    "out-dir/deep/secret.txt sub/out-dir/secret.txt out-in.txt out-passwd out-proc out-fd out-null out-prefix.txt",
    "leak.css leak.css.br leak2.css dangling.txt dangling-out.txt loop-a loop-self loop-dir loop-dir/plain.txt",
    "loop-dir/loop-dir/plain.txt fifo in-fifo fifo.css fifo.css.br socket dir.css dir.css.br both.css.br",
    "missing.txt missing/plain.txt plain.txt/ plain.txt/more both.css/x ../out/secret.txt sub/../plain.txt",
    "sub/../../out/secret.txt %2e%2e/out/secret.txt sub/%2e%2e/plain.txt ./plain.txt sub//index.html /plain.txt",
    "..%2fout%2fsecret.txt sub%2findex.html plain.txt%00 plain.txt%00.css %5c..%5cout sub\\index.html plain.txt?q=1",
    "PLAIN.TXT plain.txt. plain.txt%20 %",
  ]
  const list = names.join(" ").split(" ")
  list.push("", "x".repeat(300), `${"sub/../".repeat(20)}plain.txt`, `${"deep/".repeat(120)}x`)
  return list
}

/** The requests made of each target: a method and the fields after Host. */
const ASKS = [
  ["GET", ""],
  ["HEAD", ""],
  ["GET", "Accept-Encoding: br, gzip\r\n"],
  ["GET", "Accept-Encoding: gzip;q=1, br;q=0\r\n"],
  ["GET", "Accept-Encoding: identity;q=0\r\n"],
  ["GET", "Range: bytes=1-3\r\n"],
  ["GET", "Range: bytes=99999999-\r\n"],
  ["GET", "Accept-Encoding: br\r\nRange: bytes=-4\r\n"],
  ["GET", "If-None-Match: *\r\n"],
  ["GET", "If-Modified-Since: Wed, 04 Mar 2026 05:06:07 GMT\r\n"],
  ["HEAD", "Accept-Encoding: br\r\nIf-None-Match: *\r\n"],
]

/** One request on a connection of its own: every byte of the answer, its Date masked. */
const ask = (port, method, target, fields) =>
  new Promise((resolve) => {
    const chunks = []
    const sock = net.connect(port, "127.0.0.1", () =>
      sock.write(
        `${method} /static/${target} HTTP/1.1\r\nHost: a\r\n${fields}Connection: close\r\n\r\n`,
        "latin1"
      )
    )
    sock.setTimeout(10_000, () => sock.destroy(new Error("no answer in 10 s")))
    sock.on("data", (chunk) => chunks.push(chunk))
    sock.on("error", (e) => chunks.push(Buffer.from(`\n[${e.message}]`)))
    sock.on("close", () =>
      resolve(
        Buffer.concat(chunks)
          .toString("latin1")
          .replace(/^date: .*$/im, "date: -")
      )
    )
  })

/**
 * Changes made to the tree between rounds while the server runs, which has
 * answered from it and holds what it cached: each must be seen at once.
 */
const CHANGES = [
  ["as built", () => undefined],
  [
    "files replaced by links that leave",
    ({ www }) => {
      link(www, "plain.txt", "../out/secret.txt")
      link(www, "both.css.br", "../out/secret.txt.br")
      fs.rmSync(path.join(www, "sub"), { recursive: true })
      link(www, "sub", "../out/deep")
    },
  ],
  [
    "the links replaced by other files",
    ({ www }) => {
      put(www, "plain.txt", "plain, again\n")
      put(www, "both.css.br", "a br, again")
      put(www, "out.txt", "now a file\n")
      fs.rmSync(path.join(www, "sub"))
      put(www, "sub/index.html", "<p>again</p>\n")
      fs.rmSync(path.join(www, "both.css.gz"))
      fs.rmSync(path.join(www, "in-chain-2.txt"))
    },
  ],
  [
    "the root renamed and another put in its place",
    ({ www }) => {
      fs.renameSync(www, `${www}-old`)
      put(www, "plain.txt", "another root\n")
      put(www, "both.css", "another root\n")
    },
  ],
  [
    "the root replaced by a link that leaves",
    ({ www, out }) => {
      fs.rmSync(www, { recursive: true })
      fs.symlinkSync(out, www)
      put(out, "plain.txt", `${OUTSIDE} plain\n`)
    },
  ],
  [
    "a parent of the root replaced by a link",
    ({ www }) => {
      const dir = path.dirname(www)
      fs.rmSync(www)
      fs.renameSync(`${www}-old`, www)
      fs.renameSync(dir, `${dir}-moved`)
      fs.symlinkSync(`${dir}-moved`, dir)
    },
  ],
]

/** A port nothing listens on. */
const freePort = () =>
  new Promise((resolve) => {
    const probe = net.createServer()
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address()
      probe.close(() => resolve(port))
    })
  })

/**
 * Root reads a file of mode 0, so a server started by root is given a user
 * that cannot, where that user can reach the programs to run.
 */
const unprivileged = (command) => {
  const user = { uid: 65534, gid: 65534 }
  const programs = command.filter((word) => path.isAbsolute(word))
  return process.getuid?.() === 0 &&
    programs.every((program) => spawnSync("test", ["-x", program], user).status === 0)
    ? user
    : {}
}

/** Starts `command` (a program and its first arguments) on a free port serving `files`. */
const serve = async (command, files, cwd) => {
  const port = await freePort()
  const user = unprivileged(command)
  const child = spawn(command[0], [...command.slice(1), String(port), "--static", files], {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    ...user,
  })
  let said = ""
  const timer = setTimeout(() => child.kill("SIGKILL"), 120_000)
  const done = new Promise((resolve) => {
    child.on("error", (e) => resolve(e.message))
    child.on("close", (code, signal) => resolve(code ?? signal))
  }).finally(() => clearTimeout(timer))
  child.stderr.on("data", (chunk) => (said += chunk))
  const up = await new Promise((resolve) => {
    child.stdout.on("data", (chunk) => {
      said += chunk
      if (said.includes(`listening on port ${port}\n`)) {
        resolve(true)
      }
    })
    done.then(() => resolve(false))
  })
  if (!up) {
    throw new Error(`the server never listened: ${said}`)
  }
  return {
    port,
    fds: () => fs.readdirSync(`/proc/${child.pid}/fd`).length,
    stop: () => {
      child.kill("SIGINT")
      return done
    },
  }
}

/**
 * Asks a server everything there is to ask of the tree, changing it between
 * rounds, and then leaves clients half way through a file.
 *
 * `root` names how the tree is given to the server: `plain` its own path,
 * `via` a path through a link, `slash` the whole filesystem.
 * @returns the answers by what was asked, the descriptors open before and
 *   after, and how the server ended.
 */
export const askTree = async (command, dir, cwd, root = "plain") => {
  const tree = buildTree(dir)
  const served = { plain: tree.www, via: tree.via, slash: "/" }[root]
  const prefix = root === "slash" ? `${tree.www.slice(1)}/` : ""
  const server = await serve(command, served, cwd)
  const answers = new Map()
  await ask(server.port, "GET", `${prefix}plain.txt`, "")
  const before = server.fds()
  for (const [what, change] of CHANGES) {
    change(tree)
    const jobs = targets().flatMap((target) => ASKS.map(([method, fields]) => [method, target, fields]))
    // Each target is asked by one worker at a time, so what the server caches
    // of a file is the same in every run.
    const worker = async (k, of) => {
      for (let j = k * ASKS.length; j < jobs.length; j += of * ASKS.length) {
        for (const [method, target, fields] of jobs.slice(j, j + ASKS.length)) {
          answers.set(
            `${what}: ${method} ${target.slice(0, 60)} ${fields.trim().replace(/\r\n/g, "; ")}`,
            await ask(server.port, method, prefix + target, fields)
          )
        }
      }
    }
    await Promise.all([0, 1, 2, 3].map((k) => worker(k, 4)))
  }
  // Clients that leave with most of a file unsent.
  await Promise.all(
    Array.from(
      { length: 40 },
      () =>
        new Promise((resolve) => {
          const sock = net.connect(server.port, "127.0.0.1", () =>
            sock.write(`GET /static/${prefix}big.bin HTTP/1.1\r\nHost: a\r\n\r\n`)
          )
          sock.once("data", () => sock.destroy())
          sock.on("error", () => undefined)
          sock.on("close", resolve)
        })
    )
  )
  // The last of them is noticed a turn or two after it left.
  let after = server.fds()
  for (let k = 0; k < 100 && after > before; k++) {
    await new Promise((resolve) => setTimeout(resolve, 20))
    after = server.fds()
  }
  const ended = await server.stop()
  clearTree(dir)
  return { answers, before, after, ended }
}

/** The requests two runs of `askTree` answered differently, the first ten with both answers. */
export const treeDifferences = (a, b) => {
  const moved = [...a.answers.keys()].filter((key) => a.answers.get(key) !== b.answers.get(key))
  return moved
    .slice(0, 10)
    .map(
      (key) =>
        `${key}\n  ${JSON.stringify(a.answers.get(key).slice(0, 300))}\n  ${JSON.stringify(b.answers.get(key).slice(0, 300))}`
    )
    .concat(moved.length > 10 ? [`and ${moved.length - 10} more`] : [])
}

/** The C program that swaps two names of one directory until it is killed. */
const SWAP =
  "#define _GNU_SOURCE\n#include <fcntl.h>\n#include <stdio.h>\n" +
  "int main(int argc, char **argv) {\n  if (argc < 3) return 2;\n" +
  '  puts("swapping");\n  fflush(stdout);\n' +
  "  for (;;) {\n    if (renameat2(AT_FDCWD, argv[1], AT_FDCWD, argv[2], RENAME_EXCHANGE) != 0) return 1;\n  }\n}\n"

/**
 * Asks for a file of a directory for `ms` milliseconds while another process
 * keeps exchanging that directory with a link that leaves the root.
 * @returns how many answers held the file inside, the one outside, and
 *   neither, and how the server ended; null when the swapper does not build.
 */
export const raceSwap = async (command, dir, cwd, ms) => {
  clearTree(dir)
  const www = path.join(dir, "www")
  const out = path.join(dir, "out")
  put(www, "swap/file.txt", "inside\n")
  put(out, "file.txt", `${OUTSIDE}\n`)
  fs.symlinkSync(out, path.join(dir, "leaves"))
  const swapper = path.join(dir, "swap")
  fs.writeFileSync(`${swapper}.c`, SWAP)
  if (spawnSync("clang", ["-O2", `${swapper}.c`, "-o", swapper]).status !== 0) {
    return null
  }
  const server = await serve(command, www, cwd)
  const swap = spawn(swapper, [path.join(www, "swap"), path.join(dir, "leaves")], {
    stdio: ["ignore", "pipe", "ignore"],
  })
  const swapped = new Promise((resolve) => swap.on("close", resolve))
  await new Promise((resolve) => {
    swap.stdout.once("data", resolve)
    swap.once("close", resolve)
  })
  const seen = { inside: 0, outside: 0, neither: 0, ended: null }
  const until = Date.now() + ms
  const request = "GET /static/swap/file.txt HTTP/1.1\r\nHost: a\r\n\r\n".repeat(16)
  await Promise.all(
    [0, 1].map(
      () =>
        new Promise((resolve) => {
          let got = ""
          let owed = 0
          const sock = net.connect(server.port, "127.0.0.1", () => {
            owed = 16
            sock.write(request)
          })
          sock.setTimeout(10_000, () => sock.destroy())
          sock.on("error", () => undefined)
          sock.on("close", resolve)
          sock.on("data", (chunk) => {
            got += chunk.toString("latin1")
            // A status line opens each answer, so the last one may still be coming.
            const parts = got.split(/(?=HTTP\/1\.1 \d{3} )/)
            const last = parts[parts.length - 1]
            const size = /\r\ncontent-length: (\d+)\r\n/i.exec(last)
            const head = last.indexOf("\r\n\r\n")
            const whole = head >= 0 && size !== null && last.length >= head + 4 + Number(size[1])
            got = whole ? "" : parts.pop()
            for (const part of parts) {
              owed--
              if (part.includes(OUTSIDE)) {
                seen.outside++
              } else if (part.endsWith("inside\n")) {
                seen.inside++
              } else {
                seen.neither++
              }
            }
            if (owed === 0) {
              if (Date.now() >= until) {
                sock.end()
              } else {
                owed = 16
                sock.write(request)
              }
            }
          })
        })
    )
  )
  swap.kill("SIGKILL")
  await swapped
  seen.ended = await server.stop()
  clearTree(dir)
  return seen
}
