// The part of the loop-thread row that S6's recorded passes can remove.
export const rows = [
  {
    id: "encoding",
    name: "Encoding a frame",
    group: "frame",
    stage: "S5",
    timing: "the part of the loop-thread time spent replaying the recorded frame",
    metrics: { frame: { unit: "µs", budget: null, budgetFrom: "set from S5's commit; S6 has to lower it" } },
  },
]
