// The ring of streams to send in `nish/net/quic-stream` under
// `--number-mode f64` (see `args`): every slot number, count and head must
// stay an integer, so every check of `tests/link/net_quic_stream_ready` is
// run again, unchanged.
import { quicStreamReadyChecks } from "../net_quic_stream_ready/checks";

export const main = (): i32 => quicStreamReadyChecks();
