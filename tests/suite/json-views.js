/**
 * docs/json-views.md, the format of the table a typed-JSON decode writes for a
 * page: that it says how every field kind of src/features/json/typed.ts is held.
 */
import fs from "node:fs"
import path from "node:path"
import { check, dealtHere, root } from "./harness.js"

export const jsonViewsSections = () => {
  // --- JSON views S2: every field kind has a row in the table's format ---
  // The decoder and the views are built from that page, so a kind added to the
  // compiler and not to the page would be laid out twice, by two guesses. Only
  // the first cell of a table row counts: a kind that prose mentions in passing
  // still has no layout.
  if (dealtHere("jsonViews")) {
    const kinds = [
      ...fs
        .readFileSync(path.join(root, "src/features/json/typed.ts"), "utf8")
        .matchAll(/^(?:export )?const (JSON_FIELD_\w+)\b/gm),
    ].map((m) => m[1])
    const rows = new Set(
      [
        ...fs
          .readFileSync(path.join(root, "docs/json-views.md"), "utf8")
          .matchAll(/^\| `(JSON_FIELD_\w+)` \|/gm),
      ].map((m) => m[1])
    )
    const missing = kinds.filter((kind) => !rows.has(kind))
    check(
      "json-views: every JSON_FIELD_ kind of typed.ts has a row in docs/json-views.md",
      kinds.length > 0 && missing.length === 0,
      kinds.length === 0
        ? "src/features/json/typed.ts declares no JSON_FIELD_ constant this check can read"
        : `docs/json-views.md, "Slots by kind", has no row for ${missing.join(", ")}`
    )
  }
}
