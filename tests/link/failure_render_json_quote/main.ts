// WP67 S3: `std/failure.ts` quotes JSON text with its own copy of
// `std/json.ts`'s string rule, so a failure never imports the JSON module.
// This holds the copy to `jsonStringifyString` on every byte below 128, a
// quote, a backslash and text past ASCII: a change to either rule fails here.
import { jsonStringifyString } from "nish/json"

enum Code { Bad = "BAD" }

const same = (message: string): boolean => {
  const got = Failure.public(Code.Bad, message).toPublicJson()
  const want = `{"code":"BAD","message":${jsonStringifyString(message)}}`
  return got === want
}

export const main = (): i32 => {
  let wrong = 0
  for (let code = 0; code < 128; code++) {
    const one = String.fromCharCode(code)
    if (!same(one) || !same(`a${one}b${one}`)) {
      wrong++
    }
  }
  const mixed = ["", "plain", "\"\\", "é ünï", "tab\there\u001f\u007f", "  €"]
  for (let i = 0; i < mixed.length; i++) {
    if (!same(mixed[i])) {
      wrong = 1000
    }
  }
  console.log(`${wrong} differ`);
  return wrong === 0 ? 0 : 1;
};
