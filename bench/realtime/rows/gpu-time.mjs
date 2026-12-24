// openPage's gpuTime() answers notMeasured without a GPU that has timestamps, and
// the adapter's name with them: pass that name on as the note.
export const rows = [
  {
    id: "gpu-time",
    name: "GPU time a frame",
    group: "gpu",
    stage: "S5",
    timing: "the sum of the passes of one submit, from timestamp queries, on the GPU the note names",
    needsGpu: true,
    metrics: { frame: { unit: "ms", budget: null, budgetFrom: "recorded, no budget" } },
  },
]
