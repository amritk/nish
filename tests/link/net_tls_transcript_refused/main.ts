// A SHA-256 `TlsTranscript.update` refused a window absorbs nothing and marks
// the transcript `refused`, which the server's Finished check reads to fail
// the handshake closed; `reset` clears it. With the mark removed, the bad
// window reads `refused: false` and the transcript hash looks whole.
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
  return 0;
};
