// The string keywords: lengths in code points, a pattern, a format, `enum`
// and `const`, on a plain and on a `| null` field.

/** Each string keyword once. */
export class Names {
  static readonly json = {
    optional: ["name", "code", "mail", "role", "kind", "nick"],
    constraints: {
      name: { minLength: 2, maxLength: 4 },
      code: { pattern: "^[A-Z]{2}[0-9]+$" },
      mail: { format: "email" },
      role: { enum: ["admin", "member"] },
      kind: { const: "user" },
      nick: { maxLength: 3 },
    },
  };
  name: string = "ok";
  code: string = "AB1";
  mail: string = "a@b.c";
  role: string = "member";
  kind: string = "user";
  nick: string | null = null;
}

/** `enum` and `const` on integers. */
export class Levels {
  static readonly json = {
    optional: ["level", "version"],
    constraints: { level: { enum: [1, 2, 3, -1] }, version: { const: 2 } },
  };
  level: i32 = 1;
  version: i64 = 2;
}

/**
 * A pattern a backtracking matcher takes exponential time on: `(a|a)*` tries
 * 2^n ways to read n `a`s before the `$` fails on the last byte.
 */
export class Evil {
  static readonly json = { constraints: { s: { pattern: "^(a|a)*$" } } };
  s: string = "";
}
