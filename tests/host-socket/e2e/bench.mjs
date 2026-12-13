// What a message costs through nish/host/socket, both rings and a real
// WebSocket: a module sends messages of one size as fast as SOCKET_OUT takes
// them, the echo server (server.ts.txt, built) sends each back, and the module
// takes them off SOCKET_IN. A message is counted when its echo is taken, so
// the figure is round trips a second, each one a send and a receive.
//
//   node tests/run.js host-socket-e2e                      builds the server and both modules
//   node tests/host-socket/e2e/bench.mjs build/test/host-socket-e2e [--rounds 5] [--ms 2000]
//
// Each round times every runtime and size once, in turn, so a slow moment of
// the machine lands on all of them; the line a row prints is the median of
// its rounds with the lowest and highest. The loop runs display frames as
// fast as Node's event loop turns, with no 60 Hz clock, the WebSocket is
// Node's and the server is on the loopback, so this is the most this machine
// carries, not what a browser's frame rate lets a game send.
import path from "node:path";
import { installPage, OPEN, startGamePage, startGfxPage, startServer } from "./harness.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at < 0 ? fallback : Number(args[at + 1]);
};
const dir = path.resolve(args[0]);
const rounds = option("--rounds", 5);
const ms = option("--ms", 2000);

const SIZES = [64, 16384];
/** Bytes sent and not yet echoed are kept under this, half of SOCKET_IN, so nothing waits in the page. */
const IN_FLIGHT = 524288;

const turn = () => new Promise((resolve) => setImmediate(resolve));

/** One connection sending `size`-byte messages for `ms`: echoes taken, and the seconds it took. */
const run = async (start, size) => {
  const running = await start();
  const m = running.module;
  try {
    if (m.dial() !== 1) {
      throw new Error(`${running.name}: socketConnect was refused`);
    }
    const opened = Date.now() + 10000;
    while (m.state() !== OPEN) {
      if (Date.now() > opened) {
        throw new Error(`${running.name}: the socket did not open`);
      }
      running.frame();
      await turn();
    }
    // 0x5A first, so no message is one of the server's orders.
    running.scratch(0, size).fill(0x5a);
    const window = Math.floor(IN_FLIGHT / size);
    let sent = 0;
    let back = 0;
    const from = performance.now();
    while (performance.now() - from < ms) {
      const got = m.takeMany(size);
      if (got < 0 || m.state() !== OPEN) {
        throw new Error(`${running.name}: ${size} bytes: a wrong length came back or the socket closed (state ${m.state()}, code ${m.closeCode()})`);
      }
      back += got;
      sent += m.putMany(size, window - (sent - back));
      running.frame();
      await turn();
    }
    const seconds = (performance.now() - from) / 1000;
    return { back, seconds };
  } finally {
    running.stop();
  }
};

const server = await startServer(path.join(dir, "server"));
let failed = false;
try {
  installPage(server.port);
  const pages = [
    ["page-game", () => startGamePage(path.join(dir, "game"))],
    ["page-gfx", () => startGfxPage(path.join(dir, "gfx"))],
  ];
  const rows = new Map();
  for (let round = 0; round < rounds; round++) {
    for (const [name, start] of pages) {
      for (const size of SIZES) {
        const { back, seconds } = await run(start, size);
        const key = `${name} ${size}`;
        rows.set(key, [...(rows.get(key) ?? []), back / seconds]);
      }
    }
  }
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const mib = (rate, size) => ((rate * size) / 1048576).toFixed(1);
  console.log(`${rounds} rounds of ${ms} ms, interleaved; median (lowest to highest)`);
  for (const [key, rates] of rows) {
    const size = Number(key.split(" ")[1]);
    const [mid, low, high] = [median(rates), Math.min(...rates), Math.max(...rates)];
    console.log(
      `${key.padEnd(16)} ${Math.round(mid)} messages/s (${Math.round(low)} to ${Math.round(high)}), ` +
        `${mib(mid, size)} MiB/s (${mib(low, size)} to ${mib(high, size)})`
    );
  }
  const last = new WebSocket(`ws://127.0.0.1:${server.port}/ws`);
  await new Promise((resolve, reject) => {
    last.onopen = resolve;
    last.onerror = () => reject(new Error("the script's own socket did not open"));
  });
  last.send(Uint8Array.of(0xff, 3));
  await server.exited;
} catch (e) {
  failed = true;
  console.error(String(e?.stack ?? e));
  server.kill();
}
process.exit(failed ? 1 : 0);
