// The spike's app, built twice by run.mjs: `vite build` for the page and
// `vite build --ssr src/entry-server.jsx` for the server.
import path from "node:path"
import { defineConfig } from "vite"

import nish from "../../runtime/vite.mjs"

const ADDON = "virtual:nish-route"

/**
 * Whether Vite is loading a module for the server, by each of the two seams
 * `docs/wp97-web-frameworks.md` section 1 records: the `ssr` option every
 * supported Vite passes `load`, and the environment Vite 6 and later put on
 * the plugin context. `undefined` is a seam this Vite does not have.
 */
const serverSide = (context, options) => ({
  option: options?.ssr,
  environment:
    context.environment === undefined ? undefined : context.environment.config.consumer === "server",
})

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
    const seen = serverSide(this, options)
    if (process.env.NISH_SPIKE_SEAMS === "1") {
      console.log(`seams: ${JSON.stringify(seen)}`)
    }
    if (seen.option !== true && seen.environment !== true) {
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
