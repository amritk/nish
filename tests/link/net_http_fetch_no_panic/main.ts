// A program that fetches and also names `Http2Config` compiles under
// `--deny-panics` (`args`), as it did before a fetch could answer over HTTP/2:
// the client's HPACK tables are built from sizes the compiler proves, and no
// caller of `std/net/hpack.ts` brings its constructors' panics back. Nothing
// listens on port 1, so the run needs no server.
import { FetchSyncClient, HTTP_E_REFUSED, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { Http2Config } from "nish/net/http2";

export const main = (): i32 => {
  const config: Http2Config = new Http2Config();
  const client: FetchSyncClient = new FetchSyncClient(new HttpOptions());
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", "https://127.0.0.1:1/"));
  console.log(res === null && client.error === HTTP_E_REFUSED ? "refused" : `error ${client.error}`);
  console.log(`a header list of ${config.maxHeaderListSize} bytes`);
  return 0;
};
