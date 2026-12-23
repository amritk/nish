// openPage's `served` lists what the server answered. Weigh each file with gzip,
// up to the first frame.
export const rows = [
  {
    id: "first-paint",
    name: "First-paint download",
    group: "start",
    stage: "S5",
    timing: "gzipped bytes the page asks for before its first frame",
    metrics: { download: { unit: "kB", budget: 100 } },
  },
]
