// What a refused `Http1Connection` does: it says which cap was wrong, takes no
// byte, answers no request, and `restart` does not bring it back.
import { H1_CLOSED, H1_ERROR, Http1Config, Http1Connection } from "nish/net/http1-server";
import { httpFieldBytes } from "nish/net/http-fields";

/** Prints one line on what `conn` does with a request and an answer. */
const refusedLine = (what: string, conn: Http1Connection): void => {
  const request: u8[] = httpFieldBytes("GET / HTTP/1.1\r\nHost: a\r\n\r\n");
  const none: u8[][] = [];
  const at0: i32 = 0;
  const fed: i32 = conn.feed(request, at0, toI32(request.length));
  const next: boolean = conn.next() === H1_ERROR;
  const closed: boolean = conn.respond(toI32(200), none, none, at0) === H1_CLOSED;
  console.log(
    `${what}: room ${conn.inputRoom()}, fed ${fed}, H1_ERROR ${next}, H1_CLOSED ${closed}, wants to write ${conn.wantsWrite()}, done ${conn.isDone()}`
  );
};

/** Makes a connection under `config` and prints what it says for itself and does. */
export const refusedChecks = (config: Http1Config): void => {
  const conn = new Http1Connection(config);
  console.log(`refused: ${conn.whyRefused()}`);
  refusedLine("made", conn);
  conn.restart();
  refusedLine("restarted", conn);
};
