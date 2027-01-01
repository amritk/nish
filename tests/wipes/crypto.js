// `std/crypto`'s wipes after `opt -O2` (`index.js` says what a group is and how
// a root's count is read). The counts are as LLVM 18's `opt -O2` leaves them,
// and each kind was checked by turning one wipe into ordinary stores and
// watching its roots' counts drop.

/** The modules that define HMAC, HKDF or SHA-2. */
const HMAC_HKDF_MODULES = /^define [^\n]*@nish\.(Hmac|hmac|Hkdf|hkdf|Sha|sha)/m

/** The module that defines P-256. */
const P256_MODULES = /^define [^\n]*@nish\.(P256|p256)/m

/** The module that defines Ed25519. */
const ED25519_MODULES = /^define [^\n]*@nish\.(Ed25519|ed25519)/m

/** The module that defines X25519. */
const X25519_MODULES = /^define [^\n]*@nish\.x25519/m

/** The modules that define HMAC, HKDF, SHA-2, the TLS schedule and record layer, or QUIC packet protection. */
const HELD_DERIVE_MODULES = /^define [^\n]*@nish\.(Hmac|hmac|Hkdf|hkdf|Sha|sha|Tls|tls|quic)/m

/** The modules that define SCRAM, HMAC or SHA-2. */
const SCRAM_MODULES = /^define [^\n]*@nish\.(scram|Hmac|hmac|pbkdf2|Sha|sha)/m

/** The module that defines bcrypt. */
const BCRYPT_MODULES = /^define [^\n]*@nish\.bcrypt/m

/** The modules that define bcrypt and its login batcher. */
const BCRYPT_BATCHER_MODULES = /^define [^\n]*@nish\.(bcrypt|BcryptBatch)/m

/** The modules that define HMAC, SHA-2, JWT, P-256 or Ed25519. */
const JWT_MODULES = /^define [^\n]*@nish\.(Hmac|hmac|Sha|sha|Jwt|jwt|P256|p256|Ed25519|ed25519)/m

/** The modules that define AES or ChaCha20-Poly1305. */
const AEAD_MODULES = /^define [^\n]*@nish\.(Aes|aes|ghash|chacha20|poly1305)/m

