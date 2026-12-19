// A module `nish schema` wrote holds its schema's types: `id` is
// `"type": "integer", "minimum": 0, "maximum": 4294967295` in
// tests/schema/basic.json, so it is a `u32`, and a string does not compile
// into it. tests/run.js's schema section keeps user.ts current with --check.
import { User } from "./user";

const u = new User();
u.id = "seven";
console.log(u.name);
