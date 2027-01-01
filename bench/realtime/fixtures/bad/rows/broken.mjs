// Every way a row can fail, beside one that works.
const metrics = { time: { unit: "ms", budget: 5 } }
const base = { group: "bad", stage: "S2", timing: "a fixed answer", metrics }

export const rows = [
  { ...base, id: "works", name: "Works", measure: () => Promise.resolve({ values: { time: 1 } }) },
  { ...base, id: "throws", name: "Throws", measure: () => Promise.reject(new Error("it broke")) },
  {
    ...base,
    id: "late",
    name: "Late",
    deadline: 50,
    // The interval is a leftover that must not keep the harness alive.
    measure: () => new Promise(() => setInterval(() => undefined, 1000)),
  },
  {
    ...base,
    id: "blocks",
    name: "Blocks",
    deadline: 50,
    // The answer is good, and late: no timer can fire while this holds the thread.
    measure: () => {
      const end = performance.now() + 100
      while (performance.now() < end) {
        // Nothing else on this thread runs until the time is up.
      }
      return Promise.resolve({ values: { time: 1 } })
    },
  },
  {
    ...base,
    id: "stray",
    name: "Stray",
    // The answer is good, and a timer it left running throws where no promise hears it.
    measure: () =>
      new Promise((resolve) => {
        setTimeout(() => resolve({ values: { time: 1 } }), 50)
        setTimeout(() => {
          throw new Error("the timer broke")
        }, 1)
      }),
  },
  { ...base, id: "gap", name: "Gap", measure: () => Promise.resolve({ values: {} }) },
  {
    ...base,
    id: "unbudgeted",
    name: "Unbudgeted",
    metrics: { time: { unit: "ms", budget: null } },
  },
  { ...base, id: "works", name: "Works again" },
]
