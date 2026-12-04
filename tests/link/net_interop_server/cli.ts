// The interop server's command line (see `main.ts`): `serve` and its flags,
// the identity it serves with, and the exit codes the interop job and the
// quic-interop-runner read.
import { Secret, wipe } from "nish:secret";
import { tlsTicketKeyDraw, tlsTicketKeyDue } from "nish/net/tls/ticket";
import { InteropOptions, InteropServer, supportedTestcase } from "./server";
import { certificateHash, loadChain, loadKey, mintCertificate, mintKey } from "./identity";

/** The decimal number `text` spells, or -1. */
export const decimal = (text: string): i32 => {
  let n: i32 = 0;
  const length: i32 = toI32(text.length);
  if (length === 0 || length > 6) {
    return -1;
  }
  for (let k: i32 = 0; k < length; k++) {
    const digit: i32 = toI32(text.charCodeAt(k)) - 48;
    if (digit < 0 || digit > 9) {
      return -1;
    }
    n = n * 10 + digit;
  }
  return n;
};

/** A port argument, or -1 outside 0 to 65535. */
const port = (text: string): i32 => {
  const n: i32 = decimal(text);
  return n > 65535 ? -1 : n;
};

/** The parsed command line after `serve`, and where it stopped making sense. */
export class ServeArgs {
  options: InteropOptions;
  certs: string = "";
  hashFile: string = "";
  error: string = "";

  constructor() {
    this.options = new InteropOptions();
  }
}

/** Reads `argv[2 ..]` as flag and value pairs. */
export const parseServe = (argv: string[]): ServeArgs => {
  const out = new ServeArgs();
  const o: InteropOptions = out.options;
  let k: i32 = 2;
  while (k < toI32(argv.length) && out.error === "") {
    const flag: string = argv[k];
    if (k + 1 >= toI32(argv.length)) {
      out.error = `${flag} wants a value`;
      return out;
    }
    const value: string = argv[k + 1];
    if (flag === "--www") {
      o.www = value;
    } else if (flag === "--certs") {
      out.certs = value;
    } else if (flag === "--testcase") {
      o.testcase = value;
    } else if (flag === "--host") {
      o.host = value;
    } else if (flag === "--port") {
      o.quicPort = port(value);
    } else if (flag === "--h1-port") {
      o.h1Port = port(value);
    } else if (flag === "--h1s-port") {
      o.h1sPort = port(value);
    } else if (flag === "--h2-port") {
      o.h2Port = port(value);
    } else if (flag === "--ws-port") {
      o.wsPort = port(value);
    } else if (flag === "--slots") {
      o.slots = decimal(value);
    } else if (flag === "--only") {
      o.only = value;
    } else if (flag === "--hash-file") {
      out.hashFile = value;
    } else {
      out.error = `unknown flag ${flag}`;
    }
    k = k + 2;
  }
  if (out.error === "" && (o.quicPort < 0 || o.h1Port < 0 || o.h1sPort < 0 || o.h2Port < 0 || o.wsPort < 0)) {
    out.error = "a port outside 0 to 65535";
  }
  if (out.error === "" && (o.slots < 1 || o.slots > 4096)) {
    out.error = "--slots wants a count from 1 to 4096";
  }
  if (out.error === "" && o.only !== "" && o.only !== "h1" && o.only !== "h1s" && o.only !== "h2" && o.only !== "h3") {
    out.error = "--only wants h1, h1s, h2 or h3";
  }
  return out;
};

/**
 * Runs the server with `key` for `chain` until a signal stops it. The HTTP/2
 * port issues and resumes session tickets under two keys held here, never in
 * a field: the current one seals, both open, and when the current one is due
 * the previous is wiped, the current takes its place and `rotateTickets`
 * draws a new one (docs/security/tls.md, "Ticket keys"). Until
 * the first rotation there is no previous key, and the current one is lent as
 * both.
 */
const run = (args: ServeArgs, chain: u8[][], key: Secret<u8[]>): i32 => {
  const server = new InteropServer(args.options, chain);
  if (server.udp < 0) {
    console.log(`bind failed: ${server.udp}`);
    return 1;
  }
  server.watchSignals();
  server.logging = true;
  server.h2.logging = true;
  const hash: string = certificateHash(chain[0]);
  if (args.hashFile !== "") {
    if (writeFileSync(args.hashFile, `${hash}\n`).isErr()) {
      return 1;
    }
  }
  console.log(server.ports());
  console.log(`sha256 ${hash}`);
  server.h2.enableTickets();
  const first: Secret<u8[]> | null = tlsTicketKeyDraw(server.h2.currentInfo, monotonicNanos());
  if (first === null) {
    console.log("ticket key: the operating system gave no randomness");
    return 1;
  }
  let current: Secret<u8[]> = first;
  server.h2.previousInfo.copyFrom(server.h2.currentInfo);
  let previous: Secret<u8[]> | null = null;
  while (!server.stopped) {
    const now: i64 = monotonicNanos();
    if (tlsTicketKeyDue(server.h2.currentInfo, now)) {
      const next: Secret<u8[]> | null = server.h2.rotateTickets(now);
      if (next !== null) {
        if (previous !== null) {
          wipe(previous);
        }
        previous = current;
        current = next;
      }
    }
    if (previous === null) {
      server.step(toI32(1000), key, current, current);
    } else {
      server.step(toI32(1000), key, current, previous);
    }
  }
  wipe(current);
  if (previous !== null) {
    wipe(previous);
  }
  console.log("stopped");
  return 0;
};

/** `serve`, given the whole `process.argv`: the identity from `--certs` or minted, then `run`; answers the exit code. */
export const serve = (argv: string[]): i32 => {
  const args: ServeArgs = parseServe(argv);
  if (args.error !== "") {
    console.log(`usage: ${args.error}`);
    return 2;
  }
  if (!supportedTestcase(args.options.testcase)) {
    console.log(`unsupported test case ${args.options.testcase}`);
    return 127;
  }
  const loaded: Secret<u8[]> | null = args.certs === "" ? mintKey() : loadKey(args.certs);
  if (loaded === null) {
    console.log(`no P-256 key in ${args.certs}/priv.key`);
    return 3;
  }
  const minted: u8[] = args.certs === "" ? mintCertificate(loaded, toI64(Date.now())) : [];
  const chain: u8[][] | null = args.certs === "" ? [minted] : loadChain(args.certs);
  let code: i32 = 3;
  if (chain === null || toI32(chain.length) === 0 || toI32(chain[0].length) === 0) {
    console.log(`no certificate in ${args.certs}/cert.pem, or none minted`);
  } else {
    code = run(args, chain, loaded);
  }
  wipe(loaded);
  return code;
};
