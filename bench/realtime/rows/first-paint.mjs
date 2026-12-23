// openPage's `served` lists what the server answered. Weigh each file up to the
// first frame twice: gzipped as it was served, which is what a visitor waits for
// and what the budget is on, and gzipped with its comments stripped, as
// scripts/page-sizes.mjs does. The builds in this repository copy the runtime's
// page files as they are, so their comments are part of the download.
export const rows = [
  {
    id: "first-paint",
    name: "First-paint download",
    group: "start",
    stage: "S5",
    timing: "gzipped bytes the page downloads before its first frame, as served and with comments stripped",
    metrics: {
      download: { unit: "kB", budget: 100 },
      stripped: { unit: "kB", budget: null, budgetFrom: "recorded, no budget" },
    },
  },
]
