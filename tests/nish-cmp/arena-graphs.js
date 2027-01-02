// WP56 S5 (#1950): programs whose `using arena()` block builds an object graph,
// which the reference refuses with NL2424.
const changelog = "an object graph made inside a using arena block belongs to the block"
const why =
  "a constructor or method called in the block stores only into objects the block made, so the block is compiled instead of refused with NL2424"

export const declared = [
  "tests/cases/mem_using_arena_graph.ts",
  "tests/cases/mem_using_arena_graph_nested.ts",
  "tests/cases/mem_using_arena_graph_params.ts",
  "tests/cases/mem_using_arena_graph_reads.ts",
  "docs/cookbook/mem-using-arena.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
