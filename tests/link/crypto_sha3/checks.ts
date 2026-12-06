// `nish/crypto/sha3` against the published answers. Every digest and output
// below is copied, by a script, from NIST CAVP's byte-oriented SHA-3 and SHAKE
// response files (CAVS 19.0: `SHA3_256ShortMsg.rsp`, `SHA3_256LongMsg.rsp`,
// `SHA3_256Monte.rsp`, `SHA3_512ShortMsg.rsp`, `SHA3_512LongMsg.rsp`,
// `SHAKE128ShortMsg.rsp`, `SHAKE128VariableOut.rsp`, `SHAKE256ShortMsg.rsp`,
// `SHAKE256VariableOut.rsp`), named beside each check, except the two
// longer outputs marked otherwise, which no CAVP file holds and which were
// checked against Python's hashlib.
//
// The one-shot vectors pin the permutation and the padding. The streaming
// checks pin `Shake128` and `Shake256`: the output may not depend on how the
// message was cut or how many calls squeezed it, and the calls that answer
// `false` must write nothing and leave the stream where it was.
import { Suite } from "nish/testing";
import {
  SHA3_256_SIZE,
  SHA3_512_SIZE,
  Shake128,
  Shake256,
  sha3_256,
  sha3_512,
  shake128,
  shake256,
} from "nish/crypto/sha3";

const HEX_DIGITS: string = "0123456789abcdef";

/** `bytes` as lowercase hex, two digits a byte, the way the vectors print them. */
const hexOf = (bytes: u8[]): string => {
  const parts: string[] = [];
  for (const b of bytes) {
    const v: i32 = toI32(b);
    const hi: i32 = v >> 4;
    const lo: i32 = v & 15;
    parts.push(HEX_DIGITS.substring(hi, hi + 1));
    parts.push(HEX_DIGITS.substring(lo, lo + 1));
  }
  return parts.join("");
};

/** The value of one lowercase hex digit. The vectors are fixtures, so anything else is a typo here. */
const hexDigit = (c: i32): i32 => {
  if (c >= 48 && c <= 57) {
    return c - 48;
  }
  if (c >= 97 && c <= 102) {
    return c - 87;
  }
  panic("crypto_sha3: not a hex digit in a fixture");
};

/** The bytes a hex string spells, for the CAVP messages, which are given in hex. */
const fromHex = (hex: string): u8[] => {
  const out: u8[] = [];
  const n: i32 = toI32(hex.length);
  for (let i: i32 = 0; i < n; i += 2) {
    out.push(toU8(hexDigit(toI32(hex.charCodeAt(i))) * 16 + hexDigit(toI32(hex.charCodeAt(i + 1)))));
  }
  return out;
};

/** `n` copies of the byte `b`. */
const repeated = (b: u8, n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n);
  const outLength: i32 = toI32(out.length);
  for (let i: i32 = 0; i < outLength; i += 1) {
    out[i] = b;
  }
  return out;
};

/** One Monte Carlo checkpoint of the SHA3VS: `seed` hashed 1000 times, each digest the next message. */
const sha3MonteStep = (seed: u8[]): u8[] => {
  let md: u8[] = seed;
  for (let i: i32 = 0; i < 1000; i += 1) {
    md = sha3_256(md);
  }
  return md;
};

/** A SHAKE128 stream that has absorbed `message` one byte at a time. */
const shake128Bytewise = (message: u8[]): Shake128 => {
  const x: Shake128 = new Shake128();
  for (const b of message) {
    const one: u8[] = [b];
    x.absorb(one);
  }
  return x;
};

/**
 * `total` bytes of `x`'s output, squeezed `chunk` bytes a call (the last call
 * short) into one array. Answers "" if any call answers `false`.
 */
const squeeze128InChunks = (x: Shake128, total: i32, chunk: i32): string => {
  const out: u8[] = new Array<u8>(total);
  let at: i32 = 0;
  while (at < total) {
    const take: i32 = total - at < chunk ? total - at : chunk;
    if (!x.squeezeInto(out, at, take)) {
      return "";
    }
    at += take;
  }
  return hexOf(out);
};

/** The same as `squeeze128InChunks`, for SHAKE256. */
const squeeze256InChunks = (x: Shake256, total: i32, chunk: i32): string => {
  const out: u8[] = new Array<u8>(total);
  let at: i32 = 0;
  while (at < total) {
    const take: i32 = total - at < chunk ? total - at : chunk;
    if (!x.squeezeInto(out, at, take)) {
      return "";
    }
    at += take;
  }
  return hexOf(out);
};

