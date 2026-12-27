// The ring of streams to send in `nish/net/quic-stream`, sans-IO, in the
// default number mode. `tests/link/net_quic_stream_ready_f64` runs the same
// checks under `--number-mode f64`.
import { quicStreamReadyChecks } from "./checks";

export const main = (): i32 => quicStreamReadyChecks();
