// mlkem768EncapsInto, the one-pass encapsulation the server's hybrid
// key_share runs: on NIST ACVP ML-KEM-768 encapsulation tcId 26 (the
// vector tests/link/crypto_mlkem checks through the two-call pair) it
// writes the published c and K, the same bytes as
// mlkem768EncapsCiphertext and mlkem768EncapsSharedSecret; and it refuses,
// writing no K, an ek, m, ct or key of the wrong length and an ek whose
// first t-hat coefficient is q or more (FIPS 203 §7.2).
import { Suite } from "nish/testing";
import {
  MLKEM768_CT_SIZE,
  MLKEM768_EK_SIZE,
  MLKEM768_SS_SIZE,
  mlkem768EncapsCiphertext,
  mlkem768EncapsInto,
  mlkem768EncapsSharedSecret,
} from "nish/crypto/mlkem";
import { Secret, secret, wipe } from "nish:secret";
import { secretHex } from "../net_tls_common/secrets";
import { fromHex, toHex } from "../crypto_x509/hex";

/** ACVP ML-KEM-768 encapsulation tcId 26: ek. */
const acvpEk = (): u8[] =>
  fromHex(
  "018a1fc1e2bd2c86099ca1558111661dfc88832419cbeb09e5353c0d210fe7b8460807938f694247b9ab59f302410884" +
  "8586ad27e376fc4abca36a300463015b470e819abd6da451a00ca1a4ca85fdab1c348b0640c03f64225e475957e515c2" +
  "091c4c7b7c0307662a734cc9c39a6dbf3085a7a671cbc45e4124560d4b9acef99bcbf4364fb59ef725bf7e68c41cc52d" +
  "df788ab70c08bcb8723442484bdb4ead3863a3ccc385c83d466aac1920a825c1208384059fac353516cd259cba5bb13f" +
  "8052ca89c4c8cf032906442d623c3fad02112a176576dc0af3c2b0f52cb33d69178d09ceba52a641c87b21338c66f1b0" +
  "f8c7a39ce46a4c33047f0a5d0f34b3857461dc073e3b4c8e73e453c8e09f9c2b283d349e304c8d1f4a73b45026b8477e" +
  "217a0ba28669410b913928ccdb03aefd0c8b4ae5c8c4165e1802c334d68f53f5bfd86aa1ef432e83b8ab34157a27e782" +
  "37c81ba70c8ed21827fe2849c5271f443218b112b4fec66095b74a64cba9a9c07713fcc646025787182d03589e209a5e" +
  "b671833bea59f6493fa4643393e34579e88aed44c5bb77c9fd6b8f4e214227f825f8e22135530d94c19ec309509da094" +
  "f9b3a9272117617132d0f16c7d78bb56145b3bd26be33ac68379a4ef81bf348bc6f4f9178c4a85411b5cebcc02de10c0" +
  "db133b2b64c96154b4ce48bb77acb130f3005f90810e4a8c02ca81a9178a19d81cd3a120920088b18322962980a0c376" +
  "7d49a5b29313e8c65875675774f5b34c2a2a03ac2ab11595eae43e1d2c3d5fc753da454cfbca3601aba7a130cff84a6e" +
  "a82526fda8c2e267a39e054ce43167e3b7a90b6088646c786e0a3c0d4a4e0d24279ca857f0539ede0a2536acbd1fe25d" +
  "b105a174babb2f5b462ef05b4b61818db60d261a95737b0659c376d2589f787a1f5187cea0d44578192829ac8cb9089d" +
  "d5d95e03388e86600294869a88b8583c49c3013a7a9012997aa31441409a64c611541c3e70b55d28fa83dd4b6d02ab33" +
  "14724fb2b60b38f5cdb6f647ec067c80697b8bf1b7f0ab8753919d90b24966497d2e46b6952966cfbca43296ba4ed215" +
  "14f991aef705a39a02efe86d1dc547622c48176716565036ff54923758218ec0872fa0643382a3fe5392cb326b47bcc1" +
  "3d5a16956c93330b44f4345314b5c80adc00e3427ba3a62b39e5579781591f71925c7bbe246a0aae119b1865751feb27" +
  "d280bd316013002496b9f7929869b308f76cc5590a96f54bb0dac28a323831a251b2e65da3415272e91bb03453b71275" +
  "beec997318b08c327248208a9d7ba3d8e94d5f31c1f4f0476dc48ad5473fb6662243d71c9939926d6783f774bd723718" +
  "8b0b585b4315fa209b2e78980ff8586372cb926a0ed97a018ad1c3e0820abbb05d97e6cf7f42b160d874e27037163a62" +
  "9d2b1e84851cee2793720113faf8b79fa3abf232448b71cba6e931120bceaa1363fb678985a20802bc6fb5a2c846ba1c" +
  "404cbe0a1b9da6c482b00a288df11d47c906aec63281b170e775bc7555a50f49c8cae3698bb372a447242ac22a836cc4" +
  "519b7b53ba1ec02b583a4320f39a4ee2ac80da994e989c8c88891c22c720c2e700d8a43d859a1c302b58ba31a8c0e0ab" +
  "cbbbb57626cb6aea0f9898c3d99d7754bdaea7c07b21f23b899db09539e4a021"
  );

