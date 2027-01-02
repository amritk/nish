// Every openPage has a browser context of its own, so its pipelines are compiled again.
import { openBig } from "../big.mjs"
import { commits } from "../scene.mjs"

export const rows = [
  {
    id: "big-start",
    name: "Big scene: start to first frame",
    group: "big",
    stage: "WP114 S6",
    timing:
      "the page's call of the program's `start` to the GPU finishing the first frame, sending 480 meshes included",
    metrics: {
      "first frame": { unit: "ms", budget: 1500 },
    },
    candidates: commits,
    measure: async ({ openPage, candidate }) => {
      const { page, counts, notMeasured } = await openBig(openPage, { candidate })
      if (notMeasured !== undefined) {
        return { notMeasured }
      }
      const took = await page.waitForFunction(() => window.shown && window.shown - window.started)
      const values = { "first frame": await took.jsonValue() }
      await counts()
      return { values }
    },
  },
]
