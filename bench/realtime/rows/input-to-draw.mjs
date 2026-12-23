// The event's own timestamp, not the time its handler ran: the wait to be handled
// is most of what S7 moves.
export const rows = [
  {
    id: "input-to-draw",
    name: "Input to draw",
    group: "latency",
    stage: "S10",
    timing: "a mouse event's timestamp to the submit of the first frame that uses it",
    metrics: {
      p50: { unit: "ms", budget: null, budgetFrom: "set from S10's commit; S7 may not raise it" },
      p99: { unit: "ms", budget: null, budgetFrom: "set from S10's commit; S7 may not raise it" },
    },
  },
]
