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
  // compiler and not to the page would be laid out twice, by two guesses. Every
  // name typed.ts holds counts, however it is declared, and on the page only the
  // first cell of a row under "Slots by kind" does: a kind that prose mentions in
  // passing still has no layout.
  if (dealtHere("jsonViews")) {
    const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
    const kinds = [...new Set(read("src/features/json/typed.ts").match(/\bJSON_FIELD_[A-Z0-9_]*[A-Z0-9]\b/g))]
    const slots =
      read("docs/json-views.md")
        .split(/^## /m)
        .find((section) => section.startsWith("Slots by kind\n")) ?? ""
    const rows = new Set([...slots.matchAll(/^\| `(JSON_FIELD_\w+)` \|/gm)].map((row) => row[1]))
    const missing = kinds.filter((kind) => !rows.has(kind))
    check(
      "json-views: every JSON_FIELD_ kind of typed.ts has a row in docs/json-views.md",
      kinds.length > 0 && missing.length === 0,
      kinds.length === 0
        ? "src/features/json/typed.ts names no JSON_FIELD_ constant"
        : `docs/json-views.md, "Slots by kind", has no row for ${missing.join(", ")}`
    )
  }
}
