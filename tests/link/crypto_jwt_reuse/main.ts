// One `JwtVerifier` used for a token it accepts and then for one it refuses:
// after each refusal no claim of the first token is left to read. The refusals
// are `verifyString`'s own two (the size and the character range), one it
// shares with `verify`, and two of the claims themselves, neither of which
// leaves its own times either.
import { Suite } from "nish/testing";
import {
  JWT_ALG_HS256,
  JWT_ERR_CLAIMS,
  JWT_ERR_EXPIRED,
  JWT_ERR_FORMAT,
  JWT_ERR_SIZE,
  JWT_MAX_TOKEN,
  JWT_OK,
  JwtKey,
  JwtVerifier,
  jwtHmacKey,
  jwtSignString,
} from "nish/crypto/jwt";
import { Secret, secret, wipe } from "nish:secret";

const NOW: i64 = 1700000000;

/** An HS256 key of 32 fixed bytes. */
const newKey = (): JwtKey | null => {
  const bytes: u8[] = [];
  for (let i: i32 = 0; i < 32; i++) {
    bytes.push(toU8(i + 1));
  }
  const held: Secret<u8[]> = secret(bytes);
  const key: JwtKey | null = jwtHmacKey(JWT_ALG_HS256, held);
  wipe(held);
  return key;
};

/** A string one character longer than the verifier takes. */
const tooLong = (): string => {
  let text: string = "a";
  while (toI32(text.length) <= JWT_MAX_TOKEN) {
    text = text + text;
  }
  return text.substring(0, JWT_MAX_TOKEN + 1);
};

/** Verifies `good`, then `bad`, on one verifier, and checks what each leaves. */
const reuse = (t: Suite, name: string, key: JwtKey, good: string, bad: string, code: i32): void => {
  const v = new JwtVerifier(JWT_MAX_TOKEN);
  t.eqI32(name + ": the first token verifies", v.verifyString(key, good, NOW), JWT_OK);
  t.ok(name + ": and its claims are there", v.claimsLen > 0 && v.hasExp && v.hasNbf && v.hasIat);
  t.eqI32(name + ": the second is refused", v.verifyString(key, bad, NOW), code);
  t.eqI32(name + ": and no claims are left", v.claimsLen, toI32(0));
  const none: i64 = 0;
  const times: boolean = v.hasExp || v.hasNbf || v.hasIat || v.exp !== none || v.nbf !== none || v.iat !== none;
  t.ok(name + ": nor any time claim", !times);
  t.eqI32(name + ": and the first token verifies again", v.verifyString(key, good, NOW), JWT_OK);
};

export const main = (): i32 => {
  const t = new Suite("nish/crypto/jwt reuse");
  const key: JwtKey | null = newKey();
  if (key === null) {
    t.ok("the key is made", false);
    return t.done();
  }
  const good: string | null = jwtSignString(key, "{\"exp\":1700000100,\"nbf\":1699999900,\"iat\":1699999900}");
  const expired: string | null = jwtSignString(key, "{\"exp\":1600000000,\"nbf\":1500000000,\"iat\":1500000000}");
  const mixed: string | null = jwtSignString(key, "{\"exp\":1700000200,\"iat\":1699999800,\"nbf\":\"now\"}");
  if (good === null || expired === null || mixed === null) {
    t.ok("the tokens are signed", false);
    return t.done();
  }
  reuse(t, "too long", key, good, tooLong(), JWT_ERR_SIZE);
  reuse(t, "not ASCII", key, good, good + "\u00e9", JWT_ERR_FORMAT);
  reuse(t, "no parts", key, good, "a", JWT_ERR_FORMAT);
  reuse(t, "expired", key, good, expired, JWT_ERR_EXPIRED);
  reuse(t, "nbf as a string", key, good, mixed, JWT_ERR_CLAIMS);
  key.wipe();
  return t.done();
};
