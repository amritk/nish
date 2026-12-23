// The injected work stands for a page's own: a chat box, a framework's update.
export const rows = [
  {
    id: "frame-interval",
    name: "Frame interval under page work",
    group: "latency",
    stage: "S10",
    timing: "time between submits with 4 ms of work injected on the page's thread each frame",
    metrics: { p99: { unit: "ms", budget: null, budgetFrom: "set from S10's commit; S7 has to lower it" } },
  },
]
