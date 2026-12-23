// Under Node, because a browser does not say what one frame allocated.
export const rows = [
  {
    id: "garbage",
    name: "Garbage a frame",
    group: "frame",
    stage: "S5",
    timing:
      "bytes allocated over 2,000 frames under Node, on a fake device that answers the same objects each call, with collection held off",
    metrics: { frame: { unit: "B", budget: 64 } },
  },
]
