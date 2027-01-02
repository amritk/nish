/**
 * std/net: sockets, HTTP, TLS and the servers built on them.
 */
import { spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import http2 from "node:http2"
import https from "node:https"
import dgram from "node:dgram"
import net from "node:net"
import os from "node:os"
import path from "node:path"
import tls from "node:tls"
import { pathToFileURL } from "node:url"
import zlib from "node:zlib"
import {
  HTTP1_SERVER_IDLE_BYTES,
  HTTP1_SERVER_START_BYTES,
  HTTP1_TLS_SERVER_START_BYTES,
  HTTP2_TLS_SERVER_START_BYTES,
  HTTP3_SERVER_START_BYTES,
  HTTP3_SERVER_SLOT_BYTES,
  TLS_TCP_START_BYTES,
} from "../runtime-budgets.js"
import { ALLOW_PANICS, withAllowPanics } from "../allow-panics.js"
import { run as spawnAsync } from "../pool.js"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  NISH,
  WASI_SYSROOT,
  buildCaseIn,
  buildDir,
  casesDir,
  check,
  dealtHere,
  doNothing,
  has,
  linkDir,
  linkProfile,
  noGetrandomHelper,
  noOpenat2Helper,
  only,
  relayDatagram,
  root,
  runCaseUnderPrelude,
  runNative,
  runUnderPrelude,
  runtimeObjects,
  selects,
  shown,
  skip,
  snakeKeys,
  spawnNish,
  stripHeader,
  wasmHostLink,
  wasmHostTools,
  picks,
} from "./harness.js"
import { askTree, clearTree, OUTSIDE, raceSwap, treeDifferences } from "../static-tree.js"

// The body the slow-reader checks send: no two records of it are alike, so one
// sent twice, out of order or from the wrong place changes the digest.
const patterned = (size) => Buffer.from(Array.from({ length: size }, (_, k) => (7 * k + (k >> 8)) & 255))

const digestOf = (bytes) => `${bytes.length} ${crypto.createHash("sha256").update(bytes).digest("hex")}`

// Reads `socket` to its end and answers the digest of what came, or why it broke.
// Calls `onAll` once `size` bytes are in.
const digestReceived = (socket, size, onAll) =>
  new Promise((resolve) => {
    const chunks = []
    let got = 0
    socket.on("data", (chunk) => {
      chunks.push(chunk)
      got += chunk.length
      if (got >= size && got - chunk.length < size) {
        onAll()
      }
    })
    socket.on("end", () => resolve(digestOf(Buffer.concat(chunks))))
    socket.on("error", (e) => resolve(e.message))
  })

// The port a program prints on its first line, or 0 when it ends without one.
const firstPort = (child) =>
  new Promise((resolve) => {
    let said = ""
    child.stdout.on("data", (chunk) => {
      said += chunk
      const m = /^port (\d+)\n/.exec(said)
      if (m !== null) {
        resolve(Number(m[1]))
      }
    })
    child.on("close", () => resolve(0))
  })

// Starts tests/net/small-window-relay.c in front of `port`, built into `dir`, and
// answers the port to connect to. It ends with the connection it joins.
const narrowRelay = (dir, port) => {
  const relay = path.join(dir, "small-window-relay")
  const built = spawnSync("clang", ["-O1", path.join(root, "tests/net/small-window-relay.c"), "-o", relay])
  if (built.status !== 0) {
    return Promise.resolve(0)
  }
  const child = spawn(relay, [String(port)], { stdio: ["ignore", "pipe", "inherit"] })
  const timer = setTimeout(() => child.kill("SIGKILL"), 60000)
  child.on("close", () => clearTimeout(timer))
  return firstPort(child)
}

// A socket program of the `net_` blocks, run with `args`: `onChunk(out, child)` is
// called with everything it has printed so far each time it prints, and the answer
// comes once it exits, or once it has been killed after 10 s.
const runWatched = (exe, args, onChunk) =>
  new Promise((resolve) => {
    const child = spawn(exe, args, { cwd: root, stdio: ["ignore", "pipe", "pipe"] })
    let out = ""
    let err = ""
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill("SIGKILL")
    }, 10000)
    child.stdout.on("data", (chunk) => {
      out += chunk
      onChunk(out, child)
    })
    child.stderr.on("data", (chunk) => {
      err += chunk
    })
    child.on("close", (code, signal) => {
      clearTimeout(timer)
      resolve({ code, signal, out, err, timedOut })
    })
  })

// `runWatched`, with `onPort(port)` called once the program prints `port <n>`; the
// answer waits for that promise as well as the exit. A program that prints no port
// is simply run, with `results` empty.
const runWithPort = async (exe, args, onPort) => {
  let talks = null
  const r = await runWatched(exe, args, (out) => {
    const port = /^port (\d+)\n/.exec(out)
    if (talks === null && port !== null) {
      talks = onPort(Number(port[1]))
    }
  })
  return { ...r, results: await (talks ?? Promise.resolve([])) }
}

export const netTcpSections = async () => {
  // ---- `nish:net`, against Node's sockets (WP34 N5) ---------------------------------
  //
  // What a golden cannot say about the sockets, because the other end is the
  // world's: `tests/cases/net_tcp_echo` listens, prints its port and echoes, and
  // Node is the peer that connects, sends and reads the echo back. The program
  // also measures the arena around both connections, which is the pass scope of
  // its echo loop at work, and prints `flat` when the second, busy connection
  // moved it no further than the first. The section-GC check here is the other
  // half of the unit's budget: a program that calls no `nish:net` function links
  // none of runtime-net.c.
  if (dealtHere("netTcp")) {
    const netDir = path.join(buildDir, "net")
    fs.rmSync(netDir, { recursive: true, force: true })
    fs.mkdirSync(netDir, { recursive: true })

    // One connection that sends `messages` lines, each once the one before it has
    // come back, then ends its side; true when every byte came back in order.
    const talk = (port, messages) =>
      new Promise((resolve) => {
        const socket = net.connect(port, "127.0.0.1")
        let sent = ""
        let got = ""
        let next = 0
        const send = () => {
          if (next === messages) {
            socket.end()
            return
          }
          const line = `message ${next}\n`
          next++
          sent += line
          socket.write(line)
        }
        socket.on("connect", send)
        socket.on("data", (chunk) => {
          got += chunk
          if (got.length === sent.length) {
            send()
          }
        })
        socket.on("error", (e) => {
          got += `<${e.code}>`
        })
        socket.on("close", () => resolve(next === messages && got === sent))
      })
    const echoRun = (exe, rounds) =>
      runWithPort(exe, [], async (port) => {
        const results = []
        for (const messages of rounds) {
          results.push(await talk(port, messages))
        }
        return results
      })

    const echoExe = buildCaseIn(netDir, "net_tcp_echo")
    if (echoExe !== null) {
      const rounds = [1, 200]
      const echoed = (messages) =>
        Array.from({ length: messages }, (_, i) => `message ${i}\n`).join("").length
      const want =
        rounds.map((m) => `peer 127.0.0.1\nechoed ${echoed(m)} bytes\nclosed 0\n`).join("") + "flat\n"
      const r = await echoRun(echoExe, rounds)
      const body = r.out.replace(/^port \d+\n/, "")
      check(
        "net_tcp_echo: Node's two connections come back byte for byte, both close cleanly, the arena stays flat, and the program exits 0",
        !r.timedOut && r.code === 0 && body === want && r.results.every((ok) => ok),
        `${r.timedOut ? "timed out after 10 s\n" : ""}exit ${r.code} signal ${r.signal}\n` +
          `connections: ${JSON.stringify(r.results)}\nstdout: ${JSON.stringify(r.out)}\n` +
          `want:   ${JSON.stringify(`port <n>\n${want}`)}\nstderr: ${r.err}`
      )
    }

    // No synchronous reading exists under Node (docs/wp33-round-trip.md), and the
    // prelude says so, naming the call, rather than answering -11 forever.
    const loud = runCaseUnderPrelude("net_tcp_calls", [])
    check(
      "net_tcp_calls: under the prelude netAddress fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`netAddress` has no synchronous reading under Node"),
      shown(loud)
    )

    // Section GC keeps runtime-net.c out of a program that calls none of it. The
    // link is the speed profile's `--gc-sections` without its LTO, so no call is
    // inlined away (`-dead_strip`, its Darwin counterpart, there), and `nm` names
    // the functions the program still defines; the echo, which calls six of the
    // eight, is the control that shows a kept one is still there and that the
    // link drops anything at all.
    {
      // The runtime objects are built once for both links, with the sections split
      // so that each function can be dropped on its own.
      const rt = runtimeObjects(["-ffunction-sections", "-fdata-sections"])
      const exported = [
        "nish_net_address",
        "nish_net_local_port",
        "nish_tcp_listen",
        "nish_tcp_listen_flags",
        "nish_tcp_accept",
        "nish_net_read",
        "nish_net_write",
        "nish_net_shutdown",
        "nish_net_close",
        "nish_tcp_connect",
        "nish_connect_result",
        "nish_udp_bind",
        "nish_udp_send_to",
        "nish_udp_recv_from",
        "nish_poll_create",
        "nish_poll_add",
        "nish_poll_modify",
        "nish_poll_remove",
        "nish_poll_wait",
        "nish_poll_wait_batch",
      ]
      const used = [
        "nish_net_local_port",
        "nish_tcp_listen",
        "nish_tcp_accept",
        "nish_net_read",
        "nish_net_write",
      ]
      const collected = (name, ll) => {
        const cc =
          rt.error === null
            ? spawnSync(
                "clang",
                [
                  "-Wno-override-module",
                  "-O2",
                  "-ffunction-sections",
                  "-fdata-sections",
                  process.platform === "darwin" ? "-Wl,-dead_strip" : "-Wl,--gc-sections",
                  ll,
                  ...rt.objects,
                  "-lm",
                  "-o",
                  path.join(netDir, `${name}.gc`),
                ],
                { cwd: root, encoding: "utf8" }
              )
            : { status: 1, stderr: rt.error }
        // Mach-O prefixes every C symbol with an underscore.
        const nm =
          cc.status === 0
            ? spawnSync(
                ["llvm-nm", "llvm-nm-18"].find(has) ?? "llvm-nm",
                ["-g", path.join(netDir, `${name}.gc`)],
                { encoding: "utf8" }
              )
            : null
        const defined = new Set(
          [...String(nm?.stdout ?? "").matchAll(/ T _?(nish_(?:net|tcp|udp|poll|connect)_\w+)$/gm)].map(
            (m) => m[1]
          )
        )
        const removed = exported.filter((f) => !defined.has(f))
        return { ok: cc.status === 0 && nm?.status === 0, removed, why: `${cc.stderr}${nm?.stderr ?? ""}` }
      }
      const quietLl = path.join(netDir, "net_quiet.ll")
      const quietTs = path.join(netDir, "net_quiet.ts")
      fs.writeFileSync(
        quietTs,
        'export const main = (): i32 => {\n  console.log("no sockets");\n  return 0;\n};\n'
      )
      const compiled = spawnNish([quietTs, "-o", quietLl], { cwd: root, encoding: "utf8" })
      const none =
        compiled.status === 0
          ? collected("net_quiet", quietLl)
          : { ok: false, removed: [], why: compiled.stderr }
      // The echo's IR is the one `buildCaseIn` wrote above.
      const echo = collected("net_tcp_echo", path.join(netDir, "net_tcp_echo.ll"))
      check(
        "net_tcp: section GC drops every function of runtime-net.c from a program that calls none, and keeps the ones the echo calls",
        none.ok &&
          exported.every((f) => none.removed.includes(f)) &&
          echo.ok &&
          echo.removed.includes("nish_net_address") &&
          used.every((f) => !echo.removed.includes(f)),
        `dropped without nish:net: ${none.removed.join(" ")}\ndropped from the echo: ${echo.removed.join(" ")}\n` +
          `${none.why}${echo.why}`
      )
    }
  }

  // ---- `nish:net`'s client half, against its own server (WP34 N5, #357) -----------
  //
  // `tests/cases/net_tcp_connect` is a Nish client and a Nish server in one loop:
  // the client's `tcpConnect` completes when the loop reports it writable, two
  // exchanges of 1 and 200 messages come back byte for byte with the arena flat,
  // and a port nobody listens on is refused, -111, read once. No peer is needed,
  // so it could be an `.out`; it runs here instead because every step waits on
  // the loop, and a lost wake must be a timeout and a SIGKILL, never a hung suite.
  if (picks("netTcpConnect") && (!only || "net_tcp_connect".includes(only))) {
    const netDir = path.join(buildDir, "net-connect")
    fs.rmSync(netDir, { recursive: true, force: true })
    fs.mkdirSync(netDir, { recursive: true })

    const connectExe = buildCaseIn(netDir, "net_tcp_connect")
    if (connectExe !== null) {
      const want =
        "short -22\nnot a descriptor -9\n" +
        "peer 127.0.0.1, end of stream 0\n".repeat(2) +
        "one: 1 intact, many: 200 intact\nflat\nrefused -111\nread once 0\n"
      // Nothing to answer as the output arrives: the program is its own peer.
      const r = await runWatched(connectExe, [], () => undefined)
      check(
        "net_tcp_connect: a Nish client connects through the loop to a Nish server, both exchanges come back intact, the arena stays flat, a closed port is refused once, and the program exits 0",
        !r.timedOut && r.code === 0 && r.out === want,
        `${r.timedOut ? "timed out after 10 s: a wake was lost\n" : ""}exit ${r.code} signal ${r.signal}\n` +
          `stdout: ${JSON.stringify(r.out)}\nwant:   ${JSON.stringify(want)}\nstderr: ${r.err}`
      )
    }

    const loud = runCaseUnderPrelude("net_tcp_connect", [])
    check(
      "net_tcp_connect: under the prelude tcpConnect fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`tcpConnect` has no synchronous reading under Node"),
      shown(loud)
    )

    // `net_tcp_reuseport` imports from `nish:net`, a scheme Node's loader refuses
    // before any call runs, so the prelude is asked of the global instead.
    const flagsDir = path.join(buildDir, "net-prelude")
    fs.mkdirSync(flagsDir, { recursive: true })
    const flagsEntry = path.join(flagsDir, "listen-flags.ts")
    fs.writeFileSync(flagsEntry, 'export const main = (): i32 => tcpListenFlags("127.0.0.1", 0, 4, 1);\n')
    const loudFlags = runUnderPrelude(flagsEntry, [])
    check(
      "net_tcp_reuseport: under the prelude tcpListenFlags fails loudly rather than answering",
      loudFlags.status !== 0 &&
        loudFlags.stderr.includes("`tcpListenFlags` has no synchronous reading under Node"),
      shown(loudFlags)
    )
  }

  // `netSetOption` under the prelude, by its global spelling for the reason
  // `net_tcp_reuseport`'s check gives: the call throws, naming itself, and the
  // six option ids read as the numbers a native build folds them to
  // (`tests/cases/net_set_option` is the native half).
  if (picks("netSetOption") && (!only || "net_set_option".includes(only))) {
    const optionDir = path.join(buildDir, "net-prelude")
    fs.mkdirSync(optionDir, { recursive: true })
    const idsEntry = path.join(optionDir, "option-ids.ts")
    fs.writeFileSync(
      idsEntry,
      "export const main = (): i32 => " +
        "NET_TCP_NODELAY * 100000 + NET_TCP_QUICKACK * 10000 + NET_SO_KEEPALIVE * 1000 + NET_SO_SNDBUF * 100 + NET_SO_RCVBUF * 10 + NET_RING_RESERVE === 123456 ? 0 : 1;\n"
    )
    const ids = runUnderPrelude(idsEntry, [])
    check(
      "net_set_option: under the prelude the option ids read 1 to 6, as natively",
      ids.status === 0,
      shown(ids)
    )
    const setEntry = path.join(optionDir, "set-option.ts")
    fs.writeFileSync(setEntry, "export const main = (): i32 => netSetOption(3, NET_TCP_NODELAY, 1);\n")
    const loudSet = runUnderPrelude(setEntry, [])
    check(
      "net_set_option: under the prelude netSetOption fails loudly rather than answering",
      loudSet.status !== 0 && loudSet.stderr.includes("`netSetOption` has no synchronous reading under Node"),
      shown(loudSet)
    )
  }

  // The Unix-domain calls under the prelude, by their global spellings: each of
  // the eight throws, naming itself, and the flag and the two pair kinds read as
  // the numbers a native build folds them to (`tests/cases/net_unix_calls`,
  // `net_unix_paths` and `net_unix_scm` are the native half).
  if (dealtHere("netUnix")) {
    const unixDir = path.join(buildDir, "net-prelude")
    fs.mkdirSync(unixDir, { recursive: true })
    const kindsEntry = path.join(unixDir, "unix-kinds.ts")
    fs.writeFileSync(
      kindsEntry,
      "export const main = (): i32 => {\n" +
        "  console.log(`${NET_UNIX_UNLINK_STALE} ${NET_UNIX_STREAM} ${NET_UNIX_SEQPACKET}`);\n" +
        "  return 0;\n};\n"
    )
    const kinds = runUnderPrelude(kindsEntry, [])
    check(
      "net_unix: under the prelude the flag and the pair kinds read 1, 1 and 2, as natively",
      kinds.status === 0 && kinds.stdout === "1 1 2\n",
      shown(kinds)
    )
    const calls = [
      ["unixListen", 'unixListen("@nish", 4, 0)'],
      ["unixListenMode", 'unixListenMode("nish.sock", 4, 0, 384)'],
      ["unixConnect", 'unixConnect("@nish")'],
      ["unixAccept", "unixAccept(3)"],
      ["unixSocketPair", "unixSocketPair(NET_UNIX_STREAM, [0, 0])"],
      ["sendFd", "sendFd(3, 0, [1], 0, 1)"],
      ["recvFd", "recvFd(3, [0], 0, 1, [0])"],
      ["peerCredentials", "peerCredentials(3, [0, 0, 0])"],
    ]
    for (const [name, call] of calls) {
      const entry = path.join(unixDir, `${name}.ts`)
      fs.writeFileSync(entry, `export const main = (): i32 => ${call};\n`)
      const loud = runUnderPrelude(entry, [])
      check(
        `net_unix: under the prelude ${name} fails loudly rather than answering`,
        loud.status !== 0 && loud.stderr.includes(`\`${name}\` has no synchronous reading under Node`),
        shown(loud)
      )
    }
    // Every error path and round of the Unix calls gives back each descriptor it
    // took, counted by the kernel's own list in `/proc/self/fd` rather than by
    // probing numbers (`tests/cases/net_unix_fds` is the portable probe).
    if (process.platform !== "linux") {
      skip("net_unix: /proc/self/fd is Linux's; the descriptor count by /proc did not run")
    } else {
      const fdsDir = path.join(root, "tests/link/net_unix_proc_fds")
      const outDir = path.join(buildDir, "net-unix-proc-fds")
      fs.mkdirSync(outDir, { recursive: true })
      const exe = path.join(outDir, "fds")
      const built = spawnNish([path.join(fdsDir, "fds.ts"), "-o", outDir + "/", "--link", exe], {
        cwd: root,
        encoding: "utf8",
        ...NATIVE_RUN_LIMIT,
      })
      const ran =
        built.status === 0 ? spawnSync(exe, [], { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT }) : built
      check(
        "net_unix: no Unix-socket error path or round leaves a descriptor in /proc/self/fd",
        ran.status === 0 && ran.stdout === fs.readFileSync(path.join(fdsDir, "expected.out"), "utf8"),
        shown(ran)
      )
    }
  }

  // `Http1Connection.betweenRequests`, the question a graceful drain asks before
  // it closes a keep-alive connection, read in each state it tells apart with no
  // socket: a connection fed by hand, as a program that carries its own bytes
  // feeds one. Each clause of the answer is what turns one line false: the head
  // clock (a head partly read, and the next one begun), the open request (its
  // head read, unanswered), the unsent output (an exchange over whose bytes still
  // wait) and the state (a connection closing, or upgraded, with nothing left).
  if (dealtHere("h1Between")) {
    const betweenDir = path.join(buildDir, "http1-between")
    fs.rmSync(betweenDir, { recursive: true, force: true })
    fs.mkdirSync(betweenDir, { recursive: true })
    const entry = path.join(betweenDir, "between.ts")
    fs.writeFileSync(
      entry,
      String.raw`import { HTTP1_NO_BODY } from "nish/net/http1-codec";
import { H1_END, H1_NEED_MORE, H1_REQUEST, Http1Config, Http1Connection } from "nish/net/http1-server";

/** Feeds \`text\` to \`conn\` and starts its head clock, as a carrier does after a read. */
const feedText = (conn: Http1Connection, text: string): void => {
  const bytes: u8[] = [];
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    bytes.push(toU8(text.charCodeAt(k)));
  }
  conn.feed(bytes, 0, toI32(bytes.length));
  conn.headArrived(toI64(1));
};

const say = (label: string, conn: Http1Connection): void => {
  console.log(label + ": " + (conn.betweenRequests() ? "true" : "false"));
};

/** Reads the head fed, answers it 204 and ends the exchange, its bytes unsent. */
const answer = (conn: Http1Connection): boolean => {
  const none: u8[][] = [];
  const read: boolean = conn.next() === H1_REQUEST;
  conn.respond(204, none, none, HTTP1_NO_BODY);
  conn.end();
  return read && conn.next() === H1_END && conn.next() === H1_NEED_MORE;
};

const flush = (conn: Http1Connection): void => {
  conn.consume(conn.outputEnd - conn.outputStart);
};

export const main = (): i32 => {
  const none: u8[][] = [];
  const conn = new Http1Connection(new Http1Config());
  say("fresh", conn);
  feedText(conn, "GET / HTTP/1.1\r\nHo");
  say("head partly read", conn);
  feedText(conn, "st: a\r\n\r\n");
  console.log("read: " + (conn.next() === H1_REQUEST ? "true" : "false"));
  say("request open", conn);
  conn.respond(204, none, none, HTTP1_NO_BODY);
  conn.end();
  say("answered, request open", conn);
  console.log("over: " + (conn.next() === H1_END && conn.next() === H1_NEED_MORE ? "true" : "false"));
  say("response being written", conn);
  flush(conn);
  say("response flushed", conn);
  feedText(conn, "G");
  say("next head begun", conn);

  const closing = new Http1Connection(new Http1Config());
  feedText(closing, "GET / HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n");
  console.log("closing answered: " + (answer(closing) ? "true" : "false"));
  flush(closing);
  say("closing, flushed", closing);

  const upgraded = new Http1Connection(new Http1Config());
  feedText(
    upgraded,
    "GET /ws HTTP/1.1\r\nHost: a\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n"
  );
  upgraded.next();
  upgraded.acceptWebSocket("");
  upgraded.next();
  upgraded.next();
  flush(upgraded);
  console.log("upgraded: " + (upgraded.isWebSocket() ? "true" : "false"));
  say("upgraded, flushed", upgraded);
  return 0;
};
`
    )
    const exe = path.join(betweenDir, "between")
    const built = spawnNish([entry, "-o", betweenDir + path.sep, "--link", exe], {
      cwd: root,
      encoding: "utf8",
      ...NATIVE_RUN_LIMIT,
    })
    const ran =
      built.status === 0 ? spawnSync(exe, [], { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT }) : built
    const lines = ran.status === 0 ? ran.stdout.split("\n") : []
    const said = (label, answer) => lines.includes(`${label}: ${answer}`)
    check("http1_between: between.ts links and runs", ran.status === 0, shown(ran))
    check(
      "http1_between: the program reads, answers and upgrades as it means to",
      ["read", "over", "closing answered", "upgraded"].every((label) => said(label, "true")),
      ran.stdout
    )
    const states = [
      ["a fresh connection is between requests", "fresh", "true"],
      ["a connection whose head has partly arrived is not", "head partly read", "false"],
      ["nor one whose request is open, unanswered", "request open", "false"],
      ["nor one answered while its request is open", "answered, request open", "false"],
      [
        "nor one whose exchange is over while its response waits to be sent",
        "response being written",
        "false",
      ],
      ["and it is again once that response is flushed", "response flushed", "true"],
      ["until the next head begins to arrive", "next head begun", "false"],
      [
        "a connection closing after its answer, with nothing left to send, is not",
        "closing, flushed",
        "false",
      ],
      ["nor one upgraded to a WebSocket, with nothing left to send", "upgraded, flushed", "false"],
    ]
    for (const [claim, label, answer] of states) {
      check(`http1_between: ${claim}`, said(label, answer), ran.stdout)
    }
  }
}

export const netMssSections = () => {
  // `netMss` where there is no socket to ask. Under the prelude it throws, naming
  // itself, as the other `nish:net` calls do; a `wasm32` build compiles it to
  // the constant -1, with no runtime symbol for the freestanding link to miss,
  // and the `--profile wasi` build runs and prints that -1
  // (`tests/cases/net_mss` is the native half).
  if (dealtHere("netMss")) {
    const mssDir = path.join(buildDir, "net-mss")
    fs.rmSync(mssDir, { recursive: true, force: true })
    fs.mkdirSync(mssDir, { recursive: true })
    const preludeEntry = path.join(mssDir, "prelude.ts")
    fs.writeFileSync(preludeEntry, "export const main = (): i32 => netMss(3);\n")
    const loud = runUnderPrelude(preludeEntry, [])
    check(
      "net_mss: under the prelude netMss fails loudly rather than answering -1",
      loud.status !== 0 && loud.stderr.includes("`netMss` has no synchronous reading under Node"),
      shown(loud)
    )
    const entry = path.join(mssDir, "net_mss_wasm.ts")
    fs.writeFileSync(
      entry,
      'import { netMss } from "nish:net";\n\n' +
        "export const main = (): i32 => {\n  console.log(netMss(0));\n  return 0;\n};\n"
    )
    const ll = path.join(mssDir, "net_mss_wasm.ll")
    const wasm32 = spawnNish([entry, "-o", ll, "--target", "wasm32"], { cwd: root, encoding: "utf8" })
    const ir = wasm32.status === 0 ? fs.readFileSync(ll, "utf8") : ""
    check(
      "net_mss: a wasm32 build compiles netMss to -1, with no call into runtime-net.c",
      wasm32.status === 0 && !ir.includes("nish_net_mss") && ir.includes("i32 -1"),
      shown(wasm32)
    )
    if (WASI_SYSROOT && has("wasm-ld")) {
      const module = path.join(mssDir, "net_mss_wasm.wasm")
      const built = spawnNish([entry, "-o", mssDir + path.sep, "--link", module, "--profile", "wasi"], {
        cwd: root,
        encoding: "utf8",
      })
      const ran =
        built.status === 0
          ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
              cwd: root,
              encoding: "utf8",
            })
          : built
      check(
        `net_mss: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) links and prints -1`,
        ran.status === 0 && ran.stdout === "-1\n",
        shown(ran)
      )
    } else {
      skip(
        `skipped: net_mss: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of netMss is not run`
      )
    }
  }

  // ---- The file-window builtins under WASI (WP44 F2) --------------------------------
  //
  // `fileOpen`, `fileReadAt`, `fileSize` and `fileClose` are `open`, `pread`,
  // `fstat` and `close` through wasi-libc, so each case that reads a file is
  // built with `--profile wasi`, run by examples/wasi-host.mjs (which preopens
  // the repository root, where the cases' relative paths start) and held to the
  // same `.out` as its native run. `file_open_errors` is the one that showed a
  // gap: WASI resolves "" to the preopened directory, so the runtime refuses an
  // empty path, and a path holding a NUL, before it asks.
  if (dealtHere("fileWasi")) {
    const fileCases = [
      "file_read_at",
      "file_read_at_eof",
      "file_read_at_pos",
      "file_open_errors",
      "file_size_large",
      "mem_file_stream_flat",
      "file_result_forms",
      "file_fd_results",
    ]
    // The runs whose WASI answer is not the native one. wasi-libc numbers its
    // errnos its own way (ENOENT is 44), and `readBytesSync` and the byte
    // `writeFileSync` hand them on as `readFileSync` does; the mode writers have
    // no file modes to apply there and answer ENOSYS (52) before they open, as
    // their twins do, so nothing is created and the lock reads back as missing.
    const WASI_OUT = snakeKeys({
      fileResultForms: [
        "bytes written: true",
        "bytes read: 256 same true from 0x80 128 churn 64",
        "mode written: false",
        "mode read: failed",
        "created: false",
        "created again: 52",
        "lock holds: failed",
        "missing readBytesSync: 44",
        "missing writeFileSync bytes: 44",
        "missing writeFileSync mode: 52",
        "missing createFileSync: 52",
      ].join("\n"),
    })
    if (WASI_SYSROOT && has("wasm-ld")) {
      const fileDir = path.join(buildDir, "file-wasi")
      fs.rmSync(fileDir, { recursive: true, force: true })
      fs.mkdirSync(fileDir, { recursive: true })
      for (const name of fileCases) {
        const module = path.join(fileDir, `${name}.wasm`)
        const source = path.join(casesDir, `${name}.ts`)
        const built = spawnNish([source, "-o", fileDir + path.sep, "--link", module, "--profile", "wasi"], {
          cwd: root,
          encoding: "utf8",
        })
        const ran =
          built.status === 0
            ? // A host that ignored O_NONBLOCK would block on the FIFO's open: fail, do not hang the shard.
              spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
                cwd: root,
                encoding: "utf8",
                timeout: 60000,
              })
            : built
        const want = WASI_OUT[name] ?? fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
        check(
          `${name}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints its .out`,
          ran.status === 0 && ran.stdout.trim() === want.trim(),
          shown(ran)
        )
      }
    } else {
      skip(
        `skipped: file_: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi builds of the file-window cases are not run`
      )
    }
  }
}

export const netUdpSections = async () => {
  // ---- `nish:net` UDP, against Node's `dgram` (WP34 N5) -----------------------------
  //
  // `tests/cases/net_udp_echo` binds, prints its port and echoes each datagram to
  // its sender; Node sends two rounds, one datagram at a time, and requires each
  // back byte for byte, and the program prints `flat` when the second, busy round
  // moved the arena no further than the first. `net_udp_offload` is the half only
  // Linux has: Node counts the datagrams one segmented send becomes, and the
  // program reports what one GRO receive returned and the ECN bits that arrived.
  // Elsewhere those calls answer -95, which is the documented behaviour rather
  // than a gap, so the check there requires each -95, and that none of those
  // calls put a datagram on the wire while a plain send still does.
  if (picks("netUdp") && (!only || "net_udp".includes(only))) {
    const netDir = path.join(buildDir, "net-udp")
    fs.rmSync(netDir, { recursive: true, force: true })
    fs.mkdirSync(netDir, { recursive: true })

    // One round: `count` datagrams, each sent once the one before it has come
    // back, then the empty datagram that ends the round; true when every one
    // came back unchanged.
    const datagram = (i) => `datagram ${i} ${"x".repeat(i % 97)}`
    const udpRound = (socket, port, count) =>
      new Promise((resolve) => {
        let next = 0
        let ok = true
        let sent = null
        const onMessage = (message) => {
          ok = ok && message.equals(sent)
          next++
          sendNext()
        }
        const sendNext = () => {
          if (next === count) {
            socket.off("message", onMessage)
            socket.send(Buffer.alloc(0), port, "127.0.0.1", () => resolve(ok))
            return
          }
          sent = Buffer.from(datagram(next))
          socket.send(sent, port, "127.0.0.1")
        }
        socket.on("message", onMessage)
        sendNext()
      })

    const echoExe = buildCaseIn(netDir, "net_udp_echo")
    if (echoExe !== null) {
      const rounds = [1, 200]
      const bytes = (count) =>
        Array.from({ length: count }, (_, i) => datagram(i).length).reduce((a, b) => a + b, 0)
      const want = rounds.map((c) => `echoed ${c} datagrams, ${bytes(c)} bytes\n`).join("") + "flat\n"
      const socket = dgram.createSocket("udp4")
      await new Promise((resolve) => socket.bind(0, "127.0.0.1", resolve))
      const r = await runWithPort(echoExe, [], async (port) => {
        const results = []
        for (const count of rounds) {
          results.push(await udpRound(socket, port, count))
        }
        return results
      })
      socket.close()
      const body = r.out.replace(/^port \d+\n/, "")
      check(
        "net_udp_echo: Node's datagrams come back byte for byte, both rounds end on an empty datagram, the arena stays flat, and the program exits 0",
        !r.timedOut &&
          r.code === 0 &&
          body === want &&
          r.results.length === rounds.length &&
          r.results.every((ok) => ok),
        `${r.timedOut ? "timed out after 10 s\n" : ""}exit ${r.code} signal ${r.signal}\n` +
          `rounds: ${JSON.stringify(r.results)}\nstdout: ${JSON.stringify(r.out)}\n` +
          `want:   ${JSON.stringify(`port <n>\n${want}`)}\nstderr: ${r.err}`
      )
    }

    const loud = runCaseUnderPrelude("net_udp_calls", [])
    check(
      "net_udp_calls: under the prelude udpBind fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`udpBind` has no synchronous reading under Node"),
      shown(loud)
    )

    if (process.platform !== "linux") {
      // UDP_SEGMENT, UDP_GRO and the ECN control messages are Linux's, and the
      // runtime answers -95 for them here (docs/LANGUAGE.md): the program prints
      // each answer, and only its last, plain send reaches Node.
      const offloadExe = buildCaseIn(netDir, "net_udp_offload")
      if (offloadExe !== null) {
        const socket = dgram.createSocket("udp4")
        const arrived = []
        socket.on("message", (message) => arrived.push(message))
        await new Promise((resolve) => socket.bind(0, "127.0.0.1", resolve))
        const r = await runWithPort(offloadExe, [String(socket.address().port)], async () => [])
        // Darwin's loopback delivers asynchronously; give the plain datagram time to land.
        for (let wait = 0; wait < 40 && arrived.length === 0; wait++) {
          await new Promise((resolve) => setTimeout(resolve, 50))
        }
        socket.close()
        const answers =
          "gso sent -95\ngro bind -95\necn 1 sent -95\necn 2 sent -95\necn 3 sent -95\nplain sent 16\n"
        const pattern = Buffer.from(Array.from({ length: 16 }, (_, i) => i))
        check(
          `net_udp_offload: on ${process.platform} GSO, the GRO bind and every ECN mark answer -95 and send nothing, and a plain udpSendTo still arrives`,
          r.code === 0 && r.out === answers && arrived.length === 1 && arrived[0].equals(pattern),
          `${r.timedOut ? "timed out after 10 s\n" : ""}exit ${r.code} signal ${r.signal}\n` +
            `datagrams: ${JSON.stringify(arrived.map((m) => m.length))}\n` +
            `stdout: ${JSON.stringify(r.out)}\nwant: ${JSON.stringify(answers)}\nstderr: ${r.err}`
        )
      }
    } else {
      const offloadExe = buildCaseIn(netDir, "net_udp_offload")
      if (offloadExe !== null) {
        const socket = dgram.createSocket("udp4")
        const arrived = []
        let allArrived = null
        const four = new Promise((resolve) => {
          allArrived = resolve
        })
        socket.on("message", (message) => {
          arrived.push(message)
          if (arrived.length === 4) {
            allArrived()
          }
        })
        await new Promise((resolve) => socket.bind(0, "127.0.0.1", resolve))
        const r = await runWithPort(offloadExe, [String(socket.address().port)], async () => [])
        // The four datagrams were queued before the program printed a line, so
        // they are Node's to read; wait for the event loop to deliver them.
        let late = null
        await Promise.race([four, new Promise((resolve) => (late = setTimeout(resolve, 2000)))])
        clearTimeout(late)
        socket.close()
        const pattern = Buffer.from(Array.from({ length: 4800 }, (_, i) => i % 251))
        const whole = Buffer.concat(arrived)
        check(
          "net_udp_offload: one udpSendTo of 4,800 bytes with segment 1200 arrives at Node as four datagrams of 1,200",
          r.code === 0 &&
            r.out.startsWith("gso sent 4800\n") &&
            arrived.length === 4 &&
            arrived.every((m) => m.length === 1200) &&
            whole.equals(pattern),
          `${r.timedOut ? "timed out after 10 s\n" : ""}exit ${r.code} signal ${r.signal}\n` +
            `datagrams: ${JSON.stringify(arrived.map((m) => m.length))}\n` +
            `stdout: ${JSON.stringify(r.out)}\nstderr: ${r.err}`
        )
        const gro = /^gro (\d+) bytes, segment (\d+), intact true$/m.exec(r.out)
        check(
          "net_udp_offload: one udpRecvFrom on a socket bound with UDP_GRO returns at least two datagrams with meta[0] == 1200, and one without it a single datagram with meta[0] == 0",
          r.code === 0 &&
            gro !== null &&
            Number(gro[1]) >= 2400 &&
            Number(gro[1]) % 1200 === 0 &&
            gro[2] === "1200" &&
            r.out.includes("\nplain 1200 bytes, segment 0, intact true\n"),
          `exit ${r.code} signal ${r.signal}\nstdout: ${JSON.stringify(r.out)}\nstderr: ${r.err}`
        )
        const ecn = [1, 2, 3, 0].map((e) => `ecn ${e}: 16 bytes, ecn ${e}\n`).join("")
        check(
          "net_udp_offload: the ECN bits udpSendTo marks (1, 2, 3 and none) arrive in the receiver's meta[1]",
          r.code === 0 && r.out.endsWith(ecn),
          `exit ${r.code} signal ${r.signal}\nstdout: ${JSON.stringify(r.out)}\nwant the end: ${JSON.stringify(ecn)}\nstderr: ${r.err}`
        )
      }
    }

    // `net_udp_batch_gso`: one udpSendBatch of six messages to two receivers,
    // three of them with segments of 1,200, 400 and 600. On Linux each receiver
    // reads every datagram the kernel cut, by length, bytes and sender, and then
    // -11; on Darwin the batch answers Err(95) before any message is sent, so
    // both receivers answer -11 at once (docs/LANGUAGE.md). Its last line is a
    // marked batch over IPv6, `six none` only where nothing can bind `::1`.
    const gsoExe = buildCaseIn(netDir, "net_udp_batch_gso")
    if (gsoExe !== null) {
      const r = spawnSync(gsoExe, [], { encoding: "utf8", timeout: 10000 })
      const linux = process.platform === "linux"
      const v6 = Object.values(os.networkInterfaces()).some((all) => all.some((a) => a.address === "::1"))
      const overV6 = linux ? "ok 2: 5/1 9/2 -11, 0" : "err 95: -11, 0"
      const six = v6 ? overV6 : "none"
      const want =
        (linux
          ? "send ok 6\nb 3/1 400/3 400/3 200/3 7/2 -11\nc 1200/2 1200/2 5/0 600/1 600/1 -11\n0\n"
          : "send err 95\nb -11\nc -11\n0\n") + `six ${six}\n`
      check(
        linux
          ? "net_udp_batch_gso: one udpSendBatch with two segment sizes, three ECN marks and plain messages to two receivers arrives as ten intact datagrams from its sender, each with its own mark, and a marked one over IPv6 as two"
          : `net_udp_batch_gso: on ${process.platform} a segment or mark above 0 answers Err(95) and sends nothing`,
        r.status === 0 && r.stdout === want,
        `exit ${r.status} signal ${r.signal}\nstdout: ${JSON.stringify(r.stdout)}\nwant: ${JSON.stringify(want)}\nstderr: ${r.stderr}`
      )
    }
  }

  // ---- `nish:net` over both families, against Node (#355) ---------------------------
  //
  // Every other `net_` program binds 127.0.0.1, and a container without IPv6
  // turns `"::"` into `0.0.0.0`, so this is the one that reaches the dual-stack
  // code: `tests/cases/net_dual_stack` listens on `"::"` and Node connects over
  // 127.0.0.1 and then ::1, and the program must name each peer in its address
  // form, with Node's own port, and echo both. Then its `"::"` UDP socket marks a
  // datagram to itself with each ECN value over each family, `IP_TOS` and then
  // `IPV6_TCLASS`, and reads the mark back from `meta[1]`. A host whose `::1`
  // cannot be listened on cannot run any of that, so the check prints why and
  // passes rather than counting a skip: the dual-stack path is not missing
  // there, it is the documented fallback.
  if (picks("netDualStack") && (!only || "net_dual_stack".includes(only))) {
    const netDir = path.join(buildDir, "net-dual")
    fs.rmSync(netDir, { recursive: true, force: true })
    fs.mkdirSync(netDir, { recursive: true })

    // What a failed listen on ::1 means. Only two codes say the host has no IPv6
    // loopback: EAFNOSUPPORT, a kernel without IPv6, and EADDRNOTAVAIL, IPv6
    // without ::1 on lo (`disable_ipv6`). Any other code (EMFILE, EACCES,
    // ENOBUFS, ...) is a fault on a host that may well have IPv6, so it fails
    // the check rather than passing it as not applicable.
    const ipv6Verdict = (code) => {
      if (code === null) {
        return "run"
      }
      return code === "EAFNOSUPPORT" || code === "EADDRNOTAVAIL" ? "absent" : "fault"
    }
    const verdicts = {
      EAFNOSUPPORT: "absent",
      EADDRNOTAVAIL: "absent",
      EMFILE: "fault",
      EACCES: "fault",
      ENOBUFS: "fault",
    }
    const wrong = Object.keys(verdicts).filter((code) => ipv6Verdict(code) !== verdicts[code])
    check(
      "net_dual_stack: the IPv6 probe passes only EAFNOSUPPORT and EADDRNOTAVAIL as a host without IPv6, and fails EMFILE, EACCES and ENOBUFS",
      wrong.length === 0 && ipv6Verdict(null) === "run",
      `misjudged: ${wrong.map((code) => `${code} as ${ipv6Verdict(code)}`).join(", ")}`
    )

    // The code a listen on ::1 fails with here, or null when it succeeds.
    const probeCode = await new Promise((resolve) => {
      const probe = net.createServer()
      probe.once("error", (e) => resolve(String(e.code)))
      probe.listen(0, "::1", () => probe.close(() => resolve(null)))
    })
    const ipv6 = ipv6Verdict(probeCode)

    // One connection to `host` that sends a line and waits for it back, then ends
    // its side; its local port, which the program must report, and whether the
    // line came back unchanged.
    const talkOver = (port, host) =>
      new Promise((resolve) => {
        const line = `over ${host}\n`
        const socket = net.connect(port, host)
        let got = ""
        let localPort = -1
        socket.on("connect", () => {
          localPort = socket.localPort
          socket.write(line)
        })
        socket.on("data", (chunk) => {
          got += chunk
          if (got.length === line.length) {
            socket.end()
          }
        })
        socket.on("error", (e) => {
          got += `<${e.code}>`
        })
        socket.on("close", () => resolve({ host, localPort, echoed: got === line, bytes: line.length }))
      })

    const dualExe = buildCaseIn(netDir, "net_dual_stack")
    if (ipv6 === "fault") {
      check(
        `net_dual_stack: listening on ::1 answers ${probeCode}, which is a fault rather than a host without IPv6`,
        false,
        "only EAFNOSUPPORT and EADDRNOTAVAIL mean there is no IPv6 loopback to test"
      )
    } else if (ipv6 === "absent") {
      console.log(
        `      net_dual_stack does not run here: listening on ::1 answers ${probeCode}, so "::" is IPv4's 0.0.0.0 on this host (docs/LANGUAGE.md); CI's ubuntu-latest has IPv6 and runs it`
      )
      check(
        `net_dual_stack: not applicable on a host without IPv6 (listening on ::1 answers ${probeCode})`,
        true,
        ""
      )
    } else if (dualExe !== null) {
      const r = await runWithPort(dualExe, [], async (port) => [
        await talkOver(port, "127.0.0.1"),
        await talkOver(port, "::1"),
      ])
      // Off Linux a send with a mark answers -95 and the mark is never read back.
      const udp = ["127.0.0.1", "::1"]
        .flatMap((host) =>
          [1, 2, 3, 0].map((ecn) =>
            process.platform !== "linux" && ecn > 0
              ? `udp to ${host}, ecn ${ecn}: sent -95\n`
              : `udp to ${host}, ecn ${ecn}: 8 bytes from ${host}, ecn ${ecn}\n`
          )
        )
        .join("")
      const want =
        r.results.map((t) => `peer ${t.host} port ${t.localPort}\nechoed ${t.bytes} bytes\n`).join("") + udp
      const body = r.out.replace(/^port \d+\n/, "")
      check(
        "net_dual_stack: a listener on :: accepts Node over 127.0.0.1 as the mapped form and over ::1 as ::1, with each peer's port, echoes both, and its :: UDP socket reads back every ECN mark over IPv4 and IPv6",
        !r.timedOut &&
          r.code === 0 &&
          r.results.length === 2 &&
          r.results.every((t) => t.echoed) &&
          body === want,
        `${r.timedOut ? "timed out after 10 s\n" : ""}exit ${r.code} signal ${r.signal}\n` +
          `connections: ${JSON.stringify(r.results)}\nstdout: ${JSON.stringify(r.out)}\n` +
          `want:   ${JSON.stringify(`port <n>\n${want}`)}\nstderr: ${r.err}`
      )
    }
  }

  // ---- The `nish:net` readiness loop, against Node and a signal (WP34 N5) ----------
  //
  // `tests/cases/net_loop_two` watches two UDP sockets and its `signalFd()` in one
  // loop and prints both ports. Node writes to one socket, waits for the line that
  // names the socket that woke, and only then writes to the other, so which wakes
  // first is decided by Node rather than by timing: b then a, then a then b. Then it
  // sends SIGTERM, which the loop wakes on through the signal descriptor, and the
  // program exits 0 having printed `flat` when the arena stood where it did at the
  // top of every pass. Nothing sleeps; a lost wake is a timeout and a SIGKILL,
  // never a hang.
  if (picks("netLoop") && (!only || "net_loop".includes(only))) {
    const netDir = path.join(buildDir, "net-loop")
    fs.rmSync(netDir, { recursive: true, force: true })
    fs.mkdirSync(netDir, { recursive: true })

    // The next action each time another `woke` line arrives: a datagram to the next
    // socket in `order`, or SIGTERM once every one has woken the loop.
    const loopRun = async (exe, order) => {
      const socket = dgram.createSocket("udp4")
      // How many `woke` lines the last action answered; -1 before the ports arrive.
      let acted = -1
      const r = await runWatched(exe, [], (out, child) => {
        const m = /^ports (\d+) (\d+)\n/.exec(out)
        const woke = out.split("\n").filter((line) => line.startsWith("woke ")).length
        if (m === null || woke === acted) {
          return
        }
        acted = woke
        if (woke < order.length) {
          const which = order[woke]
          socket.send(Buffer.from(`to ${which}`), Number(which === "a" ? m[1] : m[2]), "127.0.0.1")
        } else {
          child.kill("SIGTERM")
        }
      })
      socket.close()
      return r
    }

    const loopExe = buildCaseIn(netDir, "net_loop_two")
    if (loopExe !== null) {
      for (const order of [
        ["b", "a"],
        ["a", "b"],
      ]) {
        const want = `${order.map((w) => `woke ${w}: 4 bytes, events 1\n`).join("")}signal 15\nflat\n`
        const r = await loopRun(loopExe, order)
        const body = r.out.replace(/^ports \d+ \d+\n/, "")
        check(
          `net_loop_two: the loop wakes on ${order[0]} and then ${order[1]} as Node writes to them, then on SIGTERM through signalFd, the arena stays flat, and the program exits 0`,
          !r.timedOut && r.code === 0 && body === want,
          `${r.timedOut ? "timed out after 10 s: a wake was lost\n" : ""}exit ${r.code} signal ${r.signal}\n` +
            `stdout: ${JSON.stringify(r.out)}\nwant:   ${JSON.stringify(`ports <a> <b>\n${want}`)}\nstderr: ${r.err}`
        )
      }
    }

    const loud = runCaseUnderPrelude("net_loop_calls", [])
    check(
      "net_loop_calls: under the prelude pollCreate fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`pollCreate` has no synchronous reading under Node"),
      shown(loud)
    )
  }
}

export const netTlsTcpSections = async () => {
  // ---- `nish/net/tls-tcp`, against openssl s_client and Node's TLS (WP34 T2) -------
  //
  // What the Nish client in `tests/link/net_tls_record_tcp` cannot say: that a
  // TLS 1.3 stack somebody else wrote completes a handshake with the carrier and
  // moves data both ways. The same program run as `serve 4` listens, prints its
  // port and serves four connections, one at a time: openssl s_client under each
  // of the three suites — the first sending `K`, a KeyUpdate asking for one
  // back, before its line — each echoed, and an HTTPS GET from Node, answered over
  // the ALPN protocol it negotiates. Every client must finish with what it sent
  // back, and the server must print one line per connection with the suite, ALPN
  // and SNI it negotiated. The GET is Node's rather than curl's because it pins
  // its suite, and macOS's curl, built on LibreSSL 3.3, has no `--tls13-ciphers`;
  // Node carries its own OpenSSL on every platform. openssl is on CI's runners,
  // so a missing one is a failure here rather than a skip.
  if (dealtHere("netTlsTcp")) {
    const tlsDir = path.join(buildDir, "net-tls")
    fs.rmSync(tlsDir, { recursive: true, force: true })
    fs.mkdirSync(tlsDir, { recursive: true })
    const exe = path.join(tlsDir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_tls_record_tcp", "main.ts"),
        "-o",
        tlsDir + path.sep,
        "--link",
        exe,
        ...linkProfile("net_tls_record_tcp"),
      ],
      { cwd: root, encoding: "utf8" }
    )
    // The third-party client, by name; `has` asks the PATH for it.
    const openssl = "openssl"
    if (
      check("net_tls_tcp: the server links", built.status === 0, String(built.stderr)) &&
      check("net_tls_tcp: openssl is on PATH (CI's runners have it)", has(openssl), "missing: openssl")
    ) {
      const server = spawn(exe, ["serve", "4"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] })
      let served = ""
      let serverErr = ""
      const serverTimer = setTimeout(() => server.kill("SIGKILL"), 60000)
      const serverDone = new Promise((resolve) =>
        server.on("close", (code, signal) => {
          clearTimeout(serverTimer)
          resolve({ code, signal })
        })
      )
      server.stderr.on("data", (chunk) => {
        serverErr += chunk
      })
      const port = await new Promise((resolve) => {
        server.stdout.on("data", (chunk) => {
          served += chunk
          const m = /^port (\d+)\n/.exec(served)
          if (m !== null) {
            resolve(Number(m[1]))
          }
        })
        server.on("close", () => resolve(0))
      })

      // One s_client: each step waits for `text` on a stream, then writes
      // `send` to its stdin, or ends it when `send` is null. The answer says
      // whether every step was reached and how the client exited.
      const sClient = (args, steps) =>
        new Promise((resolve) => {
          const child = spawn(
            openssl,
            ["s_client", "-connect", `127.0.0.1:${port}`, "-tls1_3", "-servername", "localhost", ...args],
            { stdio: ["pipe", "pipe", "pipe"] }
          )
          const unread = { stdout: "", stderr: "" }
          let at = 0
          let all = ""
          const timer = setTimeout(() => child.kill("SIGKILL"), 15000)
          const advance = () => {
            while (at < steps.length) {
              const [stream, text, send] = steps[at]
              const i = unread[stream].indexOf(text)
              if (i < 0) {
                return
              }
              unread[stream] = unread[stream].slice(i + text.length)
              at++
              if (send === null) {
                child.stdin.end()
              } else {
                child.stdin.write(send)
              }
            }
          }
          child.stdout.on("data", (chunk) => {
            all += chunk
            unread.stdout += chunk
            advance()
          })
          child.stderr.on("data", (chunk) => {
            all += chunk
            unread.stderr += chunk
            advance()
          })
          child.on("close", (code, signal) => {
            clearTimeout(timer)
            resolve({ code, signal, reached: at === steps.length, all })
          })
        })
      // The handshake summary s_client prints ends with this line; it reads
      // stdin only after it.
      const summary = "Verify return code"
      const sessions = [
        [
          "TLS_AES_128_GCM_SHA256, with a KeyUpdate asking for one back first",
          ["-ciphersuites", "TLS_AES_128_GCM_SHA256"],
          [
            ["stdout", summary, "K\n"],
            ["stderr", "KEYUPDATE", "hello 128\n"],
            ["stdout", "hello 128\n", null],
          ],
        ],
        [
          "TLS_CHACHA20_POLY1305_SHA256",
          ["-ciphersuites", "TLS_CHACHA20_POLY1305_SHA256"],
          [
            ["stdout", summary, "hello chacha\n"],
            ["stdout", "hello chacha\n", null],
          ],
        ],
        [
          "TLS_AES_256_GCM_SHA384",
          ["-ciphersuites", "TLS_AES_256_GCM_SHA384"],
          [
            ["stdout", summary, "hello 256\n"],
            ["stdout", "hello 256\n", null],
          ],
        ],
      ]
      for (const [what, args, steps] of sessions) {
        const r =
          port > 0 ? await sClient(args, steps) : { code: null, signal: null, reached: false, all: "" }
        check(
          `net_tls_tcp: openssl s_client -tls1_3 under ${what}: the handshake completes, the line comes back, and it exits 0`,
          r.reached && r.code === 0,
          `exit ${r.code} signal ${r.signal}, every step reached: ${r.reached}\n${r.all.slice(-1500)}`
        )
      }
      // The suite is pinned, not preferred: `ciphers` naming one TLS 1.3 suite is
      // all the client offers, so a server that picked another would fail the
      // handshake rather than pass the check. The server's certificate is
      // self-signed, as it was under curl's `-k`.
      /** @type {{ error: string, status: number, suite: string, alpn: string | false, body: string }} */
      const got =
        port > 0
          ? await new Promise((resolve) => {
              const out = { error: "", status: 0, suite: "", alpn: false, body: "" }
              const req = https.get(
                {
                  host: "127.0.0.1",
                  port,
                  path: "/",
                  servername: "localhost",
                  rejectUnauthorized: false,
                  minVersion: "TLSv1.3",
                  maxVersion: "TLSv1.3",
                  ciphers: "TLS_AES_256_GCM_SHA384",
                  // biome-ignore lint/style/useNamingConvention: Node's own option name
                  ALPNProtocols: ["http/1.1"],
                  agent: false,
                  timeout: 15000,
                },
                (res) => {
                  out.status = res.statusCode ?? 0
                  out.suite = res.socket.getCipher().standardName
                  out.alpn = res.socket.alpnProtocol
                  res.setEncoding("utf8")
                  res.on("data", (chunk) => {
                    out.body += chunk
                  })
                  res.on("end", () => resolve(out))
                  res.on("error", (e) => resolve({ ...out, error: e.message }))
                }
              )
              req.on("timeout", () => req.destroy(new Error("timed out")))
              req.on("error", (e) => resolve({ ...out, error: e.message }))
            })
          : { error: "no port", status: 0, suite: "", alpn: false, body: "" }
      check(
        "net_tls_tcp: an HTTPS GET pinned to TLS_AES_256_GCM_SHA384 negotiates that suite and http/1.1, and reads the page",
        got.error === "" &&
          got.status === 200 &&
          got.suite === "TLS_AES_256_GCM_SHA384" &&
          got.alpn === "http/1.1" &&
          got.body === "hello from nish/net/tls-tcp\n",
        JSON.stringify(got)
      )
      const ended = await serverDone
      // 4865, 4867 and 4866 are TLS_AES_128_GCM_SHA256, TLS_CHACHA20_POLY1305_SHA256
      // and TLS_AES_256_GCM_SHA384; each s_client sent close_notify, and the GET,
      // which reads to the end of the answer, closed after the server did.
      const want =
        "closed: suite 4865 alpn - sni localhost sent 0 received -1 client-closed true\n" +
        "closed: suite 4867 alpn - sni localhost sent 0 received -1 client-closed true\n" +
        "closed: suite 4866 alpn - sni localhost sent 0 received -1 client-closed true\n" +
        "closed: suite 4866 alpn http/1.1 sni localhost sent 0 received -1 client-closed false\n"
      const body = served.replace(/^port \d+\n/, "")
      check(
        "net_tls_tcp: the server reports each connection's suite, ALPN and SNI, sends no alert, and exits 0",
        ended.code === 0 && body === want,
        `exit ${ended.code} signal ${ended.signal}\nstdout: ${JSON.stringify(body)}\nwant:   ${JSON.stringify(want)}\nstderr: ${serverErr}`
      )
      // A body echoed through a window too small for one record: the socket
      // takes part of a write, and the rest is sent again from the server's own
      // output and has to be the same sealed bytes.
      const sent = patterned(200000)
      const slow = spawn(exe, ["serve", "1", "1"], { cwd: root, stdio: ["ignore", "pipe", "inherit"] })
      const slowTimer = setTimeout(() => slow.kill("SIGKILL"), 60000)
      let said = ""
      slow.stdout.on("data", (chunk) => {
        said += chunk
      })
      const slowDone = new Promise((resolve) => slow.on("close", resolve))
      const slowPort = await narrowRelay(tlsDir, await firstPort(slow))
      const echoed = await new Promise((resolve) => {
        const socket = tls.connect({
          host: "127.0.0.1",
          port: slowPort,
          servername: "localhost",
          rejectUnauthorized: false,
          minVersion: "TLSv1.3",
        })
        const reading = digestReceived(socket, sent.length, () => socket.end())
        socket.on("secureConnect", () => socket.write(sent))
        reading.then(resolve)
      })
      const status = await slowDone
      clearTimeout(slowTimer)
      check(
        "net_tls_tcp: a 200,000-byte TLS 1.3 echo whose records the socket takes in parts arrives unchanged",
        status === 0 && echoed === digestOf(sent) && /\npart true\n$/.test(said),
        `exit ${status}\n${said}\nread: ${echoed}\nwant: ${digestOf(sent)}`
      )
    }
  }

  // ---- `nish/net/http2-cleartext`, against curl and h2load (WP39 G7) --------------
  //
  // What the Nish clients in `tests/link/net_http2_cleartext` cannot say: that an
  // HTTP/2 stack somebody else wrote speaks to the carrier by prior knowledge,
  // with no TLS and no Upgrade. The same program run as `serve 5` listens, prints
  // its port and serves five connections: one from `curl --http2-prior-knowledge`,
  // whose GET must come back 200 over HTTP/2 with the short body, then four from
  // `h2load -n 1000 -c 4`, every one of whose thousand requests must succeed. The
  // server prints one line per connection it closed; each must end with no error.
  // Either client missing is a skip, named, rather than a pass.
  if (dealtHere("http2")) {
    const h2cDir = path.join(buildDir, "net-h2c")
    fs.rmSync(h2cDir, { recursive: true, force: true })
    fs.mkdirSync(h2cDir, { recursive: true })
    const exe = path.join(h2cDir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_http2_cleartext", "main.ts"),
        "-o",
        h2cDir + path.sep,
        "--link",
        exe,
        ...linkProfile("net_http2_cleartext"),
      ],
      { cwd: root, encoding: "utf8" }
    )
    // A curl built without nghttp2 refuses --http2-prior-knowledge before it
    // connects, and the server would wait out its timer for that connection.
    const curlFound = has("curl")
    const hasCurl =
      curlFound && /\bHTTP2\b/.test(String(spawnSync("curl", ["--version"], { encoding: "utf8" }).stdout))
    const hasH2load = has("h2load")
    if (!curlFound) {
      skip("net_http2_cleartext: curl is not installed, so no third-party client speaks h2c to the carrier")
    } else if (!hasCurl) {
      skip(
        "net_http2_cleartext: curl was built without HTTP2 (curl --version), so it cannot speak h2c to the carrier"
      )
    }
    if (!hasH2load) {
      skip(
        "net_http2_cleartext: h2load is not installed (nghttp2-client), so the carrier is not loaded by one"
      )
    }
    if (
      check("net_http2_cleartext: the server links", built.status === 0, String(built.stderr)) &&
      (hasCurl || hasH2load)
    ) {
      const connections = (hasCurl ? 1 : 0) + (hasH2load ? 4 : 0)
      const server = spawn(exe, ["serve", String(connections)], {
        cwd: root,
        stdio: ["ignore", "pipe", "pipe"],
      })
      let served = ""
      let serverErr = ""
      const serverTimer = setTimeout(() => server.kill("SIGKILL"), 60000)
      const serverDone = new Promise((resolve) =>
        server.on("close", (code, signal) => {
          clearTimeout(serverTimer)
          resolve({ code, signal })
        })
      )
      server.stderr.on("data", (chunk) => {
        serverErr += chunk
      })
      const port = await new Promise((resolve) => {
        server.stdout.on("data", (chunk) => {
          served += chunk
          const m = /^port (\d+)\n/.exec(served)
          if (m !== null) {
            resolve(Number(m[1]))
          }
        })
        server.on("close", () => resolve(0))
      })
      // Each client runs to its end before the next, asynchronously, so that the
      // server's output keeps arriving while it does.
      const run = (tool, args) =>
        new Promise((resolve) => {
          const child = spawn(tool, args, { stdio: ["ignore", "pipe", "pipe"] })
          let out = ""
          const timer = setTimeout(() => child.kill("SIGKILL"), 30000)
          child.stdout.on("data", (chunk) => {
            out += chunk
          })
          child.stderr.on("data", (chunk) => {
            out += chunk
          })
          child.on("close", (code, signal) => {
            clearTimeout(timer)
            resolve({ code, signal, out })
          })
        })
      const url = `http://127.0.0.1:${port}/hello`
      if (hasCurl) {
        const r =
          port > 0
            ? await run("curl", [
                "-sS",
                "--max-time",
                "10",
                "--http2-prior-knowledge",
                url,
                "-w",
                "\n%{http_version} %{http_code}\n",
              ])
            : { code: null, signal: null, out: "no port" }
        check(
          "net_http2_cleartext: curl --http2-prior-knowledge GETs the page over HTTP/2, 200 with the short body",
          r.code === 0 && r.out === "hello from nish/net/http2\n\n2 200\n",
          `exit ${r.code} signal ${r.signal}\n${r.out.slice(-1500)}`
        )
      }
      if (hasH2load) {
        const r =
          port > 0
            ? await run("h2load", ["-n", "1000", "-c", "4", url])
            : { code: null, signal: null, out: "no port" }
        check(
          "net_http2_cleartext: h2load -n 1000 -c 4 over prior knowledge: every request succeeds with a 2xx",
          r.code === 0 &&
            /requests: 1000 total, 1000 started, 1000 done, 1000 succeeded, 0 failed, 0 errored, 0 timeout/.test(
              r.out
            ) &&
            /status codes: 1000 2xx/.test(r.out),
          `exit ${r.code} signal ${r.signal}\n${r.out.slice(-1500)}`
        )
      }
      const ended = await serverDone
      const lines = served
        .replace(/^port \d+\n/, "")
        .split("\n")
        .filter((line) => line !== "")
      check(
        `net_http2_cleartext: the server closes all ${connections} connections, each with no error, and exits 0`,
        ended.code === 0 &&
          lines.length === connections &&
          lines.every((line) => /^closed: streams \d+ error 0$/.test(line)),
        `exit ${ended.code} signal ${ended.signal}\nstdout: ${JSON.stringify(served)}\nstderr: ${serverErr}`
      )
    }
  }

  // ---- An RSA certificate on the TLS servers, against openssl and curl (TLS RSA S1) ----
  //
  // `tests/link/net_tls_rsa_server` checks its own handshakes under the RSA-2048
  // leaf, HTTP/3 over QUIC among them; this asks TLS 1.3 stacks somebody else
  // wrote. The program run as `serve h1 2` serves HTTP/1.1 over TLS for two
  // connections: openssl s_client -tls1_3, which must print the certificate,
  // TLSv1.3, an AEAD suite and an RSA-PSS peer signature, then curl --tlsv1.3,
  // which must GET the page. Run as `serve h2 1` it serves HTTP/2 over TLS: an
  // s_client that offers only ecdsa_secp256r1_sha256 must be refused with
  // handshake_failure (alert 40), since the server signs with rsa_pss_rsae_sha256
  // alone, and curl --http2 --tlsv1.3 must then GET the page over HTTP/2.
  // Run as `serve h3 1` it is the HTTP/3 listener, for `openssl s_client -quic
  // -alpn h3`, which must complete the QUIC handshake and print the same
  // certificate, suite and signature. `-quic` came with OpenSSL 3.2; an older
  // openssl skips that half and says so. The QUIC client only shakes hands: it
  // sends no HTTP/3 request, so the GET over HTTP/3 stays the program's own
  // client's. openssl and curl are on CI's runners, so a missing one is a
  // failure here.
  if (dealtHere("tlsRsa")) {
    const rsaDir = path.join(buildDir, "net-tls-rsa")
    fs.rmSync(rsaDir, { recursive: true, force: true })
    fs.mkdirSync(rsaDir, { recursive: true })
    const exe = path.join(rsaDir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_tls_rsa_server", "main.ts"),
        "-o",
        rsaDir + path.sep,
        "--link",
        exe,
        ...linkProfile("net_tls_rsa_server"),
      ],
      { cwd: root, encoding: "utf8" }
    )
    const run = (tool, args, input) =>
      new Promise((resolve) => {
        const child = spawn(tool, args, { stdio: ["pipe", "pipe", "pipe"] })
        let out = ""
        const timer = setTimeout(() => child.kill("SIGKILL"), 30000)
        child.stdout.on("data", (chunk) => {
          out += chunk
        })
        child.stderr.on("data", (chunk) => {
          out += chunk
        })
        child.on("error", (error) => {
          out += String(error)
        })
        child.on("close", (code, signal) => {
          clearTimeout(timer)
          resolve({ code, signal, out })
        })
        child.stdin.end(input)
      })
    /** Starts `serve <carrier> <count>`, runs `clients(port)`, and answers what the server printed after its port, and how it ended. */
    const serve = async (carrier, count, clients) => {
      const server = spawn(exe, ["serve", carrier, String(count)], {
        cwd: root,
        stdio: ["ignore", "pipe", "pipe"],
      })
      let served = ""
      let serverErr = ""
      const serverTimer = setTimeout(() => server.kill("SIGKILL"), 60000)
      const serverDone = new Promise((resolve) =>
        server.on("close", (code, signal) => {
          clearTimeout(serverTimer)
          resolve({ code, signal })
        })
      )
      server.stderr.on("data", (chunk) => {
        serverErr += chunk
      })
      const port = await new Promise((resolve) => {
        server.stdout.on("data", (chunk) => {
          served += chunk
          const m = /^port (\d+)\n/.exec(served)
          if (m !== null) {
            resolve(Number(m[1]))
          }
        })
        server.on("close", () => resolve(0))
      })
      if (port > 0) {
        await clients(port)
      } else {
        server.kill("SIGKILL")
      }
      const ended = await serverDone
      const lines = served
        .replace(/^port \d+\n/, "")
        .split("\n")
        .filter((line) => line !== "")
      return {
        ended,
        lines,
        detail: `exit ${ended.code} signal ${ended.signal}\nstdout: ${JSON.stringify(served)}\nstderr: ${serverErr}`,
      }
    }
    if (check("net_tls_rsa_server: the server links", built.status === 0, String(built.stderr))) {
      const h1 = await serve("h1", 2, async (port) => {
        const s = await run(
          "openssl",
          ["s_client", "-connect", `127.0.0.1:${port}`, "-tls1_3", "-alpn", "http/1.1"],
          "Q\n"
        )
        check(
          "net_tls_rsa_server: openssl s_client -tls1_3 completes under the RSA certificate: TLSv1.3, an AEAD suite, peer signature RSA-PSS",
          /subject=CN ?= ?localhost/.test(s.out) &&
            /New, TLSv1\.3, Cipher is TLS_(AES_128_GCM_SHA256|AES_256_GCM_SHA384|CHACHA20_POLY1305_SHA256)/.test(
              s.out
            ) &&
            // OpenSSL 3.0 names the scheme `RSA-PSS`; 3.5 prints its IANA name.
            /Peer signature type: (RSA-PSS|rsa_pss_rsae_sha256)\n/.test(s.out) &&
            /Server public key is 2048 bit/.test(s.out),
          `exit ${s.code} signal ${s.signal}\n${s.out.slice(-2500)}`
        )
        const c = await run(
          "curl",
          [
            "-sS",
            "-k",
            "--max-time",
            "10",
            "--tlsv1.3",
            "--http1.1",
            `https://127.0.0.1:${port}/hello`,
            "-w",
            "%{http_version} %{http_code}\n",
          ],
          ""
        )
        check(
          "net_tls_rsa_server: curl --tlsv1.3 GETs the page over HTTP/1.1 under the RSA certificate",
          c.code === 0 && c.out === "hello\n1.1 200\n",
          `exit ${c.code} signal ${c.signal}\n${c.out.slice(-1500)}`
        )
      })
      check(
        "net_tls_rsa_server: the HTTP/1.1 server closes both connections and exits 0",
        h1.ended.code === 0 &&
          h1.lines.length === 2 &&
          h1.lines.every((line) => line === "closed: alpn http/1.1"),
        h1.detail
      )
      const h2 = await serve("h2", 1, async (port) => {
        const s = await run(
          "openssl",
          [
            "s_client",
            "-connect",
            `127.0.0.1:${port}`,
            "-tls1_3",
            "-alpn",
            "h2",
            "-sigalgs",
            "ecdsa_secp256r1_sha256",
          ],
          "Q\n"
        )
        check(
          "net_tls_rsa_server: an s_client offering only ecdsa_secp256r1_sha256 is refused with handshake_failure",
          s.code !== 0 && /alert handshake failure/.test(s.out) && /Cipher is \(NONE\)/.test(s.out),
          `exit ${s.code} signal ${s.signal}\n${s.out.slice(-2500)}`
        )
        const c = await run(
          "curl",
          [
            "-sS",
            "-k",
            "--max-time",
            "10",
            "--tlsv1.3",
            "--http2",
            `https://127.0.0.1:${port}/hello`,
            "-w",
            "%{http_version} %{http_code}\n",
          ],
          ""
        )
        check(
          "net_tls_rsa_server: curl --http2 --tlsv1.3 GETs the page over HTTP/2 under the RSA certificate",
          c.code === 0 && c.out === "hello\n2 200\n",
          `exit ${c.code} signal ${c.signal}\n${c.out.slice(-1500)}`
        )
      })
      check(
        "net_tls_rsa_server: the HTTP/2 server answers the one request and exits 0",
        h2.ended.code === 0 && h2.lines.length === 1 && h2.lines[0] === "answered 1",
        h2.detail
      )
      const quicHelp = spawnSync("openssl", ["s_client", "-help"], { encoding: "utf8" })
      if (!/^ *-quic\b/m.test(`${quicHelp.stdout ?? ""}${quicHelp.stderr ?? ""}`)) {
        const version = spawnSync("openssl", ["version"], { encoding: "utf8" })
        skip(
          `net_tls_rsa_server: ${String(version.stdout).trim()}: s_client has no -quic, so the HTTP/3 listener met no third-party QUIC client`
        )
      } else {
        const h3 = await serve("h3", 1, async (port) => {
          const s = await run(
            "openssl",
            ["s_client", "-quic", "-alpn", "h3", "-connect", `127.0.0.1:${port}`, "-servername", "localhost"],
            "Q\n"
          )
          check(
            "net_tls_rsa_server: openssl s_client -quic -alpn h3 completes the QUIC handshake under the RSA certificate: an AEAD suite, peer signature RSA-PSS",
            /subject=CN ?= ?localhost/.test(s.out) &&
              /New, (TLSv1\.3|QUICv1), Cipher is TLS_(AES_128_GCM_SHA256|AES_256_GCM_SHA384|CHACHA20_POLY1305_SHA256)/.test(
                s.out
              ) &&
              /Peer signature type: (RSA-PSS|rsa_pss_rsae_sha256)\n/.test(s.out) &&
              /Server public key is 2048 bit/.test(s.out) &&
              /ALPN protocol: h3/.test(s.out),
            `exit ${s.code} signal ${s.signal}\n${s.out.slice(-2500)}`
          )
        })
        check(
          "net_tls_rsa_server: the HTTP/3 listener opens the s_client -quic connection, closes it and exits 0",
          h3.ended.code === 0 && h3.lines.length === 1 && h3.lines[0] === "open 1",
          h3.detail
        )
      }
    }
  }

  // ---- record_size_limit (RFC 8449) against openssl s_client (WP39 G3) ------------
  //
  // `tests/link/net_tls_record_size_limit` reads the record lengths the server
  // writes under a client's limit; this asks a third-party client the same, when
  // its openssl can send the extension: s_client offers a limit of 512 with
  // `-record_size_limit`, prints every record header it reads under `-msg`, and
  // no protected record the server sends may carry more than 512 + 16 bytes
  // (the inner plaintext and the AEAD tag). OpenSSL has no such option up to at
  // least 3.0, so most hosts skip, and say why.
  if (picks("tlsRecordSizeLimit") && (!only || "net_tls_record_size_limit".includes(only))) {
    const help = spawnSync("openssl", ["s_client", "-help"], { encoding: "utf8" })
    const helpText = `${help.stdout ?? ""}${help.stderr ?? ""}`
    if (help.error !== undefined || !helpText.includes("-record_size_limit")) {
      const version = spawnSync("openssl", ["version"], { encoding: "utf8" })
      const which = help.error === undefined ? String(version.stdout).trim() : "no openssl on PATH"
      skip(
        `net_tls_record_size_limit: ${which}: s_client has no -record_size_limit, so the interop run did not happen`
      )
    } else {
      const rslDir = path.join(buildDir, "net-tls-rsl")
      fs.rmSync(rslDir, { recursive: true, force: true })
      fs.mkdirSync(rslDir, { recursive: true })
      const exe = path.join(rslDir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "net_tls_record_tcp", "main.ts"),
          "-o",
          rslDir + path.sep,
          "--link",
          exe,
          ...linkProfile("net_tls_record_tcp"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (check("net_tls_record_size_limit: the server links", built.status === 0, String(built.stderr))) {
        const server = spawn(exe, ["serve", "1"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] })
        const serverTimer = setTimeout(() => server.kill("SIGKILL"), 30000)
        const serverDone = new Promise((resolve) =>
          server.on("close", (code) => {
            clearTimeout(serverTimer)
            resolve(code)
          })
        )
        let served = ""
        const port = await new Promise((resolve) => {
          server.stdout.on("data", (chunk) => {
            served += chunk
            const m = /^port (\d+)\n/.exec(served)
            if (m !== null) {
              resolve(Number(m[1]))
            }
          })
          server.on("close", () => resolve(0))
        })
        // A line long enough that the echo must be cut into several records.
        const line = `${"x".repeat(2000)}\n`
        const got =
          port > 0
            ? await new Promise((resolve) => {
                const child = spawn(
                  "openssl",
                  [
                    "s_client",
                    "-connect",
                    `127.0.0.1:${port}`,
                    "-tls1_3",
                    "-servername",
                    "localhost",
                    "-msg",
                    "-record_size_limit",
                    "512",
                  ],
                  { stdio: ["pipe", "pipe", "pipe"] }
                )
                let all = ""
                let sent = false
                const timer = setTimeout(() => child.kill("SIGKILL"), 15000)
                const onData = (chunk) => {
                  all += chunk
                  if (!sent && all.includes("Verify return code")) {
                    sent = true
                    child.stdin.write(line)
                  }
                  // The echo, whole: s_client prints what it reads, one record at a
                  // time between the `-msg` lines, and never what it was given.
                  if (sent && (all.match(/x{8,}/g) ?? []).join("").length >= 2000) {
                    child.stdin.end()
                  }
                }
                child.stdout.on("data", onData)
                child.stderr.on("data", onData)
                child.on("close", (code) => {
                  clearTimeout(timer)
                  resolve({ code, all })
                })
              })
            : { code: null, all: "" }
        // `-msg` prints `<<< ... RecordHeader` and the five header bytes, in hex,
        // on the next line, for every record s_client reads.
        const lengths = [
          ...got.all.matchAll(/<<< [^\n]*RecordHeader[^\n]*\n\s*17 03 03 ([0-9a-f]{2}) ([0-9a-f]{2})/gi),
        ].map((m) => Number.parseInt(m[1] + m[2], 16))
        check(
          "net_tls_record_size_limit: openssl s_client -record_size_limit 512 completes, and no protected record it reads passes 512 + 16 bytes",
          got.code === 0 && lengths.length > 1 && lengths.every((n) => n <= 512 + 16),
          `exit ${got.code}, protected record lengths ${JSON.stringify(lengths)}\n${got.all.slice(-1500)}`
        )
        await serverDone
      }
    }
  }

  // ---- `nish/net/tls-tcp`'s client, against openssl s_server ----------------------
  //
  // What the loopback program in `tests/link/net_tls_client_tcp` cannot say:
  // that the Nish client completes a handshake with a TLS 1.3 server somebody
  // else wrote, under each suite and group, through a HelloRetryRequest, with
  // ALPN and SNI, and that it checks a P-256, a P-384 and an RSA-PSS
  // CertificateVerify from that server and the chain under it. A test CA is
  // made here at run time, with three leaves for `localhost` under it (and a
  // fourth that names it in its CN alone) and two intermediates under it, an
  // RSA one over an RSA leaf and a P-384 one over a P-256 leaf; the client
  // trusts the CA alone, through `SSL_CERT_FILE`. The
  // program in `connect` mode prints one line of what the handshake reached:
  // its state, then the suite, the group, whether it retried, the
  // CertificateVerify scheme and the protocol ALPN chose. In `exchange` mode
  // it runs `tlsConnect` and the blocking calls alone through data both ways,
  // a KeyUpdate of its own that asks for the server's, the server's KeyUpdate
  // asking for the client's (s_server's `K`, typed only once the client's
  // data under its new key has arrived) and the end of the server's stream:
  // `-rev`'s close_notify, read as 0, and the default mode's `q`, which closes
  // TCP without one, read as the failure it is. In `talk` mode it carries data
  // both ways and a close under each suite and group, and closes first once,
  // for s_server to report the client's close_notify. openssl is on CI's runners, so
  // a missing one is a failure here rather than a skip.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "net-tls-client")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const exe = path.join(dir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_tls_client_tcp", "main.ts"),
        "-o",
        dir + path.sep,
        "--link",
        exe,
        ...linkProfile("net_tls_client_tcp"),
      ],
      { cwd: root, encoding: "utf8" }
    )
    const openssl = "openssl"
    // The CA, its three leaves and its two intermediates with a leaf each, every
    // leaf for `localhost`, valid for a day, and a leaf whose CN alone says
    // `localhost`, with no subjectAltName.
    const pki = (args) => spawnSync(openssl, args, { cwd: dir, encoding: "utf8" })
    const made = () => {
      const ca = pki([
        "req",
        "-x509",
        "-newkey",
        "ec",
        "-pkeyopt",
        "ec_paramgen_curve:P-256",
        "-nodes",
        "-keyout",
        "ca.key",
        "-out",
        "ca.pem",
        "-subj",
        "/CN=nish test CA",
        "-days",
        "2",
        "-addext",
        "basicConstraints=critical,CA:TRUE",
        "-addext",
        "keyUsage=critical,keyCertSign",
      ])
      if (ca.status !== 0) {
        return `the CA: ${ca.stderr}`
      }
      fs.writeFileSync(
        path.join(dir, "leaf.ext"),
        "subjectAltName=DNS:localhost\nbasicConstraints=CA:FALSE\n"
      )
      fs.writeFileSync(path.join(dir, "cn.ext"), "basicConstraints=CA:FALSE\n")
      fs.writeFileSync(
        path.join(dir, "ca.ext"),
        "basicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign\n"
      )
      const p256 = ["ec", "-pkeyopt", "ec_paramgen_curve:P-256"]
      const p384 = ["ec", "-pkeyopt", "ec_paramgen_curve:P-384"]
      // Each is its name, its key, its issuer and its extensions, in issuing order.
      const leaves = [
        ["p256", p256, "ca", "leaf.ext"],
        ["p384", p384, "ca", "leaf.ext"],
        ["rsa", ["rsa:2048"], "ca", "leaf.ext"],
        ["rsaca", ["rsa:2048"], "ca", "ca.ext"],
        ["rsaleaf", ["rsa:2048"], "rsaca", "leaf.ext"],
        ["p384ca", p384, "ca", "ca.ext"],
        ["p384leaf", p256, "p384ca", "leaf.ext"],
        ["cnonly", p256, "ca", "cn.ext"],
      ]
      for (const [name, key, issuer, ext] of leaves) {
        const subject = ext === "ca.ext" ? `/CN=nish test ${name}` : "/CN=localhost"
        const csr = pki([
          "req",
          "-new",
          "-newkey",
          ...key,
          "-nodes",
          "-keyout",
          `${name}.key`,
          "-out",
          `${name}.csr`,
          "-subj",
          subject,
        ])
        const signed = pki([
          "x509",
          "-req",
          "-in",
          `${name}.csr`,
          "-CA",
          `${issuer}.pem`,
          "-CAkey",
          `${issuer}.key`,
          "-CAcreateserial",
          "-out",
          `${name}.pem`,
          "-days",
          "1",
          "-extfile",
          ext,
        ])
        if (csr.status !== 0 || signed.status !== 0) {
          return `the ${name} leaf: ${csr.stderr}${signed.stderr}`
        }
      }
      return ""
    }
    const madeErr = has(openssl) ? made() : "missing: openssl"
    if (
      check("net_tls_client_tcp: the client links", built.status === 0, String(built.stderr)) &&
      check("net_tls_client_tcp: openssl is on PATH and makes the test CA", madeErr === "", madeErr)
    ) {
      // One s_server for one connection, with `leaf` and its issuer as its chain
      // (the intermediate, for a leaf under one) and `server`'s flags, and the
      // client against it: its mode, the port, then `args`. Each of `steps` is
      // a pattern and a line: once the server's output so far matches the
      // pattern, the line goes to its stdin, in order. With `drain`, the server
      // is given until its own exit (`-naccept 1` ends it after the connection)
      // rather than killed once the client exits. The answer is the client's
      // exit status and output, how many steps fired and the server's output.
      const issuers = { rsaleaf: "rsaca", p384leaf: "p384ca" }
      const handshake = async (leaf, server, mode, args, steps = [], drain = false) => {
        const s = spawn(
          openssl,
          [
            "s_server",
            "-accept",
            "0",
            "-naccept",
            "1",
            "-cert",
            `${leaf}.pem`,
            "-key",
            `${leaf}.key`,
            "-cert_chain",
            `${issuers[leaf] ?? "ca"}.pem`,
            ...server,
          ],
          { cwd: dir, stdio: ["pipe", "pipe", "pipe"] }
        )
        const killer = setTimeout(() => s.kill("SIGKILL"), 30000)
        const ended = new Promise((resolve) => s.on("close", resolve))
        let out = ""
        let step = 0
        const port = await new Promise((resolve) => {
          s.stdout.on("data", (chunk) => {
            out += chunk
            while (step < steps.length && steps[step][0].test(out)) {
              s.stdin.write(steps[step][1])
              step++
            }
            const m = /ACCEPT \S*:(\d+)\n/.exec(out)
            if (m !== null) {
              resolve(Number(m[1]))
            }
          })
          s.on("close", () => resolve(0))
        })
        const client =
          port === 0
            ? { status: -1, stdout: "", stderr: `s_server did not listen: ${out}` }
            : await new Promise((resolve) => {
                const c = spawn(exe, [mode, String(port), ...args], {
                  cwd: dir,
                  env: { ...process.env, SSL_CERT_FILE: path.join(dir, "ca.pem") },
                  stdio: ["ignore", "pipe", "pipe"],
                })
                let stdout = ""
                let stderr = ""
                c.stdout.on("data", (chunk) => {
                  stdout += chunk
                })
                c.stderr.on("data", (chunk) => {
                  stderr += chunk
                })
                c.on("close", (status) => resolve({ status, stdout, stderr }))
              })
        if (!drain) {
          s.kill("SIGKILL")
        }
        await ended
        clearTimeout(killer)
        return { ...client, stepped: step, server: out }
      }
      // 4865, 4866 and 4867 are TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384 and
      // TLS_CHACHA20_POLY1305_SHA256; 29 is X25519 and 23 secp256r1; 1027, 1283 and
      // 2052 are ecdsa_secp256r1_sha256, ecdsa_secp384r1_sha384 and
      // rsa_pss_rsae_sha256. The SNI case has s_server answer `localhost` with
      // its second certificate, the P-384 leaf, and refuse any other name with
      // unrecognized_name (112): the scheme says the name was sent and matched.
      const sni = [
        "-tls1_3",
        "-servername",
        "localhost",
        "-servername_fatal",
        "-cert2",
        "p384.pem",
        "-key2",
        "p384.key",
      ]
      const boundCases = [
        [
          "TLS_AES_128_GCM_SHA256",
          "p256",
          ["-tls1_3", "-ciphersuites", "TLS_AES_128_GCM_SHA256"],
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1027 alpn -",
        ],
        [
          "TLS_AES_256_GCM_SHA384",
          "p256",
          ["-tls1_3", "-ciphersuites", "TLS_AES_256_GCM_SHA384"],
          "localhost",
          "-",
          "x25519",
          "open suite 4866 group 29 retried false scheme 1027 alpn -",
        ],
        [
          "TLS_CHACHA20_POLY1305_SHA256",
          "p256",
          ["-tls1_3", "-ciphersuites", "TLS_CHACHA20_POLY1305_SHA256"],
          "localhost",
          "-",
          "x25519",
          "open suite 4867 group 29 retried false scheme 1027 alpn -",
        ],
        [
          "a P-256 key share",
          "p256",
          ["-tls1_3", "-groups", "P-256"],
          "localhost",
          "-",
          "p256",
          "open suite 4865 group 23 retried false scheme 1027 alpn -",
        ],
        [
          "a HelloRetryRequest from X25519 to P-256",
          "p256",
          ["-tls1_3", "-groups", "P-256"],
          "localhost",
          "-",
          "both",
          "open suite 4865 group 23 retried true scheme 1027 alpn -",
        ],
        [
          "ALPN h2",
          "p256",
          ["-tls1_3", "-alpn", "h2"],
          "localhost",
          "http/1.1,h2",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1027 alpn h2",
        ],
        [
          "ALPN http/1.1",
          "p256",
          ["-tls1_3", "-alpn", "http/1.1"],
          "localhost",
          "h2,http/1.1",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1027 alpn http/1.1",
        ],
        [
          "no common ALPN protocol",
          "p256",
          ["-tls1_3", "-alpn", "http/1.1"],
          "localhost",
          "h2",
          "x25519",
          "failed 120 suite 0 group 29 retried false scheme 0 alpn -",
        ],
        [
          "SNI for localhost",
          "p256",
          sni,
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1283 alpn -",
        ],
        [
          "SNI for another name",
          "p256",
          sni,
          "other.test",
          "-",
          "x25519",
          "failed 112 suite 0 group 29 retried false scheme 0 alpn -",
        ],
        [
          "a P-384 leaf",
          "p384",
          ["-tls1_3"],
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1283 alpn -",
        ],
        [
          "an RSA-PSS leaf",
          "rsa",
          ["-tls1_3"],
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 2052 alpn -",
        ],
        [
          "an RSA-PSS leaf under an RSA intermediate",
          "rsaleaf",
          ["-tls1_3"],
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 2052 alpn -",
        ],
        [
          "a P-256 leaf under a P-384 intermediate",
          "p384leaf",
          ["-tls1_3"],
          "localhost",
          "-",
          "x25519",
          "open suite 4865 group 29 retried false scheme 1027 alpn -",
        ],
        // A name the leaf does not carry: the signature verified, the chain
        // refused with bad_certificate (42).
        [
          "a name the leaf does not carry",
          "p256",
          ["-tls1_3"],
          "other.test",
          "-",
          "x25519",
          "failed 42 suite 4865 group 29 retried false scheme 1027 alpn -",
        ],
        // A leaf whose CN is the name and that has no subjectAltName: the CN is
        // never read, so bad_certificate (42).
        [
          "the name in the CN alone",
          "cnonly",
          ["-tls1_3"],
          "localhost",
          "-",
          "x25519",
          "failed 42 suite 4865 group 29 retried false scheme 1027 alpn -",
        ],
        // A server that speaks only TLS 1.2 answers the TLS 1.3-only ClientHello
        // with protocol_version (70).
        [
          "TLS 1.2 only",
          "p256",
          ["-tls1_2"],
          "localhost",
          "-",
          "x25519",
          "failed 70 suite 0 group 29 retried false scheme 0 alpn -",
        ],
      ]
      for (const [what, leaf, server, name, alpn, groups, want] of boundCases) {
        const got = await handshake(leaf, server, "connect", [name, alpn, groups])
        check(
          `net_tls_client_tcp: openssl s_server, ${what}: the handshake ends as it should`,
          got.status === 0 && got.stdout === `${want}\n`,
          `exit ${got.status}\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}`
        )
      }
      // The client writes "ping", a KeyUpdate asking for the server's and
      // "after"; s_server prints each line it reads. The default mode echoes
      // nothing back, so `K` follows "after" and "pong" follows the KeyUpdate
      // it sent (`SSL_do_handshake -> 1`), and only a client that answered that
      // request is read past it: "bye" is what lets `q` through. Its one
      // KeyUpdate read stands for both, openssl folding the answer it owed into
      // the request. `-rev` answers each line reversed, under the KeyUpdate it
      // owed, and ends with close_notify on reading CLOSE. Every step has to
      // have fired: the last, on "bye", is s_server's own word that it read
      // the data sent under the client's answering key. Before any of it the
      // client waits out 300 ms of silence (the `fresh` one its whole first
      // readWait, which drives the handshake) and is refused a window past
      // its data; after closing, a read and a write each answer how it ended.
      const exchanges = [
        [
          "data, KeyUpdate both ways and a close with no close_notify",
          [],
          "connect",
          [
            [/after\n/, "K\n"],
            [/SSL_do_handshake -> 1\n/, "pong\n"],
            [/bye\n/, "q\n"],
          ],
          "pong",
          "bye",
          "open queued false idle -110 window -22 wrote 5 update 0 wrote 6 read pong server updates 1 wrote 4 end -104 closed -104 -32",
        ],
        [
          "a client from new, data, a KeyUpdate answered and close_notify",
          ["-rev"],
          "fresh",
          [],
          "retfa",
          "CLOSE",
          "open queued false idle -110 window -22 wrote 5 update 0 wrote 6 read retfa server updates 1 wrote 6 end 0 closed -32 -32",
        ],
      ]
      for (const [what, server, how, steps, reply, last, want] of exchanges) {
        const got = await handshake("p256", ["-tls1_3", ...server], "exchange", [how, reply, last], steps)
        check(
          `net_tls_client_tcp: openssl s_server, the blocking calls, ${what}`,
          got.status === 0 && got.stdout === `${want}\n` && got.stepped === steps.length,
          `exit ${got.status}, ${got.stepped} of ${steps.length} steps\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}`
        )
      }
      // Data both ways and a close under each suite and each group the client
      // offers. Against `-rev` the client writes "ping", reads "gnip" and
      // writes CLOSE, and the server's close_notify ends its stream as 0.
      // Against the default mode the server answers "ping" with "pong" and the
      // client closes first: s_server is let run to its own exit, and its DONE
      // is its read of the client's close_notify, where a TCP close with none
      // is an unexpected EOF and an ERROR, which fails the check even beside a
      // DONE. The X25519 case has the client offer X25519 alone. A row where
      // the client offers its default groups ends on X25519MLKEM768 (4588)
      // where this s_server has it and X25519 (29) where it does not: `hybrid`
      // is whether s_server, told to take X25519MLKEM768 alone, listens at all
      // (OpenSSL 3.0 refuses the flag and exits before it does), never what
      // either side prints about it.
      const hybrid =
        (
          await handshake("p256", ["-tls1_3", "-groups", "X25519MLKEM768"], "connect", [
            "localhost",
            "-",
            "-",
          ])
        ).status !== -1
      const dflt = hybrid ? 4588 : 29
      const rev = (...flags) => ["-tls1_3", "-rev", ...flags]
      const talks = [
        [
          "TLS_AES_128_GCM_SHA256",
          rev("-ciphersuites", "TLS_AES_128_GCM_SHA256"),
          "-",
          "gnip",
          "CLOSE",
          [],
          `open suite 4865 group ${dflt} wrote 5 read gnip end 0`,
        ],
        [
          "TLS_AES_256_GCM_SHA384",
          rev("-ciphersuites", "TLS_AES_256_GCM_SHA384"),
          "-",
          "gnip",
          "CLOSE",
          [],
          `open suite 4866 group ${dflt} wrote 5 read gnip end 0`,
        ],
        [
          "TLS_CHACHA20_POLY1305_SHA256",
          rev("-ciphersuites", "TLS_CHACHA20_POLY1305_SHA256"),
          "-",
          "gnip",
          "CLOSE",
          [],
          `open suite 4867 group ${dflt} wrote 5 read gnip end 0`,
        ],
        [
          "an X25519 share",
          rev("-groups", "X25519"),
          "x25519",
          "gnip",
          "CLOSE",
          [],
          "open suite 4865 group 29 wrote 5 read gnip end 0",
        ],
        [
          "a P-256 share",
          rev("-groups", "P-256"),
          "p256",
          "gnip",
          "CLOSE",
          [],
          "open suite 4865 group 23 wrote 5 read gnip end 0",
        ],
        [
          "the client's close_notify",
          ["-tls1_3"],
          "-",
          "pong",
          "-",
          [[/ping\n/, "pong\n"]],
          `open suite 4865 group ${dflt} wrote 5 read pong end -`,
        ],
      ]
      for (const [what, server, groups, reply, last, steps, want] of talks) {
        const clientCloses = last === "-"
        const got = await handshake("p256", server, "talk", [groups, reply, last], steps, clientCloses)
        const done = !clientCloses || (/^DONE$/m.test(got.server) && !/^ERROR$/m.test(got.server))
        check(
          `net_tls_client_tcp: openssl s_server, data and a close, ${what}`,
          got.status === 0 && got.stdout === `${want}\n` && got.stepped === steps.length && done,
          `exit ${got.status}, ${got.stepped} of ${steps.length} steps\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}\nserver: ${got.server}`
        )
      }
      // A server that asks for a certificate. s_server prints the one it was
      // given, and what it was signed with, once it has checked it against the
      // CA. 116 is certificate_required.
      const asks = (flag) => ["-tls1_3", "-CAfile", "ca.pem", "-verify_return_error", flag, "1"]
      const presents = [
        ["a required certificate", "-Verify", "p256.pem", "p256.key", "opened true read pong", true],
        ["a requested certificate", "-verify", "p256.pem", "p256.key", "opened true read pong", true],
        ["a chain longer than two records", "-Verify", "long.pem", "p256.key", "opened true read pong", true],
        ["none, when one is only requested", "-verify", "-", "-", "opened true read pong", false],
        ["none, when one is required", "-Verify", "-", "-", "opened true refused 116", false],
      ]
      // The leaf and its issuer over and over: past the two records
      // the client's output buffer holds, so sealing the Certificate is resumed.
      const pem = (name) => fs.readFileSync(path.join(dir, name), "utf8")
      const issuer = pem("ca.pem")
      const der = Buffer.from(issuer.replace(/-----[^-]+-----|\s/g, ""), "base64").length
      const copies = Math.ceil(45000 / der)
      fs.writeFileSync(path.join(dir, "long.pem"), pem("p256.pem") + issuer.repeat(copies))
      for (const [what, flag, cert, key, want, given] of presents) {
        const steps = [[/ping\n/, "pong\n"]]
        const got = await handshake("p384", asks(flag), "present", [cert, key], steps)
        const saw =
          /^Client certificate$/m.test(got.server) &&
          /^subject=CN ?= ?localhost$/m.test(got.server) &&
          /^Peer signature type: (ECDSA|ecdsa_secp256r1_sha256)$/m.test(got.server)
        check(
          `net_tls_client_tcp: openssl s_server -verify, the client presents ${what}`,
          got.status === 0 && got.stdout === `${want}\n` && saw === given,
          `exit ${got.status}\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}\nserver: ${got.server}`
        )
      }
      // Uploads through a window too small for one record, at both versions and
      // under both kinds of cipher: the socket takes part of a write, and the
      // rest is sent again from the client's own output and has to be the same
      // sealed bytes. The last two go straight to the server, which says
      // nothing until it has the whole body, so a client that waits for it to
      // speak first times out. In `all` its socket takes all that is sealed at
      // once; in `full` it reads nothing until the client can write no more,
      // and then `writeAll`'s first write finds no room and sends everything.
      // That one is TLS 1.2, where no session ticket comes to wake the client.
      for (const [version, ciphers, how, size] of [
        ["TLSv1.3", "TLS_AES_128_GCM_SHA256", "parts", 300000],
        ["TLSv1.3", "TLS_CHACHA20_POLY1305_SHA256", "parts", 300000],
        ["TLSv1.2", "ECDHE-ECDSA-AES128-GCM-SHA256", "parts", 300000],
        ["TLSv1.2", "ECDHE-ECDSA-CHACHA20-POLY1305", "parts", 300000],
        ["TLSv1.3", "TLS_AES_128_GCM_SHA256", "all", 300000],
        ["TLSv1.2", "ECDHE-ECDSA-AES128-GCM-SHA256", "full", 900000],
      ]) {
        const sent = patterned(size)
        let startReading = null
        const mayRead = new Promise((resolve) => {
          startReading = resolve
        })
        if (how !== "full") {
          startReading()
        }
        const server = tls.createServer({
          key: pem("p256.key"),
          cert: pem("p256.pem") + issuer,
          minVersion: version,
          maxVersion: version,
          ciphers,
        })
        let spoke = ""
        const read = new Promise((resolve) => {
          server.on("tlsClientError", (e) => resolve(e.message))
          server.on("secureConnection", (socket) => {
            spoke = `${socket.getProtocol()} ${socket.getCipher().name}`
            mayRead.then(() => digestReceived(socket, sent.length, () => socket.end())).then(resolve)
          })
        })
        await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
        const port = how === "parts" ? await narrowRelay(dir, server.address().port) : server.address().port
        const c = spawn(exe, ["upload", String(port), String(size), how], {
          cwd: dir,
          env: { ...process.env, SSL_CERT_FILE: path.join(dir, "ca.pem") },
          stdio: ["ignore", "pipe", "inherit"],
        })
        const timer = setTimeout(() => c.kill("SIGKILL"), 60000)
        let said = ""
        c.stdout.on("data", (chunk) => {
          said += chunk
          if (said === "full\n") {
            startReading()
          }
        })
        const status = await new Promise((resolve) => c.on("close", resolve))
        clearTimeout(timer)
        const got = await Promise.race([
          read,
          new Promise((resolve) => setTimeout(resolve, 5000, "no end").unref()),
        ])
        server.close()
        check(
          `net_tls_client_tcp: a ${size}-byte ${version} upload ${{ parts: "whose records the socket takes in parts", all: "to a server that waits for all of it", full: "that fills the socket before the server reads" }[how]} arrives unchanged, ${ciphers}`,
          status === 0 &&
            said === `${how === "full" ? "full\n" : ""}${how} true sent ${size} end -32\n` &&
            spoke === `${version} ${ciphers}` &&
            got === digestOf(sent),
          `exit ${status}\n${said}\n${spoke}\nread: ${got}\nwant: ${digestOf(sent)}`
        )
      }
      // OpenSSL's own default groups against the client's: where s_server has
      // X25519MLKEM768, the client's first ClientHello shares it and the
      // handshake ends on it with no HelloRetryRequest. A client whose default
      // went back to X25519 and P-256 ends on 29 here, so this fails.
      if (hybrid) {
        const want = "open suite 4865 group 4588 retried false scheme 1027 alpn -"
        const got = await handshake("p256", ["-tls1_3"], "connect", ["localhost", "-", "-"])
        check(
          "net_tls_client_tcp: openssl s_server, its default groups and the client's: X25519MLKEM768 in the first ClientHello",
          got.status === 0 && got.stdout === `${want}\n`,
          `exit ${got.status}\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}`
        )
      } else {
        skip(
          "net_tls_client_tcp: openssl s_server, its default groups and the client's: this OpenSSL has no X25519MLKEM768"
        )
      }
    }
  }

  // ---- `nish/net/tls-tcp`'s client, X25519MLKEM768 against Go's crypto/tls (PQ S4) ----
  //
  // No server in this repository speaks X25519MLKEM768, so a handshake on it
  // is proved against one somebody else wrote: `tests/interop/go-tls-mlkem`,
  // a crypto/tls server whose `CurvePreferences` is X25519MLKEM768 alone. It
  // is built as the crypto bench's Go twins are, with `GOTOOLCHAIN=local`, and
  // exits 0 only once one handshake completes. The client is
  // `tests/link/net_tls_client_tcp` in `connect` mode, built by the openssl
  // block above: with the default groups it shares X25519MLKEM768 in its first
  // ClientHello; with "retry" it offers X25519MLKEM768 and X25519 and shares
  // X25519, so the server's HelloRetryRequest moves it onto the hybrid group;
  // with "both" it offers X25519 and P-256 alone, and the server, finding no
  // group in common, refuses it with handshake_failure (40). Each case reads
  // both programs' exit statuses: the server's 0 is its own word that the
  // handshake completed, and the refused case's non-zero one that the
  // server takes nothing but the hybrid group. 4588 is 0x11EC. Without Go on
  // PATH this is a counted skip; CI's test job installs it.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "net-tls-client")
    const exe = path.join(dir, "app")
    const goDir = path.join(root, "tests", "interop", "go-tls-mlkem")
    const server = path.join(dir, "go-tls-mlkem")
    const goTool = "go"
    // crypto/tls speaks X25519MLKEM768 from Go 1.24, which go.mod names.
    const goVersion = has(goTool)
      ? /^go(\d+)\.(\d+)/.exec(
          String(spawnSync(goTool, ["env", "GOVERSION"], { encoding: "utf8" }).stdout).trim()
        )
      : null
    if (!has(goTool)) {
      skip("net_tls_client_tcp: Go crypto/tls, X25519MLKEM768: no `go` on PATH")
    } else if (goVersion === null || Number(goVersion[1]) * 1000 + Number(goVersion[2]) < 1024) {
      skip("net_tls_client_tcp: Go crypto/tls, X25519MLKEM768: the `go` on PATH is older than 1.24")
    } else {
      const goEnv = {
        ...process.env,
        GOTOOLCHAIN: "local",
        GOWORK: "off",
        GOFLAGS: "-mod=readonly -buildvcs=false",
      }
      // strict: `go build` builds the Go test server, not a Nish program
      const built = spawnSync(goTool, ["build", "-o", server, "."], {
        cwd: goDir,
        env: goEnv,
        encoding: "utf8",
      })
      if (
        check(
          "net_tls_client_tcp: the Go crypto/tls server builds",
          built.status === 0,
          String(built.stderr)
        ) &&
        check("net_tls_client_tcp: the client was linked for the Go server", fs.existsSync(exe), exe)
      ) {
        const goHandshake = async (groups) => {
          const ca = path.join(dir, `go-ca-${groups === "-" ? "default" : groups}.pem`)
          const s = spawn(server, [ca], { cwd: dir, stdio: ["ignore", "pipe", "pipe"] })
          const killer = setTimeout(() => s.kill("SIGKILL"), 30000)
          let out = ""
          let err = ""
          s.stderr.on("data", (chunk) => {
            err += chunk
          })
          const ended = new Promise((resolve) => s.on("close", (status) => resolve(status)))
          const port = await new Promise((resolve) => {
            s.stdout.on("data", (chunk) => {
              out += chunk
              const m = /^port (\d+)\n/.exec(out)
              if (m !== null) {
                resolve(Number(m[1]))
              }
            })
            s.on("close", () => resolve(0))
          })
          const client =
            port === 0
              ? { status: -1, stdout: "", stderr: `the Go server did not listen: ${err}` }
              : spawnSync(exe, ["connect", String(port), "localhost", "-", groups], {
                  cwd: dir,
                  env: { ...process.env, SSL_CERT_FILE: ca },
                  encoding: "utf8",
                  timeout: 30000,
                })
          const serverStatus = await ended
          clearTimeout(killer)
          return { ...client, serverStatus, serverErr: err }
        }
        const goCases = [
          [
            "the default groups share X25519MLKEM768 first",
            "-",
            0,
            "open suite 4865 group 4588 retried false scheme 1027 alpn -",
          ],
          [
            "an X25519 share retried onto X25519MLKEM768",
            "retry",
            0,
            "open suite 4865 group 4588 retried true scheme 1027 alpn -",
          ],
          [
            "a client that does not offer X25519MLKEM768 is refused",
            "both",
            1,
            "failed 40 suite 0 group 29 retried false scheme 0 alpn -",
          ],
        ]
        for (const [what, groups, serverWant, want] of goCases) {
          const got = await goHandshake(groups)
          check(
            `net_tls_client_tcp: Go crypto/tls, ${what}`,
            got.status === 0 && got.serverStatus === serverWant && got.stdout === `${want}\n`,
            `client exit ${got.status}, server exit ${got.serverStatus} (want ${serverWant})\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(`${want}\n`)}\nstderr: ${got.stderr}\nserver: ${got.serverErr}`
          )
        }
      }
    }
  }

  // ---- `nish/net/tls-tcp`'s server, X25519MLKEM768 for Go's crypto/tls (PQ S5) ----
  //
  // The server half of the block above: `tests/interop/go-tls-mlkem-client`, a
  // crypto/tls client built the same way (`GOTOOLCHAIN=local`), against the
  // `net_tls_tcp` block's server in `serve` mode. With "hybrid" the client
  // offers X25519MLKEM768 alone, so a server without the group refuses it and
  // the client exits 1; with "both" it shares X25519MLKEM768 and X25519 in one
  // ClientHello, and the server must take the hybrid group although an X25519
  // share is there. The client reads the group, whether a HelloRetryRequest came
  // first and the share's length from the server's plaintext ServerHello, sends
  // a line and exits 0 once it comes back: the check reads both programs' exit
  // statuses and that line, 4588 being 0x11EC and 1120 the ML-KEM ciphertext
  // and the X25519 key. Without Go 1.24 on PATH this is a counted skip.
  if (dealtHere("netTlsTcp")) {
    const dir = path.join(buildDir, "net-tls")
    const exe = path.join(dir, "app")
    const goDir = path.join(root, "tests", "interop", "go-tls-mlkem-client")
    const client = path.join(dir, "go-tls-mlkem-client")
    const goTool = "go"
    const goVersion = has(goTool)
      ? /^go(\d+)\.(\d+)/.exec(
          String(spawnSync(goTool, ["env", "GOVERSION"], { encoding: "utf8" }).stdout).trim()
        )
      : null
    if (!has(goTool)) {
      skip("net_tls_tcp: Go crypto/tls client, X25519MLKEM768: no `go` on PATH")
    } else if (goVersion === null || Number(goVersion[1]) * 1000 + Number(goVersion[2]) < 1024) {
      skip("net_tls_tcp: Go crypto/tls client, X25519MLKEM768: the `go` on PATH is older than 1.24")
    } else {
      const goEnv = {
        ...process.env,
        GOTOOLCHAIN: "local",
        GOWORK: "off",
        GOFLAGS: "-mod=readonly -buildvcs=false",
      }
      // strict: `go build` builds the Go test client, not a Nish program
      const built = spawnSync(goTool, ["build", "-o", client, "."], {
        cwd: goDir,
        env: goEnv,
        encoding: "utf8",
      })
      if (
        check("net_tls_tcp: the Go crypto/tls client builds", built.status === 0, String(built.stderr)) &&
        check("net_tls_tcp: the server was linked for the Go client", fs.existsSync(exe), exe)
      ) {
        const goCases = [
          ["hybrid", "a client offering X25519MLKEM768 alone handshakes on it"],
          ["both", "a client sharing X25519MLKEM768 and X25519 is answered on X25519MLKEM768"],
        ]
        const server = spawn(exe, ["serve", String(goCases.length)], {
          cwd: root,
          stdio: ["ignore", "pipe", "pipe"],
        })
        const killer = setTimeout(() => server.kill("SIGKILL"), 60000)
        let served = ""
        let serverErr = ""
        server.stderr.on("data", (chunk) => {
          serverErr += chunk
        })
        const ended = new Promise((resolve) => server.on("close", (status) => resolve(status)))
        const port = await new Promise((resolve) => {
          server.stdout.on("data", (chunk) => {
            served += chunk
            const m = /^port (\d+)\n/.exec(served)
            if (m !== null) {
              resolve(Number(m[1]))
            }
          })
          server.on("close", () => resolve(0))
        })
        const want = "open group 4588 retried false share 1120 echo ok\n"
        for (const [groups, what] of goCases) {
          const got =
            port === 0
              ? { status: -1, stdout: "", stderr: `the server did not listen: ${serverErr}` }
              : spawnSync(client, [String(port), groups], { cwd: dir, encoding: "utf8", timeout: 30000 })
          check(
            `net_tls_tcp: Go crypto/tls client, ${what}`,
            got.status === 0 && got.stdout === want,
            `client exit ${got.status}\nstdout: ${JSON.stringify(got.stdout)}\nwant:   ${JSON.stringify(want)}\nstderr: ${got.stderr}\nserver: ${served}${serverErr}`
          )
        }
        if (port === 0) {
          server.kill("SIGKILL")
        }
        const serverStatus = await ended
        clearTimeout(killer)
        check(
          "net_tls_tcp: the server serves both Go clients and exits 0",
          serverStatus === 0,
          `exit ${serverStatus}\n${served}${serverErr}`
        )
      }
    }
  }

  // ---- Every `std/` TLS client offers X25519MLKEM768 first (PQ S4) -------------------
  //
  // `nish/net/tls-tcp`, `nish/net/fetch` and `nish/net/postgres-carrier` each
  // build their own `TlsClientConfig`; a module that narrows its groups (as the
  // carrier did before this stage, to X25519 alone) drops the post-quantum
  // share without a word. `tests/link/net_tls_client_groups/probe.ts` (tcp,
  // fetch) and `probe-pg.ts` make one connection attempt through each to
  // a listener here, which answers the
  // carrier's SSLRequest with `S`, keeps the first TLS record and closes. The
  // check reads the bytes that record holds, not the source: the ClientHello's
  // supported_groups (10) must list 0x11EC first and its key_share (51) must
  // share 0x11EC first, 1216 bytes long. The probe exits 0 once its attempt
  // has ended, so a probe that sent nothing fails on the missing record.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "tls-client-groups")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    // Two programs: `nish/net/fetch` and `nish/net/postgres-carrier` cannot
    // share one (each reaches a module declaring `HttpRequest`).
    const exe = path.join(dir, "app")
    const pgExe = path.join(dir, "app-pg")
    const builds = [
      ["probe.ts", exe],
      ["probe-pg.ts", pgExe],
    ].map(([file, out]) =>
      spawnNish(
        [
          path.join(root, "tests", "link", "net_tls_client_groups", file),
          "-o",
          dir + path.sep,
          "--link",
          out,
          "--profile",
          "debug",
        ],
        { cwd: root, encoding: "utf8" }
      )
    )
    const built = builds.every((b) => b.status === 0)
    if (check("tls-client-groups: the probes build", built, builds.map((b) => String(b.stderr)).join("\n"))) {
      /** The groups of supported_groups and the first key_share entry of the ClientHello in `record`, or a reason it has none. */
      const helloGroups = (record) => {
        if (record.length < 9 || record[0] !== 22 || record[5] !== 1) {
          return { error: `not a ClientHello record: ${record.subarray(0, 9).toString("hex")}` }
        }
        let at = 5 + 4 + 2 + 32
        at += 1 + record[at]
        at += 2 + record.readUInt16BE(at)
        at += 1 + record[at]
        const end = at + 2 + record.readUInt16BE(at)
        at += 2
        const got = { groups: null, share: null, shareLength: -1 }
        while (at + 4 <= end && end <= record.length) {
          const type = record.readUInt16BE(at)
          const len = record.readUInt16BE(at + 2)
          const body = record.subarray(at + 4, at + 4 + len)
          if (type === 10) {
            got.groups = []
            for (let k = 2; k + 2 <= body.length; k += 2) {
              got.groups.push(body.readUInt16BE(k))
            }
          } else if (type === 51 && body.length >= 6) {
            got.share = body.readUInt16BE(2)
            got.shareLength = body.readUInt16BE(4)
          }
          at += 4 + len
        }
        return got
      }
      /** The first TLS record `mode`'s probe sends, after the SSLRequest for postgres. */
      const firstRecord = async (mode) => {
        let record = null
        const listener = net.createServer((sock) => {
          let buf = Buffer.alloc(0)
          let sslRequest = mode === "postgres"
          sock.on("error", doNothing)
          sock.on("data", (chunk) => {
            buf = Buffer.concat([buf, chunk])
            if (sslRequest && buf.length >= 8) {
              sslRequest = false
              buf = buf.subarray(8)
              sock.write("S")
            }
            if (!sslRequest && record === null && buf.length >= 5 && buf.length >= 5 + buf.readUInt16BE(3)) {
              record = buf.subarray(0, 5 + buf.readUInt16BE(3))
              sock.destroy()
            }
          })
        })
        await new Promise((resolve) => listener.listen(0, "127.0.0.1", resolve))
        const args = [String(listener.address().port)]
        const probe = spawn(mode === "postgres" ? pgExe : exe, mode === "postgres" ? args : [mode, ...args], {
          cwd: dir,
          env: { ...process.env, HTTPS_PROXY: "", ...snakeKeys({ httpsProxy: "" }) },
          stdio: "ignore",
        })
        const killer = setTimeout(() => probe.kill("SIGKILL"), 30000)
        const status = await new Promise((resolve) => probe.on("close", (code) => resolve(code)))
        clearTimeout(killer)
        await new Promise((resolve) => listener.close(resolve))
        return { status, record }
      }
      for (const mode of ["tcp", "fetch", "postgres"]) {
        const { status, record } = await firstRecord(mode)
        const got = record === null ? { error: "no TLS record arrived" } : helloGroups(record)
        check(
          `tls-client-groups: ${mode}'s ClientHello offers and shares X25519MLKEM768 first`,
          status === 0 &&
            got.error === undefined &&
            got.groups !== null &&
            got.groups[0] === 0x11ec &&
            got.share === 0x11ec &&
            got.shareLength === 1216,
          `probe exit ${status}, ${JSON.stringify(got)}`
        )
      }
    }
  }

  // ---- https fetches over HTTP/2 against Node's own server ------------------------------
  // `net_http_fetch_tls` holds the fetches to this library's HTTP/2 server; this holds
  // them to another implementation's. `node-h2.ts` fetches each path with one
  // `FetchSyncClient`, then with the async `fetch`, from a `http2.createSecureServer`
  // that has no HTTP/1.1 to fall back to, and prints what came back. Every answer names
  // the connection it came on, so the lines also say which fetches shared one.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "net-fetch-node-h2")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const exe = path.join(dir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_http_fetch_tls", "node-h2.ts"),
        "-o",
        dir + path.sep,
        "--link",
        exe,
        "--profile",
        "debug",
      ],
      { cwd: root, encoding: "utf8", timeout: 300000, killSignal: "SIGKILL" }
    )
    const openssl = (args) =>
      spawnSync("openssl", args, { cwd: dir, encoding: "utf8", timeout: 30000, killSignal: "SIGKILL" })
    const p256 = ["-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes"]
    fs.writeFileSync(path.join(dir, "leaf.ext"), "subjectAltName=DNS:localhost\nbasicConstraints=CA:FALSE\n")
    // A CA and a leaf it signs for `localhost`, valid for two days.
    const pki = [
      [
        ...["req", "-x509", ...p256, "-keyout", "ca.key", "-out", "ca.pem", "-subj", "/CN=nish test CA"],
        ...["-days", "2", "-addext", "basicConstraints=critical,CA:TRUE"],
        ...["-addext", "keyUsage=critical,keyCertSign"],
      ],
      ["req", "-new", ...p256, "-keyout", "leaf.key", "-out", "leaf.csr", "-subj", "/CN=localhost"],
      [
        ...["x509", "-req", "-in", "leaf.csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-set_serial", "2"],
        ...["-days", "2", "-extfile", "leaf.ext", "-out", "leaf.pem"],
      ],
    ].map(openssl)
    const ready = built.status === 0 && pki.every((r) => r.status === 0)
    if (
      check(
        "fetch-node-h2: the program builds and openssl makes its certificates",
        ready,
        [built, ...pki].map((r) => `${r.error?.message ?? ""}${r.stderr}`).join("\n")
      )
    ) {
      /** What `node-h2.ts` posts. */
      const posted = Buffer.from(Array.from({ length: 200000 }, (_, i) => i % 251))
      /** The ALPN choice of each connection, in the order they came. */
      const protocols = []
      const faults = []
      const sessions = []
      const server = http2.createSecureServer({
        key: fs.readFileSync(path.join(dir, "leaf.key")),
        cert: fs.readFileSync(path.join(dir, "leaf.pem")),
        allowHTTP1: false,
      })
      server.on("sessionError", (error) => faults.push(`session: ${error.message}`))
      server.on("session", (session) => {
        protocols.push(session.alpnProtocol)
        sessions.push(session)
        const from = `c${protocols.length}`
        session.on("stream", (stream, headers) => {
          stream.on("error", (error) => faults.push(`${headers[":path"]}: ${error.message}`))
          const head = { ":status": 200, "x-conn": from, "content-type": "text/plain" }
          const target = headers[":path"]
          if (target === "/get") {
            const { ":method": method, ":scheme": scheme, ":authority": authority } = headers
            stream.respond(head)
            stream.end(`${method} ${scheme} ${authority.replace(/\d+$/, "PORT")} ${headers["x-asked"]}`)
          } else if (target === "/post") {
            const chunks = []
            stream.on("data", (chunk) => chunks.push(chunk))
            stream.on("end", () => {
              const got = Buffer.concat(chunks)
              stream.respond(head)
              stream.end(
                `${headers["content-length"]} said, ${got.length} came, ${got.equals(posted) ? "the same" : "changed"}`
              )
            })
          } else if (target === "/stream") {
            // No content-length, and more than the 65535 bytes a client gives out by default.
            stream.respond(head)
            const chunk = Buffer.alloc(50000, "s")
            stream.write(chunk, () => stream.write(chunk, () => stream.end(chunk)))
          } else if (target === "/trailers") {
            stream.respond(head, { waitForTrailers: true })
            stream.on("wantTrailers", () => stream.sendTrailers({ "x-conn": "from the trailers" }))
            stream.end("before the trailers")
          } else if (target === "/moved") {
            stream.respond({ ":status": 302, location: "/landed" })
            stream.end("not here")
          } else {
            stream.respond(head)
            stream.end(`${target} for ${headers["x-asked"]}`)
          }
        })
      })
      /** Whether `start` called back within ten seconds. */
      const within = (start) =>
        new Promise((resolve) => {
          const late = setTimeout(() => resolve(false), 10000)
          start(() => {
            clearTimeout(late)
            resolve(true)
          })
        })
      server.on("error", (error) => faults.push(`server: ${error.message}`))
      const listening = await within((done) => server.listen(0, "localhost", done))
      if (!listening) {
        // One that listens after its deadline would keep this process alive.
        server.once("listening", () => server.close())
      }
      check("fetch-node-h2: the server listens within ten seconds", listening, JSON.stringify(faults))
      let out = ""
      let err = ""
      let status = null
      if (listening) {
        const child = spawn(exe, [String(server.address().port), path.join(dir, "ca.pem")], {
          cwd: dir,
          env: { ...process.env, HTTPS_PROXY: "", ...snakeKeys({ httpsProxy: "" }) },
          stdio: ["ignore", "pipe", "pipe"],
        })
        child.stdout.on("data", (chunk) => (out += chunk))
        child.stderr.on("data", (chunk) => (err += chunk))
        const killer = setTimeout(() => child.kill("SIGKILL"), 30000)
        status = await new Promise((resolve) => child.on("close", (code) => resolve(code)))
        clearTimeout(killer)
        // `close` waits for every open session, so it has a deadline of its own.
        const closed = await within((done) => server.close(done))
        check("fetch-node-h2: the server closes within ten seconds", closed)
        for (const session of closed ? [] : sessions) {
          session.destroy()
        }
      }
      /** The five lines of `who`, whose fetches came on the connections `on`. */
      const lines = (who, on) => [
        `${who} /get 200 c${on[0]} GET https localhost:PORT by nish`,
        `${who} /post 200 c${on[1]} 200000 said, 200000 came, the same`,
        `${who} /stream 200 c${on[2]} 150000 bytes`,
        `${who} /trailers 200 c${on[3]} before the trailers`,
        `${who} /moved 200 c${on[4]} /landed for by nish`,
      ]
      const got = out.trimEnd().split("\n")
      const said = `exit ${status}; ${JSON.stringify(faults)}\n${out}\n${err}`
      const sync = lines("sync", [1, 1, 1, 1, 1])
      check(
        "fetch-node-h2: FetchSyncClient's five fetches come over one HTTP/2 connection",
        status === 0 && JSON.stringify(got.slice(0, 5)) === JSON.stringify(sync),
        said
      )
      // Each async fetch has a connection of its own, and the one that is
      // redirected two: `/landed` is the seventh.
      const async = lines("async", [2, 3, 4, 5, 7])
      check(
        "fetch-node-h2: the async fetch answers the same, each on a connection of its own",
        status === 0 && JSON.stringify(got.slice(5)) === JSON.stringify(async),
        said
      )
      check(
        "fetch-node-h2: every connection chose h2 by ALPN, and Node reports no error",
        protocols.length === 7 && protocols.every((p) => p === "h2") && faults.length === 0,
        `${JSON.stringify(protocols)}; ${said}`
      )
    }
  }

  // ---- client certificates, both fetch clients ------------------------------------------
  // `HttpOptions.clientCertPemPath` against servers that ask: openssl s_server, which
  // requires one, or only requests it, and two origins of Node's, which say whose
  // certificate each request came with. `net_http_fetch_tls_client_cert` in `ask` mode
  // fetches each URL with one `FetchSyncClient`, then with the async `fetch`.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "net-fetch-client-cert")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const exe = path.join(dir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_http_fetch_tls_client_cert", "main.ts"),
        ...["-o", dir + path.sep, "--link", exe, "--profile", "debug"],
      ],
      { cwd: root, encoding: "utf8", timeout: 300000, killSignal: "SIGKILL" }
    )
    const openssl = (args) =>
      spawnSync("openssl", args, { cwd: dir, encoding: "utf8", timeout: 30000, killSignal: "SIGKILL" })
    const p256 = ["-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes"]
    fs.writeFileSync(path.join(dir, "leaf.ext"), "subjectAltName=DNS:localhost\nbasicConstraints=CA:FALSE\n")
    /** A certificate for `cn` that the CA signs, in `name`.pem and `name`.key. */
    const issue = (name, cn, serial) => [
      ["req", "-new", ...p256, "-keyout", `${name}.key`, "-out", `${name}.csr`, "-subj", `/CN=${cn}`],
      [
        ...["x509", "-req", "-in", `${name}.csr`, "-CA", "ca.pem", "-CAkey", "ca.key", "-set_serial", serial],
        ...["-days", "2", "-extfile", "leaf.ext", "-out", `${name}.pem`],
      ],
    ]
    const pki = [
      [
        ...["req", "-x509", ...p256, "-keyout", "ca.key", "-out", "ca.pem", "-subj", "/CN=nish test CA"],
        ...["-days", "2", "-addext", "basicConstraints=critical,CA:TRUE"],
        ...["-addext", "keyUsage=critical,keyCertSign"],
      ],
      ...issue("leaf", "localhost", "2"),
      ...issue("client", "nish client", "3"),
      ...issue("other", "nish other", "4"),
    ].map(openssl)
    const ready = built.status === 0 && pki.every((r) => r.status === 0)
    if (
      check(
        "fetch-client-cert: the program builds and openssl makes its certificates",
        ready,
        [built, ...pki].map((r) => `${r.error?.message ?? ""}${r.stderr}`).join("\n")
      )
    ) {
      /** What the program prints for `args`, and its exit status. */
      const run = (args) =>
        new Promise((resolve) => {
          const child = spawn(exe, args, {
            cwd: dir,
            env: { ...process.env, HTTPS_PROXY: "", ...snakeKeys({ httpsProxy: "" }) },
            stdio: ["ignore", "pipe", "pipe"],
          })
          let out = ""
          let err = ""
          child.stdout.on("data", (chunk) => (out += chunk))
          child.stderr.on("data", (chunk) => (err += chunk))
          const killer = setTimeout(() => child.kill("SIGKILL"), 30000)
          child.on("close", (status) => {
            clearTimeout(killer)
            resolve({ status, out, err })
          })
        })
      /** What `ask` prints for `urls`, presenting `cert` ("-" for none), and its exit status. */
      const ask = (cert, urls) => run(["ask", "ca.pem", cert, "client.key", ...urls])
      /** Runs `ask` against an s_server that answers every request with a page about its connection. */
      const askOpenssl = async (flag, cert) => {
        const server = spawn(
          "openssl",
          [
            ...["s_server", "-accept", "0", "-www", "-tls1_3", "-cert", "leaf.pem", "-key", "leaf.key"],
            ...["-CAfile", "ca.pem", "-verify_return_error", flag, "1"],
          ],
          { cwd: dir, stdio: ["pipe", "pipe", "pipe"] }
        )
        const killer = setTimeout(() => server.kill("SIGKILL"), 60000)
        const ended = new Promise((resolve) => server.on("close", resolve))
        let log = ""
        server.stderr.on("data", (chunk) => (log += chunk))
        const port = await new Promise((resolve) => {
          server.stdout.on("data", (chunk) => {
            log += chunk
            const m = /ACCEPT \S*:(\d+)\n/.exec(log)
            if (m !== null) {
              resolve(Number(m[1]))
            }
          })
          server.on("close", () => resolve(0))
        })
        const got =
          port === 0 ? { status: -1, out: "", err: "" } : await ask(cert, [`https://localhost:${port}/`])
        server.kill("SIGKILL")
        await ended
        clearTimeout(killer)
        return { ...got, said: `exit ${got.status}\n${got.out}\n${got.err}\nserver: ${log}` }
      }
      const count = (text, pattern) => [...text.matchAll(pattern)].length
      const required = await askOpenssl("-Verify", "client.pem")
      check(
        "fetch-client-cert: openssl s_server -Verify takes the certificate from fetchSync's client and from fetch",
        required.status === 0 &&
          /^sync 200 /m.test(required.out) &&
          /^async 200 /m.test(required.out) &&
          count(required.out, /^Client certificate$/gm) === 2 &&
          count(required.out, /^\s*Subject: CN ?= ?nish client$/gm) === 2,
        required.said
      )
      const refused = await askOpenssl("-Verify", "-")
      check(
        "fetch-client-cert: openssl s_server -Verify refuses both clients with no certificate configured",
        refused.status === 0 && refused.out === "sync tls\nasync tls\n",
        refused.said
      )
      const optional = await askOpenssl("-verify", "-")
      check(
        "fetch-client-cert: openssl s_server -verify answers both clients with no certificate configured",
        optional.status === 0 &&
          /^sync 200 /m.test(optional.out) &&
          /^async 200 /m.test(optional.out) &&
          count(optional.out, /^no client certificate available$/gm) === 2,
        optional.said
      )

      const faults = []
      const origin = (name) => {
        const server = https.createServer(
          {
            key: fs.readFileSync(path.join(dir, "leaf.key")),
            cert: fs.readFileSync(path.join(dir, "leaf.pem")),
            ca: fs.readFileSync(path.join(dir, "ca.pem")),
            requestCert: true,
            rejectUnauthorized: false,
            minVersion: "TLSv1.3",
          },
          (req, res) => {
            const to = { "/away": `${origins[1].at}/who`, "/near": "/who" }[req.url]
            if (to !== undefined) {
              res.writeHead(302, { location: to, "content-length": 0 })
              res.end()
              return
            }
            const who = req.socket.getPeerCertificate().subject?.CN ?? "nobody"
            res.end(`${name} ${who} ${req.socket.authorized}`)
          }
        )
        server.on("error", (error) => faults.push(`${name}: ${error.message}`))
        server.on("tlsClientError", (error) => faults.push(`${name}: ${error.message}`))
        return { server, at: "" }
      }
      const origins = [origin("first"), origin("second")]
      /** Whether `start` called back within ten seconds. */
      const within = (start) =>
        new Promise((resolve) => {
          const late = setTimeout(() => resolve(false), 10000)
          start(() => {
            clearTimeout(late)
            resolve(true)
          })
        })
      let listening = true
      for (const o of origins) {
        const up = await within((done) => o.server.listen(0, "localhost", done))
        if (up) {
          o.at = `https://localhost:${o.server.address().port}`
        } else {
          // One that listens after its deadline would keep this process alive.
          o.server.once("listening", () => o.server.close())
          listening = false
        }
      }
      check("fetch-client-cert: the servers listen within ten seconds", listening, JSON.stringify(faults))
      if (listening) {
        const [first, second] = origins
        const got = await ask("client.pem", [
          `${first.at}/who`,
          `${first.at}/near`,
          `${first.at}/away`,
          `${second.at}/who`,
          `${first.at}/away`,
        ])
        const want = ["sync", "async"].flatMap((how) => [
          `${how} 200 first nish client true`,
          `${how} 200 first nish client true`,
          `${how} 200 second nobody false`,
          `${how} 200 second nish client true`,
          `${how} 200 second nobody false`,
        ])
        check(
          "fetch-client-cert: Node sees the certificate on every hop but one a redirect took to another origin",
          got.status === 0 && got.out === `${want.join("\n")}\n` && faults.length === 0,
          `exit ${got.status}; ${JSON.stringify(faults)}\n${got.out}\n${got.err}`
        )
      }
      for (const o of origins) {
        if (o.at !== "") {
          o.server.closeAllConnections()
          check(
            "fetch-client-cert: a server closes within ten seconds",
            await within((done) => o.server.close(done))
          )
        }
      }

      // Fetches with one `FetchPool` share an HTTP/2 connection only when they
      // present the same pair. Each of two h2 origins answers with the number of
      // the connection a request came on and whose certificate came with it.
      const h2Faults = []
      /** The pair `/swap` replaces while the pool holds a connection made with it. */
      const install = (from) => {
        for (const ext of ["pem", "key"]) {
          fs.copyFileSync(path.join(dir, `${from}.${ext}`), path.join(dir, `own.${ext}`))
        }
      }
      install("client")
      // `/held/turn` and `/held/again` go unanswered until `/release`, which
      // redirects the one to `/who` and refuses the other unprocessed, so it is
      // sent again. `/replace` answers once one is held.
      let held = null
      let whenHeld = null
      const replace = (answer) => {
        whenHeld = null
        install("other")
        answer()
      }
      const h2Origin = (name) => {
        const sessions = []
        const server = http2.createSecureServer({
          key: fs.readFileSync(path.join(dir, "leaf.key")),
          cert: fs.readFileSync(path.join(dir, "leaf.pem")),
          ca: fs.readFileSync(path.join(dir, "ca.pem")),
          requestCert: true,
          rejectUnauthorized: false,
          minVersion: "TLSv1.3",
        })
        const fault = (error) => h2Faults.push(`${name}: ${error.message}`)
        server.on("error", fault)
        server.on("tlsClientError", fault)
        server.on("sessionError", fault)
        server.on("session", (session) => sessions.push(session))
        server.on("stream", (stream, headers) => {
          stream.on("error", fault)
          if (headers[":path"] === "/away") {
            stream.respond({ ":status": 302, location: `${h2Origins[1].at}/who` }, { endStream: true })
            return
          }
          if (headers[":path"] === "/swap") {
            install("other")
          }
          const answer = () => {
            const { socket } = stream.session
            const who = socket.getPeerCertificate().subject?.CN ?? "nobody"
            stream.respond({ ":status": 200 })
            stream.end(`${name} ${sessions.indexOf(stream.session) + 1} ${who} ${socket.authorized}`)
          }
          if (headers[":path"].startsWith("/held/") && held === null) {
            held = { stream, turn: headers[":path"] === "/held/turn" }
            whenHeld?.()
            return
          }
          if (headers[":path"] === "/replace") {
            if (held === null) {
              whenHeld = () => replace(answer)
            } else {
              replace(answer)
            }
            return
          }
          answer()
          if (headers[":path"] === "/release") {
            if (held?.turn) {
              held.stream.respond({ ":status": 302, location: "/who" }, { endStream: true })
            } else if (held !== null) {
              held.stream.off("error", fault).on("error", () => {
                // Node reports this refusal as the stream's own error.
              })
              held.stream.close(http2.constants.NGHTTP2_REFUSED_STREAM)
            }
          }
        })
        return { server, sessions, at: "" }
      }
      const h2Origins = [h2Origin("first"), h2Origin("second")]
      let h2Listening = true
      for (const o of h2Origins) {
        if (await within((done) => o.server.listen(0, "localhost", done))) {
          o.at = `https://localhost:${o.server.address().port}`
        } else {
          o.server.once("listening", () => o.server.close())
          h2Listening = false
        }
      }
      check(
        "fetch-client-cert: the HTTP/2 servers listen within ten seconds",
        h2Listening,
        JSON.stringify(h2Faults)
      )
      if (h2Listening) {
        const [first, second] = h2Origins.map((o) => o.at)
        const pooled = async (name, steps) => {
          const got = await run(["pool", "ca.pem", ...steps.flatMap(([cert, key, url]) => [cert, key, url])])
          const want = steps.flatMap(([, , , line]) => (line === undefined ? [] : [`${line}\n`])).join("")
          check(
            `fetch-client-cert: ${name}`,
            got.status === 0 && got.out === want && h2Faults.length === 0,
            `exit ${got.status}; ${JSON.stringify(h2Faults)}\ngot:\n${got.out}want:\n${want}${got.err}`
          )
          for (const o of h2Origins) {
            o.sessions.length = 0
          }
        }
        const pair = ["client.pem", "client.key"]
        const other = ["other.pem", "other.key"]
        const none = ["-", "-"]
        await pooled("fetches with one pool share a connection only when they present the same pair", [
          [...pair, `${first}/who`, "200 first 1 nish client true"],
          [...pair, `${first}/who`, "200 first 1 nish client true"],
          [...other, `${first}/who`, "200 first 2 nish other true"],
          [...none, `${first}/who`, "200 first 3 nobody false"],
          [...pair, `${first}/who`, "200 first 1 nish client true"],
        ])
        await pooled("a pair with one file changed or missing is not given the connection of the whole one", [
          [...pair, `${first}/who`, "200 first 1 nish client true"],
          ["client.pem", "other.key", `${first}/who`, "client certificate"],
          ["other.pem", "client.key", `${first}/who`, "client certificate"],
          ["client.pem", "-", `${first}/who`, "client certificate"],
          ["-", "client.key", `${first}/who`, "client certificate"],
          [...pair, `${first}/who`, "200 first 1 nish client true"],
        ])
        await pooled(
          "a pooled fetch redirected to another origin shares only a connection with no certificate",
          [
            [...pair, `${second}/who`, "200 second 1 nish client true"],
            [...pair, `${first}/away`, "200 second 2 nobody false"],
            [...none, `${second}/who`, "200 second 2 nobody false"],
            [...pair, `${second}/who`, "200 second 1 nish client true"],
          ]
        )
        const own = ["own.pem", "own.key"]
        await pooled(
          "a pair replaced under the same names is presented once the pool is closed, not before",
          [
            [...own, `${first}/swap`, "200 first 1 nish client true"],
            [...own, `${first}/who`, "200 first 1 nish client true"],
            [...none, "close"],
            [...own, `${first}/who`, "200 first 2 nish other true"],
          ]
        )
        // The held fetch opens connection 1 with the old pair. The two around the
        // close come with no pair, on connections of their own. Let go, the held
        // one opens the fourth, which the pool shares with the fetch after it.
        for (const [route, name] of [
          [
            "/held/turn",
            "a fetch in flight as its pair is replaced and its pool closed is redirected onto a connection with the new pair",
          ],
          ["/held/again", "and one the server refused is sent again on a connection with the new pair"],
        ]) {
          install("client")
          held = null
          const urls = [route, "/replace", "/release", "/who"].map((to) => `${first}${to}`)
          const got = await run(["flight", "ca.pem", ...own, ...urls])
          const rows = got.out.trim().split("\n")
          const [around = "", ...pooledRows] = rows
          const late = "200 first 4 nish other true"
          check(
            `fetch-client-cert: ${name}`,
            got.status === 0 &&
              around.split("nobody false").length === 3 &&
              pooledRows.join("|") === `${late}|${late}` &&
              h2Faults.length === 0,
            `exit ${got.status}; ${JSON.stringify(h2Faults)}\n${got.out}${got.err}`
          )
          h2Origins[0].sessions.length = 0
        }
      }
      for (const o of h2Origins) {
        if (o.at !== "") {
          for (const session of o.sessions) {
            session.destroy()
          }
          check(
            "fetch-client-cert: an HTTP/2 server closes within ten seconds",
            await within((done) => o.server.close(done))
          )
        }
      }
    }
  }

  // ---- `HttpOptions.minTlsVersion` against OpenSSL and Node (WP75) -----------------------
  // `net_http_fetch_tls12` holds the fetches to scripted TLS 1.2 servers; this holds
  // them to two other implementations. In `ask` mode it fetches each URL with one
  // `FetchSyncClient`, then with the async `fetch`. `openssl s_server -www` answers
  // with a page that names the version and suite of the connection it came on.
  if (dealtHere("tlsClient")) {
    const dir = path.join(buildDir, "net-fetch-tls12")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const exe = path.join(dir, "app")
    const built = spawnNish(
      [
        path.join(root, "tests", "link", "net_http_fetch_tls12", "main.ts"),
        ...["-o", dir + path.sep, "--link", exe, "--profile", "debug"],
      ],
      { cwd: root, encoding: "utf8", timeout: 300000, killSignal: "SIGKILL" }
    )
    const openssl = (args) =>
      spawnSync("openssl", args, { cwd: dir, encoding: "utf8", timeout: 30000, killSignal: "SIGKILL" })
    const p256 = ["-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes"]
    fs.writeFileSync(path.join(dir, "leaf.ext"), "subjectAltName=DNS:localhost\nbasicConstraints=CA:FALSE\n")
    // s_server has no flag that turns the extended master secret off; its configuration file does.
    fs.writeFileSync(
      path.join(dir, "no-ems.cnf"),
      "openssl_conf = init\n[init]\nssl_conf = ssl\n[ssl]\nsystem_default = all\n[all]\nOptions = -ExtendedMasterSecret\n"
    )
    /** A certificate for `localhost` that the CA signs, with a key made by `key`, in `name`.pem and `name`.key. */
    const issue = (name, key, serial) => [
      ["req", "-new", ...key, "-keyout", `${name}.key`, "-out", `${name}.csr`, "-subj", "/CN=localhost"],
      [
        ...["x509", "-req", "-in", `${name}.csr`, "-CA", "ca.pem", "-CAkey", "ca.key", "-set_serial", serial],
        ...["-days", "2", "-extfile", "leaf.ext", "-out", `${name}.pem`],
      ],
    ]
    const pki = [
      [
        ...["req", "-x509", ...p256, "-keyout", "ca.key", "-out", "ca.pem", "-subj", "/CN=nish test CA"],
        ...["-days", "2", "-addext", "basicConstraints=critical,CA:TRUE"],
        ...["-addext", "keyUsage=critical,keyCertSign"],
      ],
      ...issue("ecdsa", p256, "2"),
      ...issue("rsa", ["-newkey", "rsa:2048", "-nodes"], "3"),
    ].map(openssl)
    const ready = built.status === 0 && pki.every((r) => r.status === 0)
    if (
      check(
        "fetch-tls12: the program builds and openssl makes its certificates",
        ready,
        [built, ...pki].map((r) => `${r.error?.message ?? ""}${r.stderr}`).join("\n")
      )
    ) {
      /** What `ask` prints for `urls` with `minTlsVersion` set to `version`, and its exit status. */
      const ask = (version, urls) =>
        new Promise((resolve) => {
          const child = spawn(exe, ["ask", "ca.pem", version, ...urls], {
            cwd: dir,
            env: { ...process.env, HTTPS_PROXY: "", ...snakeKeys({ httpsProxy: "" }) },
            stdio: ["ignore", "pipe", "pipe"],
          })
          let out = ""
          let err = ""
          child.stdout.on("data", (chunk) => (out += chunk))
          child.stderr.on("data", (chunk) => (err += chunk))
          const killer = setTimeout(() => child.kill("SIGKILL"), 30000)
          child.on("close", (status) => {
            clearTimeout(killer)
            resolve({ status, out, err })
          })
        })
      /** What `ask` prints for each of `versions` against one s_server holding `leaf` and started with `flags` and `env`. */
      const askOpenssl = async (leaf, flags, versions, env = {}) => {
        const server = spawn(
          "openssl",
          ["s_server", "-accept", "0", "-www", "-cert", `${leaf}.pem`, "-key", `${leaf}.key`, ...flags],
          { cwd: dir, env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"] }
        )
        const killer = setTimeout(() => server.kill("SIGKILL"), 60000)
        const ended = new Promise((resolve) => server.on("close", resolve))
        let log = ""
        server.stderr.on("data", (chunk) => (log += chunk))
        const port = await new Promise((resolve) => {
          server.stdout.on("data", (chunk) => {
            log += chunk
            const m = /ACCEPT \S*:(\d+)\n/.exec(log)
            if (m !== null) {
              resolve(Number(m[1]))
            }
          })
          server.on("close", () => resolve(0))
        })
        const answers = []
        for (const version of versions) {
          answers.push(
            port === 0 ? { status: -1, out: "", err: "" } : await ask(version, [`https://localhost:${port}/`])
          )
        }
        server.kill("SIGKILL")
        await ended
        clearTimeout(killer)
        const said = answers.map((a) => `exit ${a.status}\n${a.out}\n${a.err}`).join("\n")
        return { answers, said: `${said}\nserver: ${log}` }
      }
      /** Whether both clients got a page that says it came over `version` with `suite`. */
      const served = (got, version, suite) =>
        got.status === 0 &&
        /^sync 200 /m.test(got.out) &&
        /^async 200 /m.test(got.out) &&
        [...got.out.matchAll(/^New, (\S+), Cipher is (\S+)$/gm)].map((m) => `${m[1]} ${m[2]}`).join() ===
          `${version} ${suite},${version} ${suite}`
      const refused = (got) => got.status === 0 && got.out === "sync tls\nasync tls\n"
      const suites = ["ecdsa", "rsa"].flatMap((leaf) =>
        ["AES128-GCM-SHA256", "AES256-GCM-SHA384", "CHACHA20-POLY1305"].map((aead) => ({
          leaf,
          suite: `ECDHE-${leaf.toUpperCase()}-${aead}`,
        }))
      )
      // Each case has a server and a client of its own, so they run side by side.
      await Promise.all([
        ...suites.map(async ({ leaf, suite }) => {
          const got = await askOpenssl(leaf, ["-tls1_2", "-cipher", suite], ["1.2", "1.3"])
          check(
            `fetch-tls12: ${suite} from openssl s_server -tls1_2 answers fetchSync's client and fetch`,
            served(got.answers[0], "TLSv1.2", suite),
            got.said
          )
          check(
            `fetch-tls12: ${suite} from openssl s_server -tls1_2 is refused with minTlsVersion at its default`,
            refused(got.answers[1]),
            got.said
          )
        }),
        ...[
          { what: "a P-256 key exchange", leaf: "ecdsa", flags: ["-groups", "P-256"] },
          { what: "an RSA PKCS#1 v1.5 signature", leaf: "rsa", flags: ["-sigalgs", "RSA+SHA256"] },
          { what: "an RSA-PSS SHA-384 signature", leaf: "rsa", flags: ["-sigalgs", "rsa_pss_rsae_sha384"] },
          { what: "an RSA-PSS SHA-512 signature", leaf: "rsa", flags: ["-sigalgs", "rsa_pss_rsae_sha512"] },
        ].map(async ({ what, leaf, flags }) => {
          const suite = `ECDHE-${leaf.toUpperCase()}-AES128-GCM-SHA256`
          const got = await askOpenssl(leaf, ["-tls1_2", "-cipher", suite, ...flags], ["1.2"])
          check(
            `fetch-tls12: ${what} from openssl s_server -tls1_2 is taken`,
            served(got.answers[0], "TLSv1.2", suite),
            got.said
          )
        }),
        // A client with no TLS 1.2 at all refuses these four as well: they say
        // something only beside the cases above, which it fails.
        ...[
          { what: "CBC suites only", leaf: "ecdsa", flags: ["-cipher", "ECDHE-ECDSA-AES128-SHA256"] },
          { what: "RSA key exchange only", leaf: "rsa", flags: ["-cipher", "AES128-GCM-SHA256"] },
          { what: "P-384 only", leaf: "ecdsa", flags: ["-groups", "P-384"] },
          {
            what: "no extended master secret",
            leaf: "ecdsa",
            flags: [],
            env: { OPENSSL_CONF: "no-ems.cnf" },
          },
        ].map(async ({ what, leaf, flags, env }) => {
          const got = await askOpenssl(leaf, ["-tls1_2", ...flags], ["1.2"], env)
          check(
            `fetch-tls12: openssl s_server -tls1_2 with ${what} is refused`,
            refused(got.answers[0]),
            got.said
          )
        }),
        // Client certificates are for TLS 1.3 only: a TLS 1.2 server is told there is none.
        askOpenssl(
          "ecdsa",
          ["-tls1_2", "-CAfile", "ca.pem", "-verify", "1"],
          ["1.2+ecdsa.pem+ecdsa.key"]
        ).then(({ answers: [got], said }) =>
          check(
            "fetch-tls12: openssl s_server -tls1_2 -verify is sent no client certificate, though one is configured",
            got.status === 0 &&
              /^sync 200 /m.test(got.out) &&
              /^async 200 /m.test(got.out) &&
              [...got.out.matchAll(/^no client certificate available$/gm)].length === 2,
            said
          )
        ),
        askOpenssl(
          "ecdsa",
          ["-tls1_2", "-CAfile", "ca.pem", "-Verify", "1"],
          ["1.2+ecdsa.pem+ecdsa.key"]
        ).then(({ answers: [got], said }) =>
          check(
            "fetch-tls12: openssl s_server -tls1_2 -Verify, which requires one, refuses both clients",
            refused(got),
            said
          )
        ),
        askOpenssl("ecdsa", ["-ciphersuites", "TLS_AES_128_GCM_SHA256"], ["1.2", "1.3"]).then((got) =>
          check(
            "fetch-tls12: openssl s_server with both versions is spoken to over TLS 1.3 whatever minTlsVersion says",
            got.answers.every((a) => served(a, "TLSv1.3", "TLS_AES_128_GCM_SHA256")),
            got.said
          )
        ),
      ])

      // Node's own HTTP/2 server, held to TLS 1.2: HTTP/2 over TLS 1.2 (RFC 9113
      // Section 9.2), and each client keeps its one connection for the second fetch.
      const faults = []
      const sessions = new Set()
      const server = http2.createSecureServer({
        key: fs.readFileSync(path.join(dir, "ecdsa.key")),
        cert: fs.readFileSync(path.join(dir, "ecdsa.pem")),
        maxVersion: "TLSv1.2",
      })
      let opened = 0
      server.on("session", (session) => {
        session.nth = opened++
        sessions.add(session)
        session.on("close", () => sessions.delete(session))
        session.on("error", (error) => faults.push(error.message))
      })
      server.on("sessionError", (error) => faults.push(error.message))
      server.on("stream", (stream) => {
        stream.respond({ ":status": 200 })
        stream.end(`${stream.session.socket.getProtocol()} h2 ${stream.session.nth}`)
      })
      // A listen or a close that never calls back fails its check instead of holding the suite.
      const within = (start) =>
        new Promise((resolve) => {
          const late = setTimeout(() => resolve(false), 10000)
          start(() => {
            clearTimeout(late)
            resolve(true)
          })
        })
      const listening = await within((done) => server.listen(0, "localhost", done))
      if (!listening) {
        // One that listens after its deadline would keep this process alive.
        server.once("listening", () => server.close())
      }
      check("fetch-tls12: Node's HTTP/2 server listens within ten seconds", listening, JSON.stringify(faults))
      if (listening) {
        const url = `https://localhost:${server.address().port}/`
        const shared = await ask("1.2", [url, url])
        check(
          "fetch-tls12: Node's HTTP/2 server at TLS 1.2 answers both clients, each on one connection",
          shared.status === 0 &&
            shared.out ===
              ["sync", "sync", "async", "async"]
                .map((how) => `${how} 200 TLSv1.2 h2 ${how === "sync" ? 0 : 1}\n`)
                .join("") &&
            faults.length === 0,
          `exit ${shared.status}; ${JSON.stringify(faults)}\n${shared.out}\n${shared.err}`
        )
        for (const session of sessions) {
          session.destroy()
        }
        const closed = await within((done) => server.close(done))
        check("fetch-tls12: Node's HTTP/2 server closes within ten seconds", closed)
      }
    }
  }

  // ---- A guarded local length proves a net-call window (WP88 S1) ------------------------
  // A guard refusing `len > buf.length - off` leaves `off + len <= buf.length`,
  // and `provesWindow` (src/analysis/bounds.ts) reads it for `netRead(fd, buf, off, len)`:
  // under --deny-panics the guarded read compiles. The same read refuses with the
  // guard taken out or missing `off < 0`, and with a store to the length, to the
  // offset or to the buffer, or a call that may grow or shrink the buffer,
  // between the guard and the read, since each of those drops the fact. `net_window_guarded_len` is the golden.
  if (picks("netWindowBounds") && (!only || "net_window_ bounds".includes(only))) {
    const windowRead = (name, test, between, low = "off < 0 || ") => {
      const src = path.join(buildDir, `net_window_${name}.ts`)
      fs.writeFileSync(
        src,
        [
          "const touch = (b: u8[]): void => {",
          "  b.push(1);",
          "};",
          "const read = (fd: i32, src: u8[], other: u8[], at: i32, want: i32): i32 => {",
          "  let buf = src;",
          "  let off = at;",
          "  let len = want;",
          `  if (${low}off > buf.length || len < 0${test}) {`,
          "    return -1;",
          "  }",
          `  ${between}`,
          "  return netRead(fd, buf, off, len);",
          "};",
          "export const main = (): i32 => {",
          "  const b: u8[] = [1, 2, 3];",
          "  touch(b);",
          "  console.log(read(-1, b, b, 0, 1));",
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      return spawnNish([src, "-o", path.join(buildDir, `net_window_${name}.ll`), "--deny-panics"], {
        cwd: root,
        encoding: "utf8",
      })
    }
    const guard = " || len > buf.length - off"
    const refusesWindow = (r) =>
      r.status === 1 && /`netRead` panics when `\[off, off \+ len\)` is outside `buf`/.test(r.stderr)
    const guarded = windowRead("guarded", guard, "")
    check(
      "net_window: a read whose length a guard holds to `buf.length - off` compiles under --deny-panics",
      guarded.status === 0,
      guarded.stderr
    )
    for (const [what, g, between, low] of [
      ["with the guard taken out", "", ""],
      ["with no `off < 0` in the guard", guard, "", ""],
      ["with a store to the length after the guard", guard, "len = 2;"],
      ["with a store to the offset after the guard", guard, "off = 1;"],
      ["with `off += 1` after the guard", guard, "off += 1;"],
      ["with `len++` after the guard", guard, "len++;"],
      ["with a store to the buffer after the guard", guard, "buf = other;"],
      ["with a call taking the buffer after the guard", guard, "touch(buf);"],
    ]) {
      const r = windowRead(what.replace(/\W+/g, "_"), g, between, low)
      check(`net_window: the same read refuses ${what}`, refusesWindow(r), `exit ${r.status}\n${r.stderr}`)
    }
  }

  // ---- dns, tls-tcp, Postgres and HTTP/3 receive windows are proven (WP88 S4) ----------
  // dns, tls-tcp, http-server, postgres-async and postgres-carrier keep no unproven
  // slice on a `netRead`, `netWrite` or `udpRecvFrom` line: each compiles with
  // `--emit-panics` and no site on such a line is unproven. Each of the 17 sites S4
  // reshaped is proven by one guard or loop test; each test is taken out in a copy
  // of its module, which must then report that call's slice unproven, so a guard
  // the proof does not need fails here.
  if (dealtHere("netWindowS4")) {
    const netCall = /\b(netRead|netWrite|udpRecvFrom)\(/
    const s4Dir = path.join(buildDir, "net_window_s4")
    fs.mkdirSync(s4Dir, { recursive: true })
    // The unproven slice sites on a net-call line of `file`, as `line:col function`.
    const netSlices = (name, text) => {
      const src = path.join(s4Dir, `${name}.ts`)
      const json = path.join(s4Dir, `${name}.panics.json`)
      fs.writeFileSync(src, text)
      fs.rmSync(json, { force: true })
      const r = spawnNish(
        [src, "--allow-panics", "--emit-panics", json, "-o", `${s4Dir}${path.sep}`, "--json"],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      if (r.status !== 0 || !fs.existsSync(json)) {
        return { error: `exit ${r.status}\n${r.stdout}${r.stderr}`.slice(0, 2000), sites: [] }
      }
      const lines = text.split("\n")
      const sites = []
      for (const f of JSON.parse(fs.readFileSync(json, "utf8")).functions) {
        if (f.module !== src && f.module !== path.relative(root, src)) {
          continue
        }
        for (const p of f.panics) {
          if (p.kind === "slice" && !p.proven && !p.allowed && netCall.test(lines[p.line - 1] ?? "")) {
            sites.push(`${p.line}:${p.column} ${f.name}`)
          }
        }
      }
      return { error: null, sites }
    }
    // [module, function, the guard text, what replaces it, which occurrence]
    const guards = [
      [
        "dns",
        "dnsClientReadDatagrams",
        "    if (toI32(c.buf.length) < DNS_UDP_MAX_REPLY) {\n      return //",
        "    if (false) {\n      return //",
        0,
      ],
      [
        "dns",
        "dnsClientReadStream",
        "    if (toI32(c.buf.length) < DNS_UDP_MAX_REPLY) {\n      dnsClientFail(",
        "    if (false) {\n      dnsClientFail(",
        0,
      ],
      ["tls-tcp", "TlsTcpServer.readable", "        want > toI32(this.scratch.length) ||\n", "", 0],
      ["tls-tcp", "TlsTcpClient.readable", "        want > toI32(this.scratch.length) ||\n", "", 1],
      ["tls-tcp", "TlsTcpServer.send", "if (start < 0 || end > toI32(out.length)) {", "if (start < 0) {", 0],
      ["tls-tcp", "TlsTcpClient.flush", "if (start < 0 || end > toI32(out.length)) {", "if (start < 0) {", 1],
      [
        "http-server",
        "HttpServer.h3Drained",
        "      if (toI32(rx.length) < HTTP_SERVER_UDP_SIZE) {",
        "      if (false) {",
        0,
      ],
      [
        "postgres-async",
        "pgAsyncStartup",
        "while (sent >= 0 && sent < toI32(out.length)) {",
        "while (sent >= 0) {",
        0,
      ],
      ["postgres-async", "pgAsyncStartup", "at >= 0 && at < toI32(input.length) ?", "at >= 0 ?", 0],
      ["postgres-async", "pgAsyncDrain", "if (toI32(pool.wakeBytes.length) >= 8) {", "if (w >= 0) {", 0],
      [
        "postgres-async",
        "pgAsyncSend",
        "while (sent >= 0 && sent < toI32(bytes.length)) {",
        "while (sent >= 0) {",
        0,
      ],
      [
        "postgres-async",
        "pgAsyncQuery",
        "while (sent >= 0 && sent < toI32(bytes.length)) {",
        "while (sent >= 0) {",
        1,
      ],
      ["postgres-carrier", "PgCarrier.service", "at >= 0 && at < toI32(input.length)) {", "at >= 0) {", 0],
      [
        "postgres-carrier",
        "PgCarrier.serviceTls",
        "      if (toI32(answer.length) < 1) {",
        "      if (false) {",
        0,
      ],
      [
        "postgres-carrier",
        "PgCarrier.flushSlot",
        "while (asked >= 0 && asked < toI32(request.length)) {",
        "while (asked >= 0) {",
        0,
      ],
      [
        "postgres-carrier",
        "PgCarrier.flushTls",
        "      if (end > toI32(out.length)) {",
        "      if (false) {",
        0,
      ],
      [
        "postgres-carrier",
        "PgCarrier.flush",
        "      if (end > toI32(out.length)) {",
        "      if (false) {",
        1,
      ],
    ]
    for (const mod of ["dns", "tls-tcp", "http-server", "postgres-async", "postgres-carrier"]) {
      const text = fs.readFileSync(path.join(root, "std", "net", `${mod}.ts`), "utf8")
      const real = netSlices(mod, text)
      check(
        `net_window_s4: std/net/${mod}.ts has no unproven slice on a net-call line`,
        real.error === null && real.sites.length === 0,
        real.error ?? real.sites.join("\n")
      )
      for (const [m, fn, from, to, nth] of guards) {
        if (m !== mod) {
          continue
        }
        const at = []
        for (let i = text.indexOf(from); i >= 0; i = text.indexOf(from, i + 1)) {
          at.push(i)
        }
        const what = `${fn}: \`${from.trim().split("\n")[0]}\``
        if (nth >= at.length) {
          check(
            `net_window_s4: std/net/${mod}.ts still has ${what}`,
            false,
            `${at.length} occurrence(s), want #${nth + 1}`
          )
          continue
        }
        const cut = text.slice(0, at[nth]) + to + text.slice(at[nth] + from.length)
        const r = netSlices(`${mod}-${fn.replace(/\W+/g, "_")}-${nth}`, cut)
        check(
          `net_window_s4: ${mod} ${what} taken out leaves that call's slice unproven`,
          r.error === null && r.sites.some((s) => s.endsWith(` ${fn}`)),
          r.error ?? `sites: ${r.sites.join(", ") || "none"}`
        )
      }
    }
  }
}

export const fileServerSections = async () => {
  // ---- WP44: the file-server example's flat memory ----------------------------------------
  // examples/file-server.ts streams one file through a fixed 64 KiB window with
  // `fileReadAt` and `Http1Connection.write`, so its peak resident set must not
  // follow the file. It serves (a) a file one window long and (b) one 1,024
  // windows long (64 MiB), each from a fresh process, since VmHWM only rises,
  // to a reader that stalls 250 ms after its first MiB and 5 ms after each MiB
  // after it, so the kernel's socket buffers can fill and the server meet
  // H1_AGAIN and partial takes (the check does not count them: it holds the
  // memory and the bytes, whatever path they took); the body must hash to the
  // file's, and (b)'s VmHWM must stay within `FILE_SERVER_HWM_BAND` of (a)'s.
  //
  // The band. Ten runs of each file (Linux x64, `--profile speed`) read VmHWM at
  // 1,888 to 1,896 kB for both: no difference between the files beyond a spread
  // of 8 kB, two pages. The band is 256 KiB, 32 times that spread and four
  // windows, so a server that held four more windows than it does, or any part
  // of the file proportional to its size, fails; the same program with an 8 MiB
  // window read 10,024 kB on (b).
  if (dealtHere("fileServer")) {
    const FILE_SERVER_HWM_BAND = 256
    if (process.platform !== "linux") {
      skip("file-server: VmHWM is read from /proc, which only Linux has")
    } else if (!HAS_CLANG) {
      skip("file-server: clang not on PATH, so nothing can be linked")
    } else {
      const fsDir = path.join(buildDir, "file-server")
      fs.rmSync(fsDir, { recursive: true, force: true })
      fs.mkdirSync(fsDir, { recursive: true })
      const exe = path.join(fsDir, "file-server")
      const built = spawnNish(
        [
          path.join(root, "examples", "file-server.ts"),
          "-o",
          fsDir + path.sep,
          "--link",
          exe,
          "--profile",
          "speed",
        ],
        { cwd: root, encoding: "utf8", timeout: 300_000, killSignal: "SIGKILL" }
      )
      // One fetch from a fresh server: the response head, the body's length and
      // SHA-256, and the server's VmHWM in kB once the body is in. The server is
      // killed whatever happens.
      //
      // The deadline is on progress, not on the whole exchange: the fetch fails
      // once `FILE_SERVER_STALL_MS` pass with no byte while the reader is not
      // pausing, and the clock restarts on every byte. A whole 64 MiB fetch
      // takes 0.74 to 0.78 s on CI and its longest pause is 250 ms, so 20 s
      // without a byte is a stall, not a slow runner. CI saw three of them, each
      // the whole 60 s the old fixed deadline allowed, with the server alive and
      // nothing to say which side had stopped. A stall now records where the
      // fetch was (phase, bytes, ms since the last one), the server's scheduler
      // state and kernel wait channel, and both ends' kernel queues from
      // /proc/net/tcp: a full send queue with an empty receive queue is the
      // reader, empty queues with the server asleep are a lost wake-up. That
      // record named #1420 (27ad7dd8) as the cause of CI's three stalls, all on
      // heads before it: with its write bit reverted, one run in ten stalled
      // at 33 MB with the server in do_epoll_wait and both queues empty.
      //
      // A transfer that trickles a byte under the stall bound would never trip
      // it, so the whole fetch also has a cap derived from the reader's pacing:
      // its pauses (250 ms, then 5 ms per further MiB), the body at
      // `FILE_SERVER_FLOOR` bytes a second (CI moves about 90 MiB/s), and one
      // stall bound for start-up and the head.
      const FILE_SERVER_STALL_MS = 20_000
      const FILE_SERVER_FLOOR = 1 << 20
      const fetchCapMs = (size) =>
        FILE_SERVER_STALL_MS +
        250 +
        5 * Math.floor(size / (1 << 20)) +
        Math.ceil((size * 1000) / FILE_SERVER_FLOOR)
      const tcpQueues = (port) => {
        const hex = port.toString(16).toUpperCase().padStart(4, "0")
        try {
          return fs
            .readFileSync("/proc/net/tcp", "utf8")
            .split("\n")
            .map((l) => l.trim().split(/\s+/))
            .filter((f) => f.length > 4 && (f[1].endsWith(`:${hex}`) || f[2].endsWith(`:${hex}`)))
            .map((f) => `${f[1]}->${f[2]} st ${f[3]} tx:rx ${f[4]}`)
        } catch (e) {
          return [String(e)]
        }
      }
      const procLine = (pid, name) => {
        try {
          return fs.readFileSync(`/proc/${pid}/${name}`, "utf8").trim()
        } catch (e) {
          return String(e)
        }
      }
      const serveOnce = (file, method) =>
        new Promise((resolve) => {
          // Before the spawn, so that a throw here leaves no server running.
          const cap = fetchCapMs(fs.statSync(file).size)
          const server = spawn(exe, [file, "0"], { stdio: ["ignore", "pipe", "pipe"] })
          const born = Date.now()
          let out = ""
          let fetching = false
          let settled = false
          // Where the fetch is, for a stall's detail; `paused` stops the clock.
          const at = { phase: "start", got: 0, last: Date.now(), paused: false, port: 0 }
          const finish = (r) => {
            if (settled) {
              return
            }
            settled = true
            clearInterval(watch)
            server.kill("SIGKILL")
            resolve({ ...r, out })
          }
          const watch = setInterval(() => {
            const now = Date.now()
            const idle = now - at.last
            const over = now - born >= cap
            if (!over && (at.paused || idle < FILE_SERVER_STALL_MS)) {
              return
            }
            finish({
              error: over
                ? `the fetch passed its ${cap} ms cap (the reader's pauses, the body at 1 MiB/s and one stall bound)`
                : `no byte for ${idle} ms`,
              phase: at.phase,
              got: at.got,
              server: procLine(server.pid, "stat")
                .replace(/^.*\) /, "")
                .split(" ")[0],
              wchan: procLine(server.pid, "wchan"),
              tcp: at.port > 0 ? tcpQueues(at.port) : [],
            })
          }, 1_000)
          server.on("error", (e) => finish({ error: String(e) }))
          server.on("exit", (code, signal) => finish({ error: `the server exited (${code ?? signal})` }))
          server.stderr.on("data", (d) => (out += d))
          server.stdout.on("data", (d) => {
            out += d
            const port = /http:\/\/127\.0\.0\.1:(\d+)\//.exec(out)
            if (port === null || fetching) {
              return
            }
            fetching = true
            at.port = Number(port[1])
            at.phase = "connect"
            at.last = Date.now()
            const socket = net.connect(at.port, "127.0.0.1")
            const hash = crypto.createHash("sha256")
            let head = Buffer.alloc(0)
            let inBody = false
            let got = 0
            let sincePause = 0
            let pauses = 0
            socket.on("connect", () => {
              at.phase = "head"
              at.last = Date.now()
              socket.write(`${method} / HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`)
            })
            socket.on("data", (received) => {
              let chunk = received
              at.last = Date.now()
              if (!inBody) {
                head = Buffer.concat([head, chunk])
                const end = head.indexOf("\r\n\r\n")
                if (end < 0) {
                  return
                }
                inBody = true
                at.phase = "body"
                chunk = head.subarray(end + 4)
                head = head.subarray(0, end)
              }
              hash.update(chunk)
              got += chunk.length
              at.got = got
              sincePause += chunk.length
              if (sincePause >= 1 << 20) {
                sincePause = 0
                socket.pause()
                at.paused = true
                setTimeout(
                  () => {
                    at.paused = false
                    at.last = Date.now()
                    socket.resume()
                  },
                  pauses++ === 0 ? 250 : 5
                )
              }
            })
            socket.on("error", (e) => finish({ error: String(e) }))
            socket.on("close", () => {
              let hwm = -1
              try {
                const status = fs.readFileSync(`/proc/${server.pid}/status`, "utf8")
                hwm = Number(/VmHWM:\s+(\d+) kB/.exec(status)?.[1] ?? -1)
              } catch {
                // The server is gone; `hwm` stays -1 and the check says so.
              }
              finish({ head: head.toString("latin1"), got, sha: hash.digest("hex"), hwm })
            })
          })
        })
      // One raw exchange on a fresh connection: what the server sent before it
      // closed, or null when nothing listens on the port yet.
      const rawExchange = (port, bytes) =>
        new Promise((resolve) => {
          const sock = net.connect(port, "127.0.0.1", () => sock.write(bytes))
          let got = ""
          let refused = false
          sock.on("data", (chunk) => (got += chunk))
          sock.on("close", () => resolve(refused ? null : got))
          sock.on("error", (e) => {
            refused = e.code === "ECONNREFUSED"
            if (!refused) {
              got += `error: ${e.message}`
            }
          })
          setTimeout(() => sock.destroy(), 5000)
        })
      // Starts a server example in its own process group, sends a request line
      // the codec refuses, then a GET on a fresh connection, and stops the whole
      // group (a prefork supervisor and its workers). `port` null reads it from
      // the `http://127.0.0.1:<port>/` line the example prints.
      const badThenGood = (program, args, env, port) =>
        new Promise((resolve) => {
          const server = spawn(program, args, {
            stdio: ["ignore", "pipe", "pipe"],
            env: { ...process.env, ...env },
            detached: true,
          })
          let out = ""
          let settled = false
          const finish = (r) => {
            if (settled) {
              return
            }
            settled = true
            clearTimeout(cap)
            try {
              process.kill(-server.pid, "SIGKILL")
            } catch {
              // The group has already gone.
            }
            resolve({ ...r, out })
          }
          const cap = setTimeout(() => finish({ bad: "", good: "", error: "no answer in 20 s" }), 20_000)
          server.on("error", (e) => finish({ bad: "", good: "", error: String(e) }))
          server.stderr.on("data", (d) => (out += d))
          const exchange = async (p) => {
            let bad = null
            for (let tries = 0; bad === null && tries < 100 && !settled; tries++) {
              bad = await rawExchange(p, "GARBAGE \x01\r\n\r\n")
              if (bad === null) {
                await new Promise((r) => setTimeout(r, 100))
              }
            }
            const good =
              (await rawExchange(p, "GET / HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n")) ?? ""
            finish({ bad: bad ?? "", good: good.slice(0, 200) })
          }
          let started = false
          server.stdout.on("data", (d) => {
            out += d
            const seen = /http:\/\/127\.0\.0\.1:(\d+)\//.exec(out)
            if (port !== null || seen === null || started) {
              return
            }
            started = true
            exchange(Number(seen[1]))
          })
          if (port !== null) {
            started = true
            exchange(port)
          }
        })
      if (check("file-server: examples/file-server.ts links", built.status === 0, shown(built))) {
        const window = path.join(fsDir, "window.bin")
        const large = path.join(fsDir, "large.bin")
        let written = true
        try {
          fs.writeFileSync(window, crypto.randomBytes(1 << 16))
          const fd = fs.openSync(large, "w")
          for (let k = 0; k < 64; k++) {
            fs.writeSync(fd, crypto.randomBytes(1 << 20))
          }
          fs.closeSync(fd)
        } catch (e) {
          written = false
          check("file-server: the window-sized and 64 MiB files are written", false, String(e))
        }
        if (written) {
          const peaks = {}
          for (const [name, file] of [
            ["window-sized", window],
            ["64 MiB", large],
          ]) {
            const size = fs.statSync(file).size
            const want = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex")
            const r = await serveOnce(file, "GET")
            check(
              `file-server: the ${name} file arrives whole to a stalling reader`,
              r.error === undefined &&
                r.head.startsWith("HTTP/1.1 200 ") &&
                r.head.includes(`Content-Length: ${size}`) &&
                r.got === size &&
                r.sha === want &&
                r.hwm > 0,
              JSON.stringify({ ...r, size, want })
            )
            peaks[name] = r.hwm
          }
          check(
            `file-server: the 64 MiB file's peak RSS is within ${FILE_SERVER_HWM_BAND} kB of the window-sized one's`,
            peaks["window-sized"] > 0 &&
              peaks["64 MiB"] > 0 &&
              Math.abs(peaks["64 MiB"] - peaks["window-sized"]) <= FILE_SERVER_HWM_BAND,
            `VmHWM ${peaks["window-sized"]} kB serving 64 KiB, ${peaks["64 MiB"]} kB serving 64 MiB`
          )
          const headOnly = await serveOnce(large, "HEAD")
          check(
            "file-server: HEAD answers the length and no body",
            headOnly.error === undefined &&
              headOnly.head.startsWith("HTTP/1.1 200 ") &&
              headOnly.head.includes(`Content-Length: ${1 << 26}`) &&
              headOnly.got === 0,
            JSON.stringify(headOnly)
          )
        }
        // #2535: built with no panic site, the example answers a request line
        // the codec refuses 400 and serves the next connection 200.
        const pair = await badThenGood(exe, [window, "0"], {}, null)
        check(
          "file-server: a malformed request line is answered 400, and the next request is served 200",
          pair.bad.startsWith("HTTP/1.1 400 ") && pair.good.startsWith("HTTP/1.1 200 "),
          JSON.stringify(pair)
        )
        const pfExe = path.join(fsDir, "prefork-server")
        const pfBuilt = spawnNish(
          [path.join(root, "examples", "prefork-server.ts"), "-o", fsDir + path.sep, "--link", pfExe],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300_000,
            killSignal: "SIGKILL",
          }
        )
        if (
          check(
            "prefork-server: examples/prefork-server.ts links with no --allow-panics",
            pfBuilt.status === 0,
            shown(pfBuilt)
          )
        ) {
          const port = await new Promise((resolve) => {
            const probe = net.createServer()
            probe.listen(0, "127.0.0.1", () => {
              const p = probe.address().port
              probe.close(() => resolve(p))
            })
          })
          const pf = await badThenGood(pfExe, [String(port)], { NISH_WORKERS: "1" }, port)
          check(
            "prefork-server: a malformed request line is answered 400, and the next request is served 200",
            pf.bad.startsWith("HTTP/1.1 400 ") &&
              pf.good.startsWith("HTTP/1.1 200 ") &&
              pf.good.endsWith("worker 0\n"),
            JSON.stringify(pf)
          )
        }
      }
    }
  }

  // ---- NL9018: an unbounded loop that keeps what each pass allocates ----------------
  // `perf_arena_unbounded_pass` pins the warning's text and positions in the
  // performance section; this one holds what a golden cannot say. The code a tool
  // reads (`--json`), that the flag silences it without moving a byte of the IR,
  // and the shape it was written for: a request loop on `std/net/http1-server`.
  // `tests/link/nl9018_server/leaky.ts` builds its reply text in the event loop
  // and warns; `flat.ts` builds it in a `using a = arena()` block and compiles
  // clean, refused nothing; `examples/file-server.ts`, which allocates nothing per
  // request in its own code, stays quiet. `helper_leaky.ts` moves that work into
  // a `readPost` helper that also answers, so the helper is refused a scope of
  // its own and leaves the string in the loop's memory; `method_leaky.ts` reaches
  // the same helper through two methods of a class. Both warn at the loop and
  // name the line that leaves the string behind; `helper_flat.ts` and
  // `method_flat.ts`, with the arena block inside the helper, stay quiet.
  //
  // Then each server answers 2,000 requests on one keep-alive connection, one
  // at a time, and 20,000 more; its VmRSS is read from /proc after each batch.
  // Ten runs of each (Linux x64, `--profile speed`) read flat's at the same kB
  // after both batches and leaky's 1,252 kB higher after the second, every time;
  // five runs of the helper and method pairs read the same, to the kB. The band is 256 kB, a fifth of
  // what a leaky server gains, so each flat server must stay within it and each
  // leaky one must leave it: the second says the measure can see the pile the
  // warning names.
  if (dealtHere("unboundedPass")) {
    const UNBOUNDED_RSS_BAND = 256
    const srvDir = path.join(buildDir, "nl9018-server")
    fs.rmSync(srvDir, { recursive: true, force: true })
    fs.mkdirSync(srvDir, { recursive: true })
    const nl9018Lines = (text) =>
      text
        .split("\n")
        .filter(
          (l) =>
            /:\d+:\d+: performance: this loop keeps what each pass/.test(l) &&
            l.includes("nothing bounds how many passes")
        )
    // The case names a label, so it needs the dialect's `labels`, and
    // `--number-mode i32` beside it puts NL9020 at the head of the report.
    const compileCase = (out, extra) =>
      spawnNish(
        [
          path.join(casesDir, "perf_arena_unbounded_pass.ts"),
          "--compat=labels",
          "--number-mode",
          "i32",
          "-o",
          path.join(srvDir, out),
          ...extra,
        ],
        {
          cwd: root,
          encoding: "utf8",
        }
      )

    const plain = compileCase("plain.ll", [])
    const js = compileCase("json.ll", ["--json"])
    const [note, ...objects] = js.stdout
      .trim()
      .split("\n")
      .filter((l) => l.length > 0)
      .map((l) => {
        try {
          return JSON.parse(l)
        } catch {
          return null
        }
      })
    check(
      'nl9018: --json reports each of perf_arena_unbounded_pass\'s nineteen warnings with "code":"NL9018"',
      js.status === 0 &&
        objects.length === 19 &&
        note?.code === "NL9020" &&
        objects.every((o) => o !== null && o.code === "NL9018" && o.severity === "performance") &&
        objects.map((o) => `${o.line}:${o.column}`).join(",") ===
          "33:3,49:5,61:3,74:3,84:3,97:3,105:3,117:3,134:3,149:3,165:3,181:3,196:10,209:3,228:3,242:3,254:3,271:5,285:5",
      shown(js)
    )
    const off = compileCase("off.ll", ["--no-warn-performance"])
    check(
      "nl9018: --no-warn-performance silences it and leaves the IR byte-identical",
      plain.status === 0 &&
        nl9018Lines(plain.stderr).length === 19 &&
        off.status === 0 &&
        !off.stderr.includes("performance:") &&
        stripHeader(fs.readFileSync(path.join(srvDir, "off.ll"), "utf8")) ===
          stripHeader(fs.readFileSync(path.join(srvDir, "plain.ll"), "utf8")),
      `${plain.stderr}\n---\n${off.stderr}`
    )

    const serverDir = path.join(root, "tests", "link", "nl9018_server")
    const build = (name, file, extra) => {
      const out = path.join(srvDir, name)
      fs.mkdirSync(out, { recursive: true })
      return spawnNish([file, "-o", out + path.sep, ...extra], {
        cwd: root,
        encoding: "utf8",
        timeout: 300_000,
        killSignal: "SIGKILL",
      })
    }
    const leaky = build("leaky", path.join(serverDir, "leaky.ts"), [])
    const leakyHits = nl9018Lines(leaky.stderr)
    check(
      "nl9018: a request loop on Http1Server that builds its reply text per request warns, at the event loop",
      leaky.status === 0 &&
        leakyHits.length === 1 &&
        leakyHits[0].includes("leaky.ts:93:9: ") &&
        leakyHits[0].includes("the string built on line 95 piles up") &&
        leakyHits[0].includes("`using a = arena()`"),
      shown(leaky)
    )
    const flat = build("flat", path.join(serverDir, "flat.ts"), [])
    check(
      "nl9018: the same loop with that work in a `using a = arena()` block compiles with no warning and no refusal",
      flat.status === 0 && !flat.stderr.includes("performance:") && !flat.stderr.includes("error"),
      shown(flat)
    )
    // A pile left by a helper the loop calls: the warning is at the loop, names
    // the call that leaves it and the line it is built on, and sends the arena
    // block into the function that builds it.
    for (const [name, at, leaves, built] of [
      [
        "helper_leaky",
        "100:9",
        "`readPost` leaves behind on line 102",
        "(the string built on line 69, in `readPost`)",
      ],
      [
        "method_leaky",
        "126:9",
        "`App.ready` leaves behind on line 127",
        "(the string built on line 70, in `readPost`)",
      ],
    ]) {
      const r = build(name, path.join(serverDir, `${name}.ts`), [])
      const hits = nl9018Lines(r.stderr)
      check(
        `nl9018: ${name}.ts, whose reply text is built in a helper that also answers, warns at the event loop`,
        r.status === 0 &&
          hits.length === 1 &&
          hits[0].includes(`${name}.ts:${at}: `) &&
          hits[0].includes(`what ${leaves} ${built} piles up`) &&
          hits[0].includes("into a block inside `readPost` that opens with `using a = arena()`"),
        shown(r)
      )
    }
    for (const name of ["helper_flat", "method_flat"]) {
      const r = build(name, path.join(serverDir, `${name}.ts`), [])
      check(
        `nl9018: ${name}.ts, with the arena block inside the helper, compiles with no warning and no refusal`,
        r.status === 0 && !r.stderr.includes("performance:") && !r.stderr.includes("error"),
        shown(r)
      )
    }
    // The callee summary's edges, one loop each: a recursion `a ⇄ b` warns at
    // both loops whichever is checked first, a constructor that dispatches on
    // its parameter is followed, and a comparison against a `let` or a message
    // built for a `panic` in the next statement is not charged.
    const callees = build("callees", path.join(root, "tests", "link", "nl9018_callees", "callees.ts"), [])
    const calleeHits = nl9018Lines(callees.stderr)
    check(
      "nl9018: callees.ts warns at the two loops of a recursion and at a constructor's dispatch, and nowhere else",
      callees.status === 0 &&
        calleeHits.length === 3 &&
        calleeHits[0].includes("callees.ts:54:3: ") &&
        calleeHits[0].includes(
          "what `a` leaves behind on line 56 (the string built on line 37, in `c`) piles up"
        ) &&
        calleeHits[1].includes("callees.ts:61:3: ") &&
        calleeHits[1].includes(
          "what `b` leaves behind on line 63 (the string built on line 37, in `c`) piles up"
        ) &&
        calleeHits[2].includes("callees.ts:85:3: ") &&
        calleeHits[2].includes("(the string built on line 72, in `Handler.constructor`) piles up"),
      shown(callees)
    )
    const fileServer = build("file-server", path.join(root, "examples", "file-server.ts"), [])
    check(
      "nl9018: examples/file-server.ts, which allocates nothing per request, compiles with no NL9018",
      fileServer.status === 0 && nl9018Lines(fileServer.stderr).length === 0,
      shown(fileServer)
    )

    if (process.platform !== "linux") {
      skip("nl9018: VmRSS is read from /proc, which only Linux has")
    } else if (!HAS_CLANG) {
      skip("nl9018: clang not on PATH, so the servers cannot be linked")
    } else {
      // Answers `counts` batches of requests on one keep-alive connection, one
      // request in flight at a time, and gives the server's VmRSS in kB after
      // each batch, or an error. The server is killed whatever happens.
      const rssAfter = (exe, counts) =>
        new Promise((resolve) => {
          const server = spawn(exe, [], { stdio: ["ignore", "pipe", "pipe"] })
          let out = ""
          let settled = false
          const finish = (r) => {
            if (settled) {
              return
            }
            settled = true
            clearTimeout(deadline)
            server.kill("SIGKILL")
            resolve(r)
          }
          const deadline = setTimeout(() => finish({ error: "no answer within 60 s" }), 60_000)
          const rss = () => {
            try {
              return Number(
                /VmRSS:\s+(\d+) kB/.exec(fs.readFileSync(`/proc/${server.pid}/status`, "utf8"))?.[1] ?? -1
              )
            } catch {
              // The server is gone; -1 makes the batch an error, not an uncaught throw.
              return -1
            }
          }
          server.on("error", (e) => finish({ error: String(e) }))
          server.on("exit", (code, signal) => finish({ error: `the server exited (${code ?? signal})` }))
          server.stdout.on("data", (d) => {
            if (out.includes("\n")) {
              return
            }
            out += d
            if (!out.includes("\n")) {
              return
            }
            const socket = net.connect(Number(out.trim()), "127.0.0.1")
            const request = "GET / HTTP/1.1\r\nHost: x\r\n\r\n"
            const readings = []
            let batch = 0
            let left = counts[0]
            let pending = Buffer.alloc(0)
            socket.on("error", (e) => finish({ error: String(e) }))
            socket.on("connect", () => socket.write(request))
            socket.on("data", (chunk) => {
              pending = Buffer.concat([pending, chunk])
              for (;;) {
                const end = pending.indexOf("\r\n\r\n")
                if (end < 0) {
                  return
                }
                const head = pending.subarray(0, end).toString("latin1")
                const length = Number(/Content-Length: (\d+)/i.exec(head)?.[1] ?? -1)
                if (!head.startsWith("HTTP/1.1 200 ") || length < 0) {
                  finish({ error: `unexpected response head: ${head}` })
                  return
                }
                if (pending.length < end + 4 + length) {
                  return
                }
                pending = pending.subarray(end + 4 + length)
                left--
                if (left === 0) {
                  const kb = rss()
                  if (kb < 0) {
                    finish({ error: "could not read the server's VmRSS from /proc" })
                    return
                  }
                  readings.push(kb)
                  batch++
                  if (batch === counts.length) {
                    finish({ readings })
                    return
                  }
                  left = counts[batch]
                }
                socket.write(request)
              }
            })
          })
        })
      const peaks = {}
      const SERVERS = ["leaky", "flat", "helper_leaky", "helper_flat", "method_leaky", "method_flat"]
      for (const name of SERVERS) {
        const exe = path.join(srvDir, name, "server")
        const linked = build(`${name}-exe`, path.join(serverDir, `${name}.ts`), [
          "--link",
          exe,
          "--profile",
          "speed",
          "--no-warn-performance",
        ])
        if (!check(`nl9018: ${name}.ts links`, linked.status === 0, shown(linked))) {
          continue
        }
        const r = await rssAfter(exe, [2000, 20000])
        if (
          check(
            `nl9018: ${name}.ts answers 22,000 requests`,
            r.error === undefined && r.readings.every((kb) => kb > 0),
            JSON.stringify(r)
          )
        ) {
          peaks[name] = r.readings
        }
      }
      const grew = (name) => peaks[name][1] - peaks[name][0]
      for (const prefix of ["", "helper_", "method_"]) {
        const flatName = `${prefix}flat`
        const leakyName = `${prefix}leaky`
        if (peaks[flatName] === undefined || peaks[leakyName] === undefined) {
          continue
        }
        check(
          `nl9018: ${flatName}.ts, the arena-block server, keeps its RSS within ${UNBOUNDED_RSS_BAND} kB over 20,000 requests`,
          grew(flatName) <= UNBOUNDED_RSS_BAND,
          `VmRSS ${peaks[flatName][0]} kB after 2,000 requests, ${peaks[flatName][1]} kB after 20,000 more`
        )
        check(
          `nl9018: ${leakyName}.ts, the warned server, grows its RSS past ${UNBOUNDED_RSS_BAND} kB over the same requests, so the measure sees the pile`,
          grew(leakyName) > UNBOUNDED_RSS_BAND,
          `VmRSS ${peaks[leakyName][0]} kB after 2,000 requests, ${peaks[leakyName][1]} kB after 20,000 more`
        )
      }
    }
  }
}

export const netStartupSections = () => {
  if (dealtHere("netStartup")) {
    // `Http1Server` builds a slot's connection on the first accept into it, so a
    // pool sized for a busy day costs little before its first connection.
    // `tests/link/net_http1_server/startup.ts` builds a pool of 16,384 slots on no
    // socket and prints the arena bytes it took, which the ceiling
    // `HTTP1_SERVER_START_BYTES` in `tests/runtime-budgets.js` holds, then what
    // one idle keep-alive connection holds after four requests, which
    // `HTTP1_SERVER_IDLE_BYTES` holds, and whether both fit in one chunk, without
    // which `Arena.used()` measures nothing.
    if (!only || "net_http1_server".includes(only) || "runtime-budget".includes(only)) {
      const dir = path.join(buildDir, "link", "net_http1_server.startup")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "net_http1_server", "startup.ts"),
          "-o",
          dir + path.sep,
          "--link",
          exe,
          "--profile",
          "speed",
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (check("net_http1_server: startup.ts links", built.status === 0, shown(built))) {
        const run = spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, killSignal: "SIGKILL" })
        const [bytes, , chunk, idle] = String(run.stdout).trim().split(" ")
        check(
          "net_http1_server: a 16,384-slot Http1Server takes at most HTTP1_SERVER_START_BYTES before its first connection",
          run.status === 0 &&
            chunk === "yes" &&
            Number(bytes) > 0 &&
            Number(bytes) <= HTTP1_SERVER_START_BYTES,
          `ceiling ${HTTP1_SERVER_START_BYTES}\n${shown(run)}`
        )
        check(
          "net_http1_server: an idle keep-alive Http1Server connection holds at most HTTP1_SERVER_IDLE_BYTES",
          run.status === 0 && chunk === "yes" && Number(idle) > 0 && Number(idle) <= HTTP1_SERVER_IDLE_BYTES,
          `ceiling ${HTTP1_SERVER_IDLE_BYTES}\n${shown(run)}`
        )
      }
    }

    // `TlsTcpServer` and `Http1TlsServer` build a slot's TLS state, and the
    // latter its connection, on the first accept into it too, and so does
    // `Http2TlsServer` past slot 0.
    // `tests/link/net_tls_record_tcp/startup.ts`,
    // `tests/link/net_http1_server/tls-startup.ts` and
    // `tests/link/net_http2_tls/startup.ts` build pools of 16,384 slots on no
    // socket and print the bytes they took and whether they fit one chunk, which
    // the ceilings `TLS_TCP_START_BYTES`, `HTTP1_TLS_SERVER_START_BYTES` and
    // `HTTP2_TLS_SERVER_START_BYTES` hold.
    for (const [unit, program, name, ceiling, ceilingName] of [
      ["net_tls_record_tcp", "startup.ts", "TlsTcpServer", TLS_TCP_START_BYTES, "TLS_TCP_START_BYTES"],
      [
        "net_http1_server",
        "tls-startup.ts",
        "Http1TlsServer",
        HTTP1_TLS_SERVER_START_BYTES,
        "HTTP1_TLS_SERVER_START_BYTES",
      ],
      [
        "net_http2_tls",
        "startup.ts",
        "Http2TlsServer",
        HTTP2_TLS_SERVER_START_BYTES,
        "HTTP2_TLS_SERVER_START_BYTES",
      ],
    ]) {
      if (only && !unit.includes(only) && !"runtime-budget".includes(only)) {
        continue
      }
      const dir = path.join(buildDir, "link", `${unit}.${program.replace(".ts", "")}`)
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", unit, program),
          "-o",
          dir + path.sep,
          "--link",
          exe,
          "--profile",
          "speed",
        ],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      if (check(`${unit}: ${program} links`, built.status === 0, shown(built))) {
        const run = spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, killSignal: "SIGKILL" })
        const [bytes, chunk] = String(run.stdout).trim().split(" ")
        check(
          `${unit}: a 16,384-slot ${name} takes at most ${ceilingName} before its first connection`,
          run.status === 0 && chunk === "yes" && Number(bytes) > 0 && Number(bytes) <= ceiling,
          `ceiling ${ceiling}\n${shown(run)}`
        )
      }
    }

    // `Http3Server` builds a slot's QUIC and HTTP/3 connections and its address on
    // the first Initial accepted into it, so what a pool costs before its first
    // connection is its per-slot tables. `tests/link/net_http3_server/startup.ts`
    // builds a pool of 65,536 slots on no socket and prints the arena bytes it
    // took, which the ceiling `HTTP3_SERVER_START_BYTES` in
    // `tests/runtime-budgets.js` holds, then what the one slot `connection(0)`
    // builds took, which must equal `HTTP3_SERVER_SLOT_BYTES` exactly, and whether
    // they fit in one chunk, without which `Arena.used()` measures nothing.
    if (!only || "net_http3_server".includes(only) || "runtime-budget".includes(only)) {
      const dir = path.join(buildDir, "link", "net_http3_server.startup")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "net_http3_server", "startup.ts"),
          "-o",
          dir + path.sep,
          "--link",
          exe,
          "--profile",
          "speed",
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (check("net_http3_server: startup.ts links", built.status === 0, shown(built))) {
        const run = spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, killSignal: "SIGKILL" })
        const [bytes, slot, chunk] = String(run.stdout).trim().split(" ")
        check(
          "net_http3_server: a 65,536-slot Http3Server takes at most HTTP3_SERVER_START_BYTES before its first connection",
          run.status === 0 &&
            chunk === "yes" &&
            Number(bytes) > 0 &&
            Number(bytes) <= HTTP3_SERVER_START_BYTES,
          `ceiling ${HTTP3_SERVER_START_BYTES}\n${shown(run)}`
        )
        check(
          "net_http3_server: building one Http3Server slot takes exactly HTTP3_SERVER_SLOT_BYTES",
          run.status === 0 && chunk === "yes" && Number(slot) === HTTP3_SERVER_SLOT_BYTES,
          `expected ${HTTP3_SERVER_SLOT_BYTES}\n${shown(run)}`
        )
      }
    }

    // A source that fails while a server runs: `tests/link/net_http3_server/entropy.ts`
    // sends one Initial to a one-slot `Http3Server` twice and files one stream in a
    // `WebTransportWaiting` room, then sends a WebTransport layer a stream for a
    // session not yet asked for, and prints `accepted starved busy filed waiting
    // rejected`, then `accepted starved` as they stood after the first Initial. A
    // helper this check builds installs a seccomp filter that answers EPERM to
    // every `getrandom` but a 16-byte one (the Map hash seed the program draws
    // before `main`), then execs it: the connection's 136-byte draw and the
    // room's 4-byte salt fail, so the Initial is dropped and counted with no slot
    // taken, each time it is sent, the stream is refused, the layer stops its stream with
    // WT_BUFFERED_STREAM_REJECTED, and the program exits 0. Exit status and the
    // program's own stdout decide, never a tool's words.
    const entropyWanted =
      !only ||
      "net_http3_server".includes(only) ||
      "net_webtransport".includes(only) ||
      "entropy".includes(only)
    if (entropyWanted && process.platform !== "linux") {
      skip(
        `net_http3_server: seccomp is Linux-only, so the failing source is not checked on ${process.platform}`
      )
    }
    if (entropyWanted && process.platform === "linux") {
      const dir = path.join(buildDir, "link", "net_http3_server.entropy")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "net_http3_server", "entropy.ts"),
          "-o",
          dir + path.sep,
          "--link",
          exe,
          "--allow-panics",
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (check("net_http3_server: entropy.ts links", built.status === 0, shown(built))) {
        const run = spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, killSignal: "SIGKILL" })
        check(
          "net_http3_server: with entropy, the Initial takes a slot and the room files the stream",
          run.status === 0 && run.stdout === "1 0 1 true 1 false 1 0\n",
          shown(run)
        )
        const helper = noGetrandomHelper(dir, "net_http3_server", [16])
        if (helper !== null) {
          const r = spawnSync(helper, [exe], {
            cwd: root,
            encoding: "utf8",
            timeout: 60_000,
            killSignal: "SIGKILL",
          })
          check(
            "net_http3_server: with getrandom refused, the Initial is counted as starved with no slot taken and the room refuses the stream",
            r.status === 0 && r.stdout === "0 2 0 false 0 true 0 1\n",
            shown(r)
          )
          // A one-slot server: had the starved Initial taken the slot before its
          // draw failed, the pool would be full and the same Initial sent again
          // would be dropped uncounted, `starved` staying at 1.
          check(
            "net_http3_server: with getrandom refused, the same Initial sent again to a one-slot server finds the slot free and is starved again",
            r.status === 0 && r.stdout.trim().split(" ")[1] === "2" && r.stdout.trim().split(" ")[7] === "1",
            shown(r)
          )
          check(
            "net_http3_server: with getrandom refused, a stream the room cannot file is stopped with WT_BUFFERED_STREAM_REJECTED",
            r.status === 0 && r.stdout.trim().split(" ")[5] === "true",
            shown(r)
          )
        }
      }
    }

    // A source that fails under a TLS, x509, DNS or fetch caller: each program
    // below draws through its module's routes and prints, for each, whether it
    // answered as a working source makes it answer. A helper this check builds
    // installs a seccomp filter that answers EPERM to every `getrandom` but the
    // sizes `allowed` names (16 is the Map hash seed every one draws before
    // `main`), then execs it: each route must then answer through its own
    // failure, and the program must exit 0, where a route that unwrapped the
    // `Result` `crypto.getRandomValues` answers (`.expect`) panics. Exit status
    // and the program's own stdout decide, never a tool's words. A route removed
    // (its draw unwrapped) fails the starved check; one that fails whatever the
    // source does fails the first.
    const starvedPrograms = [
      {
        name: "crypto_x509_random",
        allowed: [16],
        fed: "true true true\n",
        starved: "false false false\n",
        what: "x509DrawP256Key and x509DrawSerial answer null and x509MintSelfSignedDrawn answers null",
      },
      {
        name: "net_tls_ticket",
        allowed: [16],
        fed: "true false true\n",
        starved: "false true false\n",
        what: "tlsTicketKeyDraw answers null with its info untouched and tlsTicketSeal answers 0",
      },
      {
        name: "net_tls_resume",
        allowed: [16, 12],
        fed: "true true 1 false false false 3 2\n",
        starved: "false false 0 true true true 2 0\n",
        what: "TlsRecordServer.issue answers false with nothing sealed or sent, TlsTcpClient fails with TLS_TCP_NO_ENTROPY and dials nothing, and fetchSync and fetch fail with HTTP_E_TLS having sent no byte",
      },
      {
        name: "std_dns_caps",
        allowed: [16],
        fed: "-42 true false\n",
        starved: "-42 false true\n",
        what: "dnsLookupWith sends no query and answers DNS_RESOLVE_NO_ANSWER at once",
      },
      {
        name: "net_http_server_h1_tls",
        allowed: [16],
        fed: "open open open open\n",
        starved: "closed closed closed closed\n",
        what: "HttpServer's HTTP/1.1 over TLS and HTTP/2 over TLS accepts close each waiting connection having sent no byte, and the listener takes the next connection and draws again",
      },
      {
        name: "std_postgres_async",
        allowed: [16],
        fed: "0 dialed dialed\n",
        starved: "0 none none\n",
        what: "pgAsyncConnect and PgCarrier make no socket for a connection with no SCRAM nonce",
      },
      {
        name: "std_postgres_tls",
        allowed: [16, 18],
        fed: "hello waiting\n",
        starved: "closed failed\n",
        what: "PgCarrier's TLS start ends the connection with no ClientHello sent and fails the query with PG_ERR_CLOSED and socketError -1",
      },
      {
        name: "net_relay",
        allowed: [16],
        fed: "minted\n",
        starved: "null: could not mint a self-signed certificate: the operating system gave no randomness\n",
        what: "relayMintIdentity answers null with its no-randomness error",
      },
      {
        name: "net_multipart_random",
        allowed: [16],
        fed: "0 0 0 false\n",
        starved: "1 1 1 true\n",
        what: "multipartBoundary, multipartWriter and multipartFinish answer EPERM and the writer keeps its boundary",
      },
    ]
    for (const p of starvedPrograms) {
      if (only && !p.name.includes(only) && !"entropy".includes(only)) {
        continue
      }
      if (process.platform !== "linux") {
        skip(`${p.name}: seccomp is Linux-only, so the failing source is not checked on ${process.platform}`)
        continue
      }
      const dir = path.join(buildDir, "link", `${p.name}.starved`)
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [
          path.join(root, "tests", "link", p.name, "starved.ts"),
          "-o",
          dir + path.sep,
          "--link",
          exe,
          "--allow-panics",
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (!check(`${p.name}: starved.ts links`, built.status === 0, shown(built))) {
        continue
      }
      const run = spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, killSignal: "SIGKILL" })
      check(
        `${p.name}: with entropy, starved.ts prints ${JSON.stringify(p.fed.trim())}`,
        run.status === 0 && run.stdout === p.fed,
        shown(run)
      )
      const helper = noGetrandomHelper(dir, p.name, p.allowed)
      if (helper !== null) {
        const r = spawnSync(helper, [exe], {
          cwd: root,
          encoding: "utf8",
          timeout: 60_000,
          killSignal: "SIGKILL",
        })
        check(
          `${p.name}: with getrandom refused, ${p.what}, exit 0`,
          r.status === 0 && r.stdout === p.starved,
          shown(r)
        )
      }
    }

    // A pool's handshakes compute in memory the pool keeps, so key material left
    // behind would last as long as the pool. `roots` are the functions that wipe
    // it and how many volatile stores each must reach after `opt -O2`, a callee
    // counted once for each call: a wipe removed or weakened, here or by the
    // optimiser, lowers a count, and one added raises it.
    if (!only || "std_postgres_async".includes(only)) {
      if (has("opt")) {
        const dir = path.join(buildDir, "link", "std_postgres_async.wipes")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const program = path.join(linkDir, "std_postgres_async_reconnect", "main.ts")
        const emitted = spawnNish(withAllowPanics(NISH, [program, "-o", dir + path.sep]), {
          cwd: root,
          encoding: "utf8",
        })
        const bodies = new Map()
        let failure = emitted.status === 0 ? "" : shown(emitted)
        for (const module of failure === "" ? ["postgres.ll", "postgres-async.ll"] : []) {
          const optimised = spawnSync(
            "opt",
            ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(dir, module)],
            { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          failure += optimised.status === 0 ? "" : optimised.stderr
          for (const m of optimised.stdout.matchAll(/^define [^\n]*?@"?([\w.$]+)"?\([\s\S]*?\n\}/gm)) {
            bodies.set(m[1], m[0])
          }
        }
        // As `nish/crypto/hmac` does: every computation keyed by the password lies
        // between the two halves of the pair, read before `opt` can inline it.
        const proveBody =
          failure === ""
            ? (/^define [^\n]*@nish\.PgScramScratch\.prove\([\s\S]*?\n\}/m.exec(
                fs.readFileSync(path.join(dir, "postgres.ll"), "utf8")
              )?.[0] ?? "")
            : ""
        const calls = [...proveBody.matchAll(/call [^\n]*?@"?(nish\.[\w.$]+)"?\(/g)].map((m) => m[1])
        const keyed = [".pgScramKey", ".derive", ".sign"].map((end) =>
          calls.findIndex((name) => name.endsWith(end))
        )
        check(
          "std_postgres_async: PgScramScratch.prove computes between ditEnter and ditLeave",
          calls[0] === "nish.ditEnter" && keyed.every((at) => at > 0 && at < calls.indexOf("nish.ditLeave")),
          failure || `prove calls: ${calls.join(", ")}`
        )
        // The counts below cannot see a wipe that only one way out of the connect
        // reaches: the wipes of the signature and the raw nonce belong to the block
        // the awaited handshake returns to, before it branches on whether it worked.
        const dialBody =
          failure === ""
            ? (/^define [^\n]*@nish\.pgAsyncDial\.resume\([\s\S]*?\n\}/m.exec(
                fs.readFileSync(path.join(dir, "postgres-async.ll"), "utf8")
              )?.[0] ?? "")
            : ""
        const settled =
          /@nish\.pgAsyncStartup\.resume\([\s\S]*?\nawait\.ready[\w.]*:([\s\S]*?)\n\s*br /.exec(
            dialBody
          )?.[1] ?? ""
        const settledWipes = (settled.match(/call void @"?nish\.wipe\$/g) ?? []).length
        check(
          "std_postgres_async: a connect wipes the signature and the raw nonce whether or not its handshake worked",
          settledWipes === 2,
          failure || `${settledWipes} wipes before the branch, want 2:\n${settled}`
        )
        // None of these functions recurses.
        const wipesUnder = (symbol) => {
          const body = bodies.get(symbol) ?? ""
          let count = (body.match(/call void @llvm\.memset[^\n]*i1 true\)|call void @nish_wipe\(/g) ?? [])
            .length
          for (const m of body.matchAll(/call [^\n]*?@"?(nish\.(?:Pg|pg)[\w.$]+)"?\(/g)) {
            count += wipesUnder(m[1])
          }
          return count
        }
        const roots = [
          ["nish.PgScramScratch.prove", 17],
          ["nish.PgHandshake.step", 20],
          ["nish.pgAsyncConnect.resume", 24],
        ]
        const wrong = roots.filter(([symbol, want]) => wipesUnder(symbol) !== want)
        check(
          "std_postgres_async: the wipes survive opt -O2 (the hashers, the keys, the pads, the proof, the signature and the raw nonce)",
          failure === "" && wrong.length === 0,
          failure ||
            wrong
              .map(([symbol, want]) => `${symbol}: ${wipesUnder(symbol)} volatile wipes, want ${want}`)
              .join("\n")
        )
      } else {
        skip("std_postgres_async: no opt to show the wipes survive -O2")
      }
    }
  }
}

export const netLimitsSections = () => {
  // `scopeWithStack` gives a scope's tasks the stack it names, and the default it
  // replaces is the one that fails. Each of thread_stack_deep's million-deep
  // chains needs at least 16 MB. Under `ulimit -s 8192`, which fixes glibc's
  // default thread stack and main's at 8 MiB on any host, the program written
  // with `scope()` (tests/link/thread_stack_fixtures/default.ts) faults on one
  // thread and on eight; with a 256 MiB stack it prints its two sums; with
  // 128 KiB (guard.ts) it faults on the guard page below the stack; under a
  // 128 MiB `ulimit -v` the 256 MiB stack cannot be mapped, and `s.join()`
  // answers `Err` with the errno pthread_create gave (#2592): no task runs, and
  // the program prints that errno and exits 0 rather than the runtime exiting
  // for it. The link
  // harness counts a death by signal as a failure, so the faults are read here,
  // as `spawnSync`'s signal.
  if (dealtHere("netLimits")) {
    if (!only || "thread_stack".includes(only)) {
      if (process.platform !== "linux" || !HAS_CLANG) {
        skip("thread_stack: the faults are read under a Linux ulimit, and this host is not Linux with clang")
      } else {
        const dir = path.join(buildDir, "thread_stack")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const programs = [
          ["deep", path.join(linkDir, "thread_stack_deep", "main.ts")],
          ["default", path.join(linkDir, "thread_stack_fixtures", "default.ts")],
          ["guard", path.join(linkDir, "thread_stack_fixtures", "guard.ts")],
        ]
        const exes = new Map()
        for (const [name, src] of programs) {
          const exe = path.join(dir, name)
          const c = spawnNish([src, "--link", exe], { cwd: root, encoding: "utf8" })
          if (c.status !== 0) {
            check(`thread_stack: ${path.relative(root, src)} compiles and links`, false, shown(c))
          }
          exes.set(name, c.status === 0 ? exe : null)
        }
        const run = (name, threads, limit = "") => {
          const exe = exes.get(name)
          return exe === null
            ? null
            : spawnSync("bash", ["-c", `ulimit -S -s 8192 ${limit}&& exec "$0"`, exe], {
                encoding: "utf8",
                timeout: 60000,
                env: { ...process.env, NISH_NUM_THREADS: threads },
              })
        }
        const said = (r) => (r === null ? "not built" : `signal ${r.signal}\n${shown(r)}`)
        for (const threads of ["1", "8"]) {
          const deep = run("deep", threads)
          check(
            `thread_stack: a 256 MiB scopeWithStack runs two million-deep chains on ${threads} thread(s)`,
            deep !== null && deep.status === 0 && deep.stdout === "960218 256782\n",
            said(deep)
          )
          const dflt = run("default", threads)
          check(
            `thread_stack: the same chains on scope()'s default 8 MiB stack fault on ${threads} thread(s)`,
            dflt !== null && dflt.signal === "SIGSEGV",
            said(dflt)
          )
          const guard = run("guard", threads)
          check(
            `thread_stack: a 128 KiB scopeWithStack faults on its guard page on ${threads} thread(s)`,
            guard !== null && guard.signal === "SIGSEGV",
            said(guard)
          )
          const room = run("deep", threads, "&& ulimit -S -v 131072 ")
          check(
            `thread_stack: a 256 MiB stack under a 128 MiB address space answers Err with a positive errno, and the program exits 0, on ${threads} thread(s)`,
            room !== null &&
              room.status === 0 &&
              /^thread start failed: [1-9][0-9]*\n$/.test(room.stdout) &&
              room.stderr === "",
            said(room)
          )
        }
      }
    }

    // `nish/net/http-server` answers a deep HTTP/1.1 pipeline without the stack
    // growing per request. tests/link/net_http_server/deep.ts holds a request,
    // reads twenty-five thousand `OPTIONS *` behind it in one burst, then answers
    // it; each screened request behind it used to be driven one call deeper, and
    // under `ulimit -s 512` that faulted inside the burst. The default 8 MiB stack
    // hides the fault, so the program runs here, under the small one, and the
    // link harness (which runs it under the default) does not run it.
    if (!only || "net_http_server_deep".includes(only)) {
      if (process.platform !== "linux" || !HAS_CLANG) {
        skip(
          "net_http_server_deep: the stack is set by a Linux ulimit, and this host is not Linux with clang"
        )
      } else {
        const dir = path.join(buildDir, "net_http_server_deep")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "deep")
        const src = path.join(linkDir, "net_http_server", "deep.ts")
        const c = spawnNish([src, "-o", dir + path.sep, "--link", exe], { cwd: root, encoding: "utf8" })
        if (c.status !== 0) {
          check(
            "net_http_server_deep: tests/link/net_http_server/deep.ts compiles and links",
            false,
            shown(c)
          )
        } else {
          const r = spawnSync("bash", ["-c", 'ulimit -S -s 512 && exec "$0"', exe], {
            cwd: path.join(linkDir, "net_http_server"),
            encoding: "utf8",
            timeout: 60000,
          })
          check(
            "net_http_server_deep: twenty-five thousand pipelined OPTIONS * behind a held request are answered on a 512 KiB stack",
            r.status === 0 &&
              r.stdout.includes("PASS  and every OPTIONS * behind it") &&
              !r.stdout.includes("FAIL"),
            `signal ${r.signal}\n${shown(r)}`
          )
        }
      }
    }

    // The first `nish:net` call that makes a descriptor raises the soft
    // RLIMIT_NOFILE to the hard limit (runtime/runtime-net.c,
    // `nish_net_raise_nofile`; RT-54 in docs/security/runtime.md). The program
    // starts under a soft limit of 64 with the hard limit left as it was, makes a
    // listener, then holds 200 loop descriptors: without the raise its pollCreate
    // answers -24 near 61. A host whose hard limit is under 256 cannot show the
    // raise, so the section skips there. The verdict is the program's exit status
    // and its line, never a message of bash's.
    /** The hard descriptor limit `ulimit -H -n` reported, Infinity for unlimited, 0 when it was not read. */
    const hardNofile = (hard) => {
      if (hard === null || hard.status !== 0) {
        return 0
      }
      return hard.stdout.trim() === "unlimited" ? Number.POSITIVE_INFINITY : Number(hard.stdout)
    }
    if (!only || "net_fd_limit".includes(only)) {
      const hard =
        process.platform === "win32" ? null : spawnSync("bash", ["-c", "ulimit -H -n"], { encoding: "utf8" })
      const room = hardNofile(hard)
      if (!HAS_CLANG || hard === null) {
        skip("net_fd_limit: the raise is read under bash's ulimit, and this host has no clang or is Windows")
      } else if (!(room >= 256)) {
        skip(
          `net_fd_limit: the hard descriptor limit here is ${hard.stdout.trim()}, under the 256 the check needs`
        )
      } else {
        const dir = path.join(buildDir, "net_fd_limit")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "raise")
        const c = spawnNish([path.join(linkDir, "net_fd_limit", "raise.ts"), "--link", exe], {
          cwd: root,
          encoding: "utf8",
        })
        const r =
          c.status === 0
            ? spawnSync("bash", ["-c", 'ulimit -S -n 64 && exec "$0"', exe], {
                encoding: "utf8",
                timeout: 60000,
              })
            : null
        check(
          "net_fd_limit: under a soft limit of 64, a program that has called tcpListen holds 200 more descriptors",
          r !== null && r.status === 0 && r.stdout === "held 200 descriptors past a soft limit of 64\n",
          r === null ? `does not compile and link\n${shown(c)}` : `signal ${r.signal}\n${shown(r)}`
        )
      }
    }

    // `openHttpServer` and `openPgCarrier` answer a failed `pollCreate` as an
    // `Err` where `new HttpServer` and `new PgCarrier` panic. The program spends every
    // descriptor of a limit of 64, soft and hard, on loops, then opens a server,
    // and is judged by its exit status and its own lines, never bash's.
    if (!only || "net_http_server_open".includes(only)) {
      if (!HAS_CLANG || process.platform === "win32") {
        skip(
          "net_http_server_open: the limit is set by bash's ulimit, and this host has no clang or is Windows"
        )
      } else {
        const dir = path.join(buildDir, "net_http_server_open")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "open")
        const c = spawnNish([path.join(linkDir, "net_http_server_open", "open.ts"), "--link", exe], {
          cwd: root,
          encoding: "utf8",
        })
        const r =
          c.status === 0
            ? spawnSync("bash", ["-c", 'ulimit -n 64 && exec "$0"', exe], {
                encoding: "utf8",
                timeout: 60000,
              })
            : null
        check(
          "net_http_server_open: openHttpServer answers a limit out of range and a failed pollCreate as an Err, as openPgCarrier does a failed pollCreate, and opens once a descriptor is back",
          r !== null &&
            r.status === 0 &&
            r.stdout ===
              "limits: HttpServer: limits.requests 0 is outside 1 to 65536\nlimits: HttpServer: limits.jsonBytes 255 is outside 256 to 1073741824\nno descriptor: Err\ncarrier, no descriptor: Err\none given back: Ok\n",
          r === null
            ? `does not compile and link\n${shown(c)}`
            : `status ${r.status} signal ${r.signal}\n${shown(r)}`
        )
      }
    }

    // WP63 S2: a `NET_LISTEN_RING` listener accepts into io_uring slots, not
    // descriptors (runtime/runtime-net.c, docs/security/net-uring.md). Seven
    // programs in tests/link/net_ring_*, each judged by its own exit status:
    // `echo.ts` serves 3,000 connections under a descriptor limit of 1,024 with
    // fewer than 64 descriptors open; `full.ts`, under a limit of 32, takes
    // connections until tcpAccept answers -23 (NURING-6), then checks that the
    // handle it closed answers -9 and that the freed slot is taken again;
    // `flood.ts` takes a connection that writes 64 MiB and does not read it until
    // the writer stalls, which a held receive makes it do within the kernel's
    // socket buffers (NURING-9), then reads all 64 MiB; `sink.ts` writes 64 MiB
    // to a connection that reads nothing for a second, and netWrite must answer
    // -11 once the kernel's buffers and the slot's 256 KiB send area are full
    // (NURING-2), as must netWrite2 with an empty first range (NURING-21);
    // `halfclose.ts` closes a slot whose peer has sent its FIN while
    // 256 KiB are still queued, and every byte must reach the peer, and checks
    // that a slot in a loop the program closed joins a new one; `starve.ts`
    // holds 80 slots that are always ready to write in one loop beside one
    // descriptor, which waits with room for 64 and with room for one must still
    // report (NURING-18), and with room for 1, 2, 4 and 16 every slot must be
    // reported too (NURING-72); `reset.ts` reads a slot whose peer reset it until
    // netRead answers the reset, and netWrite must then answer an errno
    // (NURING-23); `reserve.ts` reserves rings for 3,000 connections under a
    // limit of 1,024 before it accepts, and the burst must make no ring past them
    // (NURING-62); `transient.ts` runs under `ulimit -n 32` with one
    // descriptor free, so the io_uring probe answers -24, and netRingState() must
    // stay 0 and the next ring listen open rings (NURING-20), and with rings open
    // a later set whose open answers -24 must fall back to descriptors
    // (NURING-22); and `fallback.ts` runs under `deny.c`'s seccomp filter, which
    // refuses io_uring_setup, and must serve descriptors with netRingState() at
    // -1. The clients run in node (`client.mjs`), outside the limit. A ring
    // program that exits 2 found rings refused here, the deny wrapper exits 3
    // where the kernel takes no filter, and `deny.c` names io_uring_setup only on
    // x86_64 and aarch64, so another architecture skips it: each is a counted
    // skip, never a pass.
    if (!only || "net_ring".includes(only)) {
      const hard =
        process.platform === "linux" ? spawnSync("bash", ["-c", "ulimit -H -n"], { encoding: "utf8" }) : null
      const room = hardNofile(hard)
      if (!HAS_CLANG || hard === null) {
        skip("net_ring: io_uring slot handles are Linux's, and this host has no clang or is not Linux")
      } else {
        const dir = path.join(buildDir, "net_ring")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const client = path.join(linkDir, "net_ring_beyond_limit", "client.mjs")
        const build = (sub, file, flags = [], suffix = "") => {
          const exe = path.join(dir, file.replace(/\.ts$/, suffix))
          const c = spawnNish([path.join(linkDir, sub, file), ...flags, "--link", exe], {
            cwd: root,
            encoding: "utf8",
          })
          return c.status === 0 ? { exe, c } : { exe: null, c }
        }
        // Answers false when it skipped. `mustRun` makes "rings refused" a
        // failure: the run it twins made rings on this kernel.
        const ring = (
          name,
          sub,
          file,
          limit,
          count,
          mode,
          want,
          flags = [],
          suffix = "",
          mustRun = false,
          env = {}
        ) => {
          if (!(room >= limit)) {
            skip(
              `${name}: the hard descriptor limit here is ${hard.stdout.trim()}, under the ${limit} the check sets`
            )
            return false
          }
          const b = build(sub, file, flags, suffix)
          const r =
            b.exe === null
              ? null
              : spawnSync(process.execPath, [client, b.exe, String(limit), String(count), mode], {
                  encoding: "utf8",
                  timeout: 180000,
                  env: { ...process.env, ...env },
                })
          if (!mustRun && r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
            skip(`${name}: this kernel refuses io_uring (${r.stdout.trim().split("\n").pop()})`)
            return false
          }
          check(
            name,
            r !== null &&
              r.status === 0 &&
              (typeof want === "string" ? r.stdout.includes(want) : want(r.stdout)),
            r === null ? `does not compile and link\n${shown(b.c)}` : `signal ${r.signal}\n${shown(r)}`
          )
          return true
        }
        ring(
          "net_ring: a ring listener serves 3,000 connections under a limit of 1,024 with fewer than 64 descriptors",
          "net_ring_beyond_limit",
          "echo.ts",
          1024,
          3000,
          "echo",
          "served 3000 connections with fewer than 64 descriptors\n"
        )
        // NET_LISTEN_RING_SPREAD (NURING-57): the same 3,000 connections through
        // eight SO_REUSEPORT listeners of the port, each a queue the set accepts
        // from, still in fewer than 64 descriptors.
        ring(
          "net_ring: a NET_LISTEN_RING_SPREAD listener accepts from its eight listeners and serves 3,000 connections with fewer than 64 descriptors (NURING-57)",
          "net_ring_beyond_limit",
          "echo.ts",
          1024,
          3000,
          "echo",
          "served 3000 connections with fewer than 64 descriptors\n",
          [],
          "",
          false,
          { NET_RING_SPREAD: "1" }
        )
        // The stats dump (runtime-net.c, NISH_URING_STATS): `echo.ts` again,
        // driven by a client written here, which reads the server's stderr. The
        // server runs with NET_RING_BULK=1, so one connection also gets a
        // 6,000-byte write: the 5-byte echoes are arena records and never touch
        // the 8 KiB pool, and that write is what `pool_new` and `pool_cached`
        // count. Once all 3,000 connections have echoed and the bulk write is
        // in, it sends SIGUSR1 and one more byte,
        // so a loop asleep in its wait pumps again, and ends the connections once
        // the `signal` line is out; closing the listener prints `close`. The
        // figures pin the struct runtime-net.c declares against runtime-uring.c's:
        // a field out of place reads another counter. The twin runs without the
        // knob and sends the same SIGUSR1, which must end the server by its
        // default action, with nothing on stderr: no handler was installed.
        if (room >= 1024) {
          const b = build("net_ring_beyond_limit", "echo.ts")
          const stats = path.join(dir, "stats.mjs")
          fs.writeFileSync(
            stats,
            `import { spawn } from "node:child_process"
import net from "node:net"
const [exe, knob, limit = "1024", wide = ""] = process.argv.slice(2)
const env = { ...process.env }
delete env.NISH_URING_STATS
delete env.NET_RING_WIDE
if (knob) env.NISH_URING_STATS = knob
if (wide) env.NET_RING_WIDE = wide
env.NET_RING_BULK = "1"
const server = spawn("bash", ["-c", 'ulimit -n "$1" && exec "$0"', exe, limit], { stdio: ["ignore", "pipe", "pipe"], env })
let out = "", err = "", echoed = 0, total = 0, asked = false, fired = false
const sockets = []
const finish = (why) => {
  process.stdout.write(JSON.stringify({ why, out, err }))
  process.exit(0)
}
const timer = setTimeout(() => {
  server.kill("SIGKILL")
  finish("timed out")
}, 120000)
server.stderr.setEncoding("utf8")
server.stderr.on("data", (d) => {
  err += d
  if (asked && /^uring-stats signal /m.test(err)) {
    asked = false
    for (const s of sockets) s.end()
  }
})
server.stdout.setEncoding("utf8")
server.stdout.on("data", (d) => {
  out += d
  const m = sockets.length > 0 ? null : /^port (\\d+)\\n/.exec(out)
  if (m === null) return
  for (let k = 0; k < 3000; k++) {
    const s = net.connect({ host: "127.0.0.1", port: Number(m[1]) })
    sockets.push(s)
    let got = 0
    s.on("error", () => {})
    s.on("connect", () => s.write("ping\\n"))
    s.on("data", (x) => {
      const was = got
      got += x.length
      total += x.length
      if (was < 5 && got >= 5) echoed++
      if (fired || echoed !== 3000 || total !== 3000 * 5 + 6000) return
      fired = true
      if (!knob) {
        server.kill("SIGUSR1")
        return
      }
      asked = true
      server.kill("SIGUSR1")
      sockets[0].write("x")
    })
  }
})
server.on("exit", (code, sig) => {
  clearTimeout(timer)
  finish(sig === null ? \`exit \${code}\` : \`signal \${sig}\`)
})
`
          )
          const drive = (knob, limit = "1024", wide = "") => {
            if (b.exe === null) {
              return null
            }
            const r = spawnSync(process.execPath, [stats, b.exe, knob, limit, wide], {
              encoding: "utf8",
              timeout: 180000,
            })
            try {
              return JSON.parse(r.stdout)
            } catch {
              return { why: `the driver failed: ${shown(r)}`, out: "", err: "" }
            }
          }
          const on = drive("1")
          if (on !== null && on.why === "exit 2" && on.out.includes("rings refused: ")) {
            skip("net_ring: NISH_URING_STATS: this kernel refuses io_uring")
          } else {
            const line = (why, run = on) => {
              const m = new RegExp(
                `^uring-stats ${why} port=\\d+ sends=(\\d+) pool_new=(\\d+) pool_held=(\\d+) pool_cached=(\\d+) live=(\\d+) slots=(\\d+) enters=(\\d+) windows=(\\d+) window_waits=(\\d+) nobufs=(\\d+) parked=(\\d+) parked_peak=(\\d+) parked_rearms=(\\d+) taskrun_stale=(\\d+)$`,
                "m"
              ).exec(run?.err ?? "")
              return m === null ? null : m.slice(1).map(Number)
            }
            const sig = line("signal")
            const end = line("close")
            // [sends, pool_new, pool_held, pool_cached, live, slots, enters, windows, window_waits,
            //  nobufs, parked, parked_peak, parked_rearms, taskrun_stale]
            check(
              "net_ring: NISH_URING_STATS=1 prints a ring set's sends, pool buffers, live slots, slots, enters, batch windows and parked recvs on SIGUSR1 and at the listener's close",
              on !== null &&
                on.why === "exit 0" &&
                sig !== null &&
                end !== null &&
                sig[0] >= 3000 &&
                sig[1] >= 1 &&
                sig[4] === 3000 &&
                sig[5] >= 3000 &&
                end[0] >= sig[0] &&
                end[2] === 0 &&
                end[3] >= 1 &&
                end[3] <= end[1] &&
                end[4] === 0 &&
                end[5] === sig[5] &&
                sig[6] >= 1 &&
                end[6] >= sig[6] &&
                end[7] >= sig[7] &&
                end[8] >= sig[8] &&
                end[9] >= sig[9] &&
                end[10] <= end[11] &&
                end[11] >= sig[11] &&
                end[12] >= sig[12],
              on === null
                ? `does not compile and link\n${shown(b.c)}`
                : `${on.why}\nstdout: ${on.out}\nstderr: ${on.err}`
            )
            // The `uring-enters` line (#3189): the same `enters` by cause, each
            // cause's count summing to the `uring-stats` line's `enters`.
            const enters = (why) => {
              const m = new RegExp(
                `^uring-enters ${why} port=\\d+ enters=(\\d+) submit=(\\d+) wait=(\\d+) taskrun=(\\d+) overflow=(\\d+) wake=(\\d+)$`,
                "m"
              ).exec(on?.err ?? "")
              return m === null ? null : m.slice(1).map(Number)
            }
            const esig = enters("signal")
            const eend = enters("close")
            const sums = (e, counts) =>
              e !== null && counts !== null && e[0] === counts[6] && e[1] + e[2] + e[3] + e[4] + e[5] === e[0]
            // runtime-net.c sleeps only in direct waits, never in epoll, so every
            // sleep is a wait and none a wake; the label each other cause takes is
            // pinned by uring-test.c's `enters` mode.
            check(
              "net_ring: NISH_URING_STATS=1 prints a uring-enters line beside uring-stats whose submit, wait, taskrun, overflow and wake enters sum to its enters, with a submit and a wait counted and no wake",
              sums(esig, sig) &&
                sums(eend, end) &&
                esig[1] >= 1 &&
                esig[2] >= 1 &&
                esig[5] === 0 &&
                eend[5] === 0 &&
                eend.every((n, i) => n >= esig[i]),
              on === null ? `does not compile and link\n${shown(b.c)}` : `${on.why}\nstderr: ${on.err}`
            )
            const off = drive("")
            check(
              "net_ring: without NISH_URING_STATS a ring server installs no SIGUSR1 handler: the signal ends it and it prints no ring stats",
              off !== null && off.why === "signal SIGUSR1" && off.err === "",
              off === null
                ? `does not compile and link\n${shown(b.c)}`
                : `${off.why}\nstdout: ${off.out}\nstderr: ${off.err}`
            )
            // NET_LISTEN_RING_WIDE (NURING-54): under a limit of 20,000 the 3,000
            // connections share one ring either way, so the set's `slots` is that
            // ring's width: the limit with the wide bit, 16,384 without it. The
            // wide set's handles are split 2^21 a ring, so its echoes and closes
            // also cover the wider split.
            if (room >= 20000) {
              const wide = drive("1", "20000", "1")
              const narrow = drive("1", "20000", "")
              const w = line("close", wide)
              const n = line("close", narrow)
              check(
                "net_ring: NET_LISTEN_RING_WIDE makes a ring as wide as the descriptor limit (20,000), where a ring without it stops at 16,384 (NURING-54)",
                wide !== null &&
                  wide.why === "exit 0" &&
                  narrow !== null &&
                  narrow.why === "exit 0" &&
                  w !== null &&
                  n !== null &&
                  w[5] === 20000 &&
                  n[5] === 16384 &&
                  w[4] === 0,
                wide === null
                  ? `does not compile and link\n${shown(b.c)}`
                  : `wide: ${wide.why}\nstdout: ${wide.out}\nstderr: ${wide.err}\nnarrow: ${narrow?.why}\nstderr: ${narrow?.err}`
              )
            } else {
              skip(
                `net_ring: NET_LISTEN_RING_WIDE: the hard descriptor limit here is ${hard.stdout.trim()}, under 20,000`
              )
            }
          }
        } else {
          skip(
            `net_ring: NISH_URING_STATS: the hard descriptor limit here is ${hard.stdout.trim()}, under 1,024`
          )
        }
        // NURING-38: a slot that read its request to -11 holds no receive queue.
        // Under a limit of 4,096 the 3,000 slots share one ring, whose 2 MiB of
        // provided buffers and the slots' table entries come to about 800 bytes
        // a connection of the program's anonymous resident set. Before the fix
        // each idle slot also kept its 4,096-byte queue, 4,894 bytes in all; a
        // kept 1,024-byte queue would be about 1,850.
        ring(
          "net_ring: an idle keep-alive slot holds no receive queue: under 1,536 bytes a connection at 3,000 (NURING-38)",
          "net_ring_idle",
          "idle.ts",
          4096,
          3000,
          "idle",
          (out) => {
            const m = /^idle: (-?\d+) bytes per connection$/m.exec(out)
            return m !== null && Number(m[1]) < 1536
          }
        )
        // NURING-62: NET_RING_RESERVE makes, before the first accept, the rings
        // 3,000 connections need at 1,024 slots, and the burst then makes none.
        // Its refusals are pinned beside it: -22, -28 with no ring made, -95 for
        // a plain listener, a closed descriptor and a live slot, -9 for a dead one.
        ring(
          "net_ring: NET_RING_RESERVE makes a listener's rings before the first accept, and 3,000 connections make no ring past them (NURING-62)",
          "net_ring_reserve",
          "reserve.ts",
          1024,
          3000,
          "echo",
          "reserved 3000 connections in 3 rings and served them with no ring made\n"
        )
        const fullRan = ring(
          "net_ring: a full set answers -23, a closed handle -9, and the freed slot is taken again",
          "net_ring_full",
          "full.ts",
          32,
          800,
          "hold",
          "answered -23, then reused the freed slot\n"
        )
        // WP63 S3: under --sandbox the set is the rings made before the filter
        // loaded (`nish.netRings`, 1 here), so it answers -23 once that ring's 32
        // slots are taken, where the unsandboxed run above grows to more rings.
        // Once that run made rings, "rings refused" here is a failure, not a skip.
        ring(
          "net_ring: under --sandbox a full set of premade rings answers -23 and makes no ring past them",
          "net_ring_full",
          "full.ts",
          32,
          800,
          "hold",
          "took 32 connections, answered -23, then reused the freed slot\n",
          ["--sandbox"],
          "-sandbox",
          fullRan
        )
        ring(
          "net_ring: a peer the program does not read stalls within the kernel's buffers, and every byte arrives once it reads",
          "net_ring_flood",
          "flood.ts",
          64,
          1,
          "flood",
          (out) => {
            const m = /^flood: (\d+) bytes before the stall$/m.exec(out)
            return (
              m !== null &&
              Number(m[1]) < 32 * 1024 * 1024 &&
              out.includes("read all 67108864 bytes after the hold\n")
            )
          }
        )
        ring(
          "net_ring: writes to a peer that does not read answer -11 within the kernel's buffers and the send area, and every byte arrives",
          "net_ring_sink",
          "sink.ts",
          64,
          1,
          "sink",
          (out) => {
            const m = /^sink: the first -11 came after (\d+) bytes$/m.exec(out)
            return (
              m !== null &&
              Number(m[1]) < 32 * 1024 * 1024 &&
              out.includes("sink: netWrite2 with an empty first range answered -11\n") &&
              out.includes("sink: received 67108864 bytes\n")
            )
          }
        )
        ring(
          "net_ring: a close after the peer's FIN still sends every queued byte, and a closed loop lets its slots go",
          "net_ring_halfclose",
          "halfclose.ts",
          64,
          1,
          "halfclose",
          (out) => {
            const sent = /^halfclose: wrote (\d+) bytes after the client's end and closed$/m.exec(out)
            const got = /^halfclose: received (\d+) bytes$/m.exec(out)
            return sent !== null && got !== null && sent[1] === got[1]
          }
        )
        // NURING-39: netShutdown queues a SHUTDOWN behind the slot's sends, so
        // Http1Server's refusal lingers rather than closing with the client's
        // bytes unread. Its client decides: exit 0 when it read the whole 400
        // and then the end of the stream while it was still sending, and the
        // server took the sends after it with no reset; 2 when rings are refused. Before the slot path the client got
        // ECONNRESET; under --sandbox, with SHUTDOWN left out of the premade
        // rings' restriction, no end of the stream came within its 100 sends.
        for (const [mode, flags, suffix] of [
          ["", [], ""],
          [" under --sandbox", ["--sandbox"], "-sandbox"],
        ]) {
          const name = `net_ring: Http1Server's lingering close on a ring listener${mode} sends the whole refusal and then the end of the stream while the client still sends, not a reset (NURING-39)`
          const b = build("net_ring_linger", "linger.ts", flags, suffix)
          const r =
            b.exe === null
              ? null
              : spawnSync(process.execPath, [path.join(linkDir, "net_ring_linger", "client.mjs"), b.exe], {
                  encoding: "utf8",
                  timeout: 60000,
                })
          if (r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
            skip(`${name}: this kernel refuses io_uring`)
          } else {
            check(
              name,
              r !== null && r.status === 0,
              r === null ? `does not compile and link\n${shown(b.c)}` : `signal ${r.signal}\n${shown(r)}`
            )
          }
        }
        ring(
          "net_ring: a slot whose peer reset it answers netWrite with an errno",
          "net_ring_reset",
          "reset.ts",
          64,
          1,
          "reset",
          (out) => /^reset: netRead answered -\d+ and netWrite -\d+$/m.test(out)
        )
        ring(
          "net_ring: a descriptor and every slot are reported when more slots are ready than one wait holds",
          "net_ring_starve",
          "starve.ts",
          256,
          80,
          "hold",
          (out) => /^starve: the descriptor came after \d+ and \d+ waits beside 80 ready slots$/m.test(out)
        )
        const t = build("net_ring_transient", "transient.ts")
        const tr =
          t.exe === null
            ? null
            : spawnSync("bash", ["-c", 'ulimit -n 32 && exec "$0"', t.exe], {
                encoding: "utf8",
                timeout: 60000,
              })
        if (tr !== null && tr.status === 2 && tr.stdout.includes("rings refused: ")) {
          skip(
            `net_ring: the transient probe check needs io_uring, and this kernel refuses it (${tr.stdout.trim()})`
          )
        } else {
          check(
            "net_ring: a probe or first set that fails for want of a descriptor is not kept, the next ring listen opens rings, and a later set that fails for one falls back",
            tr !== null &&
              tr.status === 0 &&
              tr.stdout.includes(
                "transient: neither the probe's -24 nor the first set's was kept, the next listen opened rings, and a later set's -24 fell back to descriptors\n"
              ),
            tr === null ? `does not compile and link\n${shown(t.c)}` : `signal ${tr.signal}\n${shown(tr)}`
          )
        }
        const deny = path.join(dir, "deny")
        const known = process.arch === "x64" || process.arch === "arm64"
        const d = known
          ? spawnSync("clang", ["-O1", "-o", deny, path.join(linkDir, "net_ring_fallback", "deny.c")], {
              encoding: "utf8",
            })
          : null
        const b =
          d !== null && d.status === 0 ? build("net_ring_fallback", "fallback.ts") : { exe: null, c: d }
        const r = b.exe === null ? null : spawnSync(deny, [b.exe], { encoding: "utf8", timeout: 60000 })
        if (!known) {
          skip(`net_ring: deny.c names io_uring_setup on x86_64 and aarch64 only, not ${process.arch}`)
        } else if (r !== null && r.status === 3) {
          skip("net_ring: the fallback needs a seccomp filter, and this kernel takes none")
        } else {
          check(
            "net_ring: with io_uring_setup refused, a ring listener serves descriptors and netRingState() is -1",
            r !== null && r.status === 0 && r.stdout.startsWith("rings refused with -1; served descriptor "),
            r === null ? `does not build\n${shown(b.c)}` : `signal ${r.signal}\n${shown(r)}`
          )
        }
        // pollWaitBatch (NURING-45). `batch.ts` runs under `noepoll.c`, whose
        // filter makes every epoll wait answer EPERM: its loop holds only ring
        // slots, so it must sleep on its ring directly, and a wait that reached
        // epoll fails the program. Its exit status is the verdict: 2 says rings
        // were refused, 3 that the kernel takes no filter, 4 that its io_uring has
        // no IORING_FEAT_EXT_ARG, each a counted skip. `batch.ts signal` adds
        // signalFd() to the loop, asks for 256 events with a maxWaitMs of
        // INT32_MAX, and a SIGTERM sent 300 ms in must end the wait within
        // 2,500 ms. It runs with `polltimeout.c` preloaded, which exits 6 on a
        // poll(2) timeout below -1: nr_batch's slice once summed an int
        // `max_wait_ms + 7`, which wraps there to a slice of -268,435,455, and
        // poll(2) takes a negative timeout as no bound, so only the signal ended
        // that wait.
        const noepoll = path.join(dir, "noepoll")
        const ne = known
          ? spawnSync("clang", ["-O1", "-o", noepoll, path.join(linkDir, "net_ring_batch", "noepoll.c")], {
              encoding: "utf8",
            })
          : null
        const bb = build("net_ring_batch", "batch.ts")
        const skips = {
          2: "the kernel refused rings",
          3: "the kernel takes no seccomp filter",
          4: "its io_uring has no IORING_FEAT_EXT_ARG",
        }
        // Its accepts wait in pollWait, and its last step drains with pollWait
        // the 12 events the capped wait left, so pollWait's own sleep on the
        // ring is the other half of the verdict: with pollWait alone sent past
        // the direct wait to epoll, its first wait for the clients answered -1.
        const batchName =
          "net_ring: pollWaitBatch on ring slots answers a full batch at once, a short one at maxWaitMs, a short one at a pollWaitBatchUs window of 300 us in under a millisecond, an idle one at its timeout and caps a batch at ready's room, and pollWait takes the rest, with every epoll wait refused"
        const br =
          bb.exe !== null && ne !== null && ne.status === 0
            ? spawnSync(noepoll, [bb.exe], { encoding: "utf8", timeout: 60000 })
            : null
        if (!known) {
          skip(
            `${batchName}: noepoll.c names the epoll waits on x86_64 and aarch64 only, not ${process.arch}`
          )
        } else if (br !== null && skips[br.status] !== undefined) {
          skip(`${batchName}: ${skips[br.status]}`)
        } else {
          check(
            batchName,
            br !== null &&
              br.status === 0 &&
              br.stdout.includes("batch: a ready of 8 capped a wait for 16 at 4\n") &&
              /batch: pollWait took the other 12 in \d+ waits\n/.test(br.stdout),
            br === null
              ? `does not build\n${shown(bb.exe === null ? bb.c : ne)}`
              : `signal ${br.signal}\n${shown(br)}`
          )
        }
        const polltimeout = path.join(dir, "polltimeout.so")
        const pt = spawnSync(
          "clang",
          [
            "-O1",
            "-shared",
            "-fPIC",
            "-o",
            polltimeout,
            path.join(linkDir, "net_ring_batch", "polltimeout.c"),
            "-ldl",
          ],
          {
            encoding: "utf8",
          }
        )
        const sr =
          bb.exe === null || pt.status !== 0
            ? null
            : spawnSync(bb.exe, ["signal"], {
                encoding: "utf8",
                timeout: 60000,
                killSignal: "SIGKILL",
                env: { ...process.env, LD_PRELOAD: polltimeout },
              })
        const sigName =
          "net_ring: a SIGTERM ends a pollWaitBatch for 256 events with a maxWaitMs of INT32_MAX in time, and its slices hand poll(2) no negative timeout"
        if (sr !== null && sr.status === 2) {
          skip(`${sigName}: the kernel refused rings`)
        } else {
          check(
            sigName,
            sr !== null &&
              sr.status === 0 &&
              sr.stdout.includes("signal: SIGTERM ended a wait for 256 after "),
            sr === null
              ? `does not build\n${shown(bb.exe === null ? bb.c : pt)}`
              : `signal ${sr.signal}\n${shown(sr)}`
          )
        }
        // `batch.ts apart`: a wait for 8 with a maxWaitMs of 3,000 on a loop no
        // ring source has joined answers its one datagram at once, though a ring
        // listener is live elsewhere. `batch.ts reuse`: a UDP socket that takes a
        // closed signalFd()'s number is reported, though the ring's poll is still
        // armed on the old pipe; `reusefile` closes it with fileClose, the other
        // closer that takes a program's number (NURING-49). 5 says the socket took
        // another number.
        const modeCases = [
          [
            "apart",
            "net_ring: pollWaitBatch on a loop no ring source joined answers as pollWait does, not at its maxWaitMs",
            "apart: ",
          ],
          [
            "reuse",
            "net_ring: a socket on a closed signalFd()'s number is reported, not taken for the ring's watch",
            "reuse: ",
          ],
          [
            "reusefile",
            "net_ring: a socket on a signalFd() number fileClose freed is reported, not taken for the ring's watch",
            "reuse: ",
          ],
        ]
        for (const [mode, name, line] of modeCases) {
          const ran = bb.exe === null ? null : spawnSync(bb.exe, [mode], { encoding: "utf8", timeout: 60000 })
          if (ran !== null && ran.status === 2) {
            skip(`${name}: the kernel refused rings`)
          } else if (ran !== null && ran.status === 5) {
            skip(`${name}: the socket did not take the closed number`)
          } else {
            check(
              name,
              ran !== null && ran.status === 0 && ran.stdout.includes(line),
              ran === null ? `does not build\n${shown(bb.c)}` : `signal ${ran.signal}\n${shown(ran)}`
            )
          }
        }
        // `batch.ts mixed` (NURING-46): a loop of ring slots, a UDP socket and
        // signalFd() takes no direct wait, so nr_batch sleeps in poll(2) slices
        // that wake on nothing and reads no epoll set; a descriptor that becomes
        // ready in a window is reported by the next call, whose first wait takes
        // it at once and which then waits out its own window. A loop calling
        // pollWaitBatch for 256 therefore sees a datagram sent 100 ms into a
        // 400 ms window at 800 ms, and a SIGTERM sent 300 ms into a 600 ms window
        // at 1,200 ms: twice maxWaitMs after the first wait began. Each must come
        // after its first window and before 2 x maxWaitMs plus 150 ms; with
        // nr_batch's window ten times maxWaitMs, the datagram came after 8,000 ms.
        {
          const name =
            "net_ring: on a loop of ring slots, a UDP socket and signalFd(), a datagram and a SIGTERM reach a pollWaitBatch loop within twice maxWaitMs (NURING-46)"
          const ran =
            bb.exe === null ? null : spawnSync(bb.exe, ["mixed"], { encoding: "utf8", timeout: 60000 })
          if (ran !== null && ran.status === 2) {
            skip(`${name}: the kernel refused rings`)
          } else {
            check(
              name,
              ran !== null &&
                ran.status === 0 &&
                ran.stdout.includes(
                  "mixed: a datagram sent 100 ms into a 400 ms window was reported after "
                ) &&
                ran.stdout.includes("mixed: a SIGTERM sent 300 ms into a 600 ms window was reported after "),
              ran === null ? `does not build\n${shown(bb.c)}` : `signal ${ran.signal}\n${shown(ran)}`
            )
          }
        }
        // `batch.ts refused`, under deny.c (NURING-45): with io_uring_setup
        // refused, the ring listener is a descriptor one and the loop holds no
        // ring set, so pollWaitBatch is pollWait. Two waits for 8 with a
        // maxWaitMs of 3,000 answer an accept and a byte at once, under 1,500 ms
        // together. It pins that behaviour, not a guard: three guards in turn
        // send a refused loop there (nr_poll_wait_batch's `nr_nsets > 0`,
        // nr_batch's `!S` return, then its `!held` return), and each stands in
        // for the ones before it, so dropping the first, or the first two, still
        // answers at once. With the first dropped and the `!S` return made to
        // sleep out maxWaitMs before returning, the second wait answered 1 after
        // 6,006 ms.
        {
          const name =
            "net_ring: with io_uring_setup refused, pollWaitBatch on a ring listener answers as pollWait does, not at its maxWaitMs"
          const ran =
            d === null || d.status !== 0 || bb.exe === null
              ? null
              : spawnSync(deny, [bb.exe, "refused"], { encoding: "utf8", timeout: 60000 })
          if (!known) {
            skip(`${name}: deny.c names io_uring_setup on x86_64 and aarch64 only, not ${process.arch}`)
          } else if (ran !== null && ran.status === 3) {
            skip(`${name}: the kernel takes no seccomp filter`)
          } else {
            check(
              name,
              ran !== null &&
                ran.status === 0 &&
                ran.stdout.includes(
                  "refused: two waits for 8 on a descriptor listener answered an accept and a byte in "
                ),
              ran === null
                ? `does not build\n${shown(bb.exe === null ? bb.c : d)}`
                : `signal ${ran.signal}\n${shown(ran)}`
            )
          }
        }
        // `batch.ts trickle`: 16 bytes arrive 10 ms apart into one wait for 16
        // with a maxWaitMs of 400. Its two `signal` stats lines, before and after
        // the wait, bound what the window did: each step is one enter for the
        // bytes still missing, bounded by a slice (an eighth of the window), and
        // pumps once after it, so it waits and pumps at most 8 times, and the
        // stretch from before the first byte to after the reads enters the ring
        // fewer than 50 times: 4 waits and 40 enters in each of 5 runs (39 when
        // the steps slept in poll(2) without entering). A step cut to
        // UR_SLEEP_MAX_MS waited 16 times and entered 72; the window before that,
        // which slept on the ring for one completion at a time, woke once per
        // byte: 16 waits and 62 enters.
        // An enter that found IORING_SQ_TASKRUN stale (`taskrun_stale`,
        // NURING-65) is the kernel's race, not the window's, and comes at most
        // once per 10 ms or completion: those are left out of the 50, and fewer
        // than 100 of them bound the race's retries: before them, 9 of 3,600 runs
        // beside six CPU burners entered 510,051 to 775,993 times. After, 3,600
        // runs entered at most 44 times less their stale ones, with at most 30
        // stale, and none failed (both before NURING-64's one-enter step).
        const tk =
          bb.exe === null
            ? null
            : spawnSync(bb.exe, ["trickle"], {
                encoding: "utf8",
                timeout: 60000,
                env: { ...process.env, NISH_URING_STATS: "1" },
              })
        const tkName =
          "net_ring: a pollWaitBatch window that bytes trickle into waits and pumps at most 8 times and enters the ring fewer than 50 times, its stale TASKRUN retries aside"
        if (tk !== null && tk.status === 2) {
          skip(`${tkName}: the kernel refused rings`)
        } else {
          const lines = [
            ...(tk?.stderr ?? "").matchAll(
              /^uring-stats signal port=\d+ .* enters=(\d+) windows=(\d+) window_waits=(\d+) .* taskrun_stale=(\d+)$/gm
            ),
          ].map((m) => m.slice(1).map(Number))
          const [a, second] = lines.length === 2 ? lines : [null, null]
          check(
            tkName,
            tk !== null &&
              tk.status === 0 &&
              tk.stdout.includes("trickle: one wait for 16 took 16 bytes") &&
              a !== null &&
              second[1] - a[1] === 1 &&
              second[2] - a[2] >= 1 &&
              second[2] - a[2] <= 8 &&
              second[0] - a[0] - (second[3] - a[3]) < 50 &&
              second[3] - a[3] < 100,
            tk === null ? `does not build\n${shown(bb.c)}` : `signal ${tk.signal}\n${shown(tk)}`
          )
        }
        // `batch.ts unfilled`: one byte into a wait for 16 with a maxWaitMs of
        // 400, so the window is never filled and sleeps its 400 ms out in enters
        // bounded by slices of 50: it must wait 6 to 8 times (8 in each of 5
        // runs). A window of one 400 ms sleep waits once, and one whose enters
        // are cut to UR_SLEEP_MAX_MS waits 40 times; both fail.
        const uf =
          bb.exe === null
            ? null
            : spawnSync(bb.exe, ["unfilled"], {
                encoding: "utf8",
                timeout: 60000,
                env: { ...process.env, NISH_URING_STATS: "1" },
              })
        const ufName =
          "net_ring: a pollWaitBatch window that is never filled sleeps its maxWaitMs out in 6 to 8 slices"
        if (uf !== null && uf.status === 2) {
          skip(`${ufName}: the kernel refused rings`)
        } else {
          const lines = [
            ...(uf?.stderr ?? "").matchAll(
              /^uring-stats signal port=\d+ .* windows=(\d+) window_waits=(\d+) /gm
            ),
          ].map((m) => m.slice(1).map(Number))
          const [a, second] = lines.length === 2 ? lines : [null, null]
          check(
            ufName,
            uf !== null &&
              uf.status === 0 &&
              uf.stdout.includes("unfilled: one wait for 16 took 1 byte and slept out its 400 ms") &&
              a !== null &&
              second[0] - a[0] === 1 &&
              second[1] - a[1] >= 6 &&
              second[1] - a[1] <= 8,
            uf === null ? `does not build\n${shown(bb.c)}` : `signal ${uf.signal}\n${shown(uf)}`
          )
        }
        // `facade.ts`: HttpServerLimits.minEvents and maxWaitUs through
        // HttpServer. `minzero` and `waitus` hand the constructor a value outside
        // its range and read httpServerLimit's exact words from `whyRefused`. `plain` and `batch`
        // serve 16 real ring requests with the default limits and with minEvents
        // 64 and maxWaitUs 300000: `batch` fails unless the first request, which
        // cannot fill a window of 64, was held for the 300 ms bound, so removing
        // the batch branch of `HttpServer.wait` fails it, and the two must answer
        // byte for byte alike (the Date header aside).
        const fc = build("net_ring_batch", "facade.ts", ["--allow-panics"])
        const fcRun = (mode) =>
          fc.exe === null ? null : spawnSync(fc.exe, [mode], { encoding: "utf8", timeout: 60000 })
        const fcWhy = (run) =>
          run === null ? `does not build\n${shown(fc.c)}` : `signal ${run.signal}\n${shown(run)}`
        for (const [mode, want] of [
          ["minzero", "HttpServer: limits.minEvents 0 is outside 1 to 65536"],
          ["waitus", "HttpServer: limits.maxWaitUs 1000001 is outside 0 to 1000000"],
        ]) {
          const run = fcRun(mode)
          check(
            `net_ring: an HttpServer refuses ${mode === "minzero" ? "limits.minEvents = 0" : "limits.maxWaitUs = 1000001"} with httpServerLimit's message`,
            run !== null && run.status === 0 && run.stdout.trim() === want,
            fcWhy(run)
          )
        }
        // `queued`: a wait with requests already queued (timeout 0) does not hold
        // its turn for a 300 ms window. Without `&& timeout !== 0` in
        // HttpServer.wait, the one new request is a batch of 1 and the wait takes
        // the window.
        const fcQ = fcRun("queued")
        const fcQName =
          "net_ring: an HttpServer with minEvents 64 and maxWaitUs 300000 does not hold a wait that has requests queued"
        if (fcQ !== null && fcQ.status === 2) {
          skip(`${fcQName}: the kernel refused rings`)
        } else {
          check(
            fcQName,
            fcQ !== null &&
              fcQ.status === 0 &&
              fcQ.stdout.includes("queued: a wait with requests queued did not hold its turn"),
            fcWhy(fcQ)
          )
        }
        const fcPlain = fcRun("plain")
        const fcBatch = fcRun("batch")
        const fcName =
          "net_ring: an HttpServer with minEvents 64 and maxWaitUs 300000 holds a lone request for its window and answers 16 requests as the default limits do"
        if ((fcPlain !== null && fcPlain.status === 2) || (fcBatch !== null && fcBatch.status === 2)) {
          skip(`${fcName}: the kernel refused rings`)
        } else {
          const norm = (run) => (run === null ? null : run.stdout.replace(/Date: [^\\]*\\r/, "Date: X\\r"))
          check(
            fcName,
            fcPlain !== null &&
              fcBatch !== null &&
              fcPlain.status === 0 &&
              fcBatch.status === 0 &&
              norm(fcPlain) === norm(fcBatch) &&
              norm(fcBatch).startsWith("served 16: HTTP/1.1 200 OK"),
            fcPlain === null || fcPlain.status !== 0 ? fcWhy(fcPlain) : fcWhy(fcBatch)
          )
        }
      }
    }

    // WP63 S4: `nish/net/handler` on io_uring slots. `HandlerLimits.ring` makes
    // `limits.listen` open a `NET_LISTEN_RING` listener, and tcpAccept's -23
    // (ENFILE, a full slot set) must rest the accept loop as -24 does, a close
    // ending the rest (HANDLER-10, docs/security/handler.md). The program in
    // tests/link/net_handler_ring runs under a descriptor limit of 32, and its
    // `client.mjs`, outside the limit, opens 800 connections: the handler must
    // hold them on slot handles up to the set's size, answer each, report
    // `resting()` once the set is full (so the program fails if -23 does not rest
    // the listener), and take a waiting connection into the slot a close frees. The verdict is the
    // program's exit status; 2 says the kernel refused rings, a counted skip.
    if (!only || "net_handler_ring".includes(only)) {
      const hard =
        process.platform === "linux" ? spawnSync("bash", ["-c", "ulimit -H -n"], { encoding: "utf8" }) : null
      const name =
        "net_handler: on io_uring slots, a full set rests on -23 and a close frees a slot the handler takes"
      if (!HAS_CLANG || hard === null) {
        skip("net_handler: io_uring slot handles are Linux's, and this host has no clang or is not Linux")
      } else if (!(hardNofile(hard) >= 32)) {
        skip(`${name}: the hard descriptor limit here is ${hard.stdout.trim()}, under the 32 the check sets`)
      } else {
        const dir = path.join(buildDir, "net_handler_ring")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const sub = path.join(linkDir, "net_handler_ring")
        const exe = path.join(dir, "ring")
        const c = spawnNish([path.join(sub, "ring.ts"), "--link", exe], { cwd: root, encoding: "utf8" })
        const r =
          c.status === 0
            ? spawnSync(process.execPath, [path.join(sub, "client.mjs"), exe, "32", "800"], {
                encoding: "utf8",
                timeout: 180000,
              })
            : null
        if (r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
          skip(`${name}: this kernel refuses io_uring (${r.stdout.trim().split("\n").pop()})`)
        } else {
          check(
            name,
            r !== null &&
              r.status === 0 &&
              r.stdout.includes("answered -23 with a rest, and took the freed slot after a close\n"),
            r === null ? `does not compile and link\n${shown(c)}` : `signal ${r.signal}\n${shown(r)}`
          )
        }
      }
    }

    // WP71 S3: `nish/net/http-server` on io_uring slots. The program in
    // tests/link/net_http_server_ring starts itself as a child under a descriptor
    // limit of 32; the child serves `HttpServer.listenHttp1` on a
    // `NET_LISTEN_RING` listener, and the parent opens 100 keep-alive connections
    // the child must hold at once and answer, so the check fails if the
    // listener's carriers are not on ring slots. The verdict is the program's exit
    // status; 2 with "rings refused: " says the kernel refused rings, a counted
    // skip, as is a hard descriptor limit under 32.
    if (!only || "net_http_server_ring".includes(only)) {
      const hard =
        process.platform === "linux" ? spawnSync("bash", ["-c", "ulimit -H -n"], { encoding: "utf8" }) : null
      const name =
        "net_http_server: on io_uring slots, the façade holds 100 connections under a descriptor limit of 32 and answers each"
      if (!HAS_CLANG || hard === null) {
        skip("net_http_server: io_uring slot handles are Linux's, and this host has no clang or is not Linux")
      } else if (!(hardNofile(hard) >= 32)) {
        skip(`${name}: the hard descriptor limit here is ${hard.stdout.trim()}, under the 32 the check sets`)
      } else {
        const dir = path.join(buildDir, "net_http_server_ring")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "ring")
        const c = spawnNish([path.join(linkDir, "net_http_server_ring", "ring.ts"), "--link", exe], {
          cwd: root,
          encoding: "utf8",
        })
        const r = c.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 180000 }) : null
        if (r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
          skip(`${name}: this kernel refuses io_uring (${r.stdout.trim().split("\n")[0]})`)
        } else {
          check(
            name,
            r !== null &&
              r.status === 0 &&
              r.stdout.includes(
                "child: held 100 connections at once under a descriptor limit of 32, and answered each\n"
              ) &&
              r.stdout.includes("parent: every one of 100 clients was answered\n"),
            r === null ? `does not compile and link\n${shown(c)}` : `signal ${r.signal}\n${shown(r)}`
          )
        }
      }
    }

    // ring-batch-wait: `HandlerLimits.minEvents` and `maxWaitMs` route
    // `HttpHandler.wait` through `pollWaitBatch`. tests/link/net_handler_batch
    // answers 40 connections through a handler at minEvents 64 and maxWaitMs 1
    // (the batched wait must not lose a request), then times one turn with a
    // single request pending: at minEvents 64 and maxWaitMs 400 the turn holds
    // at least 300 ms for a batch that never fills, and at minEvents 1 it does
    // not hold. The second half fails if `wait` ignores the limits; the first if
    // the batched loop drops readiness. Then, still at minEvents 64 and maxWaitMs
    // 400, the longest turn while a request arrives must stay under 200 ms for
    // `wait(0)`, for a deferred queue (whose turns `wait` makes 0), for a
    // descriptor listener beside a live ring set and for a ring listener beside a
    // second live set: each fails at about 400 ms without its guard (`wait`'s
    // `timeout !== 0`, `nr_batch`'s `held` and its one-set rule). 2 says the
    // kernel refused rings, a counted skip.
    if (!only || "net_handler_batch".includes(only)) {
      const name =
        "net_handler: minEvents and maxWaitMs batch a ring wait, and minEvents 1, wait(0), a deferred queue, epoll and two live ring sets do not wait"
      if (!HAS_CLANG || process.platform !== "linux") {
        skip("net_handler: a batched ring wait is io_uring's, and this host has no clang or is not Linux")
      } else {
        const dir = path.join(buildDir, "net_handler_batch")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "batch")
        const c = spawnNish([path.join(linkDir, "net_handler_batch", "batch.ts"), "--link", exe], {
          cwd: root,
          encoding: "utf8",
        })
        const r = c.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : null
        if (r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
          skip(`${name}: this kernel refuses io_uring (${r.stdout.trim().split("\n").pop()})`)
        } else {
          check(
            name,
            r !== null &&
              r.status === 0 &&
              r.stdout.includes("batch: 40 answered at minEvents 64, a pending request held") &&
              r.stdout.includes(
                "prompt at minEvents 64: wait(0), a deferred queue, epoll beside a live ring set, and two live ring sets"
              ),
            r === null ? `does not compile and link\n${shown(c)}` : `signal ${r.signal}\n${shown(r)}`
          )
        }
      }
    }

    // ring-batch-wait: bench/handler-ring/run.sh builds ring-base with
    // --base-compiler, a compiler whose std may predate `HandlerLimits.minEvents`
    // and `maxWaitMs`; server.ts sets both and prints them, so that build refused
    // it. run.sh builds ring-base from base-source.sh's copy, which drops the
    // lines between `bench:batch begin` and `end`. The seed (0.45.1) is such a
    // compiler: it must build the copy, and run.sh must build ring-base from it
    // and not ask ring-base or its byte-identical ring-base-copy for a `batch`
    // line.
    if (!only || "handler-ring base".includes(only)) {
      const seedBin = path.join(root, "build", "seed", "bin", "nish")
      const runSh = fs.readFileSync(path.join(root, "bench", "handler-ring", "run.sh"), "utf8")
      check(
        "handler-ring: run.sh builds ring-base from base-source.sh's copy and asks only its own builds for a batch line",
        /bash "\$root\/bench\/handler-ring\/base-source\.sh" "\$out\/server-base\.ts"/.test(runSh) &&
          /if \[ "\$kind" != ring-base \] && \[ "\$kind" != ring-base-copy \] && ! grep -q "\^batch/.test(
            runSh
          ),
        "run.sh's base build or its batch check moved; this check reads both"
      )
      if (!HAS_CLANG || !fs.existsSync(seedBin)) {
        skip("handler-ring: the seed builds ring-base's source (no clang or no build/seed)")
      } else {
        const dir = path.join(buildDir, "handler-ring-base")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const src = path.join(dir, "server-base.ts")
        const g = spawnSync("bash", [path.join(root, "bench", "handler-ring", "base-source.sh"), src], {
          encoding: "utf8",
        })
        const b =
          g.status === 0
            ? spawnSync(seedBin, withAllowPanics(seedBin, [src, "--link", path.join(dir, "server-base")]), {
                cwd: root,
                encoding: "utf8",
                timeout: 300000,
              })
            : null
        check(
          "handler-ring: the seed builds ring-base's source, server.ts without its batch lines",
          b !== null && b.status === 0,
          b === null ? `base-source.sh failed\n${shown(g)}` : shown(b)
        )
      }
    }
    // bench/handler-ring/sends.awk turns two batches of `uring-stats signal`
    // lines into SENDs per response: the second batch's `sends` sum less the
    // first's, over loadgen's window rate times the seconds between the signals
    // (tb - ta). The fixture's two sets wrote 100 + 50 SENDs, then 400 + 250: 500
    // SENDs over 1000 rps * 0.25 s = 250 responses is 2.000, the signals 1.00 and
    // 1.25 s into a window that opened at 100. A listener's close line and another
    // program line between them are not counted; a batch missing a line or one
    // too many, a run with no first batch, a window with no rate, or a signal
    // before win_lo or after win_hi prints n/a.
    if (!only || "handler-ring sends".includes(only)) {
      const hr = path.join(root, "bench", "handler-ring")
      const awk = path.join(hr, "sends.awk")
      const dir = path.join(buildDir, "handler-ring-sends")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const err = path.join(dir, "server.err")
      const sig = (port, sends) =>
        `uring-stats signal port=${port} sends=${sends} pool_new=3 pool_held=1 pool_cached=2 live=9 slots=16 enters=7 windows=1 window_waits=0 nobufs=0 parked=0 parked_peak=0 parked_rearms=0 taskrun_stale=0\n`
      const run = (mark, ta, tb, lineAt, text) => {
        fs.writeFileSync(err, text)
        const r = spawnSync(
          "awk",
          ["-v", `mark=${mark}`, "-v", `ta=${ta}`, "-v", `tb=${tb}`, "-v", `line=${lineAt}`, "-f", awk, err],
          { encoding: "utf8" }
        )
        return r.status === 0 ? r.stdout.trim() : `exit ${r.status}: ${r.stderr}`
      }
      const line = "rps=1000.0 sent=60000 win_lo=100.000 win_hi=110.000 p50_ms=0.4"
      const both =
        sig(8080, 100) +
        sig(8081, 50) +
        "uring-stats close port=8082 sends=9999 pool_new=0\n" +
        "server: handled sends=7777\n" +
        sig(8080, 400) +
        sig(8081, 250)
      const got = [
        run(2, 101, 101.25, line, both),
        run(2, 101, 101.25, line, sig(8080, 100) + sig(8081, 50) + sig(8080, 400)),
        run(0, 101, 101.25, line, ""),
        run(2, 101, 101.25, "sent=60000 win_lo=100.000 win_hi=110.000", both),
        // A signal line with no sends= field counts 0, not the line before it.
        run(
          2,
          101,
          101.25,
          line,
          sig(8080, 100) + sig(8081, 50) + sig(8080, 400) + "uring-stats signal port=8081 live=9\n"
        ),
        // A third batch: more lines than two signals' worth.
        run(2, 101, 101.25, line, both + sig(8080, 900) + sig(8081, 900)),
        // The first signal in the warmup, the second after the window.
        run(2, 99.5, 101.25, line, both),
        run(2, 109.9, 110.15, line, both),
        // No mark file: poke.sh's sends step passes ta=0 and tb=0.
        run(2, 0, 0, line, both),
      ]
      check(
        "handler-ring: sends.awk counts the SENDs between the two signals per response, n/a when a batch is short or long or a signal falls outside the window",
        got.join(" | ") ===
          "sends_rsp=2.000 sig_a=1.00 sig_b=1.25 | sends_rsp=n/a sig_a=1.00 sig_b=1.25 | " +
            "sends_rsp=n/a sig_a=1.00 sig_b=1.25 | sends_rsp=n/a sig_a=1.00 sig_b=1.25 | " +
            "sends_rsp=1.000 sig_a=1.00 sig_b=1.25 | sends_rsp=n/a sig_a=1.00 sig_b=1.25 | " +
            "sends_rsp=n/a sig_a=-0.50 sig_b=1.25 | sends_rsp=n/a sig_a=9.90 sig_b=10.15 | " +
            "sends_rsp=n/a sig_a=n/a sig_b=n/a",
        got.join(" | ")
      )
      // poke.sh against a stub server: a bash loop whose USR1 trap appends a
      // `uring-stats signal` line with sends 100 more than the last. With conns 0
      // its wait for the connections is already met (the wait itself is not
      // checked here), so the signals land warmup + 0.5 s and warmup + 1 s after
      // it starts, a 2 s window's quarters. poke.sh's SigCgt filter is not
      // checked here: a stub `sleep` child it signalled would die, and the loop
      // would start another. The check reads the stub's file (two lines),
      // the mark file (mark 1), the kept smaps, and the sends step's answer:
      // 100 SENDs over 1000 rps * (tb - ta) with tb - ta at least 0.4 s.
      if (process.platform !== "linux" || !HAS_CLANG || !has("pgrep")) {
        skip("handler-ring: poke.sh drives a stub server (needs Linux, clang and pgrep)")
      } else {
        const segs = path.join(dir, "segs")
        const cc = spawnSync("clang", ["-O2", path.join(hr, "segs.c"), "-o", segs], { encoding: "utf8" })
        if (cc.status !== 0) {
          check("handler-ring: segs.c compiles", false, shown(cc))
        } else {
          const stubErr = path.join(dir, "stub.err")
          const mark = path.join(dir, "sends.mark")
          const smaps = path.join(dir, "round")
          fs.writeFileSync(stubErr, "")
          const t0 = Number(spawnSync(segs, ["--now"], { encoding: "utf8" }).stdout.trim())
          const p = spawnSync(
            "bash",
            [
              "-c",
              `bash -c 'n=0; trap '"'"'n=$((n + 1)); echo "uring-stats signal port=1 sends=$((n * 100))" >>"$0"'"'"' USR1; while :; do sleep 0.02; done' "$1" &
s=$!
sleep 0.1
bash "$2" signal "$s" 0 0.2 2 "$1" "$3" "$4" "$5"
sleep 0.2
kill "$s"
echo "stub=$s"`,
              "poke",
              stubErr,
              path.join(hr, "poke.sh"),
              segs,
              smaps,
              mark,
            ],
            { encoding: "utf8", timeout: 30000 }
          )
          const stub = /stub=(\d+)/.exec(p.stdout ?? "")?.[1]
          const lines = fs
            .readFileSync(stubErr, "utf8")
            .split("\n")
            .filter((l) => l.startsWith("uring-stats signal "))
          const markText = fs.existsSync(mark) ? fs.readFileSync(mark, "utf8").trim() : ""
          const kept = stub !== undefined && fs.existsSync(`${smaps}.${stub}.smaps`)
          const line2 = `rps=1000.0 win_lo=${(t0 + 0.2).toFixed(6)} win_hi=${(t0 + 2.4).toFixed(6)}`
          const q = spawnSync("bash", [path.join(hr, "poke.sh"), "sends", mark, stubErr, line2], {
            encoding: "utf8",
          })
          const m = /^sends_rsp=(\d+\.\d+) sig_a=(-?\d+\.\d+) sig_b=(-?\d+\.\d+)$/.exec(q.stdout.trim())
          const ok =
            p.status === 0 &&
            lines.length === 2 &&
            markText.split(" ")[0] === "1" &&
            kept &&
            m !== null &&
            // A quarter of the 2-second window is 0.5 s; two quarters would be 1.0.
            Number(m[3]) - Number(m[2]) >= 0.4 &&
            Number(m[3]) - Number(m[2]) <= 0.9 &&
            Number(m[1]) <= 0.25 &&
            Number(m[1]) > 0
          check(
            "handler-ring: poke.sh signals a stub server twice a quarter window apart, marks the first batch, keeps its smaps, and its sends step reads the mark into sends.awk",
            ok,
            `poke exit ${p.status}${p.stderr ? `: ${p.stderr}` : ""}; ${lines.length} signal lines; mark file "${markText}"; smaps kept ${kept}; sends step "${q.stdout.trim()}" ${q.stderr}`
          )
        }
      }
      // run.sh's glue, read with its comment lines dropped: the signal step
      // starts beside loadgen and the sends step's output joins the round line.
      const runSh = fs
        .readFileSync(path.join(hr, "run.sh"), "utf8")
        .split("\n")
        .filter((l) => !/^\s*#/.test(l))
        .join("\n")
      check(
        "handler-ring: run.sh starts poke.sh's signal step and appends its sends step's answer to each round's line",
        /bash "\$root\/bench\/handler-ring\/poke\.sh" signal "\$server" "\$c" "\$warmup" "\$seconds"/.test(
          runSh
        ) &&
          /sends=" \$\(bash "\$root\/bench\/handler-ring\/poke\.sh" sends "\$out\/sends\.mark" "\$out\/\$design-\$c-\$r\.err" "\$line"\)"/.test(
            runSh
          ) &&
          /^\s*line="\$line \$segs\$sends"$/m.test(runSh),
        "run.sh's poke.sh signal call, its sends call or its round line moved or is commented out; this check reads all three"
      )
    }
  }
}

export const hostSocketSections = async () => {
  if (dealtHere("hostSocket")) {
    // --- nish/host/socket and the page half that pumps it (WP102 S3) ---
    // tests/link/std_host_socket_wasm32/page-game.ts is a wasm game that only forwards the module's
    // functions; tests/host-socket/page/check.mjs loads it, attaches
    // runtime/page-socket.mjs over a stand-in WebSocket, and prints a line per check.
    if (!only || "host-socket".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-socket: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-socket")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            "tests/link/std_host_socket_wasm32/page-game.ts",
            "--target",
            "wasm32",
            "--emit-dts",
            at("game.d.ts"),
            "-o",
            `${at("ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-socket: a game over nish/host/socket compiles for wasm32",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [
                  at("ll/page-game.ll"),
                  at("ll/socket.wasm32.ll"),
                  at("ll/ring.ll"),
                  at("ll/text.ll"),
                  "runtime/runtime-wasm.c",
                ],
                ["-o", at("game.wasm"), "--profile", "wasm-host"]
              )
            : null
        if (
          linked !== null &&
          check("host-socket: it links as a wasm-host module", linked.status === 0, shown(linked))
        ) {
          // The count is pinned, as game-page's is: a check that goes missing is caught.
          const HOST_SOCKET_CHECKS = 82
          const res = spawnSync(
            process.execPath,
            [path.join(root, "tests", "host-socket", "page", "check.mjs"), dir],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const lines = res.stdout.split("\n")
          const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
          const counted = lines.find((line) => line.startsWith("checks: "))
          check(
            "host-socket: the checks ran to the end",
            res.status === 0 &&
              counted === `checks: ${results.length}` &&
              results.length === HOST_SOCKET_CHECKS,
            shown(res)
          )
          for (const line of results) {
            const ok = line.startsWith("ok ")
            const rest = ok ? line.slice(3) : line.slice(7)
            const tab = rest.indexOf("\t")
            check(
              `host-socket: ${tab < 0 ? rest : rest.slice(0, tab)}`,
              ok,
              tab < 0 ? "" : rest.slice(tab + 1)
            )
          }
        }
      }
    }

    // --- nish/host/socket against a real server (WP102 S4) ---
    // tests/host-socket/e2e/server.ts.txt is a native echo server on nish/net/websocket and
    // nish/net/http1-server; game.ts.txt and gfx.ts.txt are one socket module for each page
    // runtime, over wire.ts.txt. They are Nish programs kept as .txt, which knip does not read
    // as unused TypeScript, and copied into the build directory as .ts to be compiled.
    // check.mjs starts the server, loads each module with its real runtime (startGame, startGfx)
    // over Node's own WebSocket, and prints a line per check.
    if (!only || "host-socket-e2e".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-socket-e2e: ${why}`)
      } else if (typeof globalThis.WebSocket !== "function") {
        skip("host-socket-e2e: this Node has no WebSocket: the page half needs a real one")
      } else {
        const dir = path.join(buildDir, "host-socket-e2e")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        /** Every `.ll` the compiler wrote into `dir/<name>`. */
        const units = (name) =>
          fs
            .readdirSync(at(name))
            .filter((file) => file.endsWith(".ll"))
            .sort()
            .map((file) => path.join(at(name), file))
        fs.mkdirSync(at("src"))
        for (const name of ["server.ts", "wire.ts", "game.ts", "gfx.ts"]) {
          fs.copyFileSync(
            path.join(root, "tests", "host-socket", "e2e", `${name}.txt`),
            path.join(at("src"), name)
          )
        }
        const source = (name) => path.join(at("src"), name)
        const server = spawnNish([source("server.ts"), "-o", `${at("server-ll")}/`], {
          cwd: root,
          encoding: "utf8",
        })
        const game = spawnNish(
          [
            source("game.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            at("game/game.d.ts"),
            "-o",
            `${at("game-ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const gfx = spawnNish(
          [
            source("gfx.ts"),
            "--target",
            "wasm32",
            "--host",
            "std/gpu/web.ts",
            "--emit-dts",
            at("gfx/main.d.ts"),
            "-o",
            `${at("gfx-ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const compiled = check(
          "host-socket-e2e: the echo server compiles natively, and the page-game and page-gfx modules for wasm32",
          server.status === 0 && game.status === 0 && gfx.status === 0,
          shown(server) + shown(game) + shown(gfx)
        )
        const links = compiled
          ? [
              wasmHostLink(
                [...units("server-ll"), "runtime/runtime.c"],
                ["-o", at("server"), "--profile", "speed"]
              ),
              wasmHostLink(
                [...units("game-ll"), "runtime/runtime-wasm.c"],
                ["-o", at("game/game.wasm"), "--profile", "wasm-host"]
              ),
              wasmHostLink(
                [...units("gfx-ll"), "runtime/runtime-wasm.c"],
                ["-o", at("gfx/main.wasm"), "--profile", "wasm-host"]
              ),
            ]
          : []
        if (
          compiled &&
          check(
            "host-socket-e2e: the server links natively and both modules as wasm-host",
            links.every((res) => res.status === 0),
            links.map(shown).join("")
          )
        ) {
          // Runs one of the e2e scripts, which print `ok <name>` or `not ok <name>\t<detail>` a
          // check and then `checks: N`, and reports each line as a check of this section. The
          // count is pinned, as host-socket's is: a check that goes missing is caught.
          const relay = (script, ran, expected) => {
            const res = spawnSync(
              process.execPath,
              [path.join(root, "tests", "host-socket", "e2e", script), dir],
              {
                cwd: root,
                encoding: "utf8",
              }
            )
            const lines = res.stdout.split("\n")
            const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
            check(
              ran,
              res.status === (results.every((line) => line.startsWith("ok ")) ? 0 : 1) &&
                results.length === expected &&
                lines.includes(`checks: ${expected}`),
              shown(res)
            )
            for (const line of results) {
              const ok = line.startsWith("ok ")
              const rest = ok ? line.slice(3) : line.slice(7)
              const tab = rest.indexOf("\t")
              check(
                `host-socket-e2e: ${tab < 0 ? rest : rest.slice(0, tab)}`,
                ok,
                tab < 0 ? "" : rest.slice(tab + 1)
              )
            }
          }
          relay("check.mjs", "host-socket-e2e: the checks ran to the end", 37)
          // The same check under each mutant of runtime/page-socket.mjs: the guard a check is
          // cited for is removed in memory, and that check is the first to fail.
          relay("mutants.mjs", "host-socket-e2e: every page-socket mutant was run", 7)
        }
      }
    }

    // --- what nish/host/socket costs a program that does not import it (WP50 §12, WP102 S4) ---
    // Two wasm-host modules that differ by one import: the one without it has no socket entry in
    // its layout, no socket export, and a memory too small to hold the socket's storage.
    if (!only || "host-socket-size".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-socket-size: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-socket-size")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const body = (extra) => `const COUNT = new Int32Array(1)

export const bump = (by: i32): i32 => {
  COUNT[0] = COUNT[0] + by
  return COUNT[0]${extra}
}

export const main = (): void => {}
`
        fs.writeFileSync(at("plain.ts"), body(""))
        fs.writeFileSync(
          at("wired.ts"),
          `import { socketState } from "nish/host/socket"\n\n${body(" + socketState()")}`
        )
        /** Builds `dir/<name>.ts` as a wasm-host module: its layout's entries, its exports and its memory's bytes, or the failed step. */
        const built = async (name) => {
          const compiled = spawnNish(
            [
              at(`${name}.ts`),
              "--target",
              "wasm32",
              "--emit-dts",
              at(`${name}/${name}.d.ts`),
              "-o",
              `${at(`${name}-ll`)}/`,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (compiled.status !== 0) {
            return { failed: shown(compiled) }
          }
          const units = fs.readdirSync(at(`${name}-ll`)).filter((file) => file.endsWith(".ll"))
          const linked = wasmHostLink(
            [...units.map((file) => path.join(at(`${name}-ll`), file)), "runtime/runtime-wasm.c"],
            ["-o", at(`${name}/${name}.wasm`), "--profile", "wasm-host"]
          )
          if (linked.status !== 0) {
            return { failed: shown(linked) }
          }
          const loader = await import(pathToFileURL(at(`${name}/${name}.mjs`)).href)
          const bytes = fs.readFileSync(at(`${name}/${name}.wasm`))
          const loaded = loader.loadSync(bytes, {})
          return {
            units,
            layout: Object.entries(loaded.layout).map(([entry, { length, stride }]) => ({
              entry,
              bytes: length * stride,
            })),
            exports: WebAssembly.Module.exports(new WebAssembly.Module(bytes)).map((entry) => entry.name),
            memory: loaded.memory.buffer.byteLength,
          }
        }
        const plain = await built("plain")
        const wired = await built("wired")
        if (
          check(
            "host-socket-size: a module without the import and one with it both build as wasm-host",
            plain.failed === undefined && wired.failed === undefined,
            `${plain.failed ?? ""}${wired.failed ?? ""}`
          )
        ) {
          // The sum of the four arrays of docs/wp102-host-socket.md §3: 64 + 1,024 + 262,152 + 1,048,584.
          const SOCKET_STORAGE_BYTES = 1311824
          const socketOf = (module) => module.layout.filter(({ entry }) => entry.startsWith("SOCKET_"))
          const stored = socketOf(wired).reduce((sum, { bytes }) => sum + bytes, 0)
          check(
            `host-socket-size: the module that imports nish/host/socket lays out four SOCKET_ arrays, ${SOCKET_STORAGE_BYTES} bytes, in a memory that holds them`,
            socketOf(wired).length === 4 &&
              stored === SOCKET_STORAGE_BYTES &&
              wired.memory >= SOCKET_STORAGE_BYTES,
            JSON.stringify(wired)
          )
          check(
            "host-socket-size: the module without the import has no SOCKET_ entry in its layout, no socket unit and no socket export",
            socketOf(plain).length === 0 &&
              plain.units.join(",") === "plain.ll" &&
              !plain.exports.some((name) => name.includes("SOCKET")) &&
              wired.exports.some((name) => name.includes("SOCKET")),
            JSON.stringify(plain)
          )
          check(
            "host-socket-size: and its memory is smaller than the socket's storage, so it holds none of it",
            plain.memory < SOCKET_STORAGE_BYTES,
            `${plain.memory} bytes`
          )
        }
      }
    }

    // --- the security scope sees the socket's files (WP102 S4) ---
    if (!only || "host-socket-scope".includes(only)) {
      const scopeScript = path.join(root, "scripts", "security-scope.mjs")
      const files = ["std/host/socket.ts", "std/host/socket.wasm32.ts", "runtime/page-socket.mjs"]
      /** Runs the scope check over a tree holding the socket's files and a record whose scope has `rows`. */
      const scoped = (rows) => {
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-socket-scope-"))
        const put = (rel, text) => {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        for (const file of files) {
          put(file, "")
        }
        // Not the socket's: `std/host` is in the surface only for `socket*.ts`.
        put("std/host/ring.ts", "")
        // The directories the script walks without asking whether they are there.
        for (const walked of ["std/net", "std/crypto"]) {
          fs.mkdirSync(path.join(tree, walked), { recursive: true })
        }
        put(
          "docs/security/r.md",
          `## Scope\n\n| File | Functions |\n| --- | --- |\n${rows.map((file) => `| \`${file}\` | all |\n`).join("")}`
        )
        put(
          "docs/security/README.md",
          "## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n"
        )
        const res = spawnSync("node", [scopeScript, "--root", tree], { encoding: "utf8" })
        fs.rmSync(tree, { recursive: true, force: true })
        return res
      }
      const bare = scoped([])
      check(
        "host-socket-scope: security-scope refuses std/host/socket.ts, std/host/socket.wasm32.ts and runtime/page-socket.mjs when no record's scope names them, and not std/host/ring.ts",
        bare.status === 1 &&
          files.every((file) => bare.stderr.includes(`${file}: in no record's scope`)) &&
          !bare.stderr.includes("std/host/ring.ts"),
        shown(bare)
      )
      for (const missing of files) {
        const res = scoped(files.filter((file) => file !== missing))
        check(
          `host-socket-scope: it refuses ${missing} alone when the scope names the other two`,
          res.status === 1 &&
            res.stderr.includes(`${missing}: in no record's scope`) &&
            files.every((file) => file === missing || !res.stderr.includes(`${file}:`)),
          shown(res)
        )
      }
      const full = scoped(files)
      check(
        "host-socket-scope: and passes once a record's scope names all three",
        full.status === 0,
        shown(full)
      )
    }

    // --- nish/host/datagram and the page half that pumps it (WP111 S11) ---
    // tests/link/std_host_datagram_wasm32/page-game.ts is a wasm game that only forwards the
    // module's functions; tests/host-datagram/page/check.mjs loads it, attaches
    // runtime/page-datagram.mjs over a stand-in WebTransport, and prints a line per check.
    if (!only || "host-datagram".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-datagram: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-datagram")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            "tests/link/std_host_datagram_wasm32/page-game.ts",
            "--target",
            "wasm32",
            "--emit-dts",
            at("game.d.ts"),
            "-o",
            `${at("ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-datagram: a game over nish/host/datagram compiles for wasm32",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [
                  at("ll/page-game.ll"),
                  at("ll/datagram.wasm32.ll"),
                  at("ll/ring.ll"),
                  at("ll/text.ll"),
                  "runtime/runtime-wasm.c",
                ],
                ["-o", at("game.wasm"), "--profile", "wasm-host"]
              )
            : null
        if (
          linked !== null &&
          check("host-datagram: it links as a wasm-host module", linked.status === 0, shown(linked))
        ) {
          relayDatagram("host-datagram", ["page", "check.mjs"], [dir], "the checks ran to the end", 85)
        }
      }
    }

    // --- what nish/host/datagram costs a program that does not import it (WP111 S11) ---
    // Two wasm-host modules that differ by one import: the one without it has no datagram entry in
    // its layout, no datagram unit and no datagram export.
    if (!only || "host-datagram-size".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-datagram-size: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-datagram-size")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const body = (extra) => `const COUNT = new Int32Array(1)

export const bump = (by: i32): i32 => {
  COUNT[0] = COUNT[0] + by
  return COUNT[0]${extra}
}

export const main = (): void => {}
`
        fs.writeFileSync(at("plain.ts"), body(""))
        fs.writeFileSync(
          at("wired.ts"),
          `import { datagramState } from "nish/host/datagram"\n\n${body(" + datagramState()")}`
        )
        /** Builds `dir/<name>.ts` as a wasm-host module: its units, its layout's entries, its exports and its memory's bytes, or the failed step. */
        const built = async (name) => {
          const compiled = spawnNish(
            [
              at(`${name}.ts`),
              "--target",
              "wasm32",
              "--emit-dts",
              at(`${name}/${name}.d.ts`),
              "-o",
              `${at(`${name}-ll`)}/`,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (compiled.status !== 0) {
            return { failed: shown(compiled) }
          }
          const units = fs.readdirSync(at(`${name}-ll`)).filter((file) => file.endsWith(".ll"))
          const linked = wasmHostLink(
            [...units.map((file) => path.join(at(`${name}-ll`), file)), "runtime/runtime-wasm.c"],
            ["-o", at(`${name}/${name}.wasm`), "--profile", "wasm-host"]
          )
          if (linked.status !== 0) {
            return { failed: shown(linked) }
          }
          const loader = await import(pathToFileURL(at(`${name}/${name}.mjs`)).href)
          const bytes = fs.readFileSync(at(`${name}/${name}.wasm`))
          const loaded = loader.loadSync(bytes, {})
          return {
            units,
            layout: Object.entries(loaded.layout).map(([entry, { length, stride }]) => ({
              entry,
              bytes: length * stride,
            })),
            exports: WebAssembly.Module.exports(new WebAssembly.Module(bytes)).map((entry) => entry.name),
            memory: loaded.memory.buffer.byteLength,
          }
        }
        const plain = await built("plain")
        const wired = await built("wired")
        if (
          check(
            "host-datagram-size: a module without the import and one with it both build as wasm-host",
            plain.failed === undefined && wired.failed === undefined,
            `${plain.failed ?? ""}${wired.failed ?? ""}`
          )
        ) {
          // DATAGRAM_CTRL, _URL, _CERT, _OUT and _IN: 64 + 1,024 + 33 + 16,392 + 65,544.
          const DATAGRAM_STORAGE_BYTES = 83057
          const datagramOf = (module) => module.layout.filter(({ entry }) => entry.startsWith("DATAGRAM_"))
          const stored = datagramOf(wired).reduce((sum, { bytes }) => sum + bytes, 0)
          check(
            `host-datagram-size: the module that imports nish/host/datagram lays out five DATAGRAM_ arrays, ${DATAGRAM_STORAGE_BYTES} bytes, in a memory that holds them`,
            datagramOf(wired).length === 5 &&
              stored === DATAGRAM_STORAGE_BYTES &&
              wired.memory >= DATAGRAM_STORAGE_BYTES,
            JSON.stringify(wired)
          )
          check(
            "host-datagram-size: the module without the import has no DATAGRAM_ entry in its layout, no datagram unit and no datagram export",
            datagramOf(plain).length === 0 &&
              plain.units.join(",") === "plain.ll" &&
              !plain.exports.some((name) => name.includes("DATAGRAM")) &&
              wired.exports.some((name) => name.includes("DATAGRAM")),
            JSON.stringify(plain)
          )
          check(
            "host-datagram-size: and its memory is smaller than the other's by at least a page",
            plain.memory + 65536 <= wired.memory,
            `${plain.memory} and ${wired.memory} bytes`
          )
        }
      }
    }

    // --- the security scope sees the datagram's files, and only a record's scope covers one (WP111 S11, #3116) ---
    if (!only || "host-datagram-scope".includes(only)) {
      const scopeScript = path.join(root, "scripts", "security-scope.mjs")
      const files = ["std/host/datagram.ts", "std/host/datagram.wasm32.ts", "runtime/page-datagram.mjs"]
      /**
       * Runs the scope check over a tree holding the datagram's files, a record whose scope has
       * `rows`, and an index whose Areas row names `indexed`.
       */
      const scoped = (rows, indexed = []) => {
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-datagram-scope-"))
        const put = (rel, text) => {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        for (const file of files) {
          put(file, "")
        }
        // The directories the script walks without asking whether they are there.
        for (const walked of ["std/net", "std/crypto"]) {
          fs.mkdirSync(path.join(tree, walked), { recursive: true })
        }
        put(
          "docs/security/r.md",
          `## Scope\n\n| File | Functions |\n| --- | --- |\n${rows.map((file) => `| \`${file}\` | all |\n`).join("")}`
        )
        const area =
          indexed.length === 0
            ? ""
            : `| R | [r.md](r.md) | ${indexed.map((file) => `\`${file}\``).join(", ")} |\n`
        put(
          "docs/security/README.md",
          `## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n${area}\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n`
        )
        const res = spawnSync("node", [scopeScript, "--root", tree], { encoding: "utf8", timeout: 60000 })
        fs.rmSync(tree, { recursive: true, force: true })
        return res
      }
      for (const missing of files) {
        const res = scoped(files.filter((file) => file !== missing))
        check(
          `host-datagram-scope: security-scope refuses ${missing} alone when a record's scope names the other two`,
          res.status === 1 &&
            res.stderr.includes(`${missing}: in no record's scope`) &&
            files.every((file) => file === missing || !res.stderr.includes(`${file}:`)),
          shown(res)
        )
        const indexed = scoped(
          files.filter((file) => file !== missing),
          files
        )
        check(
          `host-datagram-scope: and still refuses ${missing} when the index's Areas row names it`,
          indexed.status === 1 && indexed.stderr.includes(`${missing}: in no record's scope`),
          shown(indexed)
        )
      }
      const full = scoped(files)
      check(
        "host-datagram-scope: and passes once a record's scope names all three",
        full.status === 0,
        shown(full)
      )
    }

    // --- nish/host/fetch and the page half that makes its requests (WP111 S12) ---
    // tests/link/std_host_fetch_wasm32/page-game.ts is a wasm game that only forwards the module's
    // functions. tests/host-fetch/page/check.mjs loads it, attaches runtime/page-fetch.mjs over a
    // stand-in fetch and prints a line per check; mutants.mjs runs that once per guard taken out;
    // and tests/host-fetch/net/check.mjs asks a nish/net/http-server on loopback, whose source is
    // kept as .txt as host-socket-e2e's is.
    if (!only || "host-fetch".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-fetch: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-fetch")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        // relayDatagram resolves a script from tests/host-datagram.
        const script = (...names) => ["..", "host-fetch", ...names]
        const compiled = spawnNish(
          [
            "tests/link/std_host_fetch_wasm32/page-game.ts",
            "--target",
            "wasm32",
            "--emit-dts",
            at("game.d.ts"),
            "-o",
            `${at("ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-fetch: a game over nish/host/fetch compiles for wasm32",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [at("ll/page-game.ll"), at("ll/fetch.wasm32.ll"), at("ll/text.ll"), "runtime/runtime-wasm.c"],
                ["-o", at("game.wasm"), "--profile", "wasm-host"]
              )
            : null
        if (
          linked !== null &&
          check("host-fetch: it links as a wasm-host module", linked.status === 0, shown(linked))
        ) {
          relayDatagram("host-fetch", script("page", "check.mjs"), [dir], "the checks ran to the end", 113)
          relayDatagram("host-fetch", script("page", "mutants.mjs"), [dir], "every mutant was run", 52)
          fs.copyFileSync(path.join(root, "tests", "host-fetch", "net", "server.ts.txt"), at("server.ts"))
          const server = spawnNish([at("server.ts"), "--allow-panics", "-o", `${at("server-ll")}/`], {
            cwd: root,
            encoding: "utf8",
          })
          if (
            check("host-fetch: the loopback server compiles natively", server.status === 0, shown(server))
          ) {
            const units = fs.readdirSync(at("server-ll")).filter((file) => file.endsWith(".ll"))
            const served = wasmHostLink(
              [...units.map((file) => path.join(at("server-ll"), file)), "runtime/runtime.c"],
              ["-o", at("server"), "--profile", "speed"]
            )
            if (check("host-fetch: and links", served.status === 0, shown(served))) {
              relayDatagram(
                "host-fetch",
                script("net", "check.mjs"),
                [dir, at("server")],
                "the loopback checks ran to the end",
                17
              )
            }
          }
        }
      }
    }

    // --- what nish/host/fetch costs a program that does not import it (WP111 S12) ---
    // Two wasm-host modules that differ by one import: the one without it has no fetch entry in
    // its layout, no fetch unit and no fetch export.
    if (!only || "host-fetch-size".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-fetch-size: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-fetch-size")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const body = (extra) => `const COUNT = new Int32Array(1)

export const bump = (by: i32): i32 => {
  COUNT[0] = COUNT[0] + by
  return COUNT[0]${extra}
}

export const main = (): void => {}
`
        fs.writeFileSync(at("plain.ts"), body(""))
        fs.writeFileSync(
          at("wired.ts"),
          `import { fetchState } from "nish/host/fetch"\n\n${body(" + fetchState()")}`
        )
        /** Builds `dir/<name>.ts` as a wasm-host module: its units, its layout's entries, its exports and its memory's bytes, or the failed step. */
        const built = async (name) => {
          const compiled = spawnNish(
            [
              at(`${name}.ts`),
              "--target",
              "wasm32",
              "--emit-dts",
              at(`${name}/${name}.d.ts`),
              "-o",
              `${at(`${name}-ll`)}/`,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (compiled.status !== 0) {
            return { failed: shown(compiled) }
          }
          const units = fs.readdirSync(at(`${name}-ll`)).filter((file) => file.endsWith(".ll"))
          const linked = wasmHostLink(
            [...units.map((file) => path.join(at(`${name}-ll`), file)), "runtime/runtime-wasm.c"],
            ["-o", at(`${name}/${name}.wasm`), "--profile", "wasm-host"]
          )
          if (linked.status !== 0) {
            return { failed: shown(linked) }
          }
          const loader = await import(pathToFileURL(at(`${name}/${name}.mjs`)).href)
          const bytes = fs.readFileSync(at(`${name}/${name}.wasm`))
          const loaded = loader.loadSync(bytes, {})
          return {
            units,
            layout: Object.entries(loaded.layout).map(([entry, { length, stride }]) => ({
              entry,
              bytes: length * stride,
            })),
            exports: WebAssembly.Module.exports(new WebAssembly.Module(bytes)).map((entry) => entry.name),
            memory: loaded.memory.buffer.byteLength,
          }
        }
        const plain = await built("plain")
        const wired = await built("wired")
        if (
          check(
            "host-fetch-size: a module without the import and one with it both build as wasm-host",
            plain.failed === undefined && wired.failed === undefined,
            `${plain.failed ?? ""}${wired.failed ?? ""}`
          )
        ) {
          // FETCH_CTRL, _URL, _TYPE, _SEND and _BODY: 64 + 1,024 + 128 + 16,384 + 65,536.
          const FETCH_STORAGE_BYTES = 83136
          const fetchOf = (module) => module.layout.filter(({ entry }) => entry.startsWith("FETCH_"))
          const stored = fetchOf(wired).reduce((sum, { bytes }) => sum + bytes, 0)
          check(
            `host-fetch-size: the module that imports nish/host/fetch lays out five FETCH_ arrays, ${FETCH_STORAGE_BYTES} bytes, in a memory that holds them`,
            fetchOf(wired).length === 5 &&
              stored === FETCH_STORAGE_BYTES &&
              wired.memory >= FETCH_STORAGE_BYTES,
            JSON.stringify(wired)
          )
          check(
            "host-fetch-size: the module without the import has no FETCH_ entry in its layout, no fetch unit and no fetch export",
            fetchOf(plain).length === 0 &&
              plain.units.join(",") === "plain.ll" &&
              !plain.exports.some((name) => name.includes("FETCH")) &&
              wired.exports.some((name) => name.includes("FETCH")),
            JSON.stringify(plain)
          )
          check(
            "host-fetch-size: and its memory is smaller than the other's by at least a page",
            plain.memory + 65536 <= wired.memory,
            `${plain.memory} and ${wired.memory} bytes`
          )
        }
      }
    }

    // --- the security scope sees the fetch's files, and only a record's scope covers one (WP111 S12, #3116) ---
    if (!only || "host-fetch-scope".includes(only)) {
      const scopeScript = path.join(root, "scripts", "security-scope.mjs")
      const files = ["std/host/fetch.ts", "std/host/fetch.wasm32.ts", "runtime/page-fetch.mjs"]
      /**
       * Runs the scope check over a tree holding the fetch's files, a record whose scope has
       * `rows`, and an index whose Areas row names `indexed`.
       */
      const scoped = (rows, indexed = []) => {
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-fetch-scope-"))
        const put = (rel, text) => {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        for (const file of files) {
          put(file, "")
        }
        // The directories the script walks without asking whether they are there.
        for (const walked of ["std/net", "std/crypto"]) {
          fs.mkdirSync(path.join(tree, walked), { recursive: true })
        }
        put(
          "docs/security/r.md",
          `## Scope\n\n| File | Functions |\n| --- | --- |\n${rows.map((file) => `| \`${file}\` | all |\n`).join("")}`
        )
        const area =
          indexed.length === 0
            ? ""
            : `| R | [r.md](r.md) | ${indexed.map((file) => `\`${file}\``).join(", ")} |\n`
        put(
          "docs/security/README.md",
          `## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n${area}\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n`
        )
        const res = spawnSync("node", [scopeScript, "--root", tree], { encoding: "utf8", timeout: 60000 })
        fs.rmSync(tree, { recursive: true, force: true })
        return res
      }
      for (const missing of files) {
        const res = scoped(files.filter((file) => file !== missing))
        check(
          `host-fetch-scope: security-scope refuses ${missing} alone when a record's scope names the other two`,
          res.status === 1 &&
            res.stderr.includes(`${missing}: in no record's scope`) &&
            files.every((file) => file === missing || !res.stderr.includes(`${file}:`)),
          shown(res)
        )
        const indexed = scoped(
          files.filter((file) => file !== missing),
          files
        )
        check(
          `host-fetch-scope: and still refuses ${missing} when the index's Areas row names it`,
          indexed.status === 1 && indexed.stderr.includes(`${missing}: in no record's scope`),
          shown(indexed)
        )
      }
      const full = scoped(files)
      check(
        "host-fetch-scope: and passes once a record's scope names all three",
        full.status === 0,
        shown(full)
      )
    }

    // --- nish/host/device and the page half that vibrates and shares for it (WP115 S5) ---
    // tests/link/std_host_device_wasm32/page-game.ts is a wasm game that only forwards the module's
    // functions. tests/host-device/check.mjs loads it, attaches runtime/page-device.mjs over a
    // stand-in navigator whose share refuses outside a tap, and prints a line per check; mutants.mjs
    // runs that once per guard taken out.
    if (!only || "host-device".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-device: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-device")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        // relayDatagram resolves a script from tests/host-datagram.
        const script = (name) => ["..", "host-device", name]
        const compiled = spawnNish(
          [
            "tests/link/std_host_device_wasm32/page-game.ts",
            "--target",
            "wasm32",
            "--emit-dts",
            at("game.d.ts"),
            "-o",
            `${at("ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-device: a game over nish/host/device compiles for wasm32",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [
                  at("ll/page-game.ll"),
                  at("ll/device.wasm32.ll"),
                  at("ll/text.ll"),
                  "runtime/runtime-wasm.c",
                ],
                ["-o", at("game.wasm"), "--profile", "wasm-host"]
              )
            : null
        if (
          linked !== null &&
          check("host-device: it links as a wasm-host module", linked.status === 0, shown(linked))
        ) {
          relayDatagram("host-device", script("check.mjs"), [dir], "the checks ran to the end", 58)
          relayDatagram("host-device", script("mutants.mjs"), [dir], "every mutant was run", 35)
        }
      }
    }

    /**
     * What `nish/host/<name>` costs a program that does not import it: two wasm32 builds that
     * differ by one import, of `call`. Answers each one's units and the names in its loader that
     * `storage` finds.
     */
    const hostModuleSize = (name, call, storage) => {
      const dir = path.join(buildDir, `host-${name}-size`)
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const at = (rel) => path.join(dir, rel)
      const body = (extra) =>
        `export const add = (a: i32): i32 => a + 1${extra}\n\nexport const main = (): void => {}\n`
      fs.writeFileSync(at("plain.ts"), body(""))
      fs.writeFileSync(
        at("wired.ts"),
        `import { ${call} } from "nish/host/${name}"\n\n${body(` + ${call}()`)}`
      )
      const built = (program) => {
        const compiled = spawnNish(
          [
            at(`${program}.ts`),
            "--target",
            "wasm32",
            "--emit-dts",
            at(`${program}/${program}.d.ts`),
            "-o",
            `${at(`${program}-ll`)}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        if (compiled.status !== 0) {
          return shown(compiled)
        }
        const units = fs.readdirSync(at(`${program}-ll`)).filter((file) => file.endsWith(".ll"))
        const loader = fs.readFileSync(at(`${program}/${program}.mjs`), "utf8")
        const names = [...new Set(loader.match(storage))]
        return `${units.sort().join(" ")}: ${names.sort().join(" ")}`
      }
      return { wired: built("wired"), plain: built("plain") }
    }

    // --- what nish/host/device costs a program that does not import it (WP115 S5) ---
    // Two wasm32 builds that differ by one import: the loader of the one without it lays out no
    // DEVICE_ storage, so the page loads no part for it, and there is no device unit to link.
    if (!only || "host-device-size".includes(only)) {
      const { wired, plain } = hostModuleSize("device", "deviceShareState", /DEVICE_(?:CTRL|TITLE|TEXT)\b/g)
      check(
        "host-device-size: a module that imports nish/host/device lays out its three arrays",
        wired === "device.wasm32.ll text.ll wired.ll: DEVICE_CTRL DEVICE_TEXT DEVICE_TITLE",
        wired
      )
      check(
        "host-device-size: one without the import has none of them, and no device unit",
        plain === "plain.ll: ",
        plain
      )
    }

    /**
     * The security scope sees each of `files`, those of `nish/host/<name>`, and only a record's
     * scope covers one. `others` and `all` count them in the checks' names.
     */
    const hostModuleScope = (name, files, others, all) => {
      /** Runs the scope check over a tree holding `files` and a record whose scope has `rows`. */
      const scoped = (rows) => {
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), `nish-${name}-scope-`))
        const put = (rel, text) => {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        for (const file of files) {
          put(file, "")
        }
        // The directories the script walks without asking whether they are there.
        for (const walked of ["std/net", "std/crypto"]) {
          fs.mkdirSync(path.join(tree, walked), { recursive: true })
        }
        put(
          "docs/security/r.md",
          `## Scope\n\n| File | Functions |\n| --- | --- |\n${rows.map((file) => `| \`${file}\` | all |\n`).join("")}`
        )
        put(
          "docs/security/README.md",
          "## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n"
        )
        const res = spawnSync("node", [path.join(root, "scripts", "security-scope.mjs"), "--root", tree], {
          encoding: "utf8",
          timeout: 60000,
        })
        fs.rmSync(tree, { recursive: true, force: true })
        return res
      }
      for (const missing of files) {
        const res = scoped(files.filter((file) => file !== missing))
        check(
          `host-${name}-scope: security-scope refuses ${missing} alone when a record's scope names ${others}`,
          res.status === 1 &&
            res.stderr.includes(`${missing}: in no record's scope`) &&
            files.every((file) => file === missing || !res.stderr.includes(`${file}:`)),
          shown(res)
        )
      }
      const full = scoped(files)
      check(
        `host-${name}-scope: and passes once a record's scope names ${all}`,
        full.status === 0,
        shown(full)
      )
    }

    // --- the security scope sees the device's files, and only a record's scope covers one (WP115 S5) ---
    if (!only || "host-device-scope".includes(only)) {
      const files = ["std/host/device.ts", "std/host/device.wasm32.ts", "runtime/page-device.mjs"]
      hostModuleScope("device", files, "the other two", "all three")
    }

    // --- nish/host/save and the page half that keeps a save (WP114 S5) ---
    // Two halves with one API. The page's: tests/link/std_host_save_wasm32/page-game.ts is a wasm
    // game that only forwards the module's functions, compiled with every capability denied.
    // tests/host-save/check.mjs loads it, attaches runtime/page-save.mjs over a stand-in
    // localStorage, and prints a line per check; mutants.mjs runs that once per guard taken out.
    // The desktop's: tests/host-save/desktop.mjs runs tests/link/std_host_save's program over
    // data folders of its own, two runs at a time and two copies at once.
    if (!only || "host-save".includes(only)) {
      // relayDatagram resolves a script from tests/host-datagram.
      const script = (name) => ["..", "host-save", name]
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-save: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-save")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            "tests/link/std_host_save_wasm32/page-game.ts",
            "--target",
            "wasm32",
            "--deterministic",
            "--deny",
            "clock,entropy,env,exit,ffi,fs.read,fs.write,net,process.spawn,signal,tty,unsafe",
            "--emit-dts",
            at("game.d.ts"),
            "-o",
            `${at("ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-save: a game over nish/host/save compiles for wasm32 with every capability denied",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [
                  at("ll/page-game.ll"),
                  at("ll/save.wasm32.ll"),
                  at("ll/save-place.ll"),
                  at("ll/text.ll"),
                  "runtime/runtime-wasm.c",
                ],
                ["-o", at("game.wasm"), "--profile", "wasm-host"]
              )
            : null
        if (
          linked !== null &&
          check("host-save: it links as a wasm-host module", linked.status === 0, shown(linked))
        ) {
          relayDatagram("host-save", script("check.mjs"), [dir], "the checks ran to the end", 93)
          relayDatagram("host-save", script("mutants.mjs"), [dir], "every mutant was run", 26)
        }
      }
      const dir = path.join(buildDir, "host-save-desktop")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "save")
      const native = spawnNish(
        ["tests/link/std_host_save/main.ts", "--number-mode", "i32", "-o", dir + path.sep, "--link", exe],
        { cwd: root, encoding: "utf8" }
      )
      if (check("host-save: the desktop half links as a program", native.status === 0, shown(native))) {
        // Three checks read what only Linux has, and eight preload a library that makes the
        // disk refuse part of a write.
        const linux = process.platform === "linux"
        const refuse = path.join(dir, "refuse.so")
        let args = [exe]
        if (linux && HAS_CLANG) {
          const so = spawnSync(
            "clang",
            [
              "-shared",
              "-fPIC",
              "-O2",
              "-Wall",
              "-Werror",
              path.join(root, "tests/host-save/refuse.c"),
              "-o",
              refuse,
              "-ldl",
            ],
            { encoding: "utf8", timeout: 60_000 }
          )
          check("host-save: the library that refuses part of a write builds", so.status === 0, shown(so))
          args = [exe, refuse]
        } else {
          skip(
            "host-save: a disk that refuses part of a write: an LD_PRELOAD library, on Linux with clang only"
          )
        }
        const most = (linux ? 40 : 37) + (args.length > 1 ? 8 : 0)
        relayDatagram("host-save", script("desktop.mjs"), args, "the desktop checks ran to the end", most)
      }
    }

    // --- what nish/host/save costs a program that does not import it (WP114 S5) ---
    // Two wasm32 builds that differ by one import: the loader of the one without it lays out no
    // SAVE_ storage, so the page loads no part for it, and there is no save unit to link.
    if (!only || "host-save-size".includes(only)) {
      const { wired, plain } = hostModuleSize("save", "saveState", /SAVE_(?:CTRL|TEXT)\b/g)
      check(
        "host-save-size: a module that imports nish/host/save lays out its two arrays",
        wired === "save-place.ll save.wasm32.ll text.ll wired.ll: SAVE_CTRL SAVE_TEXT",
        wired
      )
      check(
        "host-save-size: one without the import has none of them, and no save unit",
        plain === "plain.ll: ",
        plain
      )
    }

    // --- the security scope sees the save's files, and only a record's scope covers one (WP114 S5) ---
    if (!only || "host-save-scope".includes(only)) {
      const files = [
        "std/host/save.ts",
        "std/host/save.wasm32.ts",
        "std/host/save-place.ts",
        "runtime/page-save.mjs",
      ]
      hostModuleScope("save", files, "the other three", "all four")
    }

    // --- examples/game-net-chat: two players over one server (WP102 S5) ---
    // examples/game-net-chat/build.mjs links the game and its server;
    // examples/game-net-chat/check.mjs starts the server and runs two players
    // against it, each runtime/page-game.mjs under Node with a real WebSocket, and
    // prints a line per check.
    if (!only || "game-net-chat".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`game-net-chat: ${why}`)
      } else {
        const out = path.join(buildDir, "game-net-chat")
        // A build of this test's own, so an older one without the build's marker is no obstacle.
        fs.rmSync(out, { recursive: true, force: true })
        const built = spawnSync("node", ["examples/game-net-chat/build.mjs", "--nish", NISH, "--out", out], {
          cwd: root,
          encoding: "utf8",
        })
        if (
          check(
            "game-net-chat: examples/game-net-chat/build.mjs builds the game and its server",
            built.status === 0,
            shown(built)
          )
        ) {
          // The count is pinned, as game-page's is: a check that goes missing is caught.
          const GAME_NET_CHAT_CHECKS = 16
          const res = spawnSync(
            process.execPath,
            [path.join(root, "examples", "game-net-chat", "check.mjs"), out],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const lines = res.stdout.split("\n")
          const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
          const counted = lines.find((line) => line.startsWith("checks: "))
          check(
            "game-net-chat: the checks ran to the end",
            res.status === 0 &&
              counted === `checks: ${results.length}` &&
              results.length === GAME_NET_CHAT_CHECKS,
            shown(res)
          )
          for (const line of results) {
            const ok = line.startsWith("ok ")
            const rest = ok ? line.slice(3) : line.slice(7)
            const tab = rest.indexOf("\t")
            check(
              `game-net-chat: ${tab < 0 ? rest : rest.slice(0, tab)}`,
              ok,
              tab < 0 ? "" : rest.slice(tab + 1)
            )
          }
        }
      }
    }
  }

  if (dealtHere("netReadSplit")) {
    // net read in place S1 (#3405): requests split across receives. The program
    // in tests/link/net_read_split starts itself as a child that serves
    // `Http1Server` on a `NET_LISTEN_RING` listener and on a plain (epoll) one.
    // The parent sends a 300-byte GET split at every offset, a pipelined pair
    // split at every offset, a 3000-byte POST at 24 seeded splits (its seed is
    // printed; `split --seed N` reruns it) and a WebSocket frame split at every
    // offset, each pausing 20 ms between the pieces, and each answer must match
    // the answer to the request sent whole. The child counts the receives of ten
    // raw splits per listener and fails by name on any count but two, so a pause
    // too short to split the receive is a red check, never a quiet pass; and it
    // reads a ring connection's 100 and then 2000 bytes with `netRead` lengths of
    // 1 to 7 at an offset above 0. Exit 2 with "rings refused: " is the kernel
    // refusing io_uring, a counted skip.
    if (!only || "net_read_split".includes(only)) {
      const name = "net_read_split: split requests on ring and epoll listeners"
      if (!HAS_CLANG || process.platform !== "linux") {
        skip("net_read_split: io_uring listeners are Linux's, and this host has no clang or is not Linux")
      } else {
        const dir = path.join(buildDir, "net_read_split")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "split")
        const c = spawnNish([path.join(linkDir, "net_read_split", "split.ts"), "--link", exe], {
          cwd: root,
          encoding: "utf8",
          timeout: 300000,
        })
        const r = c.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 180000 }) : null
        if (r !== null && r.status === 2 && r.stdout.includes("rings refused: ")) {
          skip(`${name}: this kernel refuses io_uring (${r.stdout.trim().split("\n")[0]})`)
        } else {
          const detail =
            r === null ? `does not compile and link\n${shown(c)}` : `signal ${r.signal}\n${shown(r)}`
          check(`${name}: the program exits 0`, r !== null && r.status === 0, detail)
          for (const line of [
            "ring: the GET answered alike at all 299 splits",
            "ring: the pipelined pair answered alike at all 169 splits",
            "ring: the POST answered alike at 24 seeded splits",
            "ring: the WebSocket frame answered alike at all 45 splits",
            "epoll: the GET answered alike at all 299 splits",
            "epoll: the pipelined pair answered alike at all 169 splits",
            "epoll: the POST answered alike at 24 seeded splits",
            "epoll: the WebSocket frame answered alike at all 45 splits",
            "ring: 10 raw splits each came as two receives",
            "epoll: 10 raw splits each came as two receives",
          ]) {
            check(`${name}: ${line}`, r !== null && r.stdout.includes(`${line}\n`), detail)
          }
          check(
            `${name}: ring: short reads of 1 to 7 bytes at offset 5 took 2100 bytes in order`,
            r !== null &&
              /^ring: short reads of 1 to 7 bytes at offset 5 took 2100 bytes in order in \d+ reads$/m.test(
                r.stdout
              ),
            detail
          )
        }
      }
    }
  }
}

export const netMultipartSections = () => {
  if (!picks("netMultipart")) {
    return
  }
  // MP-19: `nish/net/multipart-random` draws from `crypto.getRandomValues`, which
  // wasm32 refuses (NL2404), and `nish/net/multipart` must never import it: the
  // first program reads and writes a form and compiles, and the second imports
  // the drawing module and does not.
  if (!only || "net_multipart".includes(only) || "net_multipart_random".includes(only)) {
    const compileWasm = (dir, file) => {
      const outDir = path.join(buildDir, `${dir}-wasm`) + path.sep
      fs.rmSync(outDir, { recursive: true, force: true })
      return spawnNish(
        [path.join(linkDir, dir, file), "--target", "wasm32", "-o", outDir, "--allow-panics"],
        {
          cwd: root,
          encoding: "utf8",
          timeout: 120_000,
          killSignal: "SIGKILL",
        }
      )
    }
    const writes = compileWasm("net_multipart", "wasm.ts")
    check(
      "net_multipart: a wasm32 program that writes a form and reads it compiles",
      writes.status === 0,
      shown(writes)
    )
    const draws = compileWasm("net_multipart_random", "main.ts")
    check(
      "net_multipart_random: a wasm32 program that draws a boundary is refused with NL2404",
      draws.status === 1 && draws.stderr.includes("`crypto.getRandomValues` reaches the operating system"),
      shown(draws)
    )
  }

  // The bodies `MultipartWriter` writes, read by the form parser of Node's own
  // `fetch` rather than by the reader that shares a module with the writer. Each
  // `form <Content-Type>|<hex>` line of the fixture's expected.out, which the
  // link loop holds the program to, is parsed with `Response.formData`.
  if (!only || "net_multipart".includes(only)) {
    const forms = fs
      .readFileSync(path.join(linkDir, "net_multipart", "expected.out"), "utf8")
      .split("\n")
      .filter((line) => line.startsWith("form "))
      .map((line) => line.slice("form ".length))
    const parse = String.raw`
    const read = async (form) => {
      const bar = form.lastIndexOf("|")
      const headers = { "content-type": form.slice(0, bar) }
      const parsed = await new Response(Buffer.from(form.slice(bar + 1), "hex"), { headers }).formData()
      const parts = []
      for (const [name, value] of parsed) {
        parts.push(typeof value === "string"
          ? [name, value]
          : [name, value.name, value.type, Buffer.from(await value.arrayBuffer()).toString("hex")])
      }
      return parts
    }
    console.log(JSON.stringify(await Promise.all(JSON.parse(process.argv[1]).map(read))))
  `
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", parse, JSON.stringify(forms)], {
      encoding: "utf8",
      timeout: 60_000,
      killSignal: "SIGKILL",
    })
    const hex = (text) => Buffer.from(text).toString("hex")
    const wanted = [
      [
        ["title", "Holiday"],
        ["notes", "one\r\ntwo\r\n"],
        ["empty", ""],
        ["nothing", "nothing.txt", "text/plain", ""],
        [
          "photo",
          "beach.jpg",
          "image/jpeg",
          Buffer.from(Array.from({ length: 300 }, (_, i) => i & 255)).toString("hex"),
        ],
      ],
      [
        ['say "hi"\r\n', "1"],
        ["na\u00efve", 'my "file"\n.txt', "application/octet-stream", hex("\u00e9")],
      ],
      [
        ["a\\", "C:\\d\\", "text/plain", hex("1")],
        ["b\\", "2"],
      ],
      [["near", "near", "text/plain", hex("--\r\n--Xy\r\n--XyY--\r\n\r\n--")]],
    ]
    check(
      "net_multipart: Node's Response.formData reads every field and file back",
      r.status === 0 && r.stdout.trim() === JSON.stringify(wanted),
      `wanted ${JSON.stringify(wanted)}\n${shown(r)}`
    )
  }
}

export const netStaticSections = async () => {
  if (!picks("netStatic")) {
    return
  }
  // ---- `nish/net/static` in the http-app example, sandboxed, to curl (WP43 S3) ----
  //
  // `tests/link/net_static` drives `StaticFiles` with scripted Nish clients;
  // this asks curl, a client somebody else wrote, the same of the example a
  // user runs. The example is built with `--sandbox --allow
  // net,signal,clock,fs.read=<www>`, the grants its `main` reaches with the
  // directory as the only one it may read, and serves `--static <www>`: a file
  // with its type and ETag, a range, a 304 for that ETag, the `.br` and `.gz`
  // siblings, and a 404 for a symbolic link out of the directory and for a
  // `..` curl sends as it is. Then the same binary is pointed at a directory
  // beside the scope: Landlock refuses resolving it, so the file there that an
  // unsandboxed build would serve is a 404. Each server must stop on SIGINT and
  // exit 0.
  if (!only || "net_static".includes(only) || "http-app".includes(only)) {
    const dir = path.join(buildDir, "net-static-app")
    fs.rmSync(dir, { recursive: true, force: true })
    const www = path.join(dir, "www")
    const beside = path.join(dir, "beside")
    fs.mkdirSync(www, { recursive: true })
    fs.mkdirSync(beside, { recursive: true })
    const css = "body { color: red }\n"
    fs.writeFileSync(path.join(www, "site.css"), css)
    fs.writeFileSync(path.join(www, "site.css.br"), "not really brotli")
    fs.writeFileSync(path.join(www, "site.css.gz"), zlib.gzipSync(css))
    fs.writeFileSync(path.join(beside, "secret.txt"), "beside the scope\n")
    fs.symlinkSync(path.join(beside, "secret.txt"), path.join(www, "escape.txt"))
    if (process.platform !== "linux" || !HAS_CLANG) {
      skip(
        "net_static app: --sandbox confines through Linux system calls, and this host is not Linux with clang"
      )
    } else if (!has("curl")) {
      skip("net_static app: curl is not installed, so no third-party client asks the example for its files")
    } else {
      const exe = path.join(dir, "http-app")
      const built = spawnNish(
        [
          path.join(root, "examples", "http-app", "main.ts"),
          "--sandbox",
          "--allow",
          `net,signal,clock,fs.read=${www}`,
          "-o",
          dir + path.sep,
          "--link",
          exe,
        ],
        { cwd: root, encoding: "utf8" }
      )
      if (
        check(
          "net_static app: examples/http-app links under --sandbox --allow net,signal,clock,fs.read=<www>",
          built.status === 0,
          shown(built)
        )
      ) {
        /** Starts the example on a free port serving `files`: its port (0 if it never listened), its output so far and its end. */
        const start = async (files) => {
          const port = await new Promise((resolve) => {
            const probe = net.createServer()
            probe.listen(0, "127.0.0.1", () => {
              const { port: free } = probe.address()
              probe.close(() => resolve(free))
            })
          })
          const server = spawn(exe, [String(port), "--static", files], {
            cwd: root,
            stdio: ["ignore", "pipe", "pipe"],
          })
          const said = { out: "" }
          const timer = setTimeout(() => server.kill("SIGKILL"), 60000)
          const done = new Promise((resolve) =>
            server.on("close", (code, signal) => {
              clearTimeout(timer)
              resolve({ code, signal })
            })
          )
          server.stdout.on("data", (chunk) => {
            said.out += chunk
          })
          server.stderr.on("data", (chunk) => {
            said.out += chunk
          })
          const listening = await new Promise((resolve) => {
            server.stdout.on("data", () => {
              if (said.out.includes(`listening on port ${port}\n`)) {
                resolve(true)
              }
            })
            server.on("close", () => resolve(false))
          })
          return { server, port: listening ? port : 0, said, done }
        }
        /** A curl GET of `target` with `args`: its exit, status, lower-cased head and body bytes. */
        const get = (port, target, args = []) => {
          const head = path.join(dir, "head.txt")
          const body = path.join(dir, "body.bin")
          fs.rmSync(head, { force: true })
          fs.rmSync(body, { force: true })
          const r = spawnSync(
            "curl",
            [
              "-sS",
              "--max-time",
              "10",
              "--path-as-is",
              "-D",
              head,
              "-o",
              body,
              ...args,
              `http://127.0.0.1:${port}${target}`,
            ],
            { encoding: "utf8" }
          )
          const text = fs.existsSync(head) ? fs.readFileSync(head, "utf8").toLowerCase() : ""
          const m = /^http\/[\d.]+ (\d{3})/.exec(text)
          return {
            code: r.status,
            status: m === null ? 0 : Number(m[1]),
            head: text,
            body: fs.existsSync(body) ? fs.readFileSync(body) : Buffer.alloc(0),
            err: String(r.stderr),
          }
        }
        const said = (r) =>
          `curl exit ${r.code} ${r.err}\n${r.head}${r.body.toString("latin1").slice(0, 200)}`
        const stop = async (s, what) => {
          if (s.port > 0) {
            s.server.kill("SIGINT")
          }
          const ended = await s.done
          check(
            `net_static app: ${what}: SIGINT stops the example, exit 0`,
            s.port > 0 && ended.code === 0,
            `exit ${ended.code} signal ${ended.signal}\n${s.said.out}`
          )
        }

        const inside = await start(www)
        if (
          check(
            "net_static app: the sandboxed example listens with --static <www>",
            inside.port > 0,
            inside.said.out
          )
        ) {
          const p = inside.port
          const file = get(p, "/static/site.css")
          check(
            "net_static app: curl GETs a file, 200 as text/css with its body, its ETag and Vary",
            file.code === 0 &&
              file.status === 200 &&
              file.head.includes("content-type: text/css; charset=utf-8\r\n") &&
              file.head.includes("vary: accept-encoding\r\n") &&
              file.body.toString() === css,
            said(file)
          )
          const tag = /^etag: ("[^"\r\n]+")\r$/m.exec(file.head)
          const fresh = get(p, "/static/site.css", [
            "-H",
            `If-None-Match: ${tag === null ? '"none"' : tag[1]}`,
          ])
          check(
            "net_static app: curl with If-None-Match of that ETag, 304 with no body",
            tag !== null && fresh.status === 304 && fresh.body.length === 0,
            said(fresh)
          )
          const part = get(p, "/static/site.css", ["-r", "5-9"])
          check(
            "net_static app: curl -r 5-9, 206 with Content-Range bytes 5-9/20",
            part.status === 206 &&
              part.head.includes("content-range: bytes 5-9/20\r\n") &&
              part.body.toString() === css.slice(5, 10),
            said(part)
          )
          const br = get(p, "/static/site.css", ["-H", "Accept-Encoding: br, gzip"])
          check(
            "net_static app: Accept-Encoding br, gzip: the .br sibling as br, the type of the file",
            br.status === 200 &&
              br.head.includes("content-encoding: br\r\n") &&
              br.head.includes("content-type: text/css; charset=utf-8\r\n") &&
              br.body.toString() === "not really brotli",
            said(br)
          )
          const gz = get(p, "/static/site.css", ["--compressed", "-H", "Accept-Encoding: gzip"])
          check(
            "net_static app: curl --compressed with gzip alone: the .gz sibling, which curl decodes to the file",
            gz.status === 200 && gz.head.includes("content-encoding: gzip\r\n") && gz.body.toString() === css,
            said(gz)
          )
          const escaped = get(p, "/static/escape.txt")
          check(
            "net_static app: a symbolic link out of the directory is 404",
            escaped.status === 404 && !escaped.body.toString().includes("beside the scope"),
            said(escaped)
          )
          const dots = get(p, "/static/../beside/secret.txt")
          check(
            "net_static app: a `..` sent as it is is 404",
            dots.status === 404 && !dots.body.toString().includes("beside the scope"),
            said(dots)
          )
          // #2399: the example builds with no panic site, so a request line the
          // codec refuses is answered, never a crash, and the next one served.
          const malformed = await new Promise((resolve) => {
            const sock = net.connect(p, "127.0.0.1", () => sock.write("GARBAGE \x01\r\n\r\n"))
            let got = ""
            sock.on("data", (chunk) => (got += chunk))
            sock.on("close", () => resolve(got))
            sock.on("error", (e) => resolve(`error: ${e.message}`))
            setTimeout(() => sock.destroy(), 5000)
          })
          const after = get(p, "/static/site.css")
          check(
            "net_static app: a malformed request line is answered 400, and the next request is served 200",
            malformed.startsWith("HTTP/1.1 400 ") && after.status === 200 && after.body.toString() === css,
            `${JSON.stringify(malformed.slice(0, 80))}\n${said(after)}`
          )
        }
        await stop(inside, "inside the scope")

        // Whether the kernel has Landlock: without it the sandbox cannot hold
        // reads to the scope, and the directory beside it would be served.
        const abiProbe = path.join(dir, "abi")
        fs.writeFileSync(
          `${abiProbe}.c`,
          "#include <stdio.h>\n#include <unistd.h>\n#include <sys/syscall.h>\n" +
            'int main(void) { long r = syscall(444, NULL, 0, 1); printf("%ld\\n", r < 0 ? 0 : r); return 0; }\n'
        )
        const a = spawnSync("clang", ["-O2", `${abiProbe}.c`, "-o", abiProbe], {
          cwd: root,
          encoding: "utf8",
        })
        const abi = a.status === 0 ? Number(spawnSync(abiProbe, { encoding: "utf8" }).stdout.trim()) : 0
        if (a.status !== 0) {
          check("net_static app: the Landlock ABI probe compiles", false, shown(a))
        } else if (abi < 1) {
          skip(
            "net_static app: this kernel has no Landlock (ABI 0), so --sandbox cannot hold fs.read to its scope and the directory beside it was not asked for"
          )
        } else {
          const outside = await start(beside)
          if (
            check(
              "net_static app: the same binary listens with --static <beside the scope>",
              outside.port > 0,
              outside.said.out
            )
          ) {
            const refused = get(outside.port, "/static/secret.txt")
            check(
              "net_static app: beside fs.read=<www>, Landlock refuses the directory and its file is 404",
              refused.status === 404 && !refused.body.toString().includes("beside the scope"),
              said(refused)
            )
          }
          await stop(outside, "beside the scope")
        }
      }
    }
  }
  // ---- How a file is found: the no-links open and what stands in for it ----
  //
  // `StaticFiles` opens a file with `fileOpenNoLinks`, which needs Linux 5.6's
  // `openat2`, and falls back to resolving the name where the kernel refuses
  // the call. `tests/static-tree.js` asks the example, built without a
  // sandbox so that only the library stands between a client and a link, for
  // everything in a hostile directory while it changes, three times: with the
  // call, and with a seccomp filter that answers `ENOSYS` and then `EPERM`.
  // All three must answer alike and leave no descriptor behind. Then the
  // directory a file is in is exchanged with a link that leaves the root,
  // thousands of times a second, while the file is asked for. That race is
  // what the fallback cannot win (STATIC-10), so it is held only with the call.
  if (!only || "net_static".includes(only) || "http-app".includes(only)) {
    if (process.platform !== "linux" || !HAS_CLANG) {
      skip("net_static tree: openat2 is Linux's and the helpers need clang, so the open is not compared")
      return
    }
    const dir = path.join(buildDir, "net-static-tree")
    clearTree(dir)
    fs.mkdirSync(dir, { recursive: true })
    const link = async (name, entry) => {
      const exe = path.join(dir, name)
      const args = [path.join(root, ...entry), "-o", path.join(dir, `${name}-ll`) + path.sep, "--link", exe]
      const built = await spawnAsync(NISH, withAllowPanics(NISH, args), { cwd: root, encoding: "utf8" })
      return check(`net_static tree: ${entry.join("/")} links`, built.status === 0, shown(built)) ? exe : null
    }
    // Android's filter for an app may kill a process for a call it does not
    // list, so the runtime built for it must answer ENOSYS without the call.
    for (const [system, flags, calls] of [
      ["Linux", [], true],
      ["Android", ["-D__ANDROID__"], false],
    ]) {
      const host = path.join(root, "runtime", "runtime-host.c")
      const ir = spawnSync("clang", ["-O2", ...flags, "-S", "-emit-llvm", host, "-o", "-"], {
        encoding: "utf8",
      })
      const body = /^define [^\n]*@nish_file_open_no_links\([\s\S]*?^\}/m.exec(ir.stdout)?.[0] ?? ""
      const right = calls
        ? /@syscall\(i64[^,]*\b437\b/.test(body)
        : body.includes("ret i32 -38") && !body.includes("call ")
      check(
        `net_static tree: fileOpenNoLinks ${calls ? "makes" : "never makes"} the openat2 call on ${system}`,
        right,
        shown(ir).slice(0, 2000) + body
      )
    }
    const [exe, unit] = await Promise.all([
      link("http-app", ["examples", "http-app", "main.ts"]),
      link("net_static", ["tests", "link", "net_static", "main.ts"]),
    ])
    if (exe === null || unit === null) {
      return
    }
    const where = path.join(dir, "tree")
    const wanted = new Map()
    /** Asks `command`'s server for the whole tree and holds what must be so however the file was found. */
    const held = async (what, command, layout) => {
      const run = await askTree(command, where, root, layout)
      const leaks =
        layout === "slash"
          ? []
          : [...run.answers].filter(([, said]) => said.includes(OUTSIDE)).map(([key]) => key)
      check(
        `net_static tree: ${what}: no answer holds a file outside the root`,
        leaks.length === 0,
        leaks.join("\n")
      )
      check(
        `net_static tree: ${what}: no descriptor is left open, and the server stops with 0`,
        run.after === run.before && run.ended === 0,
        `${run.before} before, ${run.after} after, ended ${run.ended}`
      )
      return run
    }
    for (const layout of ["plain", "via", "slash"]) {
      wanted.set(layout, await held(`root ${layout}`, [exe], layout))
    }
    const plain = wanted.get("plain").answers
    const status = (name, round = "as built") => plain.get(`${round}: GET ${name} `)?.slice(9, 12)
    for (const [code, names] of [
      [
        "200",
        "plain.txt both.css sub/index.html in.txt in-absolute.txt in-round.txt in-chain.txt in-dir/index.html out-in.txt",
      ],
      ["404", "out.txt out-absolute.txt out-chain.txt out-dir/secret.txt out-null dangling.txt loop-a fifo"],
      [
        "404",
        "in-fifo socket unreadable.txt shut/inside.txt sub in-dir .hidden missing.txt ../out/secret.txt",
      ],
    ]) {
      const wrong = names.split(" ").filter((name) => status(name) !== code)
      check(
        `net_static tree: ${code} for ${names}`,
        wrong.length === 0,
        wrong.map((n) => `${n} ${status(n)}`).join()
      )
    }
    for (const [round, code] of [
      ["files replaced by links that leave", "404"],
      ["the links replaced by other files", "200"],
      ["the root renamed and another put in its place", "200"],
      ["the root replaced by a link that leaves", "404"],
      ["a parent of the root replaced by a link", "404"],
    ]) {
      check(`net_static tree: plain.txt is ${code} after ${round}`, status("plain.txt", round) === code)
    }
    const text = fs.readFileSync(path.join(root, "tests", "link", "net_static", "expected.out"), "utf8")
    const refused = ["ENOSYS", "EPERM"]
      .map((errno) => ({ errno, helper: noOpenat2Helper(dir, "net_static tree", errno) }))
      .filter(({ helper }) => helper !== null)
    for (const { errno, helper } of refused) {
      for (const layout of ["plain", "via", "slash"]) {
        const run = await held(`root ${layout} with openat2 refused by ${errno}`, [helper, exe], layout)
        const moved = treeDifferences(wanted.get(layout), run)
        check(
          `net_static tree: root ${layout}: ${run.answers.size} requests are answered alike with openat2 refused by ${errno}`,
          moved.length === 0,
          moved.join("\n")
        )
      }
    }
    // The unit writes its files under `build/link`, in a directory of its own
    // for each refusal so that it never meets the link loop's run of the same
    // program. It listens on ports the kernel picks, so the two run at once.
    const unitRun = async ({ errno, helper }) => {
      const cwd = path.join(dir, `unit-${errno}`)
      fs.mkdirSync(path.join(cwd, "build", "link"), { recursive: true })
      // It serves the links git keeps beside it by their path in the repository.
      fs.symlinkSync(path.join(root, "tests"), path.join(cwd, "tests"))
      const run = await spawnAsync(helper, [unit], {
        cwd,
        encoding: "utf8",
        timeout: 60_000,
        killSignal: "SIGKILL",
      })
      check(
        `net_static tree: tests/link/net_static prints the same with openat2 refused by ${errno}`,
        run.status === 0 && run.stdout === text,
        shown(run)
      )
    }
    await Promise.all(refused.map(unitRun))
    const seen = await raceSwap([exe], where, root, 1500)
    check(
      "net_static tree: a directory exchanged with a link that leaves the root never serves a file from outside",
      seen !== null && seen.outside === 0 && seen.inside > 0 && seen.neither > 0 && seen.ended === 0,
      JSON.stringify(seen)
    )
  }
}

export const netUrlEncodeSections = () => {
  if (!picks("netUrlEncode")) {
    return
  }
  // `nish/net/url`'s encoders and its form writer. The link loop runs `main.ts`
  // natively; here it runs under the Node prelude and prints the same bytes, and
  // four things `main.ts` cannot show are checked beside it: what the encoders
  // allocate, text that is no valid UTF-8 on each side, a body a server reads
  // back, and that the checked-in vectors are what Node writes today.
  if (!only || "net_url_encode".includes(only) || only.startsWith("net_url_encode")) {
    const dir = path.join(linkDir, "net_url_encode")
    const timeout = 120_000
    const underNode = runUnderPrelude(path.join(dir, "main.ts"), [], "main", { timeout })
    check(
      "link/net_url_encode: under the Node prelude it exits 0 and prints expected.out",
      underNode.status === 0 && underNode.stdout === fs.readFileSync(path.join(dir, "expected.out"), "utf8"),
      shown(underNode)
    )
    const units = runUnderPrelude(path.join(dir, "units.ts"), [], "main", { timeout })
    const unitsWant = new URLSearchParams([
      ["half", "a\ud800b"],
      ["other half", "\udc00"],
      ["half then text", "\ud800\ue000"],
      ["whole", "\ud83d\ude00"],
    ])
    check(
      "link/net_url_encode: under the Node prelude FormWriter writes half a surrogate pair as URLSearchParams does",
      units.status === 0 && units.stdout === `${unitsWant}\n`,
      shown(units)
    )
    const generated = path.join(buildDir, "net_url_encode_vectors.ts")
    const generator = spawnSync(process.execPath, [path.join(dir, "generate.mjs"), generated], {
      encoding: "utf8",
      timeout,
    })
    check(
      "link/net_url_encode: vectors.ts is what generate.mjs writes",
      generator.status === 0 &&
        fs.readFileSync(generated, "utf8") === fs.readFileSync(path.join(dir, "vectors.ts"), "utf8"),
      shown(generator)
    )
    if (HAS_CLANG) {
      const native = (name) => {
        const outDir = path.join(buildDir, `net_url_encode_${name}`) + path.sep
        const exe = path.join(outDir, "app")
        const entry = path.join(dir, `${name}.ts`)
        const built = spawnNish([entry, "-o", outDir, "--link", exe, ...linkProfile("net_url_encode")], {
          cwd: root,
          encoding: "utf8",
          timeout,
        })
        return built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout }) : built
      }
      const alloc = native("alloc")
      const kept = /^finish kept ([1-9][0-9]*), one array of its length ([0-9]+)$/m.exec(alloc.stdout)
      check(
        "link/net_url_encode: 10,000 rounds of percentEncode and percentEncodedLength leave Arena.used() where it was",
        alloc.status === 0 &&
          /^rounds 10000 failures 0 encoders kept 0 checksum [1-9][0-9]*\n/.test(alloc.stdout),
        shown(alloc)
      )
      check(
        "link/net_url_encode: FormWriter.finish allocates its body once and nothing else",
        alloc.status === 0 && kept !== null && kept[1] === kept[2],
        shown(alloc)
      )
      const bytes = native("units")
      check(
        "link/net_url_encode: natively FormWriter writes the bytes of text that is no valid UTF-8 as they are",
        bytes.status === 0 &&
          bytes.stdout ===
            "half=a%ED%A0%80b&other+half=%ED%B0%80&half+then+text=%ED%A0%80%EE%80%80&whole=%F0%9F%98%80\n",
        shown(bytes)
      )
      const fetched = native("fetch")
      check(
        "link/net_url_encode: a form body sent with fetchSync gives its server the same pairs",
        fetched.status === 0 && fetched.stdout === "the server read the same 7 pairs\n",
        shown(fetched)
      )
    } else {
      skip("skipped: link/net_url_encode: no clang, so alloc.ts, units.ts and fetch.ts are not built")
    }
  }

  // WP49 stage 6: a turn of `serveOn` reads each clock once for all the
  // connections it reads, and the monotonic one once more for each batch it
  // sends. The program answers 128 connections one request each and then a burst
  // of four each, 640 answers, with its client in the same process; `clocks.c`,
  // preloaded, counts its readings. 261 of the wall clock and 1,807 of the
  // monotonic one were read when this was written; the merge base of stage 6 read
  // 897 and 2,315. The bounds sit between: without `pinDate` the first is 896,
  // and without a `tick` the second is 1,931 (the one in `flush`), 2,191 (the one
  // in `turn`) or 2,315 (both).
  if (!only || "net_serve_many_bursts".includes(only) || only.startsWith("net_serve_many_bursts")) {
    const name =
      "link/net_serve_many_bursts: a turn that answers many connections reads the clocks once a turn and once a sent batch, not once a connection"
    if (process.platform === "linux" && HAS_CLANG) {
      const outDir = path.join(buildDir, "net_serve_many_bursts_clocks") + path.sep
      fs.mkdirSync(outDir, { recursive: true })
      const dir = path.join(linkDir, "net_serve_many_bursts")
      const exe = path.join(outDir, "app")
      const clocks = path.join(outDir, "clocks.so")
      const so = spawnSync(
        "clang",
        ["-shared", "-fPIC", "-O2", "-Wall", "-Werror", path.join(dir, "clocks.c"), "-o", clocks, "-ldl"],
        {
          encoding: "utf8",
        }
      )
      const built = spawnNish(
        [path.join(dir, "main.ts"), "-o", outDir, "--link", exe, ...linkProfile("net_serve_many_bursts")],
        {
          cwd: root,
          encoding: "utf8",
          timeout: 120_000,
        }
      )
      const failed = [so, built].find((step) => step.status !== 0) ?? null
      const run =
        failed ??
        spawnSync(exe, [], { encoding: "utf8", timeout: 60_000, env: { ...process.env, LD_PRELOAD: clocks } })
      const read = /^clocks: (\d+) wall, (\d+) monotonic$/m.exec(run.stderr)
      check(
        name,
        failed === null &&
          run.status === 0 &&
          read !== null &&
          Number(read[1]) > 0 &&
          Number(read[1]) < 500 &&
          Number(read[2]) < 1900,
        shown(run)
      )
    } else {
      skip(`${name}: counted with an LD_PRELOAD library, on Linux with clang only`)
    }
  }
}

export const netSseAllocSections = () => {
  if (!picks("netSseAlloc")) {
    return
  }
  // --- nish/net/sse: only the constructor and lastEventId allocate ---
  // std/net/sse.ts says a parser reads a stream of any length in the memory its
  // constructor took. This reads the module's IR as tests/link/net_sse compiles
  // it: outside the constructor (with the helper that fills its buffers) and
  // `lastEventId`, every `call` must be an LLVM intrinsic, or a function read
  // here that is not one of those, so an allocation fails it, by name.
  if (!only || "net_sse_alloc".includes(only)) {
    const dir = path.join(buildDir, "net_sse_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "net_sse", "main.ts"), ALLOW_PANICS, "-o", dir],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 120_000,
      }
    )
    const irOf = (file) => {
      const ll = path.join(dir, file)
      return built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
    }
    const ir = irOf("sse.ll")
    // `tryCopyBytes` is the one function it takes from another module.
    const copy = irOf("bytes.ll").match(/^define [^@]*@nish\.tryCopyBytes\([\s\S]*?^\}/m)?.[0] ?? ""
    const calls = new Map(
      [...`${ir}\n${copy}`.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [
        m[1],
        [...m[0].matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)].map((c) => c[1]),
      ])
    )
    const method = (name) => `nish.SseParser.${name}`
    const allocates = new Set([
      "nish_alloc_struct",
      "nish.zeros",
      method("constructor"),
      method("lastEventId"),
    ])
    const outside = [...calls]
      .filter(([name]) => !allocates.has(name))
      .flatMap(([name, callees]) =>
        callees
          .filter((c) => !c.startsWith("llvm.") && (!calls.has(c) || allocates.has(c)))
          .map((c) => `${name} calls ${c}`)
      )
    const missing = ["feed", "next", "buffer", "end"].map(method).filter((name) => !calls.has(name))
    // The two that do allocate are seen to, so the scan can see an allocation.
    const seen =
      (calls.get("nish.zeros") ?? []).includes("nish_alloc_struct") &&
      (calls.get(method("lastEventId")) ?? []).includes("nish_str_new")
    check(
      "nish/net/sse: only the constructor and lastEventId allocate",
      ir !== "" && missing.length === 0 && seen && outside.length === 0,
      ir === ""
        ? shown(built)
        : `not defined in sse.ll: ${missing.join(", ") || "none"}; allocations seen where expected: ${seen}; calls that may allocate: ${outside.join(", ") || "none"}`
    )
    // The null path: nothing above its `ret i8* null` calls, and a string is built below it.
    const lastId = ir.match(/^define [^@]*@nish\.SseParser\.lastEventId\([\s\S]*?^\}/m)?.[0] ?? ""
    const [beforeNull, afterNull = ""] = lastId.split("  ret i8* null\n")
    check(
      "nish/net/sse: lastEventId builds no string when it answers null",
      !/\bcall\b/.test(beforeNull) && afterNull.includes("@nish_str_new("),
      lastId || "lastEventId is not defined in sse.ll"
    )
  }
}

export const netRelayF64Sections = async () => {
  if (!picks("netRelayF64")) {
    return
  }
  // --- net_relay and net_relay_f64 share no scratch directory ---
  // The link pool runs the two at once, and both rewrite a certificate and a key
  // while a watcher polls them. When they named one directory each read the
  // other's half-written files (#1689). Run apart, each in an empty directory of
  // its own, so this fails on the path itself and not on the timing.
  if (!only || "net_relay_f64".includes(only)) {
    for (const name of ["net_relay", "net_relay_f64"]) {
      const argsFile = path.join(linkDir, name, "args")
      const args = fs.existsSync(argsFile)
        ? fs.readFileSync(argsFile, "utf8").trim().split(/\s+/).filter(Boolean)
        : []
      const dir = path.join(buildDir, "link", `${name}.scratch`)
      fs.rmSync(dir, { recursive: true, force: true })
      const work = path.join(dir, "work")
      fs.mkdirSync(path.join(work, "build"), { recursive: true })
      const exe = path.join(dir, "app")
      const built = spawnNish(
        [path.join(linkDir, name, "main.ts"), "-o", dir + path.sep, "--link", exe, ...args],
        { cwd: root, encoding: "utf8", timeout: 300_000 }
      )
      if (!check(`${name}: links for the scratch directory checks`, built.status === 0, shown(built))) {
        continue
      }
      const clean = await runNative(name, exe, [], { cwd: work, encoding: "utf8" })
      const made = fs.readdirSync(path.join(work, "build"))
      check(
        `${name}: writes under build/${name} and nowhere else in build/`,
        clean.status === 0 && made.length === 1 && made[0] === name,
        clean.death ?? `build/ holds ${made.join(", ")}\n${shown(clean)}`
      )
      if (name !== "net_relay") {
        continue
      }
      // A directory where the chain belongs fails the identity checks, which
      // must then say what the loader answered and what both paths hold.
      const chain = path.join(work, "build", name, "chain.pem")
      fs.rmSync(chain, { force: true })
      fs.mkdirSync(chain, { recursive: true })
      const broken = await runNative(name, exe, [], { cwd: work, encoding: "utf8" })
      const failure = broken.stdout
        .split(/^(?=PASS|FAIL)/m)
        .find((part) => part.startsWith("FAIL  a PEM pair on disk is loaded"))
      check(
        "net_relay: a failing identity check prints the loader's error and both files",
        broken.status === 1 &&
          failure !== undefined &&
          failure.includes(`error "could not load build/${name}/chain.pem`) &&
          /^build\/net_relay\/chain\.pem: .*, unreadable \(error \d+\)$/m.test(failure) &&
          /^build\/net_relay\/key\.pem: [\d.]+, \d+ bytes:\n-----BEGIN PRIVATE KEY-----$/m.test(failure),
        broken.death ?? failure ?? shown(broken)
      )
    }
  }
}

export const netHttpServerFlushSections = () => {
  if (!picks("netHttpServerFlush")) {
    return
  }
  // WP109 S3: the answers of one server turn share a write. `count.ts` plays a
  // client and the server in one process, and `count.c`, preloaded, counts the
  // process's sends and its changes to an epoll registration. A round is 16
  // requests on one connection, so the limits sit between one send a round and
  // one an answer, with room for a burst the kernel hands over in two pieces.
  // Nothing here fills a socket and every message is answered in its turn, so no
  // connection ever changes what it waits for.
  // LD_PRELOAD and epoll are Linux's; what the peer sees is checked everywhere,
  // by `link/net_http_server_flush` and `link/net_websocket_batch`.
  if (!only || "net_http_server_flush_count".includes(only)) {
    if (process.platform !== "linux" || !HAS_CLANG) {
      skip("net_http_server_flush_count: sends and epoll changes per turn (needs Linux and clang)")
    } else {
      const dir = path.join(buildDir, "net_http_server_flush_count")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const source = path.join(linkDir, "net_http_server_flush")
      const exe = path.join(dir, "count")
      const shim = path.join(dir, "count.so")
      const cc = spawnSync(
        "clang",
        ["-O1", "-shared", "-fPIC", "-Wall", "-Werror", "-o", shim, path.join(source, "count.c"), "-ldl"],
        { cwd: root, encoding: "utf8", timeout: 120000 }
      )
      const built = spawnNish([path.join(source, "count.ts"), "-o", dir + path.sep, "--link", exe], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      if (cc.status !== 0 || built.status !== 0) {
        check(
          "net_http_server_flush_count: the counter and its program build",
          false,
          `${shown(cc)}\n${shown(built)}`
        )
      } else {
        // `least` fails a counter that has stopped seeing the server's sends.
        for (const [profile, what, least, sends, changes] of [
          ["h1", "8 bursts of 16 pipelined HTTP/1.1 requests", 8, 24, 0],
          ["h2c", "8 bursts of 16 h2c requests on one connection", 8, 24, 0],
          ["upload", "8 bursts of 16 h2c uploads on a streamed route", 8, 24, 0],
          ["ws", "8 batches of 16 WebSocket messages", 8, 24, 0],
          ["list", "a frame to each of 1025 WebSockets", 1025, 2058, 0],
        ]) {
          if (profile === "list") {
            // Both ends of 1025 sockets, and a few of the process's own. `unlimited` is NaN, which is not under it.
            const hard = spawnSync("bash", ["-c", "ulimit -H -n"], { encoding: "utf8" })
            if (Number(hard.stdout) < 2100) {
              skip(
                `net_http_server_flush_count: ${what} (the hard descriptor limit here is ${hard.stdout.trim()}, under the 2100 it needs)`
              )
              continue
            }
          }
          const ran = spawnSync(exe, [profile], {
            cwd: dir,
            encoding: "utf8",
            timeout: 60000,
            env: { ...process.env, LD_PRELOAD: shim },
          })
          const counts = /sends=(\d+) changes=(\d+)/.exec(ran.stderr ?? "")
          check(
            `net_http_server_flush_count: ${what} in ${least} to ${sends} sends and at most ${changes} epoll changes, with every answer in`,
            ran.status === 0 &&
              counts !== null &&
              Number(counts[1]) >= least &&
              Number(counts[1]) <= sends &&
              Number(counts[2]) <= changes,
            shown(ran)
          )
        }
      }
    }
  }

  // -- httparena: the placement harness ------------------------------------------
  //
  // bench/httparena/placement/report.mjs --check reads the committed samples and
  // its own fixtures, and needs no Docker. Nothing else runs it (#3716).
  if (selects("httparena")) {
    const report = path.join(root, "bench/httparena/placement/report.mjs")
    const ran = (...args) =>
      spawnSync(process.execPath, [report, ...args], { cwd: root, encoding: "utf8", timeout: 120000 })
    const committed = ran("--check")
    check(
      "httparena: report.mjs --check passes on the committed results",
      committed.status === 0,
      `${committed.stdout}${committed.stderr}`
    )
    const mixed = ran("--results", "bench/httparena/placement/fixtures/mixed-builds")
    check(
      "httparena: report.mjs refuses a local build's rows beside a release's",
      mixed.status === 1 && mixed.stderr.includes("would mix a local build with another"),
      `exit ${mixed.status}\n${mixed.stdout}${mixed.stderr}`
    )
  }
}

export const netHttp2TlsClockSections = () => {
  if (!picks("netHttp2TlsClock")) {
    return
  }
  // -- net_http2_tls_clock: the clock reads of an `HttpServer` turn ----------------
  //
  // WP109 S4: a turn reads the clock once before its wait and once after it, and
  // its HTTP/2 connections over TLS take their stamps from those. `count.ts`
  // plays the clients and the server in one process, and `count.c`, preloaded,
  // counts the process's reads. An idle wait is two; reading the clock again
  // after the sends of a turn that sent nothing makes it three. A round of
  // `records` costs two reads a connection in `Http2TlsServer`'s `TlsTcpServer`
  // and one for the answer the program sends between turns, which is stamped by
  // the clock and not by the turn before: `records` falls a thousand short of
  // `least` when it is not. The request read inside the turn takes the turn's
  // instant: a read of its own puts `records` a thousand up, past `most`.
  // A turn that sends what the last one left measures its wait after that send,
  // so the wait still ends at the nearest deadline. `h1` has each send take
  // 400 ms by the clock the server reads, with the next sweep at most a second
  // from the turn before: 601 ms is the longest right wait, and one measured
  // before the send is about 1000.
  // LD_PRELOAD is Linux's; that the deadlines hold is checked everywhere, by
  // `link/net_http2_tls`.
  if (selects("net_http2_tls_clock")) {
    if (process.platform !== "linux" || !HAS_CLANG) {
      skip("net_http2_tls_clock: clock reads per turn (needs Linux and clang)")
    } else {
      const dir = path.join(buildDir, "net_http2_tls_clock")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const source = path.join(linkDir, "net_http2_tls")
      const exe = path.join(dir, "count")
      const shim = path.join(dir, "count.so")
      const cc = spawnSync(
        "clang",
        ["-O1", "-shared", "-fPIC", "-Wall", "-Werror", "-o", shim, path.join(source, "count.c"), "-ldl"],
        { cwd: root, encoding: "utf8", timeout: 120000 }
      )
      const built = spawnNish([path.join(source, "count.ts"), "-o", dir + path.sep, "--link", exe], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      if (cc.status !== 0 || built.status !== 0) {
        check(
          "net_http2_tls_clock: the counter and its program build",
          false,
          `${shown(cc)}\n${shown(built)}`
        )
      } else {
        const counted = (profile, extra) =>
          spawnSync(exe, [profile], {
            cwd: dir,
            encoding: "utf8",
            timeout: 60000,
            env: { ...process.env, LD_PRELOAD: shim, ...extra },
          })
        // `least` fails a counter that has stopped seeing the server's reads.
        for (const [profile, what, least, most] of [
          ["waits", "1000 idle waits", 2000, 2100],
          ["records", "64 rounds of a request on each of 16 connections", 4200, 5000],
        ]) {
          const ran = counted(profile, {})
          const counts = /reads=(\d+)/.exec(ran.stderr ?? "")
          check(
            `net_http2_tls_clock: ${what} in ${least} to ${most} clock reads, with every answer in`,
            ran.status === 0 && counts !== null && Number(counts[1]) >= least && Number(counts[1]) <= most,
            shown(ran)
          )
        }
        for (const [profile, what] of [
          ["h1", "a turn that sends before it waits"],
          ["starved", "a turn that answers a connection which waited for a request"],
        ]) {
          const slow = counted(profile, { SEND_MS: "400" })
          const waited = /wait=(-?\d+)/.exec(slow.stderr ?? "")
          check(
            `net_http2_tls_clock: ${what} still wakes by the next sweep`,
            slow.status === 0 && waited !== null && Number(waited[1]) > 0 && Number(waited[1]) <= 601,
            shown(slow)
          )
        }
      }
    }
  }

  // --- a server that serves no files needs no fs.read ---
  // `std/net/static.ts` reads files; `HttpServer` and `HttpHandler` do not, so a
  // policy, a sandbox and a dependency's grant can each leave `fs.read` out.
  if (selects("net-server-capabilities")) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-server-caps-"))
    const put = (rel, text) => {
      fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
      fs.writeFileSync(path.join(dir, rel), text)
    }
    const serves = [
      [
        "HttpServer",
        [
          'import { HttpServer, HttpServerLimits } from "nish/net/http-server"',
          'import { Router, RouterLimits } from "nish/net/router"',
          "",
          "export const run = (): i32 => {",
          "  const router = new Router(new RouterLimits())",
          '  router.add("GET", "/")',
          "  const server = new HttpServer(new HttpServerLimits(), router)",
          "  while (server.ready()) {",
          "    const r = server.take()",
          "    if (r !== null) {",
          "      server.end(r)",
          "    }",
          "  }",
          "  return server.connections()",
          "}",
          "",
        ],
      ],
      [
        "HttpHandler",
        [
          'import { HandlerLimits, HttpHandler } from "nish/net/handler"',
          'import { Router, RouterLimits } from "nish/net/router"',
          "",
          "export const run = (): i32 => {",
          "  const router = new Router(new RouterLimits())",
          '  router.add("GET", "/")',
          "  const handler = new HttpHandler(new HandlerLimits(), -1, router)",
          "  const r = handler.take()",
          "  if (r !== null) {",
          "    handler.end(r)",
          "  }",
          "  return handler.connections()",
          "}",
          "",
        ],
      ],
    ]
    for (const [name, lines] of serves) {
      const served = name.toLowerCase()
      put(
        `${served}/node_modules/${served}/package.json`,
        `${JSON.stringify({ name: served, version: "1.0.0", exports: { ".": { nish: "./index.ts" } } })}\n`
      )
      put(`${served}/node_modules/${served}/index.ts`, lines.join("\n"))
      put(
        `${served}/package.json`,
        `${JSON.stringify({ name: "app", private: true, nish: { capabilities: { dependencies: { [served]: ["net", "unsafe"] } } } })}\n`
      )
      put(`${served}/main.ts`, `import { run } from "${served}"\n\nexport const main = (): i32 => run()\n`)
      for (const [how, flags] of [
        ["--deny fs.read", ["--deny", "fs.read"]],
        ["--sandbox --allow net,clock", ["--sandbox", "--allow", "net,clock"]],
        ["a dependency grant without fs.read", []],
      ]) {
        const label = `net-server-capabilities: a program that uses ${name} and serves no files links under ${how}`
        if (flags[0] === "--sandbox" && process.platform !== "linux") {
          skip(`${label} (--sandbox confines a Linux process)`)
          continue
        }
        const res = spawnSync(
          NISH,
          withAllowPanics(NISH, [
            path.join(dir, served, "main.ts"),
            ALLOW_PANICS,
            "--link",
            path.join(dir, served, "app"),
            "--profile",
            "debug",
            ...flags,
          ]),
          { cwd: root, encoding: "utf8" }
        )
        check(label, res.status === 0, shown(res))
      }
    }
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
