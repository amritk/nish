// A module `nish schema --presence` wrote (tests/schema/presence.json,
// regenerated and compared by tests/run.js's schema section) tells a key the
// input left out from one it gave, on every kind of field: a string, a
// renamed one, a nullable given `null`, a `const`, an array and a nested
// class, whose own optional field has a flag too. A given key whose value is
// the field's initial one still counts as given, a second decode into the same
// object clears the flags, and no flag is read from the input or written back.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { User } from "./user";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decode = (text: string, out: User): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecode(d, out);
  return d.failed;
};

const encoded = (u: User): string => {
  const w = new JsonWriter(new Array<u8>(1024), 0);
  jsonEncode(w, u);
  return w.text();
};

/** The flags of `u` that are set, in field order. */
const given = (u: User): string => {
  let out = "";
  if (u.hasEmail) out = out + "email ";
  if (u.hasPhone) out = out + "phone ";
  if (u.hasFirstName) out = out + "firstName ";
  if (u.hasKind) out = out + "kind ";
  if (u.hasTags) out = out + "tags ";
  if (u.hasHome) out = out + "home ";
  if (u.home.hasZip) out = out + "zip ";
  return out;
};

const FULL: string =
  `{"id":1,"email":"a@b.example","role":"admin","phone":"1","first-name":"Ann","kind":"user",` +
  `"tags":["x"],"home":{"city":"Oslo","zip":"0150"}}`;

export const main = (): i32 => {
  const t = new Suite("schema_presence");
  const u = new User();
  t.eqStr("a new object: no flag is set", given(u), "");

  t.eqI32("every key: decodes", decode(FULL, u), JSON_DECODE_OK);
  t.eqStr("every key: every flag is set", given(u), "email phone firstName kind tags home zip ");
  t.eqStr("every key: no flag is written back", encoded(u), FULL);

  t.eqI32("only the required key: decodes", decode(`{"id":2}`, u), JSON_DECODE_OK);
  t.ok("only the required key: the object's own flags are cleared",
    !u.hasEmail && !u.hasPhone && !u.hasFirstName && !u.hasKind && !u.hasTags && !u.hasHome);

  const same = new User();
  t.eqI32("initial values given: decodes",
    decode(`{"id":3,"email":"","phone":null,"tags":[],"home":{"city":""}}`, same), JSON_DECODE_OK);
  t.eqStr("initial values given: each counts as given, null included", given(same), "email phone tags home ");
  t.eqStr("a default stands for the missing key", same.role, "member");

  const flag = new User();
  t.eqI32("a flag's own name is an unknown key, stepped over", decode(`{"id":4,"hasEmail":true}`, flag), JSON_DECODE_OK);
  t.eqStr("a flag's own name sets no flag", given(flag), "");
  return t.done();
};
