// The page-datagram mutants the end-to-end check is shown to fail under. With
// HOST_DATAGRAM_E2E_MUTANT naming an entry of MUTANTS, check.mjs serves
// runtime/page-datagram.mjs to the browser with that one edit, in memory: the
// file on disk is never written. mutants.mjs runs each.

/**
 * One line of runtime/page-datagram.mjs each: `from` is its text, which must
 * occur exactly once, `to` what stands in for it, and `fails` the first check
 * of check.mjs that then fails.
 */
export const MUTANTS = [
  {
    what: "that does not pin the module's certificate hash",
    from: "if (hash !== null) {",
    to: "if (false) {",
    fails: "a session opens on the pinned certificate hash",
  },
  {
    what: "that hands the module no datagram",
    from: "while (moved < held.length && inbound.push(held[moved])) {",
    to: "while (false) {",
    fails: "datagrams of 1 byte to the largest come back as they were",
  },
  {
    what: "that leaves the browser its mark of 1",
    from: 'datagrams[limit in datagrams ? limit : "outgoingHighWaterMark"] = IN_BROWSER;',
    to: "",
    fails: "two datagrams a frame arrive from frames of 30 ms",
  },
  {
    what: "that loses the server's close code",
    from: "end(ENDED, word(info?.closeCode));",
    to: "end(ENDED);",
    fails: "a session the server closes ends with its code",
  },
  {
    what: "that loses the module's close code",
    from: "session.transport.close({ closeCode });",
    to: "session.transport.close();",
    fails: "the module's close code reaches the server",
  },
  {
    what: "that waits for ever for the handshake",
    from: "end(TIMED_OUT);",
    to: "",
    fails: "a server that never answers is given up on",
  },
  {
    what: "that takes a browser without WebTransport for a refusal",
    from: "end(UNAVAILABLE);",
    to: "end(REFUSED);",
    fails: "a browser without WebTransport says so",
  },
];

/** The served text of page-datagram.mjs: `source` with mutant `index`'s edit, or as it is for undefined. */
export const mutated = (source, index) => {
  if (index === undefined) {
    return source;
  }
  const { what, from, to } = MUTANTS[Number(index)];
  const found = source.split(from).length - 1;
  if (found !== 1) {
    throw new Error(`the mutant ${what}: its text occurs ${found} times in page-datagram.mjs, not once`);
  }
  return source.replace(from, () => to);
};
