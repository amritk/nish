// The server bundle's exports: the page's markup, and the same route twice.
import { renderToString } from "react-dom/server"
import * as addon from "virtual:nish-route"

import { Counter } from "./counter.jsx"
import { nishRoute } from "./nish-route.mjs"

export const render = () => renderToString(<Counter />)
export const nish = nishRoute(addon)
export { route as ts } from "./route-ts.mjs"
export { addon }
export { bodyOf, requestBytes, responseFrom } from "./nish-route.mjs"
