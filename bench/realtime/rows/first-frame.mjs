// Every openPage has a browser context of its own, so its cache is cold.
export const rows = [
  {
    id: "first-frame",
    name: "Time to first frame",
    group: "start",
    stage: "S5",
    timing: "navigation to the first presented frame, cold cache, loopback",
    metrics: {
      "first frame": { unit: "ms", budget: null, budgetFrom: "set from S5's commit; S6 has to lower it" },
    },
  },
]
