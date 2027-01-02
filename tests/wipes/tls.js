// The TLS holders' wipes, server and client, after `opt -O2` (`index.js` says
// what a group is and how a root's count is read). The counts are as LLVM 18's
// `opt -O2` leaves them, and each wipe a group pins was deleted in turn to show
// its root's count move (#430, #480).

/** The modules that define the TLS server, its record layer and carrier, and the AEADs they seal with. */
const TLS_MODULES = /^define [^\n]*@nish\.(Tls|tls|Aes|aes|ghash|chacha20|poly1305)/m

/** The ticket module, the ChaCha20-Poly1305 it seals with, and the test program's exports, `ticketRotationTurns` among them. */
const TICKET_MODULES = /^define [^\n]*@(nish\.(tlsTicket|TlsTicket|chacha20|poly1305)|ticket)/m

/** The schedule's module and the HMAC and HKDF it derives with. */
const SCHEDULE_MODULES = /^define [^\n]*@nish\.(tls|Tls|hmac|Hmac|hkdf|Hkdf)/m

export const wipeChecks = [
  // `nish/net/tls`, `nish/net/tls/record`, `nish/net/tls/record-server` and
  // `nish/net/tls-tcp` wipe every key a connection holds when it ends.
  // `net_tls_wipes` imports all four and reads each secret back as zero
  // through `expose`.
  //
  // A direction's `clear` 7: its two keys and IV (`secureZero`, 3) and both
  // AES schedules (`aesKeyWipe`, 2 each); with ordinary stores in place of
  // `aesKeyWipe` it is 3. `wipeWrite` 9 (`tlsTrafficZero` on the server's two
  // traffic secret fields, and `clear`), `wipeRead` 9 (the client's),
  // `wipeTraffic` 18 (both). The holders' own `wipe()`s: `TlsServer.wipe` 25
  // = 1 + 2 × 12 (the ephemeral key, 1, and each of its two `TlsSecretPool`s'
  // twelve secrets, 12 each: the nine of a full handshake and a resumed
  // one's PSK, early secret and binder key), and
  // the record server's `wipe` 43 (its four traffic secret fields, both
  // `clear`s and `TlsServer.wipe`), which `wipeKeys` is, so 43 too. A
  // `wipe()` that leaves out one of its `Secret` fields does not compile
  // (NL2541, the holder rule), so those lines are pinned by the checker, and
  // the pools' two plain arrays, `secureZero`d, are what deleting moves:
  // each takes 2 from `TlsServer.wipe` and from every root above it.
  // `fail` 57: the alert sealed first (`sendAlert`'s seal, 14) and then
  // `wipeKeys`, once, after the branch on whether the alert is sent, so that
  // `opt` has no two wipes to merge; a truncated stream and `abort` 43 each,
  // `wipeKeys`; `handleAlert` 52, `wipeRead` on the client's `close_notify`
  // and `wipeKeys` on its error alert. `sealClose` 23: the `close_notify`'s
  // seal and then `wipeWrite`; `close` 24, `wipeResumption` and `sealClose`.
  // `TlsServer`: `exchangeKeys` 6 (the exchange's copy of the ephemeral key,
  // the ECDHE secret, once after the branch on the low-order share, the
  // handshake secret's bytes, the salt `exchangeKeys` reads into words and
  // the salt `tlsExchange` rebuilds from them, 1 each, and the words, wiped
  // whole once after the branch on the alert; with the words zeroed by
  // ordinary stores it is 5, and deleting either salt's `secureZero` makes
  // it 5), `wipeResumption` 1 (`TlsSecretPool.zero`'s resumption arm,
  // `tlsZeroHeld`, the one `opt` keeps for the constant index), `fail` 6
  // (that arm, the PSK's, the early secret's and the binder key's, the salt
  // and the opened ticket's PSK, 1 each), and `restart` 29 (`wipe`, the
  // caller's key array once it is copied in, and the salt and both tickets'
  // PSK arrays, 1 each). The carrier's `close` 652 (the record server's
  // `close`, the flush after it and `wipeKeys`), and its `linger` 43 (the
  // `wipeKeys` once the write side is shut, before the slot drains).
  //
  // The handshake's own wipes, each a root of its own: a record's `open`, 16 then
  // (its nonce, 1, and the AEADs' own wipes), `writeServerFlight` 3 (the
  // plain copy of the handshake secret, 1, and `deriveInto`'s output for each
  // handshake traffic secret, 1 each), `TlsServer.sign` 17 (the `fail` `opt` inlines into it, 6,
  // `writeServerFinished`'s plain copy of the server handshake secret and
  // the derivation under it, 2, and `masterSecretStep`'s 9),
  // `masterSecretStep` 9 (the plain copies of the handshake and client
  // handshake secrets and the master secret, `deriveInto`'s four outputs,
  // and the master secret's and client Finished's derivations, 1 each),
  // `handleFinished` 1 (the handshake secret's arm of
  // `zero`), the record server's `start` 75 (the last connection's
  // `wipeTraffic`, 18, `TlsServer.wipe` through `restart`, and the handshake
  // it begins) and `advance` 690 (`wipeEphemeral`, the handshake and client
  // handshake secrets through `wipeSecret`, the plain copy each
  // `tlsInstallHeld` installs from, the resumption master secret of a
  // connection no ticket will be issued to, besides the `fail` it can reach;
  // 561 before the server-resume stage, which added 66 through two call sites,
  // the NewSessionTicket's `sealQueue` in `pump`, 65, and `wipeResumption`, 1,
  // and 63 through callees growing, `TlsServer.wipe` from 19 to 25 at seven
  // sites and `wipeSecret` from 9 to 12 at seven), and
  // `updateReadKeys` 58 (the plain copy `tlsAdvanceHeld` moves on, once for
  // each hash length, and the keys it installs). `advance` 760,
  // `updateReadKeys` 58 and `TlsTcpServer.close` 701 (from 690, 30 and 652)
  // count the direction's `clear` that `installHeld` and `advanceHeld` run
  // before answering `false`, so a failed derivation leaves no partly written
  // key. Deleting any one of these
  // wipes lowers its root's count by its own share; `tlsZeroHeld`'s one
  // `wipe` lowers every root that zeroes a pool's secret.
  //
  // A resumed handshake's own wipes, each a root of its own too:
  // `selectTicket` 20 (the opened ticket's PSK on a refusal, in the loop
  // and when the register is full, 1 each, and `tlsTicketOpen`'s 9 under
  // the current and the previous key), `bindTicket` 8 (the opened ticket's
  // PSK once it is in the pool, the plain copies of the PSK, early secret
  // and binder key, and the PSK's and binder key's arms of `zero`, 1 each,
  // and the early secret's and binder key's derivations, 1 each),
  // `saltFromEarly` 1 (the plain copy of the early secret),
  // `writeResumedHello` 3 (the plain copy of the handshake secret and
  // `deriveInto`'s output for each handshake traffic secret, 1 each), `resume` 72
  // (`saltFromEarly`, the opened ticket's PSK, the early secret's arm of
  // `zero`, three `fail`s `opt` inlines, 6 each, `selectTicket`,
  // `bindTicket`, and `answerHello`'s 23: `exchangeKeys`, the resumed
  // flight's 14 and `writeServerFlight`), and on the way out
  // `resumptionPsk` 1 (the plain copy of the resumption master secret),
  // `writeTicket` 11 (the issued ticket's PSK, the inlined
  // `resumptionPsk`, `tlsTicketSeal`'s 8, and the PSK's wipe on the arm where
  // `resumptionPsk` answers that its derive refused) and `issue` 12 (the
  // resumption master secret's arm of `zero`, and `writeTicket`). They were
  // 10 and 11 while `resumptionPsk`'s derive panicked instead. One wipe
  // is the exception to deleting: without `resume`'s early secret arm, `opt`
  // turns a `zero` it inlined elsewhere into a `nish_wipe` call and `resume`
  // still reads 72, so `net_tls_resume` reads that secret back as zero instead.
  //
  // X25519MLKEM768 moved the counts above, which are read before it: the
  // server's two ML-KEM `Secret`s, `mlkemRandom` and `mlkemShared`, add 2 to
  // `TlsServer.wipe` (27) and so to every root that reaches it (`restart`
  // 31, the record server's `wipe`, `wipeKeys`, `checkTruncation`, `abort`
  // and `linger` 45, `fail` 59, `handleAlert` 54, `start` 77, `advance` 775
  // and the carrier's `close` 717 through their several sites); `exchangeKeys`
  // 9 adds `encapsulate`'s zeroing of the randomness and of K once K is
  // words, and `tlsHybridHandshake`'s wipe of the 64-byte input keying
  // material, 1 each, and `resume` 75 takes those 3 with the `exchangeKeys`
  // `opt` inlines into it.
  //
  // The record's own copy of the plaintext moved them again. `seal` encrypts
  // the copy where it lies, and wipes it when the AEAD refuses, 2 more in every
  // root that seals: that wipe, and the nonce's, which `opt` lays out once after
  // each AEAD: `fail` 61, `sealClose` 25 and `close` 26, `start` 79. `open` 20 wipes the copy it opened on each
  // way out, 4 once `opt` has laid them out. `advance` 801 and the carrier's
  // `close` 743 rose by 26, through the seals and the `open` they reach.
  //
  // `fail` calls `sendAlert`, whose seal can call `fail` again, so a root's
  // count depends on which root of this cycle is counted first: the roots are
  // counted in the order below, and each count was read in that order.
  {
    name: "tls: the wipes survive opt -O2 (both directions' keys, IVs and AES schedules; the traffic, handshake, exporter and resumption secrets; the exchange's words; a resumed handshake's PSK, early secret, binder key and salt)",
    program: "tests/link/net_tls_wipes/main.ts",
    modules: TLS_MODULES,
    roots: [
      ["nish.TlsRecordProtection.clear", 7],
      ["nish.TlsRecordServer.wipeWrite", 9],
      ["nish.TlsRecordServer.wipeRead", 9],
      ["nish.TlsRecordServer.wipeTraffic", 18],
      ["nish.TlsRecordServer.wipe", 45],
      ["nish.TlsRecordServer.wipeKeys", 45],
      ["nish.TlsRecordServer.fail", 61],
      ["nish.TlsRecordServer.checkTruncation", 45],
      ["nish.TlsRecordServer.abort", 45],
      ["nish.TlsRecordServer.handleAlert", 54],
      ["nish.TlsRecordServer.sealClose", 25],
      ["nish.TlsRecordServer.close", 26],
      ["nish.TlsServer.exchangeKeys", 9],
      ["nish.TlsServer.fail", 6],
      ["nish.TlsServer.wipeResumption", 1],
      ["nish.TlsServer.wipe", 27],
      ["nish.TlsServer.restart", 31],
      ["nish.TlsTcpServer.close", 743],
      ["nish.TlsTcpServer.linger", 45],
      ["nish.TlsRecordProtection.open", 20],
      ["nish.TlsServer.writeServerFlight", 3],
      ["nish.TlsServer.sign", 17],
      ["nish.TlsServer.handleFinished", 1],
      ["nish.TlsRecordServer.start", 79],
      ["nish.TlsRecordServer.advance", 801],
      ["nish.TlsRecordServer.updateReadKeys", 58],
      ["nish.TlsServer.masterSecretStep", 9],
      ["nish.TlsServer.selectTicket", 20],
      ["nish.TlsServer.bindTicket", 8],
      ["nish.TlsServer.saltFromEarly", 1],
      ["nish.TlsServer.writeResumedHello", 3],
      ["nish.TlsServer.resume", 75],
      ["nish.TlsServer.resumptionPsk", 1],
      ["nish.TlsServer.writeTicket", 11],
      ["nish.TlsServer.issue", 12],
    ],
  },
  // `nish/net/tls/client` and `nish/net/tls/record-client` wipe what the
  // client holds the same way; `net_tls_client_record` drives both through a
  // handshake, a key update and every way a connection ends.
  //
  // `TlsClient`: `wipeSecret` 12 (`TlsSecretPool.zero`, every arm), `wipe` 28
  // (both private keys and the ML-KEM seed, 1 each, both pools' twelve, and
  // the TLS 1.2 handshake's master secret, 1), `fail` 28 (`wipe`), the constructor 30 (the caller's three key arrays once
  // they are copied in, 1 each, and the `fail` of a bad argument, inlined),
  // `wipeKeys` 3 and `wipeUnpicked` 2 (`nish/net/tls`'s `tlsZeroHeld` on each
  // private key and the seed, and on the seed and the one key the server's
  // group does not use), `exchangeKeys` 26 and `handleFinished` 19 (the
  // server's expected verify data and the client's own, 1 each, and the
  // derivations and pool arms under them). `exchangeKeys` is its classical
  // path, 10 (`wipeKeys` inlined, 3; the ECDHE secret on its all-zero path
  // and again with the early secret at the end, 3; `tlsEarlySecret`'s 2 and
  // `tlsHandshakeSecretHeld`'s 2), and `exchangeHybrid`, 16 (`wipeKeys`
  // inlined, 3; its own nine `wipe`s: the decapsulation key and the x25519
  // secret on the arm where either is missing, the decapsulation key after
  // `mlkem768Decaps`, the ML-KEM and x25519 secrets on the arm where
  // decapsulation fails or the x25519 secret is zero, both again once they
  // are copied into the 64-byte hybrid secret, and the early and hybrid
  // secrets at the end; and the same 2 and 2 of derivations). ML-KEM's own
  // wipes, in `nish.mlkem768*`, are outside these modules; `tests/run.js`'s
  // "crypto_mlkem wipe survives -O2" pins them. Before X25519MLKEM768 it was 9: one
  // `tlsZeroHeld` fewer in `wipeKeys` and no `exchangeHybrid`; 8 while the
  // two `wipe(shared)` returned the same value and `opt` merged them; 9 until
  // P-256's ECDH, when a secp256r1 share took an `internal_error` path that
  // called `wipeKeys` again. Deleting `tlsZeroHeld`'s `wipe` takes 3 from
  // `wipeKeys`, 2 from `wipeUnpicked` and 6 from `exchangeKeys`; either
  // Finished `secureZero` takes 1 from `handleFinished`, and any of the
  // caller's arrays 1 from the constructor. The other wipes are of `Secret`s,
  // which the holder and exit rules (NL2541) pin at compile time.
  //
  // `TlsRecordClient`: `wipeRead` 15 and `wipeWrite` 15 (`tlsZeroHeld`, 2, and
  // the direction's two `clear`s, TLS 1.3's 7 and TLS 1.2's 6), `wipe` 61 (the
  // four traffic secret fields, both directions' `clear`s, the three plaintext
  // buffers, 1 each, and `TlsClient.wipe`), `fail` 91 (the alert's seal under
  // either version, 15 each, and `wipe`), `abort` 61 (`wipe`), `handleAlert`
  // 76 (`wipeRead` and `wipe`), `sealClose` 45 (the `close_notify`'s
  // seal under either version, 30, and `wipeWrite`), `close` 88 (`sealClose`, and on a
  // close before the client's Finished is sealed `wipeRead` and
  // `TlsClient.wipe`), `tlsClientInstallHeld` 21
  // (the plain copy it installs from, 1, the keys it installs, and the
  // direction's `clear`, 7, on the arm where a derivation fails),
  // `updateReadKeys` 58 (the plain copy `tlsClientAdvanceHeld` moves on, once
  // for each hash length, the keys it installs, and the `clear`s
  // `advanceHeld` and `installHeld` run when a step or a derivation fails;
  // 30 before those arms wiped the partly written key) and `advance` 1223
  // (every install, the client's pool arms and the `fail`s it can reach).
  // Deleting `tlsZeroHeld`'s `wipe` takes 2 from each direction's wipe and
  // every root above it; any of the three buffers' `secureZero`s 1 from
  // `wipe`, `fail`, `abort` and `handleAlert`; `tlsClientInstallHeld`'s 1
  // from itself and `tlsClientAdvanceHeld`'s 2 from `updateReadKeys`.
  //
  // Without the TLS 1.2 client they were 27 and 27, then 9, 9, 48, 62, 48, 57,
  // 23, 59 and 793. No wipe was moved or dropped: each count is the same
  // wipes, plus the master secret's 1, each TLS 1.2 direction's 6 and, wherever
  // a record is sealed, the TLS 1.2 seal's 14. `advance` rose by 403: 54 for
  // its own two `fail`s, 27 more each, and 349 in `pump` (559, now 908), which
  // is `sealClose`'s 20 more; the queued records' `sealQueue` twice, 41 more
  // each; its two `fail`s, 27 more each, and a third, 89; a third TLS 1.3 seal,
  // 14; the TLS 1.2 `installKeys`, 49; and `sendKeyUpdate`'s 41 more.
  // Those are the counts from before each seal and `open` wiped its own copy
  // of the plaintext, which added 2 a seal: 4 to `fail`, `sealClose` and
  // `close`, and 54 to `advance` with the `open`s it reaches.
  //
  // A seal and the `fail` of a record that cannot be sealed call each other,
  // and this counter gives a call back into a function it is still counting 0.
  // `fail` is counted first, so a shared `sealRecord` is 15 + 15 with none of
  // its `fail`s. Were `opt` to inline it into `sendAlert` or `sealQueue`, each
  // `fail` there would count 91: a move by a multiple of 91 in `sealClose`,
  // `close` and `advance` alone is that inlining, not a wipe gained or lost.
  {
    name: "tls: the client's wipes survive opt -O2 (both private keys, the ECDHE, early, handshake and traffic secrets, the Finished verify data, the caller's key arrays, the plaintext buffers)",
    program: "tests/link/net_tls_client_record/main.ts",
    modules: TLS_MODULES,
    roots: [
      ["nish.TlsClient.wipeSecret", 12],
      ["nish.TlsClient.wipe", 28],
      ["nish.TlsClient.fail", 28],
      ["nish.TlsClient.constructor", 30],
      ["nish.TlsClient.wipeKeys", 3],
      ["nish.TlsClient.wipeUnpicked", 2],
      ["nish.TlsClient.exchangeKeys", 26],
      ["nish.TlsClient.handleFinished", 19],
      ["nish.tlsClientInstallHeld", 21],
      ["nish.TlsRecordClient.wipeRead", 15],
      ["nish.TlsRecordClient.wipeWrite", 15],
      ["nish.TlsRecordClient.wipe", 61],
      ["nish.TlsRecordClient.fail", 93],
      ["nish.TlsRecordClient.abort", 61],
      ["nish.TlsRecordClient.handleAlert", 76],
      ["nish.TlsRecordClient.sealClose", 47],
      ["nish.TlsRecordClient.close", 90],
      ["nish.TlsRecordClient.updateReadKeys", 58],
      ["nish.TlsRecordClient.advance", 1250],
    ],
  },
  // `nish/net/tls/client12`, `nish/net/tls/prf12` and `nish/net/tls/record12`,
  // which the record client links for a caller that allows TLS 1.2. Each count
  // is a function's own wipes and those under it, so a wipe deleted from any
  // of the three modules lowers at least one root.
  //
  // `Tls12ClientHandshake`: `secondFlight` 7 (the ECDHE secret when it is all
  // zeros and again once the master secret is derived, the master secret once
  // it is copied into the field, 1 each, and the PRF's 4), `clientFinished` 5
  // (its verify data and the PRF's 4), `finished` 7 (the master secret, the
  // server's expected verify data, 1 that `opt` writes on both arms of the
  // length test, and the PRF's 4), `installKeys` 49 (the four plain keys and
  // IVs, 1 each, on both arms of the test that installed them; `tls12KeysInto`,
  // 5; both directions' `install`, 12 each, and `clear`, 6 each, when one of
  // them fails) and `wipe` 1 (the master secret).
  //
  // The PRF: `prfPlain` 4 (each A(i) once the next is made and the last after
  // the loop, each output block, and the input that carries A(i)), which
  // `tls12Prf`, `tls12ExtendedMasterSecret` and `tls12VerifyData` reach once,
  // and `tls12KeysInto` 5 (the key block once it is split). HMAC's own wipes
  // are outside these modules.
  //
  // `TlsClient` holds the key pairs both versions use, and wipes them itself:
  // `startTls12` 1 (`tlsZeroHeld` on the ML-KEM seed, once the ServerHello has
  // picked TLS 1.2, which has no hybrid exchange) and `answerTls12` 15
  // (`secondFlight` 7, `wipeKeys` inlined, 3, once the exchange has used the
  // private keys, and `clientFinished` 5). Without its wipe, each is 0 and
  // 12.
  //
  // `Tls12RecordProtection`: `clear` 6 (the IV and the ChaCha20 key, 1 each,
  // and both AES schedules, 2 each), `install` 12 (`clear` first, then the
  // schedule's expansion, 6), `seal` 16 (the nonce, once after each AEAD,
  // 2, the record's copy of the plaintext when one refuses it, 1, and the two AEADs' own 6 and
  // 7) and `open` 17 (the nonce, 1, the copy, 1, and the AEADs' 7 and 8).
  {
    name: "tls: the TLS 1.2 client's wipes survive opt -O2 (the ECDHE and master secrets, the verify data, the PRF's chain and blocks, the key block, each direction's key, IV, AES schedules and nonces)",
    program: "tests/link/net_tls_client_record/main.ts",
    modules: TLS_MODULES,
    roots: [
      ["nish.TlsClient.startTls12", 1],
      ["nish.TlsClient.answerTls12", 15],
      ["nish.Tls12ClientHandshake.secondFlight", 7],
      ["nish.Tls12ClientHandshake.clientFinished", 5],
      ["nish.Tls12ClientHandshake.finished", 7],
      ["nish.Tls12ClientHandshake.installKeys", 49],
      ["nish.Tls12ClientHandshake.wipe", 1],
      ["nish.prfPlain", 4],
      ["nish.tls12Prf", 4],
      ["nish.tls12ExtendedMasterSecret", 4],
      ["nish.tls12VerifyData", 4],
      ["nish.tls12KeysInto", 5],
      ["nish.Tls12RecordProtection.clear", 6],
      ["nish.Tls12RecordProtection.install", 12],
      ["nish.Tls12RecordProtection.seal", 16],
      ["nish.Tls12RecordProtection.open", 17],
    ],
  },
  // `nish/net/tls/schedule`'s one-shot derivations take and answer `Secret`s
  // and wipe what they derive on the way (#430's secret-boundary stage).
  // `net_tls_rfc8448` calls each of them on the RFC 8448 trace. Each root's
  // own share stays in its optimised body: `tlsEarlySecret` 2 (the zero salt
  // and input), `tlsHandshakeSecret` 1 (the "derived" salt),
  // `tlsMasterSecret` 2 (the "derived" salt and the zero input) and
  // `tlsFinishedVerifyData` 1 (`finished_key`); the rest of each count is the
  // HMAC and HKDF wipes under it (`crypto.js`), both hash lengths' calls.
  {
    name: "tls: the one-shot derivations' wipes survive opt -O2 (the early secret's zero salt and input, the derived salts, the master secret's zero input, finished_key)",
    program: "tests/link/net_tls_rfc8448/main.ts",
    modules: SCHEDULE_MODULES,
    roots: [
      ["nish.tlsEarlySecret", 28],
      ["nish.tlsHandshakeSecret", 57],
      ["nish.tlsMasterSecret", 58],
      ["nish.tlsFinishedVerifyData", 57],
    ],
  },
  // `nish/net/tls/ticket` seals and opens session tickets under a borrowed
  // `Secret` key; `net_tls_ticket` calls both and rotates the keys.
  // `tlsTicketSeal` 8: the plaintext, built after the key id and nonce in the
  // one array `exposeWith` hands its function, wiped with `secureZero` once
  // after the seal and its refusals (1), and the exposed function's 7 — the
  // `wipe` of the plaintext copy it hands the AEAD (1, a `wipe` since
  // `secureZero` is C, which that function may not reach) and
  // `chacha20Poly1305Seal`'s own 6. `tlsTicketOpen` 9: the opened plaintext,
  // wiped once after the branch on the tag and the parse (1), the state's PSK
  // array on a failed parse (1), and `chacha20Poly1305Open`'s own 7. Deleting
  // any one of these four wipes lowers its root's count by 1.
  //
  // `ticketRotationTurns` is the test program's rotation turn, an export of
  // `checks.ts` and so named without the `nish.` prefix: 55, its own 3 `wipe`s
  // (the previous key on each turn, and both keys at the end) besides the 2
  // seals (8 each) and 4 opens (9 each) it calls. It is pinned at its total.
  {
    name: "tls: the wipes survive opt -O2 (a session ticket's plaintext on seal and open, the PSK of a failed open, the rotation turn's keys)",
    program: "tests/link/net_tls_ticket/main.ts",
    modules: TICKET_MODULES,
    roots: [
      ["nish.tlsTicketSeal", 8],
      ["nish.tlsTicketOpen", 9],
      ["ticketRotationTurns", 55],
    ],
  },
]
