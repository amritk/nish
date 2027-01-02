// The checks of QUIC streams, run by `main.ts` in the default number mode
// and by `tests/link/net_quic_stream_f64` under `--number-mode f64`: a
// multiplexed transfer in `transfer.ts`, flow control in `flow.ts`, limits,
// endings and refusals in `refusals.ts`, a resend range acknowledged
// before it went again in `resend.ts`, the bitmaps a stream in order never
// touches in `marks.ts`, borrowed buffers in `pool.ts`,
// QUIC-3's arena checks in `arena.ts`, and a ring whose size is not a
// multiple of 8 in `ragged.ts`, and generated frame sequences against a model
// in `generated.ts`.
import { Suite } from "nish/testing";
import { arenaChecks } from "./arena";
import { flowChecks } from "./flow";
import { generatedChecks } from "./generated";
import { marksChecks } from "./marks";
import { poolChecks } from "./pool";
import { raggedChecks } from "./ragged";
import { refusalChecks } from "./refusals";
import { resendChecks } from "./resend";
import { transferChecks } from "./transfer";

/** Every check, in one suite. */
export const quicStreamChecks = (): i32 => {
  const t = new Suite("quic streams");
  transferChecks(t);
  flowChecks(t);
  refusalChecks(t);
  resendChecks(t);
  marksChecks(t);
  poolChecks(t);
  arenaChecks(t);
  raggedChecks(t);
  generatedChecks(t);
  return t.done();
};
