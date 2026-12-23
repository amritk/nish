// The server's rows, all on S14's echo, which is not to be shrunk to meet a
// budget. A load generator that ran out of CPU measures itself, so a row answers
// `notMeasured` for a timing in which one of the generator's cores passed 80%.
export const rows = [
  {
    id: "tick-lateness",
    name: "Tick lateness at 64 Hz",
    group: "server",
    stage: "S14",
    timing: "a tick's start against its schedule, over 60 seconds",
    metrics: { p99: { unit: "ms", budget: 1 } },
  },
  {
    id: "answer-time",
    name: "Datagram in to answer out",
    group: "server",
    stage: "S14",
    timing: "at the server, less the wait for the tick",
    metrics: {
      p50: { unit: "µs", budget: null, budgetFrom: "set from S14's baseline; S14 and S16 have to lower it" },
      p99: { unit: "µs", budget: null, budgetFrom: "set from S14's baseline; S14 and S16 have to lower it" },
    },
  },
  {
    id: "clients-a-core",
    name: "Clients a core holds",
    group: "server",
    stage: "S14",
    timing: "the most clients at 64 Hz, traffic included, before the p99 lateness passes 1 ms",
    metrics: {
      clients: {
        unit: "clients",
        budget: null,
        budgetFrom: "set from S14's baseline; S14 and S16 have to raise it",
        higherIsBetter: true,
      },
    },
  },
  {
    id: "memory",
    name: "Memory",
    group: "server",
    stage: "S14",
    timing: "peak resident set with 16 clients, then what each further 16 add",
    metrics: {
      "16 clients": { unit: "MB", budget: 12 },
      "each further 16": { unit: "MB", budget: 4 },
    },
  },
]
