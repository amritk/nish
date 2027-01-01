// The fetches the `fetch-node-h2` checks of tests/suite/net.js, with Node's http2
// server, make: argv is the port of a `http2.createSecureServer` for
// `localhost` and the path of the PEM of the root it chains to. Each fetch is made by a
// `FetchSyncClient` and then by the async `fetch`, and each prints one line:
// who asked, the path, the status, `x-conn` and the body, or the error's
// code. The check there compares the lines, so what Node read is in them.
// It is a program of its own, not a `main.ts`, since the server is Node.
import { FetchResponse, FetchSyncClient, HttpOptions, HttpRequest, HttpResponse, RequestInit, fetch } from "nish/net/fetch";
import { conn, trusting } from "./client";
import { parsePort } from "./servers";

/** Past the 65535 bytes a server gives out first, so it takes WINDOW_UPDATEs to send. */
const SENT: i32 = 200000;

const line = (who: string, path: string, status: i32, connection: string, body: string): void => {
  const shown: string = connection !== "failed" && body.length > 200 ? `${body.length} bytes` : body;
  console.log(`${who} ${path} ${status} ${connection} ${shown}`);
};

/** The body to send to `path`, or null for a GET. */
const sentTo = (path: string): u8[] | null => {
  if (path !== "/post") {
    return null;
  }
  const sent: u8[] = new Array<u8>(SENT);
  for (let i: i32 = 0; i < toI32(sent.length); i += 1) {
    sent[i] = toU8(i % 251);
  }
  return sent;
};

const viaSync = (client: FetchSyncClient, site: string, path: string): void => {
  const sent: u8[] | null = sentTo(path);
  const req: HttpRequest = new HttpRequest(sent === null ? "GET" : "POST", `${site}${path}`);
  req.header("X-Asked", "by nish");
  req.body = sent;
  const res: HttpResponse | null = client.fetch(req);
  if (res === null) {
    line("sync", path, client.error, "failed", client.errorText);
    return;
  }
  const body: u8[] | null = res.body.readAll(1000000);
  line("sync", path, res.status, conn(res), body !== null ? String.fromBytes(body, 0, toI32(body.length)) : "<null>");
};

const viaAsync = async (options: HttpOptions, site: string, path: string): Promise<i32> => {
  const init: RequestInit = new RequestInit();
  init.options = options;
  init.header("X-Asked", "by nish");
  const sent: u8[] | null = sentTo(path);
  if (sent !== null) {
    init.method = "POST";
    init.body = sent;
  }
  const r = await fetch(`${site}${path}`, init);
  if (r.isErr()) {
    line("async", path, r.error.code, "failed", r.error.text);
    return 1;
  }
  const res: FetchResponse = r.value;
  const v: string | null = res.header("x-conn");
  line("async", path, res.status, v !== null ? v : "none", res.text());
  return 0;
};

export const main = async (): Promise<i32> => {
  if (process.argv.length !== 3) {
    return 2;
  }
  const site: string = `https://localhost:${parsePort(process.argv[1])}`;
  const options: HttpOptions = trusting(process.argv[2]);
  options.followRedirects = true;
  const paths: string[] = ["/get", "/post", "/stream", "/trailers", "/moved"];
  const client: FetchSyncClient = new FetchSyncClient(options);
  for (const path of paths) {
    viaSync(client, site, path);
  }
  client.close();
  for (const path of paths) {
    await viaAsync(options, site, path);
  }
  return 0;
};
