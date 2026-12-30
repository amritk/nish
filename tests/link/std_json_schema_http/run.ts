// Serves the checks to a child of this program, whose environment names the
// server's second listener as the proxy for everything.
import { Suite } from "nish/testing";
import { realpathSync } from "nish:fs";
import { platform, spawn } from "nish:process";
import { checks } from "./checks";
import { Server } from "./server";

const selfPath = (): string =>
  platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0];

/** The exit status of the program: the checks' own, in the child and in the parent. */
export const run = (): i32 => {
  if (process.argv.length === 3 && process.argv[1] === "checks") {
    const t: Suite = new Suite("std/json-schema-http");
    checks(t, toI32(Number(process.argv[2])));
    return t.done();
  }
  const server: Server = new Server();
  if (!server.open()) {
    console.log("FAIL  no port to listen on");
    return 1;
  }
  const proxy: string = `http://127.0.0.1:${server.proxyPort}`;
  const pid: i32 = spawn([
    "/usr/bin/env",
    `http_proxy=${proxy}`,
    `https_proxy=${proxy}`,
    `HTTPS_PROXY=${proxy}`,
    "NO_PROXY=",
    "no_proxy=",
    selfPath(),
    "checks",
    `${server.port}`,
  ]);
  return pid < 0 ? 1 : server.serve(pid);
};
