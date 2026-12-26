// `openHttp3Server` refuses, as an `Err` before it builds the server, a
// configuration every slot's `Http3Connection` would refuse (H3-12). The
// server's own constructor accepts one, and each connection it then builds
// closes with H3_INTERNAL_ERROR at once, naming the rule only in its `fault`,
// which nothing in the server reads: a server under one answered `Ok` and
// failed every client. Each `Err` below is the `fault` the connection names.
import { udpBind } from "nish:net";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { openHttp3Server } from "nish/net/http3-server";
import { h3Config, H3Limits, h3QuicConfig } from "../net_http3/peer";

/** The server's answer as one line: its slot count, or its `Err`. */
const opened = (quicLimits: H3Limits, maxFieldSectionSize: i32, webtransport: i32, datagram: i64, key: i32): string => {
  const fd: i32 = udpBind("127.0.0.1", 0, 0);
  const entropy: u8[] = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE);
  const config = h3Config();
  config.maxFieldSectionSize = maxFieldSectionSize;
  config.webtransportSessions = webtransport;
  const quic = h3QuicConfig(quicLimits);
  quic.maxDatagramFrameSize = datagram;
  if (key > 0) {
    quic.statelessResetKey = new Array<u8>(key);
  }
  const server = openHttp3Server(quic, config, fd, 4, entropy);
  return server.ok ? `opened with ${server.value.size()} slots` : `Err: ${server.error}`;
};

/** The answer to a sound configuration under a worker pair and a slot count, as one line. */
const sized = (workerIndex: i32, workerCount: i32, slots: i32): string => {
  const quic = h3QuicConfig(new H3Limits());
  quic.workerIndex = workerIndex;
  quic.workerCount = workerCount;
  const fd: i32 = udpBind("127.0.0.1", 0, 0);
  const server = openHttp3Server(quic, h3Config(), fd, slots, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE));
  return server.ok ? `opened with ${server.value.size()} slots` : `Err: ${server.error}`;
};

export const main = (): i32 => {
  const limits = new H3Limits();
  console.log(`defaults: ${opened(limits, 8192, 0, 0, 0)}`);
  // Half a 32 KiB stream buffer less a frame header is 16,368 bytes.
  console.log(`a section past half a buffer: ${opened(limits, 16369, 0, 0, 0)}`);
  console.log(`WebTransport without datagrams: ${opened(limits, 8192, 1, 0, 0)}`);
  console.log(`datagrams without WebTransport: ${opened(limits, 8192, 0, 1200, 0)}`);
  const narrow = new H3Limits();
  narrow.maxData = 65536;
  console.log(`a window too small for 16 request streams: ${opened(narrow, 8192, 0, 0, 0)}`);
  const few = new H3Limits();
  few.maxStreamsUni = 2;
  console.log(`two client unidirectional streams: ${opened(few, 8192, 0, 0, 0)}`);
  console.log(`a QUIC configuration QuicConnection refuses: ${opened(limits, 8192, 0, 0, 7)}`);
  // The constructor panics on a worker pair out of range, and makes a server of no slots of a count out of range.
  console.log(`worker 2 of 2: ${sized(2, 2, 4)}`);
  console.log(`no slots: ${sized(0, 1, 0)}`);
  console.log(`a slot too many: ${sized(0, 1, 65537)}`);
  console.log(`worker 1 of 2, one slot: ${sized(1, 2, 1)}`);
  return 0;
};