export const wipeChecks = [
  // `nish/crypto/hmac` and `nish/crypto/hkdf` wipe what their keys reach (#476).
  // `crypto_hkdf_wycheproof` imports both modules. The roots: an HMAC
  // constructor 6 (the long-key path's hasher, three arrays, its hash and the
  // key block; the short path's key block), `digest` 7 (the inner digest, both
  // hashers' three arrays; SHA-256's `digest` is its `digestInto` 7, into the
  // tag it allocates), HKDF's `expand` 15 (T(i) in the loop and the last
  // one, the constructor's 6, the digest's 7), the `Secret` HKDF 29 (the PRK,
  // `extract`'s one-shot HMAC, 13, and `expand`), and the `Secret`
  // HKDF-Expand-Label 15 (`expand`'s, the label being no secret). The scratch:
  // `begin` 16 (on the long-key path the key's digest, `keyBlocks` and the key
  // hash; on the short path `keyBlocks`, which wipes both hashers, six arrays,
  // and the pad), `finishInto` 8 (the inner digest, the tag's copy, and both
  // hashers, 3 arrays each, on the arm where the outer hasher refuses the inner
  // digest), `wipe` 6, `HkdfScratch`'s `wipe` 13 (T(i) and both hashes'
  // scratch), and the `*Into` functions: `hkdfExtractInto` 62 (both hashes'
  // `begin` and `finishInto`, 48, and `hkdfWipe` inlined into both hash
  // branches, 14), and `hkdfExpandInto`, `hkdfExpandLabelInto` and its alias
  // `tryHkdfExpandLabelInto` 74 (both hashes' `begin` and `finishInto`, 48,
  // the loop's `hkdfWipe`, 13, inlined into both hash branches, and the
  // refused step's `hkdfWipe`, 13). `hkdfExpandLabelInto` was 61 (the same 48
  // and the loop's 13) while its expand panicked on a refused step; it now
  // wipes and answers `false` there as the twin did, and the twin is the same
  // function under its old name.
  // `hkdfExtractInto` keeps main's body over the void MAC helpers, which are
  // their `try` twins and a panic on `false`, so it reaches the twin's count.
  {
    name: "crypto_hmac crypto_hkdf: the wipes survive -O2 (HMAC's key blocks, hashed key, inner digest and hashers; HKDF's T(i) and PRK)",
    program: "tests/link/crypto_hkdf_wycheproof/main.ts",
    modules: HMAC_HKDF_MODULES,
    roots: [
      ["nish.HmacSha256.constructor", 6],
      ["nish.HmacSha384.constructor", 6],
      ["nish.HmacSha512.constructor", 6],
      ["nish.HmacSha256.digest", 7],
      ["nish.HmacSha384.digest", 7],
      ["nish.HmacSha512.digest", 7],
      ["nish.HmacSha256.digestInto", 7],
      ["nish.hkdfExpandSha256", 15],
      ["nish.hkdfExpandSha384", 15],
      ["nish.hkdfSha256Secret", 29],
      ["nish.hkdfSha384Secret", 29],
      ["nish.hkdfExpandLabelSha256Secret", 15],
      ["nish.hkdfExpandLabelSha384Secret", 15],
      ["nish.HmacSha256Scratch.begin", 16],
      ["nish.HmacSha384Scratch.begin", 16],
      ["nish.HmacSha256Scratch.tryBegin", 16],
      ["nish.HmacSha384Scratch.tryBegin", 16],
      ["nish.HmacSha256Scratch.finishInto", 8],
      ["nish.HmacSha384Scratch.finishInto", 8],
      ["nish.HmacSha256Scratch.tryFinishInto", 8],
      ["nish.HmacSha384Scratch.tryFinishInto", 8],
      ["nish.HmacSha256Scratch.wipe", 6],
      ["nish.HmacSha384Scratch.wipe", 6],
      ["nish.HkdfScratch.wipe", 13],
      ["nish.hkdfExtractInto", 62],
      ["nish.tryHkdfExtractInto", 62],
      ["nish.hkdfExpandInto", 74],
      ["nish.hkdfExpandLabelInto", 74],
      ["nish.tryHkdfExpandLabelInto", 74],
    ],
  },
  // `pbkdf2HmacSha256` in `nish/crypto/hmac` (#868). `std_pbkdf2` imports
  // it alone. The roots: `pbkdf2Finish` 2 (the inner digest and the tag), and
  // the derivation 21 (keying both hashers, the HMAC constructor's 6; the
  // first U and the loop's, `pbkdf2Finish` twice; U and T after the loop; and
  // the working hasher and both keyed ones, three arrays each).
  {
    name: "crypto_pbkdf2: the wipes survive opt -O2 (PBKDF2's U_j, T_i, digests and keyed hashers)",
    program: "tests/link/std_pbkdf2/main.ts",
    modules: HMAC_HKDF_MODULES,
    roots: [
      ["nish.pbkdf2Finish", 2],
      ["nish.pbkdf2HmacSha256", 21],
    ],
  },
  // `nish/crypto/scram`, which `std_scram` imports alone. A one-shot
  // `hmacSha256` reaches 13 (its constructor's 6 and its digest's 7). The
  // roots: the proof 32 (two HMACs, the StoredKey hasher's state, block and
  // schedule, which `opt` inlines from `scramSha256Wiped`, and ClientKey,
  // StoredKey and ClientSignature), the signature 27 (two HMACs and
  // ServerKey), and SaltedPassword 21 (`pbkdf2HmacSha256`'s). Turning the
  // hasher's `wipe(h.state)` into `fill(0)` took the proof to 31.
  {
    name: "crypto_scram: the wipes survive opt -O2 (SCRAM's ClientKey, StoredKey, ClientSignature, ServerKey and the StoredKey hasher)",
    program: "tests/link/std_scram/main.ts",
    modules: SCRAM_MODULES,
    roots: [
      ["nish.scramClientProofExposed", 32],
      ["nish.scramServerSignatureExposed", 27],
      ["nish.scramSha256SaltedPassword", 21],
    ],
  },
  // `nish/crypto/aes` and `nish/crypto/chacha20poly1305` (#430).
  // `crypto_aes_wipes` imports both modules. AES: `aesKeyWipe` 2 (the whole
  // of `roundKeys`, the kernels' powers of H included, and `h`); the
  // bitsliced key schedule's working copies, 3 (its words, its last round key
  // and the batch it packed), and the block H and E(K, J0) pass through, 2
  // (the batch and the bitsliced state), so `aesKeyInto` and `aesKey` 6 (the
  // schedule's 3, the block's 2 and the bytes of H) and every function that
  // encrypts one block 2. GCTR wipes its last batch of keystream and its
  // bitsliced state, 2, counted at `aesGcmCtr` because `opt` inlines the
  // seam's body into its one caller; the tag wipes E(K, J0)'s block besides
  // the block's 2, 3; J0 for an IV that is not 12 bytes wipes its GHASH
  // state, 1; so seal 7 (J0's 1, GCTR's 2, the tag's 3 and J0 itself) and
  // open 8 (the same, and the tag it compared; it runs GCTR only once the tag
  // has verified, and wipes J0 once, after the branch, on both paths). On a
  // CPU with the AES instructions the seams call the runtime's kernels
  // instead, and the counts are the bitsliced arm's, which the branch keeps. ChaCha20-Poly1305: a keystream block, 1, wiped
  // by every run of the keystream; Poly1305's `r` and accumulator, 2; so the
  // one-shot functions 2 (the keystream and the state, or `r` and `h`), seal 6
  // (the state, the Poly1305 key, the tag's `r` and `h`, and two runs of the
  // keystream) and open 7 (the same, and the tag it compared). Open wipes its
  // state once, after the branch on the tag, rather than once on each path:
  // `opt` merges two such wipes into one store, and the count could not then
  // see either go missing. Each wipe of seal, open and J0, AES's and
  // ChaCha20-Poly1305's, was deleted in turn to show its root's count drop.
  {
    name: "crypto: the wipes survive opt -O2 (AES's key schedule, H and working copies; ChaCha20-Poly1305's state, keystream, Poly1305 key and accumulators)",
    program: "tests/link/crypto_aes_wipes/main.ts",
    modules: AEAD_MODULES,
    roots: [
      ["nish.aesKeyWipe", 2],
      ["nish.aesKey", 6],
      ["nish.aesKeyInto", 6],
      ["nish.aesEncryptBlock", 2],
      ["nish.aesHeaderMask", 2],
      ["nish.aesGcmCtr", 2],
      ["nish.aesGcmJ0", 1],
      ["nish.aesGcmSeal", 7],
      ["nish.aesGcmOpen", 8],
      ["nish.chacha20XorInto", 1],
      ["nish.chacha20Block", 2],
      ["nish.chacha20", 2],
      ["nish.chacha20HeaderMask", 2],
      ["nish.poly1305", 2],
      ["nish.poly1305KeyGen", 2],
      ["nish.chacha20Poly1305Seal", 6],
      ["nish.chacha20Poly1305Open", 7],
    ],
  },
  // `nish/crypto/p256`'s fixed-base comb (#628), signed since ECC-7.
  // `p256BaseMultWith` wipes the entry it selected, `s.entry`'s three
  // coordinates, and the recoded scalar `s.comb`, 4, and its callers wipe the
  // scratch (`s.comb` again among it), the accumulator they hand it and the
  // scalar's other intermediates (ECC-2). `opt` inlines `p256BaseMult` and
  // `p256BaseMultWith` into `p256PublicKeyExposed` and `p256SignScalar`, and
  // that into `p256SignExposed`, and `p256BaseMultWith` into
  // `p256SignSha256Into`, so each of the three counts the comb's 4 and the
  // scratch's wipes: 22, 99 and 62, two more each than before ECC-7 (`s.comb`
  // in `p256BaseMultWith` and in `p256WipeScratch`). The safegcd inversion
  // (#758), `p256Safegcd`, which `opt` keeps out of line and both the nonce's
  // inverse (`p256ScalarInverse`) and the field's (`p256FieldInvert`, 1 / Z in
  // the public key and the signature's r) call, wipes d, e, f, g and the
  // matrix t; `opt` promotes f, g and t to stack slots and turns their wipes
  // into twenty-two volatile `i32` stores, which this counter does not count,
  // so it reaches 2 (d and e) per call. `tests/run.js` pins those stores
  // itself, nine for f, nine for g and four for t ("crypto: the wipes survive
  // opt -O2 (p256Safegcd's f, g and t, …)").
  {
    name: "crypto: the wipes survive opt -O2 (P-256's selected comb entry and recoded scalar in p256BaseMultWith; the scratch and accumulator in p256PublicKeyExposed, p256SignExposed and p256SignSha256Into)",
    program: "tests/link/crypto_p256/main.ts",
    modules: P256_MODULES,
    roots: [
      ["nish.p256BaseMultWith", 4],
      ["nish.p256PublicKeyExposed", 22],
      ["nish.p256ScalarInverse", 2],
      ["nish.p256SignExposed", 99],
      ["nish.p256SignSha256Into", 62],
    ],
  },
  // `nish/crypto/p256`'s ECDH (`p256Ecdh`, for TLS's secp256r1 share).
  // `p256EcdhExposed` wipes the product's scratch and point, 1 / Z, the
  // shared x's limbs, and the output it refuses for a product at infinity;
  // `p256ScalarMult` under it wipes its window table and accumulator, and
  // `p256ScalarInRange` the key's limbs, and `p256FieldInvert`'s safegcd d
  // and e, and `p256WipeScratch` the scratch's `s.comb`, which only the
  // fixed-base comb writes (ECC-7). `opt` inlines it into `p256Ecdh`, so the
  // two count the same 28. Deleting `wipe(acc)` (1 / Z) or `wipe(x)` takes 1 from each.
  {
    name: "crypto: the wipes survive opt -O2 (P-256 ECDH's product, scratch, 1 / Z and shared x in p256EcdhExposed)",
    program: "tests/link/crypto_p256_ecdh/main.ts",
    modules: P256_MODULES,
    roots: [
      ["nish.p256Ecdh", 28],
      ["nish.p256EcdhExposed", 28],
    ],
  },
  // The derivations into a held `Secret` (#668). Each derives into a fresh
  // plain buffer inside `exposeWith`, copies it into the held destination and
  // wipes it before it returns, so every root counts its own HKDF-Expand
  // wipes (the HMAC states, their pads and the plain output block) beside
  // that one buffer: `hkdfExpandLabelSha256Held` and `hkdfExpandLabelSha384Held`
  // and their aliases `tryHkdfExpandLabelSha256Held` and
  // `tryHkdfExpandLabelSha384Held` 16 (`opt` folds the constant `HkdfHash`
  // each passes `hkdfHeld`, so each reaches its own hash's Expand, 15, and the
  // buffer). The plain forms were 31 (either hash's Expand and the buffer,
  // through the panicking `hkdfHeld`, whose hash length `opt` did not fold)
  // until that `hkdfHeld` and the twins' `tryHkdfHeld` became one function,
  // the one that answers `false`. `hkdfExpandLabelHeldInto` and its alias
  // `tryHkdfExpandLabelHeldInto` 31 (either hash's Expand), a schedule step 32 to 61 (two hash branches of one Expand, or of
  // an Extract and an Expand; `tlsFinishedVerifyDataHeld` 59), `installHeld` and
  // `tlsTrafficKeysFromHeld` their key and iv derivations (`installHeld` 68,
  // with `clear`'s 3 on the arm where a derivation fails), `advanceHeld` 103
  // the ratchet and the install it reaches, and
  // `quicKeysHeldInto` 96 (three `hkdfExpandLabelHeldInto`s, 93, and on the
  // arm where one refuses `quicKeysWipe`'s key, IV and header-protection key,
  // 3; this group's modules leave out AES, so its schedules count nothing; it
  // was 93 before that arm), and `quicKeyUpdateSecretHeldInto` 32 (one arm per
  // secret width, each a single hash's `hkdfExpandLabelSha*Held`, 16; it was
  // 62 when each arm reached the panicking `hkdfHeld`'s 31). The plain output's two wipes,
  // `hkdfHeld`'s (the held destinations) and `hkdfExpandLabelHeldInto`'s (the
  // plain AEAD keys and IVs), were each deleted in turn: between them every
  // root's count dropped, by one per derivation it reaches.
  {
    name: "crypto: the wipes survive opt -O2 (the plain output of each derivation into a held Secret in HKDF, the TLS schedule and record layer, and QUIC)",
    program: "tests/link/crypto_held_derive/main.ts",
    modules: HELD_DERIVE_MODULES,
    roots: [
      ["nish.hkdfExpandLabelSha256Held", 16],
      ["nish.hkdfExpandLabelSha384Held", 16],
      ["nish.tryHkdfExpandLabelSha256Held", 16],
      ["nish.tryHkdfExpandLabelSha384Held", 16],
      ["nish.hkdfExpandLabelHeldInto", 31],
      ["nish.tryHkdfExpandLabelHeldInto", 31],
      ["nish.tlsDeriveSecretHeld", 32],
      ["nish.tlsHandshakeSecretHeld", 60],
      ["nish.tlsMasterSecretHeld", 61],
      ["nish.tlsFinishedVerifyDataHeld", 59],
      ["nish.tlsTrafficKeysFromHeld", 62],
      ["nish.TlsRecordProtection.installHeld", 68],
      ["nish.TlsRecordProtection.advanceHeld", 103],
      ["nish.quicKeysHeldInto", 96],
      ["nish.quicKeyUpdateSecretHeldInto", 32],
    ],
  },
  // `nish/crypto/ed25519` (#788, ECC-5). The multiplication wipes its digits,
  // 1 (`ed25519ScalarMult`), and the encoding x's bytes, 1 (`ed25519Encode`);
  // a hasher's wipe is three arrays and the scratch's sixteen (eight
  // temporaries, the selected entry's four coordinates, the table point's
  // four). So the public key 26 (the seed's hasher 3, one multiplication and
  // one encoding, the seed's hash, the point 4 and the scratch 16) and signing
  // 38 (the same twice over for A and R, the nonce's hasher 3 and its hash,
  // the nonce, and `ed25519MulAdd`'s five arrays, which `opt` inlines).
  // `ed25519Reduce`'s two wipes reach -O2 as volatile `i64` stores, which
  // `tests/run.js` pins itself ("crypto: the wipes survive opt -O2
  // (ed25519Reduce's acc and diff, …)"). One wipe of each kind was deleted in
  // turn — the nonce's hash, the digits, the seed's hasher, x's bytes,
  // `ed25519MulAdd`'s bytes and a scratch entry — and every root that reaches
  // it dropped by one, or by three for the hasher.
  {
    name: "crypto: the wipes survive opt -O2 (Ed25519's seed hash, nonce, hashers, digits, point and scratch in ed25519PublicKeyExposed and ed25519SignExposed)",
    program: "tests/link/crypto_ed25519/main.ts",
    modules: ED25519_MODULES,
    roots: [
      ["nish.ed25519ScalarMult", 1],
      ["nish.ed25519Encode", 1],
      ["nish.ed25519PublicKeyExposed", 26],
      ["nish.ed25519SignExposed", 38],
    ],
  },
  // `nish/crypto/x25519` (ECC-15). The one root is 16: the clamped scalar, 1,
  // and the five-limb ladder's fifteen field elements, which `opt` inlines into
  // it. The root is compiled for x86-64, where `mulHighIsNative()` is true, so
  // the ten-limb ladder is no part of it and this check does not read that
  // ladder's own wipes. Each of the sixteen was deleted in turn, and the count
  // dropped to 15 every time.
  {
    name: "crypto: the wipes survive opt -O2 (X25519's clamped scalar and the five-limb ladder's fifteen field elements in x25519Exposed)",
    program: "tests/link/crypto_x25519/main.ts",
    modules: X25519_MODULES,
    roots: [["nish.x25519Exposed", 16]],
  },
  // `nish/crypto/bcrypt` wipes the Blowfish state and what the key reaches
  // (docs/security/crypto-bcrypt.md). The roots: `bcryptHashInto` 5 (the
  // state, the expanded key, the block, the digest, and the 128-byte key
  // stream of `bcryptSetKey`, all in `bcryptExposed`, which `opt` inlines),
  // `bcryptVerifyExposed` 7 (those 5, and the rebuilt hash and the given
  // hash's bytes in the inlined `bcryptSameWiped`), and `bcryptHash` 5 and
  // `bcryptVerify` 7 through them. Turning either of `bcryptSameWiped`'s two
  // wipes into `fill(0)` dropped `bcryptVerifyExposed` and `bcryptVerify` to 6.
  {
    name: "crypto: the wipes survive opt -O2 (bcrypt's Blowfish state, expanded key, key stream, block, digest, rebuilt and given hash in bcryptVerifyExposed)",
    program: "tests/link/crypto_bcrypt/main.ts",
    modules: BCRYPT_MODULES,
    roots: [
      ["nish.bcryptHashInto", 5],
      ["nish.bcryptVerifyExposed", 7],
      ["nish.bcryptHash", 5],
      ["nish.bcryptVerify", 7],
    ],
  },
  // The batch (`bcryptHashN`, `bcryptVerifyN`, and `bcryptHash4` and
  // `bcryptVerify4` over them). The roots: `bcryptKeyWord` 2 (its 19-word
  // expanded key and `bcryptKeySchedule`'s 128-byte key stream, inlined),
  // `bcryptEksN` 2 (the block and one lane's digest), `bcryptLoadN` 4 (one
  // `bcryptLoadLane` site, two `bcryptKeyWord` sites in it),
  // `bcryptHashNExposed` 3 (`bcryptEksN`'s 2 and the digests),
  // `bcryptVerifyNExposed` 5 (those 3, and the joined hash and given hash
  // bytes in `bcryptJoinedOk`'s inlined `bcryptSameWiped`), `bcryptHashN` 13
  // (the 6366-word state, `bcryptLoadN`, `bcryptHashNExposed` and the one-lane
  // path's `bcryptHash`, 5), `bcryptVerifyN` 52 (`bcryptVerifyGroup`'s state,
  // `bcryptLoadN` and `bcryptVerifyNExposed`, 10, and `bcryptLaneOk`'s six
  // `bcryptVerifyOne` sites, 7 each, for a cost a single lane holds),
  // `bcryptHash4` and `bcryptVerify4` the same through their one call, and
  // `bcryptCalibrateTime` 19 (its six throwaway keys and `bcryptHashN`).
  // Turning into `fill(0)` the wipes of the digests in `bcryptHashNExposed`
  // and `bcryptVerifyNExposed` dropped each, `bcryptHashN`, `bcryptVerifyN`,
  // `bcryptHash4`, `bcryptVerify4` and `bcryptCalibrateTime` by one.
  {
    name: "crypto: the wipes survive opt -O2 (bcrypt's batch state, key words, block, digests, joined and given hashes in bcryptVerifyNExposed)",
    program: "tests/link/crypto_bcrypt_batch/main.ts",
    modules: BCRYPT_MODULES,
    roots: [
      ["nish.bcryptKeyWord", 2],
      ["nish.bcryptEksN", 2],
      ["nish.bcryptLoadN", 4],
      ["nish.bcryptHashNExposed", 3],
      ["nish.bcryptVerifyNExposed", 5],
      ["nish.bcryptHashN", 13],
      ["nish.bcryptVerifyN", 52],
      ["nish.bcryptHash4", 13],
      ["nish.bcryptVerify4", 52],
      ["nish.bcryptCalibrateTime", 19],
    ],
  },
  // The login batcher (`nish/crypto/bcrypt-batch`) wipes its copy of each
  // password it ran (docs/security/crypto-bcrypt.md, "The login batcher").
  // `BcryptBatcher.run` 1: `BcryptBatchKey.wipe`, inlined into the loop over
  // the requests taken, after the scope joins. The tasks' wipes are the
  // batch's, counted above, and are not roots here. The copy itself
  // (`bcryptBatchTake`) moves the bytes from one exposure into the other and
  // makes no array to wipe.
  {
    name: "crypto: the wipes survive opt -O2 (the bcrypt login batcher's copy of each password, in BcryptBatcher.run)",
    program: "tests/link/thread_bcrypt_batcher/main.ts",
    modules: BCRYPT_BATCHER_MODULES,
    roots: [["nish.BcryptBatcher.run", 1]],
  },
  // `HmacKey` in `nish/crypto/hmac` and the keys of `nish/crypto/jwt` (#1114).
  // `crypto_jwt` imports both. A hasher's wipe is 3 (its state, block and
  // schedule). `hmacMidstates` 36: each hash's branch keys two hashers, 6 (the
  // pad block on either path, and for a key longer than the block its hasher
  // and its hash), and wipes them, 6. The constructor 48 (the midstates' 36
  // and its four work hashers, 12); `HmacKey.wipe` 13 (the pads and the four
  // hashers). `hmacKeyedTag` 28: each of its two branches wipes the midstate
  // copy, resumes both hashers from a wiped start (6), wipes the inner digest
  // and both hashers again (7). `hmacKeyedInto` and `hmacKeyedVerify` 29, the
  // tag's 28 and the tag they made. `JwtKey.wipe` 14 (its private copy and
  // `HmacKey.wipe`), `jwtPublicKey` 1 (the empty private slot), `jwtHmacKey`
  // 49 (the constructor and `jwtPublicKey`). Turning `hmacKeyedVerify`'s wipe
  // of its tag into `fill(0)` dropped its count to 28.
  {
    name: "crypto_jwt: the wipes survive opt -O2 (HmacKey's keyed pads, midstate copy, inner digest, tag and hashers; JwtKey's private copy)",
    program: "tests/link/crypto_jwt/main.ts",
    modules: JWT_MODULES,
    roots: [
      ["nish.hmacMidstates", 36],
      ["nish.HmacKey.constructor", 48],
      ["nish.HmacKey.wipe", 13],
      ["nish.hmacKeyedTag", 28],
      ["nish.hmacKeyedInto", 29],
      ["nish.hmacKeyedVerify", 29],
      ["nish.JwtKey.wipe", 14],
      ["nish.jwtPublicKey", 1],
      ["nish.jwtHmacKey", 49],
    ],
  },
]