/** ACVP tcId 26: m. */
const ACVP_M: string = "e6fdbf2bfa64beeac0fc8b546bdf79004a222e0aa372258f1f403246603258de";

/** ACVP tcId 26: c. */
const acvpC = (): string =>
  "b26b4fcf8bcbf9aee36bfaf926ac32a522a4e9ce680d0366ae865c2c071b616e39e66578bcd3860ca2d795a30b475174" +
  "aca79c56c21537dc90c6300a00aea3c0c30eb6ef6e12c0e2582abc6d77a4d6605bb8e4d35964dddaccb63df17f74b0b6" +
  "61d9f91f4352df971570cfc4fea3a9d76eae7dd26d1c46ccde21b9f3269c961bfcc6fc0a01a254e1fb5362b35093651b" +
  "941d46dd0d444b50beeda4a818531c82aaa961eebb0bca85c2269732838ffd983be669b27d4a0f863418b7d89167a428" +
  "0134b3c1dc00dcd9d6cfa8a6ae4af67fcaa5e9895fd2aeb8ef52e3512ca4d4493257d05d1451f433d7c6614509293063" +
  "c8fa51184e146a7ace7369f6b3f8c664fcc46dbed63fa05f7a69dd0c3e4fea3c22973f27d8d132ff4db35374d1616312" +
  "9a132a76f5707d7fa8616b918359efdbb18520b5386fd8013cc3806aa5926274e07b308bf59237bb8c6b03cf4e3454eb" +
  "6261097b62cbe216d13b59a58c489089583f522b369f1b55a467bd58939112849ffff2ca0ecc5a2ba2e1d2ac40d72e65" +
  "a9ae0b14ae1d68041ba439fd503b7a15c40178a8ba5b2dde679c2951c43e991e111a92324c34acf1a1d6f39c89ae9b49" +
  "2d91a068b24d7153c12f9516141b67dc8670b7c6736e1347834080ad65c5451b1f2caefcb8aa5d39351a7548913b8186" +
  "d64a86df5d49be7aba47d74567b9c35fc325207924c5724578b9c10d03c4e00debb7bfc7e6d62cefd473060c9fcc9fc8" +
  "fee09c0ef9ad6db29f936f74d709de94c6ec90b5b066d1bb70b2d9825f6bf43bc24f69a83dc053f6b0bf7abe75f984b4" +
  "75fe26c26593bbd6f8c0d97dca749c0ec7aa9c936e8eebdbf82c9a4f3657d740200b90dc6a618481d424014c979d01a3" +
  "fa9f8396ea9c680ddf2304e4d3587b66990aa96aafd2a5501b47d47992b205da6584d61c4e026e8ff67cd58234e60a65" +
  "fb5638ce2aa21a0318622ef94911d974acadbe92ff6eb1e3863db3acdc520c3e3f94cc4c92d0704347713f25534ccf05" +
  "46a22848bb665a6289400fa7220b5364c236445e51c89e26b0acfa601a803dc99ce29f788048fac3e72c26ab704c6f65" +
  "e3b8483e5a51fe4df0a63932f0387bce25e19534acb766938cc25350341bbe047351dc5c2f1c472aafa5b2a97fc3974a" +
  "2e01a11fd484929a06702710ebdeaf0ff8cf0fac6203132eb3d39d2b3d2efc97256ce63fa62da2ccd47a5891b056a703" +
  "d46d9a9d132c941ed15189789286fc6dd8f94545b029191fc3ac61bd9d94213532d798a7e8086c353bd9fc34be222cfe" +
  "227f042db86051a1829a8abaaab3822717600b6f2cf2c4e723572fc4978c6df47121846500364f95d0eb3cd76ba3ad39" +
  "8eede03c72c50c0ffde622f8082dd0af53f595b76a37b826fe1b8bf715c1567ff6d93ff52fb592893abddbad6a2a08f2" +
  "513ff6b7f816c6b6823a6819771c601731dc5a8a2fbe788b4db1bdd6512822db75876df5d029f87eafaec05cc9c464e6" +
  "2ed8da59a22d6d7bf90c3ce147be22ffa6548d28dad1275b0aba8535354daa3d";