/** `x.squeezeInto(out, at, length)`, with `at` and `length` typed `i32` in either number mode. */
const squeeze128At = (x: Shake128, out: u8[], at: i32, length: i32): boolean => x.squeezeInto(out, at, length);

/** `x.squeezeInto(out, at, length)` for SHAKE256. */
const squeeze256At = (x: Shake256, out: u8[], at: i32, length: i32): boolean => x.squeezeInto(out, at, length);

/** The bytes of `src` from `from` up to `to`, copied, with `i32` bounds in either number mode. */
const bytesBetween = (src: u8[], from: i32, to: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = from; i < to; i += 1) {
    if (i >= 0 && i < toI32(src.length)) {
      out.push(src[i]);
    }
  }
  return out;
};

/**
 * Every check; `main.ts` runs them in the default number mode and
 * `tests/link/crypto_sha3_f64` under `--number-mode f64`.
 *
 * @returns The suite's exit code: 0 when every check passed.
 */
export const sha3Checks = (): i32 => {
  const t = new Suite("sha3");
  // Typed locals rather than bare literals: a literal passed to a method is an
  // `f64` under `--number-mode f64`, which `tests/link/crypto_sha3_f64` runs.
  const zero: i32 = 0;
  const empty: u8[] = [];

  t.eqI32("SHA3_256_SIZE is 32 bytes (FIPS 202 §6.1)", SHA3_256_SIZE, toI32(32));
  t.eqI32("SHA3_512_SIZE is 64 bytes (FIPS 202 §6.1)", SHA3_512_SIZE, toI32(64));

  // --- SHA3-256, NIST CAVP SHA3_256ShortMsg.rsp ------------------------------
  // The lengths around the rate, 136 bytes, pin the padding: 135 bytes puts
  // the domain bits and the final bit in one byte, 136 fills a block, 137
  // starts a second.
  t.eqStr(
    "SHA3-256 (ShortMsg Len = 0, 0 bytes)",
    hexOf(sha3_256(fromHex(""))),
    "a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a"
  );
  t.eqStr(
    "SHA3-256 (ShortMsg Len = 8, 1 bytes)",
    hexOf(sha3_256(fromHex("e9"))),
    "f0d04dd1e6cfc29a4460d521796852f25d9ef8d28b44ee91ff5b759d72c1e6d6"
  );
  t.eqStr(
    "SHA3-256 (ShortMsg Len = 16, 2 bytes)",
    hexOf(sha3_256(fromHex("d477"))),
    "94279e8f5ccdf6e17f292b59698ab4e614dfe696a46c46da78305fc6a3146ab7"
  );
  t.eqStr(
    "SHA3-256 (ShortMsg Len = 1080, 135 bytes)",
    hexOf(sha3_256(fromHex([
      "b1f6076509938432145bb15dbe1a7b2e007934be5f753908b50fd24333455970a7429f2ffbd28bd6fe1804c4688311f3",
      "18fe3fcd9f6744410243e115bcb00d7e039a4fee4c326c2d119c42abd2e8f4155a44472643704cc0bc72403b8a8ab0fd",
      "4d68e04a059d6e5ed45033b906326abb4eb4147052779bad6a03b55ca5bd8b140e131bed2dfada",
    ].join("")))),
    "f82d9602b231d332d902cb6436b15aef89acc591cb8626233ced20c0a6e80d7a"
  );
  t.eqStr(
    "SHA3-256 (ShortMsg Len = 1088, 136 bytes)",
    hexOf(sha3_256(fromHex([
      "56ea14d7fcb0db748ff649aaa5d0afdc2357528a9aad6076d73b2805b53d89e73681abfad26bee6c0f3d20215295f354",
      "f538ae80990d2281be6de0f6919aa9eb048c26b524f4d91ca87b54c0c54aa9b54ad02171e8bf31e8d158a9f586e92ffc",
      "e994ecce9a5185cc80364d50a6f7b94849a914242fcb73f33a86ecc83c3403630d20650ddb8cd9c4",
    ].join("")))),
    "4beae3515ba35ec8cbd1d94567e22b0d7809c466abfbafe9610349597ba15b45"
  );

  // --- SHA3-256, NIST CAVP SHA3_256LongMsg.rsp -------------------------------
  t.eqStr(
    "SHA3-256 (LongMsg Len = 2184, 273 bytes)",
    hexOf(sha3_256(fromHex([
      "b1caa396771a09a1db9bc20543e988e359d47c2a616417bbca1b62cb02796a888fc6eeff5c0b5c3d5062fcb4256f6ae1",
      "782f492c1cf03610b4a1fb7b814c057878e1190b9835425c7a4a0e182ad1f91535ed2a35033a5d8c670e21c575ff43c1",
      "94a58a82d4a1a44881dd61f9f8161fc6b998860cbe4975780be93b6f87980bad0a99aa2cb7556b478ca35d1f3746c33e",
      "2bb7c47af426641cc7bbb3425e2144820345e1d0ea5b7da2c3236a52906acdc3b4d34e474dd714c0c40bf006a3a1d889",
      "a632983814bbc4a14fe5f159aa89249e7c738b3b73666bac2a615a83fd21ae0a1ce7352ade7b278b587158fd2fabb217",
      "aa1fe31d0bda53272045598015a8ae4d8cec226fefa58daa05500906c4d85e7567",
    ].join("")))),
    "cb5648a1d61c6c5bdacd96f81c9591debc3950dcf658145b8d996570ba881a05"
  );
  t.eqStr(
    "SHA3-256 (LongMsg Len = 3280, 410 bytes)",
    hexOf(sha3_256(fromHex([
      "712b03d9ebe78d3a032a612939c518a6166ca9a161183a7596aa35b294d19d1f962da3ff64b57494cb5656e24adcf3b5",
      "0e16f4e52135d2d9de76e94aa801cf49db10e384035329c54c9455bb3a9725fd9a44f44cb9078d18d3783d46ce372c31",
      "281aecef2f8b53d5702b863d71bc5786a33dd15d9256103b5ff7572f703d5cde6695e6c84f239acd1d6512ef58133059",
      "0f4ab2a114ea064a693d5f8df5d908587bc7f998cde4a8b43d8821595566597dc8b3bf9ea78b154bd8907ee6c5d4d8a8",
      "51f94be510962292b7ddda04d17b79fab4c022deb400e5489639dbc448f573d5cf72073a8001b36f73ac6677351b39d9",
      "bdb900e9a1121f488a7fa0aee60682e7dc7c531c85ec0154593ded3ae70e4121cae58445d8896b549cacf22d07cdace7",
      "625d57158721b44851d796d6511c38dac28dd37cbf2d7073b407fbc813149adc485e3dacee66755443c389d2d90dc70d",
      "8ff91816c0c5d7adbad7e30772a1f3ce76c72a6a2284ec7f174aefb6e9a895c118717999421b470a9665d2728c3c60c6",
      "d3e048d58b43c0d1b5b2f00be8b64bfe453d1e8fadf5699331f9",
    ].join("")))),
    "095dcd0bc55206d2e1e715fb7173fc16a81979f278495dfc69a6d8f3174eba5a"
  );

  // --- SHA3-512, NIST CAVP SHA3_512ShortMsg.rsp and LongMsg.rsp --------------
  // 576 bits is 72 bytes, one whole block at SHA3-512's rate.
  t.eqStr(
    "SHA3-512 (ShortMsg Len = 0, 0 bytes)",
    hexOf(sha3_512(fromHex(""))),
    "a69f73cca23a9ac5c8b567dc185a756e97c982164fe25859e0d1dcc1475c80a615b2123af1f5f94c11e3e9402c3ac558f500199d95b6d3e301758586281dcd26"
  );
  t.eqStr(
    "SHA3-512 (ShortMsg Len = 8, 1 bytes)",
    hexOf(sha3_512(fromHex("e5"))),
    "150240baf95fb36f8ccb87a19a41767e7aed95125075a2b2dbba6e565e1ce8575f2b042b62e29a04e9440314a821c6224182964d8b557b16a492b3806f4c39c1"
  );
  t.eqStr(
    "SHA3-512 (ShortMsg Len = 568, 71 bytes)",
    hexOf(sha3_512(fromHex([
      "b0de0430c200d74bf41ea0c92f8f28e11b68006a884e0d4b0d884533ee58b38a438cc1a75750b6434f467e2d0cd9aa40",
      "52ceb793291b93ef83fd5d8620456ce1aff2941b3605a4",
    ].join("")))),
    "9e9e469ca9226cd012f5c9cc39c96adc22f420030fcee305a0ed27974e3c802701603dac873ae4476e9c3d57e55524483fc01adaef87daa9e304078c59802757"
  );
  t.eqStr(
    "SHA3-512 (ShortMsg Len = 576, 72 bytes)",
    hexOf(sha3_512(fromHex([
      "0ce9f8c3a990c268f34efd9befdb0f7c4ef8466cfdb01171f8de70dc5fefa92acbe93d29e2ac1a5c2979129f1ab08c0e",
      "77de7924ddf68a209cdfa0adc62f85c18637d9c6b33f4ff8",
    ].join("")))),
    "b018a20fcf831dde290e4fb18c56342efe138472cbe142da6b77eea4fce52588c04c808eb32912faa345245a850346faec46c3a16d39bd2e1ddb1816bc57d2da"
  );
  t.eqStr(
    "SHA3-512 (LongMsg Len = 1160, 145 bytes)",
    hexOf(sha3_512(fromHex([
      "664ef2e3a7059daf1c58caf52008c5227e85cdcb83b4c59457f02c508d4f4f69f826bd82c0cffc5cb6a97af6e561c6f9",
      "6970005285e58f21ef6511d26e709889a7e513c434c90a3cf7448f0caeec7114c747b2a0758a3b4503a7cf0c69873ed3",
      "1d94dbef2b7b2f168830ef7da3322c3d3e10cafb7c2c33c83bbf4c46a31da90cff3bfd4ccc6ed4b310758491eeba603a",
      "76",
    ].join("")))),
    "e5825ff1a3c070d5a52fbbe711854a440554295ffb7a7969a17908d10163bfbe8f1d52a676e8a0137b56a11cdf0ffbb456bc899fc727d14bd8882232549d914e"
  );

  // --- SHA3-256, NIST CAVP SHA3_256Monte.rsp ---------------------------------
  // The SHA-3 Monte Carlo test: each checkpoint is the previous one hashed
  // 1000 times over, each digest the next message.
  let monte: u8[] = fromHex("aa64f7245e2177c654eb4de360da8761a516fdc7578c3498c5e582e096b8730c");
  monte = sha3MonteStep(monte);
  t.eqStr("SHA3-256 Monte checkpoint 0 (Monte COUNT = 0)", hexOf(monte), "225cbac2be6f329d94228c5360a1c177bc495a761c442a1771b1d18555c309a5");
  monte = sha3MonteStep(monte);
  t.eqStr("SHA3-256 Monte checkpoint 1 (Monte COUNT = 1)", hexOf(monte), "96d364a1b1ced3dbbce6380093fb1ac77221abcee30faf16546ffad8fe1eef8c");
  monte = sha3MonteStep(monte);
  t.eqStr("SHA3-256 Monte checkpoint 2 (Monte COUNT = 2)", hexOf(monte), "8d81a67598ff73e2305ed53b1e6d58c799a1d1908abf81a15eab4bfd35b96e51");

  // --- SHAKE128, NIST CAVP SHAKE128VariableOut.rsp ---------------------------
  // The shortest and longest outputs the file holds: 16 and 140 bytes, all
  // inside the first 168-byte block of output.
  t.eqStr(
    "SHAKE128 (VariableOut COUNT = 0, 16 bytes out)",
    hexOf(shake128(fromHex("84e950051876050dc851fbd99e6247b8"), 16)),
    "8599bd89f63a848c49ca593ec37a12c6"
  );
  t.eqStr(
    "SHAKE128 (VariableOut COUNT = 1116, 140 bytes out)",
    hexOf(shake128(fromHex("a8ded9816defca8327c194a48a88ae4e"), 140)),
    [
      "ed7397b2215c6c412bf444b1b96fc55c531aef025c6dd13fb4ab53fcc20c91917d82c8d6710a8d7b4c24d18b54150490",
      "e98ee01b4a4b9790d1878810a8392d3fa203b066327c0c67cace3a08c57d0d30b62ba43121d8d715637884f055c55ad6",
      "689692249885dce01c96979f1a2b309943e14abb0ba8e227bceb381667579e10694bd442b99064aa88501431",
    ].join("")
  );
  t.eqStr(
    "SHAKE128 of the empty message (SHAKE128ShortMsg Len = 0, 16 bytes out)",
    hexOf(shake128(empty, 16)),
    "7f9c2ba4e88f827d616045507605853e"
  );

  // --- SHAKE256, NIST CAVP SHAKE256VariableOut.rsp ---------------------------
  t.eqStr(
    "SHAKE256 (VariableOut COUNT = 0, 2 bytes out)",
    hexOf(shake256(fromHex("c61a9188812ae73994bc0d6d4021e31bf124dc72669749111232da7ac29e61c4"), 2)),
    "23ce"
  );
  t.eqStr(
    "SHAKE256 (VariableOut COUNT = 1240, 250 bytes out)",
    hexOf(shake256(fromHex("dc886df3f69c49513de3627e9481db5871e8ee88eb9f99611541930a8bc885e0"), 250)),
    [
      "00648afbc5e651649db1fd82936b00dbbc122fb4c877860d385c4950d56de7e096d613d7a3f27ed8f26334b0ccc1407b",
      "41dccb23dfaa529818d1125cd5348092524366b85fabb97c6cd1e6066f459bcc566da87ec9b7ba36792d118ac39a4cce",
      "f6192bbf3a54af18e57b0c146101f6aeaa822bc4b4c9708b09f0b3bab41bcce964d999d1107bd7c27af989ebe1e104a3",
      "5478df362ec4c9628f5ea29cc1164b92960d42068a59b1ddcb8875722ed59df36ea654d97b6bf39e5075121ec93f8a8e",
      "a6ee5d923997ae8a9d4c315a3d074e3ff83dfa26490f0f5b00a3cc3f110f0f761eaac885a3d1eee302014191733bf77b",
      "4d58cca49258897d6460",
    ].join("")
  );
  t.eqStr(
    "SHAKE256 of the empty message (SHAKE256ShortMsg Len = 0, 32 bytes out)",
    hexOf(shake256(empty, 32)),
    "46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f"
  );
  // Past what the CAVP files hold: 500 bytes of output, three blocks squeezed
  // and part of a fourth, from the 200 bytes of a3 of NIST's SHA-3 examples.
  // Checked against Python's hashlib.shake_128.
  t.eqStr(
    "SHAKE128 of 200 bytes of a3, 500 bytes out (checked against hashlib)",
    hexOf(shake128(repeated(toU8(0xa3), 200), 500)),
    [
      "131ab8d2b594946b9c81333f9bb6e0ce75c3b93104fa3469d3917457385da037cf232ef7164a6d1eb448c8908186ad85",
      "2d3f85a5cf28da1ab6fe3438171978467f1c05d58c7ef38c284c41f6c2221a76f12ab1c04082660250802294fb871802",
      "13fdef5b0ecb7df50ca1f8555be14d32e10f6edcde892c09424b29f597afc270c904556bfcb47a7d40778d390923642b",
      "3cbd0579e60908d5a000c1d08b98ef933f806445bf87f8b009ba9e94f7266122ed7ac24e5e266c42a82fa1bbefb7b8db",
      "0066e16a85e0493f07df4809aec084a593748ac3dde5a6d7aae1e8b6e5352b2d71efbb47d4caeed5e6d633805d2d323e",
      "6fd81b4684b93a2677d45e7421c2c6aea259b855a698fd7d13477a1fe53e5a4a6197dbec5ce95f505b520bcd9570c4a8",
      "265a7e01f89c0c002c59bfec6cd4a5c109258953ee5ee70cd577ee217af21fa70178f0946c9bf6ca8751793479f6b537",
      "737e40b6ed28511d8a2d7e73eb75f8daac912ff906e0ab955b083bac45a8e5e9b744c8506f37e9b4e749a184b30f43eb",
      "188d855f1b70d71ff3e50c537ac1b0f8974f0fe1a6ad295ba42f6aec74d123a7abedde6e2c0711cab36be5acb1a5a11a",
      "4b1db08ba6982efccd716929a7741cfc63aa4435e0b69a9063e880795c3dc5ef3272e11c497a91acf699fefee206227a",
      "44c9fb359fd56ac0a9a75a743cff6862f17d7259",
    ].join("")
  );
  t.eqStr(
    "SHAKE256 of 200 bytes of a3, 300 bytes out (checked against hashlib)",
    hexOf(shake256(repeated(toU8(0xa3), 200), 300)),
    [
      "cd8a920ed141aa0407a22d59288652e9d9f1a7ee0c1e7c1ca699424da84a904d2d700caae7396ece96604440577da4f3",
      "aa22aeb8857f961c4cd8e06f0ae6610b1048a7f64e1074cd629e85ad7566048efc4fb500b486a3309a8f26724c0ed628",
      "001a1099422468de726f1061d99eb9e93604d5aa7467d4b1bd6484582a384317d7f47d750b8f5499512bb85a226c4243",
      "556e696f6bd072c5aa2d9b69730244b56853d16970ad817e213e470618178001c9fb56c54fefa5fee67d2da524bb3b0b",
      "61ef0e9114a92cdbb6cccb98615cfe76e3510dd88d1cc28ff99287512f24bfafa1a76877b6f37198e3a641c68a7c42d4",
      "5fa7acc10dae5f3cefb7b735f12d4e589f7a456e78c0f5e4c4471fffa5e4fa0514ae974d8c2648513b5db494cea84715",
      "6d277ad0e141c24c7839064c",
    ].join("")
  );

  // --- Near the rate, checked against hashlib -------------------------------
  // One byte short of the rate puts the domain bits and the final bit in one
  // byte (0x9f for SHAKE, 0x86 for SHA-3); a full rate pads a block of its own;
  // one past the rate starts a second block.
  t.eqStr(
    "SHAKE128 of 167 bytes of a3, one short of the rate (checked against hashlib)",
    hexOf(shake128(repeated(toU8(0xa3), 167), 32)),
    "e783d770f81839ef4c1584c25275d85110fae5d7cb94ae5dbeebefb328c8034d"
  );
  t.eqStr(
    "SHAKE128 of 168 bytes of a3, one rate (checked against hashlib)",
    hexOf(shake128(repeated(toU8(0xa3), 168), 32)),
    "4d24ec06f7d2b3a71ca0a1b0f3ac5ce970beebd83008e7497dd72cfc34c967aa"
  );
  t.eqStr(
    "SHAKE256 of 135 bytes of a3, one short of the rate (checked against hashlib)",
    hexOf(shake256(repeated(toU8(0xa3), 135), 32)),
    "36acdc8ec09dad14523122174245fb10f297998ec08d524d65c90fe57ac0d006"
  );
  t.eqStr(
    "SHAKE256 of 136 bytes of a3, one rate (checked against hashlib)",
    hexOf(shake256(repeated(toU8(0xa3), 136), 32)),
    "ed6a19aeeec3d80f588cc95d705e6c3244a0586d2b15fb0f27070f3002e864e0"
  );
  t.eqStr(
    "SHA3-256 of 137 bytes of a3, one past the rate (checked against hashlib)",
    hexOf(sha3_256(repeated(toU8(0xa3), 137))),
    "e2fa06eaa22fe60106af67d5f6ea093fe58f07d2dcfb06d51057953f114849a7"
  );
  t.eqStr(
    "SHA3-512 of 73 bytes of a3, one past the rate (checked against hashlib)",
    hexOf(sha3_512(repeated(toU8(0xa3), 73))),
    "b5d2e4263c9ee9c66993a29db88c04a479df53ad69fb6742dffb0789a14e35fe46bc0f3a8bac7a2b83335b9b4ebb05b07fce2960a790e628a1dde08eb6bb22e0"
  );

  // --- Streaming ------------------------------------------------------------
  const streamMsg: u8[] = repeated(toU8(0xa3), 200);
  const streamWant: string = [
    "131ab8d2b594946b9c81333f9bb6e0ce75c3b93104fa3469d3917457385da037cf232ef7164a6d1eb448c8908186ad85",
    "2d3f85a5cf28da1ab6fe3438171978467f1c05d58c7ef38c284c41f6c2221a76f12ab1c04082660250802294fb871802",
    "13fdef5b0ecb7df50ca1f8555be14d32e10f6edcde892c09424b29f597afc270c904556bfcb47a7d40778d390923642b",
    "3cbd0579e60908d5a000c1d08b98ef933f806445bf87f8b009ba9e94f7266122ed7ac24e5e266c42a82fa1bbefb7b8db",
    "0066e16a85e0493f07df4809aec084a593748ac3dde5a6d7aae1e8b6e5352b2d71efbb47d4caeed5e6d633805d2d323e",
    "6fd81b4684b93a2677d45e7421c2c6aea259b855a698fd7d13477a1fe53e5a4a6197dbec5ce95f505b520bcd9570c4a8",
    "265a7e01f89c0c002c59bfec6cd4a5c109258953ee5ee70cd577ee217af21fa70178f0946c9bf6ca8751793479f6b537",
    "737e40b6ed28511d8a2d7e73eb75f8daac912ff906e0ab955b083bac45a8e5e9b744c8506f37e9b4e749a184b30f43eb",
    "188d855f1b70d71ff3e50c537ac1b0f8974f0fe1a6ad295ba42f6aec74d123a7abedde6e2c0711cab36be5acb1a5a11a",
    "4b1db08ba6982efccd716929a7741cfc63aa4435e0b69a9063e880795c3dc5ef3272e11c497a91acf699fefee206227a",
    "44c9fb359fd56ac0a9a75a743cff6862f17d7259",
  ].join("");
  const streamLength: i32 = 500;
  t.eqStr("the 500 bytes squeezed in one call", squeeze128InChunks(shake128Bytewise(streamMsg), streamLength, streamLength), streamWant);
  t.eqStr("the message absorbed a byte a call, squeezed a byte a call", squeeze128InChunks(shake128Bytewise(streamMsg), streamLength, 1), streamWant);
  t.eqStr("squeezed 7 bytes a call", squeeze128InChunks(shake128Bytewise(streamMsg), streamLength, 7), streamWant);
  t.eqStr("squeezed 168 bytes a call, one rate", squeeze128InChunks(shake128Bytewise(streamMsg), streamLength, 168), streamWant);
  t.eqStr("squeezed 169 bytes a call, one past the rate", squeeze128InChunks(shake128Bytewise(streamMsg), streamLength, 169), streamWant);
  const whole128: Shake128 = new Shake128();
  t.ok("absorb of the whole message answers true", whole128.absorb(streamMsg));
  t.eqStr("absorbed whole, squeezed 10 bytes a call", squeeze128InChunks(whole128, streamLength, 10), streamWant);
  let firstBadCut: i32 = -1;
  for (let cut: i32 = 0; cut <= 200; cut += 1) {
    const x: Shake128 = new Shake128();
    x.absorb(bytesBetween(streamMsg, zero, cut));
    x.absorb(bytesBetween(streamMsg, cut, 200));
    if (squeeze128InChunks(x, streamLength, streamLength) !== streamWant && firstBadCut < 0) {
      firstBadCut = cut;
    }
  }
  t.eqI32("the message cut in two anywhere gives one output (first bad cut, -1 if none)", firstBadCut, toI32(-1));
  const shake256Want: string = hexOf(shake256(streamMsg, 300));
  const whole256: Shake256 = new Shake256();
  whole256.absorb(bytesBetween(streamMsg, zero, 136));
  whole256.absorb(bytesBetween(streamMsg, 136, 200));
  t.eqStr("Shake256 absorbed in two parts, squeezed 137 bytes a call", squeeze256InChunks(whole256, 300, 137), shake256Want);
  t.eqStr(
    "the shake128 one-shot's first 16 bytes are its 500-byte output's",
    hexOf(shake128(streamMsg, 16)),
    hexOf(bytesBetween(shake128(streamMsg, streamLength), zero, 16))
  );

  // --- The calls that answer false ------------------------------------------
  const out: u8[] = repeated(toU8(0x55), 8);
  const untouched: string = hexOf(out);
  const refused: Shake128 = new Shake128();
  refused.absorb(streamMsg);
  t.eqBool("squeezeInto with a negative start answers false", squeeze128At(refused, out, -1, 4), false);
  t.eqBool("squeezeInto with a negative length answers false", squeeze128At(refused, out, 0, -1), false);
  t.eqBool("squeezeInto starting past the end answers false", squeeze128At(refused, out, 9, 0), false);
  t.eqBool("squeezeInto running past the end answers false", squeeze128At(refused, out, 4, 5), false);
  t.eqBool("squeezeInto at the largest i32 answers false", squeeze128At(refused, out, 2147483647, 1), false);
  t.eqStr("a refused squeezeInto writes nothing", hexOf(out), untouched);
  // A refusal before the first squeeze may not pad: the stream must still
  // absorb, and its output be the whole message's.
  const tail: u8[] = [toU8(1), toU8(2), toU8(3)];
  const reopened: Shake128 = new Shake128();
  reopened.absorb(streamMsg);
  squeeze128At(reopened, out, -1, 4);
  squeeze128At(reopened, out, 0, -1);
  squeeze128At(reopened, out, 9, 0);
  squeeze128At(reopened, out, 4, 5);
  t.ok("absorb after refused squeezeIntos answers true", reopened.absorb(tail));
  const extended: u8[] = bytesBetween(streamMsg, zero, 200);
  for (const b of tail) {
    extended.push(b);
  }
  t.eqStr(
    "refused squeezeIntos before the first squeeze left the stream absorbing",
    squeeze128InChunks(reopened, 16, 16),
    hexOf(shake128(extended, 16))
  );
  // A refusal in the middle of the output leaves the next bytes where they were.
  const midway: Shake128 = new Shake128();
  midway.absorb(streamMsg);
  const head: u8[] = repeated(toU8(0), 5);
  squeeze128At(midway, head, 0, 5);
  t.eqBool("squeezeInto mid-stream running past the end answers false", squeeze128At(midway, out, 4, 5), false);
  t.eqStr(
    "a refusal mid-stream did not advance the stream",
    squeeze128InChunks(midway, 8, 8),
    hexOf(bytesBetween(shake128(streamMsg, streamLength), 5, 13))
  );
  t.ok("squeezeInto of no bytes at the very end answers true", squeeze128At(refused, out, 8, 0));
  t.ok("squeezeInto of the whole array answers true", squeeze128At(refused, out, 0, 8));
  t.eqStr("the refused calls did not advance the stream", hexOf(out), hexOf(bytesBetween(shake128(streamMsg, streamLength), zero, 8)));
  t.eqBool("absorb after a squeeze answers false", refused.absorb(streamMsg), false);
  t.ok("squeezeInto after a refused absorb answers true", squeeze128At(refused, out, 0, 8));
  t.eqStr("a refused absorb left the stream alone", hexOf(out), hexOf(bytesBetween(shake128(streamMsg, streamLength), 8, 16)));
  refused.reset();
  t.ok("absorb after reset answers true", refused.absorb(streamMsg));
  t.eqStr("reset starts a new message", squeeze128InChunks(refused, streamLength, streamLength), streamWant);
  const refused256: Shake256 = new Shake256();
  t.ok("Shake256 squeezeInto of the whole array answers true", squeeze256At(refused256, out, 0, 8));
  t.eqBool("Shake256 absorb after a squeeze answers false", refused256.absorb(streamMsg), false);
  t.eqBool("Shake256 squeezeInto running past the end answers false", squeeze256At(refused256, out, 1, 8), false);
  t.eqStr("Shake256 of nothing squeezes the empty message's output", hexOf(out), hexOf(shake256(empty, 8)));
  t.ok("Shake256 squeezeInto after its refusals answers true", squeeze256At(refused256, out, 0, 8));
  t.eqStr(
    "Shake256's refusals neither absorbed nor advanced the stream",
    hexOf(out),
    hexOf(bytesBetween(shake256(empty, 16), 8, 16))
  );
  refused256.reset();
  refused256.absorb(streamMsg);
  t.eqStr("Shake256 reset starts a new message", squeeze256InChunks(refused256, 300, 300), shake256Want);
  // A first squeeze of no bytes still pads: absorbing is over.
  const padded: Shake128 = new Shake128();
  padded.absorb(streamMsg);
  t.ok("a first squeezeInto of no bytes answers true", squeeze128At(padded, out, 0, 0));
  t.eqBool("absorb after a squeeze of no bytes answers false", padded.absorb(tail), false);
  t.eqStr("a squeeze of no bytes padded the message as it was", squeeze128InChunks(padded, 16, 16), hexOf(shake128(streamMsg, 16)));
  // reset part-way through a block drops the bytes not yet permuted.
  const partial: Shake128 = new Shake128();
  partial.absorb(tail);
  partial.reset();
  partial.absorb(streamMsg);
  t.eqStr("reset mid-absorb starts a new message", squeeze128InChunks(partial, streamLength, streamLength), streamWant);

  // --- Lengths and fresh arrays ---------------------------------------------
  t.eqI32("shake128 with a negative length gives no bytes", toI32(shake128(streamMsg, -1).length), zero);
  t.eqI32("shake256 with a negative length gives no bytes", toI32(shake256(streamMsg, -1).length), zero);
  t.eqI32("shake256 with a length of 0 gives no bytes", toI32(shake256(streamMsg, zero).length), zero);
  const first: u8[] = sha3_256(empty);
  const second: u8[] = sha3_256(empty);
  first[0] = 0;
  t.eqStr(
    "each digest is a fresh array",
    hexOf(second),
    "a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a"
  );
  t.eqI32("a SHA3-512 digest is SHA3_512_SIZE bytes long", toI32(sha3_512(streamMsg).length), SHA3_512_SIZE);

  return t.done();
};
