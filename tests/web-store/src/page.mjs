// The page the web_signals_store section builds with Vite: the store classes of
// tests/link/store_class, `createStore`, and for each framework a mount of one
// component that shows one signal. `rendered` is called once per render with
// the value and gives the text, so its calls are the renders.
import { createComponent, render } from "@solidjs/web";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { mount, flushSync as svelteFlush, unmount } from "svelte";
import { createApp, h } from "vue";
import { useNish as reactNish } from "nish/react";
import { createNish } from "nish/solid";
import { useNish as vueNish } from "nish/vue";
import Show from "./show.svelte";

export { createStore } from "nish/store";
export { Shelf } from "./kinds.ts";
export { Todos } from "./todos.ts";

const ReactShow = ({ signal, rendered }) => createElement("p", null, rendered(reactNish(signal)));

const VueShow = {
  props: ["signal", "rendered"],
  setup(props) {
    const value = vueNish(props.signal);
    return () => h("p", props.rendered(value.value));
  },
};

const SolidShow = (props) => {
  const value = createNish(props.signal);
  return () => props.rendered(value());
};

/** Each mounts into `target` and returns what unmounts it. */
export const mounts = {
  react(target, props) {
    const root = createRoot(target);
    flushSync(() => root.render(createElement(ReactShow, props)));
    return () => flushSync(() => root.unmount());
  },
  vue(target, props) {
    const app = createApp(VueShow, props);
    app.mount(target);
    return () => app.unmount();
  },
  solid: (target, props) => render(() => createComponent(SolidShow, props), target),
  svelte(target, props) {
    const shown = mount(Show, { target, props });
    svelteFlush();
    return () => unmount(shown);
  },
};
