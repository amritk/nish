// `nish/crypto/rsa-sign` under the default rule: a module that may keep no
// panic loads a key and signs with it, so an index or a count in the signer
// that the compiler cannot prove fails this build. `tests/link/crypto_rsa_sign`
// checks the answers and, under `--allow-panics`, would not notice.
import { Secret, wipe } from "nish:secret";
import { RsaSignScratch, rsaParsePrivateKey, rsaPrivateKeyBits, rsaSignPssSha256, rsaSignPssSha256Into } from "nish/crypto/rsa-sign";
import { DigitKey, digitKeys } from "../crypto_rsa_sign/digits";

/** The value of one lowercase hex digit. */
const nibble = (code: u32): u32 => (code <= 57 ? code - 48 : code - 87);

/** Lowercase hex, two digits a byte, into bytes. */
const fromHex = (text: string): u8[] => {
  const out: u8[] = [];
  let high: u32 = 0;
  for (let i: i32 = 0; i < text.length; i++) {
    const v: u32 = nibble(toU32(text.charCodeAt(i)));
    if ((i & 1) === 0) {
      high = v << 4;
    } else {
      out.push(toU8(high | v));
    }
  }
  return out;
};

/** Whether `a` and `b` hold the same bytes. */
const same = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false;
  }
  for (let i: i32 = 0; i < a.length && i < b.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

/** Whether `rsaSignPssSha256` and its `Into` form both answer `k.sig` for `abc`. */
const signs = (k: DigitKey): boolean => {
  const der: u8[] = fromHex(k.pkcs1);
  const priv: Secret<u8[]> | null = rsaParsePrivateKey(der, 0, der.length);
  if (priv === null) {
    return false;
  }
  const abc: u8[] = [toU8(97), toU8(98), toU8(99)];
  const want: u8[] = fromHex(k.sig);
  const out: u8[] = fromHex(k.sig);
  out.fill(toU8(0));
  const wrote: boolean = rsaSignPssSha256Into(new RsaSignScratch(), priv, abc, 0, 3, out, 0);
  const again: u8[] | null = rsaSignPssSha256(priv, abc);
  const sized: boolean = rsaPrivateKeyBits(priv) === k.bits;
  wipe(priv);
  return wrote && sized && again !== null && same(out, want) && same(again, want);
};

export const main = (): i32 => {
  for (const k of digitKeys()) {
    console.log(`${k.bits}: ${signs(k) ? "signs" : "FAIL"}`);
  }
  return 0;
};
