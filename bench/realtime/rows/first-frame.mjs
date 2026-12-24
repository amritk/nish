// Every openPage has a browser context of its own, so its cache is cold.
import { commits, openScene } from "../scene.mjs"

export const rows = [
  {
    id: "first-frame",
    name: "Time to first frame",
    group: "start",
    stage: "S5",
    timing: "navigation to the first presented frame, cold cache, loopback",
    metrics: {
      "first frame": { unit: "ms", budget: null, budgetFrom: "set from S5's commit; S6 has to lower it" },
    },
    candidates: commits,
    measure: async ({ openPage, candidate }) => {
      const { page, notMeasured } = await openScene(openPage, candidate)
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const shown = await page.waitForFunction(() => window.shown)
      return { values: { "first frame": await shown.jsonValue() } }
    },
  },
]
