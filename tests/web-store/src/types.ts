// Type-checked, never run, by the web_signals_store section: a page's use of
// the packed package under the strictest flags. Each `@ts-expect-error` is an
// error the page must get, so `tsc` fails when one is no longer reported.
import { useNish as reactNish } from "nish/react";
import type { Signal } from "nish/signals";
import { createNish } from "nish/solid";
import { createStore, type PageSignal, type PageStore } from "nish/store";
import nish, { type NishStore } from "nish/vite";
import { useNish as vueNish } from "nish/vue";
import type { Readable } from "svelte/store";

import { Counter, Shelf } from "./kinds.ts";
import { Todos } from "./todos.ts";

/** Fails to compile unless `A` and `B` are the same type. */
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const holds = <_ extends true>(): void => {};

interface Item {
  readonly id: number;
  readonly text: string;
  readonly done: boolean;
}

export const todos = createStore(Todos);
holds<Same<typeof todos, PageStore<Todos>>>();
holds<Same<typeof todos.left, PageSignal<number>>>();
holds<Same<keyof typeof todos, "add" | "dispose" | "items" | "left" | "rename" | "toggle">>();

export const items: readonly Item[] = todos.items.value;
export const first: Item | undefined = todos.items.value[0];
export const stop: () => void = todos.items.subscribe((list) => list.map((t) => t.text));
todos.add("Buy milk");
todos.dispose();

// @ts-expect-error: a method's argument has the type the Nish source gives it
todos.add(1);
// @ts-expect-error: a private member is not on the page
todos.next;
// @ts-expect-error: only the store's methods change a signal
todos.items.value = [];
// @ts-expect-error: nor can the page change a list in place
todos.items.value.push({ id: 1, text: "", done: false });
// @ts-expect-error: nor an item
if (first) first.text = "";
// @ts-expect-error: with `noUncheckedIndexedAccess` an item may be missing
todos.items.value[0].text;
// @ts-expect-error: a class whose constructor takes something else than an `Rt` is not a store class
createStore(RegExp);

const shelf = createStore(Shelf);
holds<Same<typeof shelf.names, PageSignal<readonly string[]>>>();
holds<Same<typeof shelf.on, PageSignal<boolean>>>();
holds<Same<typeof shelf.name, PageSignal<string>>>();
export const label: string | undefined = shelf.readings.value[0]?.label;
// @ts-expect-error: an item's method stays in Nish
shelf.readings.value[0]?.weight;
// @ts-expect-error: a protected member is not on the page
shelf.guarded;

const counter = createStore(Counter);
export const added: number = counter.add(1);

export const inReact: readonly Item[] = reactNish(todos.items);
export const inVue: readonly Item[] = vueNish(todos.items).value;
export const inSolid: number = createNish(todos.left)();
export const inSvelte: Readable<readonly Item[]> = todos.items;
export const plugin = nish({ entries: ["src/todos.ts"] });

// The store of the `store` option, which the three bindings take with a reader.
declare const counted: NishStore<{ count(): number }>;
export const readInReact: number = reactNish(counted, (m) => m.count());
export const readInVue: number = vueNish(counted, (m) => m.count()).value;
export const readInSolid: number = createNish(counted, (m) => m.count())();
// @ts-expect-error: that store is not a signal
reactNish(counted);

export type Level = Signal<number>;
