// The rest of what a well formed row can do: race candidates, throw a timing
// away, have nothing to run, and need a GPU.
const metrics = { time: { unit: "ms", budget: 5 } }
const base = { group: "server", stage: "S2", timing: "a fixed answer", metrics }

export const rows = [
  {
    ...base,
    id: "race",
    name: "Race",
    candidates: ["left", "right"],
    measure: ({ candidate, round, quick }) =>
      Promise.resolve(
        candidate === "right" && round === 0
          ? { notMeasured: "the generator ran out of CPU" }
          : {
              values: { time: candidate === "left" ? 1 : 2 },
              note: `ran ${candidate}${quick ? " quickly" : ""}`,
            }
      ),
  },
  {
    ...base,
    id: "never",
    name: "Never",
    measure: () => Promise.resolve({ notMeasured: "no such machine" }),
  },
  { ...base, id: "empty", name: "Empty" },
  {
    ...base,
    id: "gpu",
    name: "Gpu",
    group: "gpu",
    needsGpu: true,
    measure: () => Promise.resolve({ values: { time: 3 } }),
  },
]