/** ACVP tcId 26: K. */
const ACVP_K: string = "35ef26ba6059871449db4367b76aac203869e75362f6e6af7864af6e0de22c88";

/** `bytes` with its last `cut` bytes dropped. */
const shortOf = (bytes: u8[], cut: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k + cut < toI32(bytes.length); k++) {
    out.push(bytes[k]);
  }
  return out;
};

/**
 * The tcId 26 ek with its first 12-bit t-hat coefficient set to 4095, which
 * is q (3329) or more.
 */
export const modulusBrokenEk = (): u8[] => {
  const ek: u8[] = acvpEk();
  if (toI32(ek.length) > 1) {
    ek[0] = toU8(0xff);
    ek[1] = ek[1] | toU8(0x0f);
  }
  return ek;
};

/**
 * One refused call: `false`, and `key` still all zero bytes. `name` labels the checks.
 */
const refuses = (t: Suite, name: string, ek: u8[], mSize: i32, ctSize: i32, keySize: i32): void => {
  const m: Secret<u8[]> = secret(shortOf(fromHex(ACVP_M), MLKEM768_SS_SIZE - mSize));
  const key: Secret<u8[]> = secret(new Array<u8>(keySize));
  const ct: u8[] = new Array<u8>(ctSize);
  t.ok("mlkem768EncapsInto refuses " + name, !mlkem768EncapsInto(ek, m, ct, key));
  t.eqStr("and leaves K unwritten", secretHex(key), toHex(new Array<u8>(keySize)));
  wipe(m);
  wipe(key);
};

/** Adds the mlkem768EncapsInto checks to `t`. */
export const encapsIntoChecks = (t: Suite): void => {
  const ek: u8[] = acvpEk();
  const m: Secret<u8[]> = secret(fromHex(ACVP_M));
  const ct: u8[] = new Array<u8>(MLKEM768_CT_SIZE);
  const key: Secret<u8[]> = secret(new Array<u8>(MLKEM768_SS_SIZE));
  t.ok("mlkem768EncapsInto encapsulates ACVP tcId 26", mlkem768EncapsInto(ek, m, ct, key));
  t.eqStr("its c is the published one", toHex(ct), acvpC());
  t.eqStr("its K is the published one", secretHex(key), ACVP_K);
  t.eqStr("c is mlkem768EncapsCiphertext's", toHex(ct), toHex(mlkem768EncapsCiphertext(ek, m)));
  const pair: Secret<u8[]> | null = mlkem768EncapsSharedSecret(ek, m);
  t.eqStr("K is mlkem768EncapsSharedSecret's", secretHex(key), pair === null ? "null" : secretHex(pair));
  if (pair !== null) {
    wipe(pair);
  }
  t.eqStr("m is left as it was", secretHex(m), ACVP_M);
  wipe(m);
  wipe(key);

  const one: i32 = 1;
  refuses(t, "an ek one byte short", shortOf(ek, one), MLKEM768_SS_SIZE, MLKEM768_CT_SIZE, MLKEM768_SS_SIZE);
  refuses(t, "an ek failing the modulus check", modulusBrokenEk(), MLKEM768_SS_SIZE, MLKEM768_CT_SIZE, MLKEM768_SS_SIZE);
  refuses(t, "an m of 31 bytes", ek, MLKEM768_SS_SIZE - one, MLKEM768_CT_SIZE, MLKEM768_SS_SIZE);
  refuses(t, "a ct of 1087 bytes", ek, MLKEM768_SS_SIZE, MLKEM768_CT_SIZE - one, MLKEM768_SS_SIZE);
  refuses(t, "a key of 31 bytes", ek, MLKEM768_SS_SIZE, MLKEM768_CT_SIZE, MLKEM768_SS_SIZE - one);
  t.eqI32("the ek the modulus case alters is 1184 bytes", toI32(modulusBrokenEk().length), MLKEM768_EK_SIZE);
};
