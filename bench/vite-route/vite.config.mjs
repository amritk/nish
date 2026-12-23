// The spike's app, built twice by run.mjs: `vite build` for the page and
// `vite build --ssr src/entry-server.jsx` for the server.
import path from "node:path"
import { defineConfig } from "vite"

import nish from "../../runtime/vite.mjs"

const ADDON = "virtual:nish-route"

/**
 * What WP97 S5 will do for a server entry, by hand: the addon run.mjs built,
 * required by the server bundle and refused in the page's.
 */
const nishRouteAddon = () => ({
  name: "spike:nish-route",
  resolveId: (source) => (source === ADDON ? `\0${ADDON}` : null),
  load(id, options) {
    if (id !== `\0${ADDON}`) {
      return null
    }
    // The two seams of docs/wp97-web-frameworks.md section 2 that a Vite build has.
    if (options?.ssr !== true && this.environment?.config.consumer !== "server") {
      this.error(`${ADDON} is server code, and this load is for the page`)
    }
    const file = process.env.NISH_ROUTE_ADDON
    if (file === undefined) {
      this.error("NISH_ROUTE_ADDON names no .node file; build with run.mjs")
    }
    return `import { createRequire } from "node:module"
export const { dispatch, buildRoutes } = createRequire(import.meta.url)(${JSON.stringify(path.resolve(file))})`
  },
})

// biome-ignore lint/style/noDefaultExport: Vite reads its config from the default export
export default defineConfig({
  root: import.meta.dirname,
  logLevel: "warn",
  // The server bundle is run from build/, where no node_modules/ is in reach.
  ssr: { noExternal: true },
  plugins: [
    nish({ entries: ["nish/counter.ts"], compiler: process.env.NISH_SPIKE_COMPILER }),
    nishRouteAddon(),
  ],
})
