// Type-checked, never run, by the web_signals_store section: a page that passes
// the three bindings a reader and imports nothing else of `nish`. It has no
// `"types": ["nish"]`, so no declaration it reaches may bring in the language's.
import { useNish as reactNish } from "nish/react";
import { createNish } from "nish/solid";
import type { NishStore } from "nish/vite";
import { useNish as vueNish } from "nish/vue";

declare const counted: NishStore<{ count(): number }>;
export const inReact: number = reactNish(counted, (m) => m.count());
export const inVue: number = vueNish(counted, (m) => m.count()).value;
export const inSolid: number = createNish(counted, (m) => m.count())();
