// The QUIC connection's wipes after `opt -O2` (`index.js` says what a group is
// and how a root's count is read). The counts are as LLVM 18's `opt -O2` leaves
// them, and each wipe this group pins was deleted in turn to show its roots'
// counts drop.

/**
 * The modules that define the QUIC connection, its packet protection, AES, or
 * HMAC: `HmacSha256Scratch.wipe`, which the connection ID and reset-token
 * derivations call, is in `nish/crypto/hmac`.
 */
const QUIC_MODULES = /^define [^\n]*@"?nish\.(Quic|quic|Aes|aes|Hmac|hmac)/m

export const wipeChecks = [
  // `nish/net/quic-packet`'s key slots and packet protection, and
  // `nish/net/quic`'s connection (#430). `net_quic_wipes` imports both. A
  // slot's `wipe` 13: its five byte arrays with `secureZero` and its four AES
  // schedules with `aesKeyWipe`, 2 each. Sealing a packet wipes its nonce and
  // its header-protection mask once each is used; `opt` copies each wipe into
  // the two arms of the AEAD's branch, so `quicSealInPlace` reaches 4 of its
  // own, besides `aesGcmSeal`'s 7 and `aesHeaderMask`'s 2, 13; opening, the
  // mask's 1 and `aesHeaderMask`'s 2 in `quicUnprotectHeader`, 3, and the
  // nonce's 2 and `aesGcmOpen`'s 8 in `quicDecryptPayload`, 10. (ChaCha20's
  // functions are in a module this group does not run through `opt`.) The
  // connection holds its traffic secrets in `Secret` fields (#674), and
  // derives a level's keys into its own slot through `keysFrom`, 13 (22 with
  // the refused arms, below): the
  // plain copy `expose` hands the derivation, 1, and the two AES schedules'
  // `aesKeyInto`, 6 each. A key update ratchets a secret in place through
  // `nextKeys`, 8 (10 with the refused arms, below): the plain copy of the current secret and the next one, 1
  // each, and the new packet key's `aesKeyInto`, 6. Both callers ratchet
  // through `nextKeys` in one arm per secret width, and both start with the
  // replaced generation's key, IV and packet schedule, 4. `updateWriteKeys`
  // 20 before the refused arms: those 4, and `nextKeys` once in each arm, 16, since `opt` keeps both
  // call sites. `prepareNextReadKeys` 12 before them: those 4, and `nextKeys` once, 8,
  // since `opt` sinks its two arms into one call over selected operands.
  // Discarding a level, `discard` 23: the read and write keys' key, IV and
  // header-protection key, 6, their packet schedules, 4, and one slot's
  // `wipe` in the loop over the space's slots, 13. `wipeAll` 88: three
  // `discard`s, 69, the previous generation's packet schedule and its key
  // and IV, 4, the connection's own `wipe` of its `Secret` fields, 7, and 8
  // `secureZero`s of its own (the Initial secrets, the connection ID seed,
  // the reset tokens, the transport parameters; a loop's one call site
  // counted once). It was 87: the `wipe` of the secret fields, 7, replaces
  // the loops over the read and write secret pools and their own
  // `secureZero`s, 6. Every secret `TlsServer` holds `wipeAll` leaves to
  // `TlsServer.wipe`, in `nish/net/tls`, which this group does not run
  // through `opt` and `opt` does not inline here, so no count below pins
  // that call: `net_quic_wipes` does (`qwConnZero` reads every field back as
  // zero), and `tls.js` counts `TlsServer.wipe` itself; `release` is
  // `wipeAll`. `runClocks` 188: `wipeAll` at the idle timeout and again at
  // the end of the closing or draining period, each copy counted, and
  // `prepareNextReadKeys` once a key update's previous keys have had their
  // probe timeout, 188, and `drawChallenge` once a path's PATH_CHALLENGE is
  // due again, 26: 214. It was 188 before path validation. `drawChallenge`
  // 26: `deriveConnectionId`, 25, and the wipe of the scratch the
  // challenge's eight bytes are copied out of. `afterTls` 151: `keysFrom` at five call sites, 65 (the
  // Handshake level's read and write keys, and the 1-RTT keys, where `opt`
  // keeps the write keys' call in each width's arm and sinks the read keys'
  // two into one); `prepareNextReadKeys`, 12; once the handshake is
  // confirmed, the Handshake level's `discard`, 23 (`TlsServer`'s two
  // handshake traffic secrets it leaves to `TlsServer.wipeSecret`, which
  // `net_quic_wipes` reads back); and `topUpConnectionIds`, 51:
  // `deriveConnectionId`, 25, `quicConnResetTokenInto`, 25, and one wipe of
  // its own; and `scheduleSkip`, 26, below. It was 151 before
  // `scheduleSkip`, and 136 when the 1-RTT keys came from `quicKeys` over
  // the application secrets kept plain; they now come from the connection's
  // `Secret` fields of each width, through `keysFrom`.
  //
  // The roots below pin the wipes the ones above do not reach.
  // `applyPhase` 22: `updateWriteKeys`, 20, and the next read secret the
  // connection drops once the peer's key update is confirmed, in either
  // width, 1 each. It was 13: `updateWriteKeys` was 12. The stateless reset
  // token: `quicStatelessResetToken` 14, its HMAC output among them, and
  // `quicConnResetTokenInto` 25, the scratch HMAC's `wipe` and the tag;
  // `deriveConnectionId` 25, the same for a connection ID. `scheduleSkip`
  // 26: `deriveConnectionId`, 25, and the wipe of the scratch it draws the
  // next skipped packet number from. `begin` 2: both
  // from the one wipe of the entropy once it is copied, which opt
  // duplicates. `establish` 29: the first ID's reset token once it is in the
  // transport parameters, and the ephemeral key once `TlsServer` has its own
  // copy, besides its derivation. `openPacket` 293: `openScoped`, 17
  // (`quicUnprotectHeader`, 3, `quicDecryptPayload`, 10, and
  // `receiveFrames`, 4), `establish`, 29, `applyPhase`, 22, the Initial
  // level's `discard` on the first Handshake packet, 23, `afterTls`, 177, and
  // `topUpConnectionIds`, 51. It was 293 before `scheduleSkip`, 26 fewer
  // through `afterTls`, and 268 before that: `afterTls` was 136, 15 fewer,
  // `applyPhase` 13, 9 fewer, and `establish` 28, without the wipe of the
  // ephemeral key.
  // Each scratch HMAC tag now counts 6 more: `HmacSha256Scratch.finishInto`
  // is `tryFinishInto` and a panic on `false`, and the refused arm wipes both
  // hashers, 3 arrays each, before it answers. That takes
  // `quicConnResetTokenInto` and `deriveConnectionId` to 31, `scheduleSkip`,
  // `drawChallenge` and `runClocks` 6 higher, `establish` to 35, `afterTls`
  // to 195 and `openPacket` to 355.
  // Each derivation into a slot now has a refused arm, where HKDF answers
  // `false` and the slot's half-derived keys are wiped before the connection
  // drops the packet (#2493; HKDF panicked there before). `quicPacketDeriveInto`
  // zeroes the packet key and IV, 2, and `quicKeysInto` calls `quicKeysWipe`,
  // 7, where the header-protection key's expand refuses. That takes `keysFrom`
  // from 13 to 22 and `nextKeys` from 8 to 10, so `updateWriteKeys` 24
  // (`nextKeys` in each arm, 4 more), `prepareNextReadKeys` 14 (once, 2
  // more), `applyPhase` 26 (through `updateWriteKeys`), `runClocks` 222
  // (through `prepareNextReadKeys`), `afterTls` 242 (`keysFrom` at five call
  // sites, 45 more, and `prepareNextReadKeys`, 2) and `openPacket` 406
  // (`afterTls`, 47 more, and `applyPhase`, 4). They were 20, 12, 22, 220, 195
  // and 355.
  // `quicInitialSecretsInto` 1: the Initial secret once both directions' are
  // expanded. `reset` 94: `wipeAll`, 88, and `begin`'s wipes of the next
  // connection's entropy.
  {
    name: "quic: the wipes survive opt -O2 (a key slot's keys and AES schedules, each packet's nonce and mask, a key update's replaced generation, a discarded level and its handshake secrets, the reset tokens, connection IDs and entropy once used, and every key at release, reset, the idle timeout and the end of the closing or draining period)",
    program: "tests/link/net_quic_wipes/main.ts",
    modules: QUIC_MODULES,
    roots: [
      ["nish.QuicKeysSlot.wipe", 13],
      ["nish.quicSealInPlace", 13],
      ["nish.quicUnprotectHeader", 3],
      ["nish.quicDecryptPayload", 10],
      ["nish.QuicConnection.updateWriteKeys", 24],
      ["nish.QuicConnection.prepareNextReadKeys", 14],
      ["nish.QuicConnection.discard", 23],
      ["nish.QuicConnection.wipeAll", 88],
      ["nish.QuicConnection.release", 88],
      ["nish.QuicConnection.runClocks", 222],
      ["nish.QuicConnection.drawChallenge", 32],
      ["nish.QuicConnection.afterTls", 242],
      ["nish.QuicConnection.applyPhase", 26],
      ["nish.quicStatelessResetToken", 14],
      ["nish.quicConnResetTokenInto", 31],
      ["nish.QuicConnection.deriveConnectionId", 31],
      ["nish.QuicConnection.scheduleSkip", 32],
      ["nish.QuicConnection.begin", 2],
      ["nish.QuicConnection.establish", 35],
      ["nish.QuicConnection.openPacket", 406],
      ["nish.quicInitialSecretsInto", 1],
      ["nish.QuicConnection.reset", 94],
    ],
  },
  // The one-shot derivations, which take the traffic secret as a `Secret`
  // and write into a slot the caller owns (#430's secret-boundary stage,
  // #674's D6). `quicKeys` 13: the plain copy `expose` hands the derivation,
  // 1, and the two AES schedules' `aesKeyInto`, 6 each; `quicKeysUpdate` 13:
  // the plain copy, 1, the new packet key's schedule, 6, and the schedule of
  // the header-protection key the new generation copies for its own, 6.
  // Each was 15 and 14 when the HKDF outputs were `Secret`s of their own,
  // 3 and 2; they are now derived into the slot. Each now counts its
  // derivation's refused arms too (#2493): `quicKeys` 22, the 13 and
  // `quicKeysInto`'s zeroed key and IV, 2, and `quicKeysWipe`, 7;
  // `quicKeysUpdate` 15, the 13 and the zeroed key and IV, 2. The slot is the caller's
  // to wipe (`QuicKeysSlot.wipe`, above).
  // `quicKeysWipe` 7: the key, IV and header-protection key, 3, and both AES
  // schedules, 2 each; deleting its wipe of the key drops it to 6.
  {
    name: "quic: the one-shot key derivations' wipes survive opt -O2 (each HKDF output once copied out, and quicKeysWipe's keys and AES schedules)",
    program: "tests/link/net_quic_wipes/main.ts",
    modules: QUIC_MODULES,
    roots: [
      ["nish.quicKeys", 22],
      ["nish.quicKeysUpdate", 15],
      ["nish.quicKeysWipe", 7],
    ],
  },
]
