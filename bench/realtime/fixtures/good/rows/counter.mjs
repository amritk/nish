// A row whose readings are known. With three rounds the sides alternate as
// A A′, A′ A, A A′, so A reads 1, 4, 5 and A′ reads 2, 3, 6: medians 4 and 3.
let calls = 0

export const rows = [
  {
    id: "counter",
    name: "Counter",
    group: "count",
    stage: "S2",
    timing: "counts its own calls",
    metrics: {
      calls: { unit: "calls", budget: 3 },
      held: { unit: "clients", budget: 10, higherIsBetter: true },
      short: { unit: "clients", budget: 30, higherIsBetter: true },
      open: { unit: "ms", budget: null, budgetFrom: "set later" },
    },
    measure: () => {
      calls++
      return Promise.resolve({ values: { calls, held: 20, short: 20, open: 1 } })
    },
  },
]
