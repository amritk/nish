# `std/molecules/`

Walks and writes over a buffer that more than one `std/` module or the compiler
needs, built from the atoms beside them (`std/atoms/`, `std/bytes.ts`). They are
internal: `docs/reference/` has no page for them.

A module here imports `nish:` builtins, `../atoms/<topic>` and `../bytes`, and
no other molecule. `biome.json` enforces that
([`.claude/linting.md`](../../.claude/linting.md#the-librarys-tiers)).
