// The end-to-end check of nish/host/socket: the native echo server
// (server.ts.txt, built) on a port of its own, and a module that imports the socket
// started by each page runtime, talking to it over a real WebSocket. Run by
// `node tests/run.js host-socket-e2e` with the directory that holds the
// builds: `server`, `game/game.{mjs,wasm}` and `gfx/main.{mjs,wasm}`. It
// prints `ok <name>` or `not ok <name>\t<detail>` a check, then `checks: N`,
// and exits 0 only when every check passed and the server exited 0 when asked.
// mutants.mjs runs it again with one guard of the pump removed at a time.
import path from "node:path";
import { CLOSED, installPage, OPEN, startGamePage, startGfxPage, startServer, until } from "./harness.mjs";

const dir = path.resolve(process.argv[2]);
// Under a mutant (mutants.mjs) the first failure is the answer: the run stops there.
const stopAtFirst = process.env.HOST_SOCKET_E2E_MUTANT !== undefined;
class FirstFailure extends Error {}
let checks = 0;
let failed = 0;
const check = (name, ok, detail) => {
  checks++;
  if (ok) {
    console.log(`ok ${name}`);
  } else {
    failed++;
    console.log(`not ok ${name}\t${detail ?? ""}`);
    if (stopAtFirst) {
      throw new FirstFailure(name);
    }
  }
};

/** Bytes no echo could give by chance: each a mix of its place and `salt`. */
const pattern = (n, salt) => Uint8Array.from({ length: n }, (_, i) => (i * 31 + (i >> 8) * 7 + salt) & 0xfe);

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Where an echo is taken to: past the largest message sent, so it is not the bytes sent. */
const BACK = 131072;

/** Sends `bytes` and waits for a message; true when it is the same bytes. */
const roundTrip = async (running, bytes) => {
  const m = running.module;
  running.scratch(0, bytes.length).set(bytes);
  running.scratch(BACK, bytes.length).fill(0xff);
  if (!m.put(0, bytes.length)) {
    return "the send was refused";
  }
  let got = -1;
  if (!(await until(running, () => (got = m.take(BACK)) >= 0))) {
    return "no message came back";
  }
  if (got !== bytes.length) {
    return `${got} bytes came back, not ${bytes.length}`;
  }
  return same(running.scratch(BACK, got), bytes) ? "" : "the bytes that came back differ";
};

/** Sends the server an order: a binary message that starts 0xFF. */
const order = (running, ...bytes) => {
  running.scratch(0, bytes.length).set(bytes);
  return running.module.put(0, bytes.length);
};

const drive = async (start) => {
  const running = await start();
  const m = running.module;
  const name = running.name;
  try {
    await until(running, () => m.steps() >= 2, 2000);
    check(`${name}: the page's loop runs the module's step`, m.steps() >= 2, `steps ${m.steps()}`);
    check(`${name}: socketConnect("/ws") is taken`, m.dial() === 1);
    const opened = await until(running, () => m.state() === OPEN);
    check(`${name}: the socket opens against the page's own host`, opened, `state ${m.state()}`);

    let why = await roundTrip(running, pattern(5, 1));
    check(`${name}: 5 bytes come back the same`, why === "", why);
    why = await roundTrip(running, pattern(100000, 2));
    check(`${name}: 100000 bytes come back the same, over the server's fragments`, why === "", why);
    // One step sends many and each comes back whole and in order.
    const many = 200;
    for (let i = 0; i < 64; i++) {
      running.scratch(0, 64)[i] = i;
    }
    const sent = m.putMany(64, many);
    let back = 0;
    let bad = false;
    await until(running, () => {
      const n = m.takeMany(64);
      bad ||= n < 0;
      back += Math.max(n, 0);
      return bad || back >= many;
    });
    check(`${name}: ${many} messages of 64 bytes sent in one step all come back`, sent === many && back === many && !bad,
      `sent ${sent}, back ${back}, wrong length ${bad}`);
    check(`${name}: nothing waits to be sent once they are back`, m.buffered() === 0, `buffered ${m.buffered()}`);

    // The server closes with 4321: the module reads that code.
    check(`${name}: the close order is sent`, order(running, 0xff, 1, 4321 >> 8, 4321 & 0xff) === 1);
    let closed = await until(running, () => m.state() === CLOSED);
    check(`${name}: a server close closes the socket`, closed, `state ${m.state()}`);
    check(`${name}: the close code is the server's 4321`, m.closeCode() === 4321, `close code ${m.closeCode()}`);

    check(`${name}: a second socketConnect is taken after the close`, m.dial() === 1);
    const again = await until(running, () => m.state() === OPEN);
    check(`${name}: the socket opens again`, again, `state ${m.state()}`);
    check(`${name}: the close code is cleared by the reconnect`, m.closeCode() === 0, `close code ${m.closeCode()}`);
    why = await roundTrip(running, pattern(300, 3));
    check(`${name}: 300 bytes come back the same on the second connection`, why === "", why);

    // The server sends a text message: the page ends the connection with 1003.
    check(`${name}: the text order is sent`, order(running, 0xff, 2) === 1);
    closed = await until(running, () => m.state() === CLOSED);
    check(`${name}: a text message closes the socket`, closed, `state ${m.state()}`);
    check(`${name}: the close code is 1003`, m.closeCode() === 1003, `close code ${m.closeCode()}`);
    check(`${name}: the text message is not handed to the module`, m.take(BACK) === -1, `take ${m.take(BACK)}`);
  } finally {
    running.stop();
  }
};

const server = await startServer(path.join(dir, "server"));
// A hung check must not leave the server behind.
const watchdog = setTimeout(() => {
  console.log("not ok the check finished in two minutes\tit did not");
  server.kill();
  process.exit(1);
}, 120000);
let status = null;
try {
  installPage(server.port);
  await drive(() => startGamePage(path.join(dir, "game")));
  await drive(() => startGfxPage(path.join(dir, "gfx")));
  // The quit order, from a socket of the check's own: the server exits 0.
  status = await server.quit();
  check("the echo server exits 0 when told to quit", status === 0, `status ${status}`);
} catch (e) {
  if (!(e instanceof FirstFailure)) {
    check("the check ran to its end", false, String(e?.stack ?? e));
  }
} finally {
  clearTimeout(watchdog);
  if (status === null) {
    server.kill();
  }
}
console.log(`checks: ${checks}`);
process.exit(failed === 0 ? 0 : 1);
