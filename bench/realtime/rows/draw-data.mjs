// Budgeted for the scene in scene.ts as it stands: it is not to be shrunk.
export const rows = [
  {
    id: "draw-data",
    name: "Building a frame's draw data",
    group: "frame",
    stage: "S3",
    timing: "culling the scene and writing its instances, in blocks of 100 frames",
    metrics: { frame: { unit: "µs", budget: 40 } },
  },
]
