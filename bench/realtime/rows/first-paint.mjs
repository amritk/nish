// openPage's `served` lists what the server answered. Weigh each file up to the
// first frame, a script with its comments stripped as scripts/page-sizes.mjs
// does, because a page that ships these files minifies them.
export const rows = [
  {
    id: "first-paint",
    name: "First-paint download",
    group: "start",
    stage: "S5",
    timing: "bytes the page asks for before its first frame, comments stripped, then gzipped",
    metrics: { download: { unit: "kB", budget: 100 } },
  },
]
