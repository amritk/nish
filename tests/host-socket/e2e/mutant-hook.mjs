// The page-socket mutants the end-to-end check is shown to fail under. Loaded
// with `node --import` before check.mjs: when HOST_SOCKET_E2E_MUTANT names an
// entry of MUTANTS, runtime/page-socket.mjs is loaded with that one edit, in
// memory. The file on disk is never written. mutants.mjs runs each.
import fs from "node:fs";
import { registerHooks } from "node:module";

/**
 * One guard of runtime/page-socket.mjs each: `from` is its text, which must
 * occur exactly once, `to` what stands in for it, and `fails` the first check
 * of check.mjs that then fails.
 */
export const MUTANTS = [
  {
    what: "that takes a text message as any other",
    from: "if (!(data instanceof ArrayBuffer)) {",
    to: "if (false) {",
    fails: "page-game: a text message closes the socket",
  },
  {
    what: "that ends a text message's connection with 1006, not 1003",
    from: "end(CODE_UNSUPPORTED_DATA);",
    to: "end(CODE_ABNORMAL);",
    fails: "page-game: the close code is 1003",
  },
  {
    what: "that writes 1000 for every close, not the server's code",
    from: "words()[WORD_CLOSE_CODE] = event.code;",
    to: "words()[WORD_CLOSE_CODE] = 1000;",
    fails: "page-game: the close code is the server's 4321",
  },
  {
    what: "that leaves the last close code in place on a reconnect",
    from: "w[WORD_CLOSE_CODE] = 0;",
    to: "",
    fails: "page-game: the close code is cleared by the reconnect",
  },
  {
    what: "that leaves the socket's binaryType as it comes",
    from: 'socket.binaryType = "arraybuffer";',
    to: "",
    fails: "page-game: 5 bytes come back the same",
  },
  {
    what: "that never writes OPEN when the socket opens",
    from: "setState(OPEN);",
    to: "",
    fails: "page-game: the socket opens against the page's own host",
  },
  {
    what: "that never sends what the module put on SOCKET_OUT",
    from: "while (state === OPEN && live !== null) {",
    to: "while (false) {",
    fails: "page-game: 5 bytes come back the same",
  },
];

const chosen = process.env.HOST_SOCKET_E2E_MUTANT;
if (chosen !== undefined) {
  const mutant = MUTANTS[Number(chosen)];
  if (mutant === undefined) {
    throw new Error(`HOST_SOCKET_E2E_MUTANT=${chosen} names no mutant`);
  }
  registerHooks({
    load(url, context, nextLoad) {
      if (!url.endsWith("/runtime/page-socket.mjs")) {
        return nextLoad(url, context);
      }
      const source = fs.readFileSync(new URL(url), "utf8");
      const parts = source.split(mutant.from);
      if (parts.length !== 2) {
        throw new Error(`page-socket.mjs holds ${JSON.stringify(mutant.from)} ${parts.length - 1} times, not once`);
      }
      return { format: "module", source: parts.join(mutant.to), shortCircuit: true };
    },
  });
}
