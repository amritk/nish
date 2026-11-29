// A SHA-256 `TlsTranscript.update` refused a window absorbs nothing and marks
// the transcript `refused`, which the server's Finished check reads to fail
// the handshake closed; `reset` clears it, and a HelloRetryRequest restart
// keeps it. With the mark removed, the bad window reads `refused: false` and
// the transcript hash looks whole; with the restart's copy removed, a refusal
// marked over ClientHello1 reads `false` after the restart.
import { TlsTranscript } from "nish/net/tls/schedule";

export const main = (): i32 => {
  const message: u8[] = [1, 0, 0, 1, 7];
  const start: i32 = 0;
  const past: i32 = 3;
  const t = new TlsTranscript(32);
  t.update(message, start, toI32(message.length));
  console.log(`whole window refused: ${t.refused()}`);
  t.update(message, past, toI32(message.length));
  console.log(`bad window refused: ${t.refused()}`);
  t.update(message, start, toI32(message.length));
  console.log(`still refused after a good window: ${t.refused()}`);
  t.reset(32);
  console.log(`refused after reset: ${t.refused()}`);
  t.refuse();
  console.log(`refused after refuse: ${t.refused()}`);
  const r = new TlsTranscript(32);
  r.update(message, past, toI32(message.length));
  r.restartWithMessageHash();
  console.log(`refused after restartWithMessageHash: ${r.refused()}`);
  const q = new TlsTranscript(32);
  q.update(message, past, toI32(message.length));
  console.log(`tryRestartWithMessageHash: ${q.tryRestartWithMessageHash()}`);
  console.log(`refused after tryRestartWithMessageHash: ${q.refused()}`);
  const clean = new TlsTranscript(32);
  clean.update(message, start, toI32(message.length));
  clean.restartWithMessageHash();
  console.log(`clean transcript refused after restart: ${clean.refused()}`);
  return 0;
};
