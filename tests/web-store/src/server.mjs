// What a server-side load of the page's code gives: a module-level store, which
// every request shares, and a page rendered from a store made for the request.
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { useNish } from "nish/react";
import { createStore } from "nish/store";
import { Todos } from "./todos.ts";

export const shared = createStore(Todos);

const Items = ({ todos }) =>
  createElement(
    "ul",
    null,
    useNish(todos.items).map((t) => createElement("li", { key: t.id }, t.text)),
  );

export const renderPage = (texts) => {
  const todos = createStore(Todos);
  try {
    for (const text of texts) todos.add(text);
    return renderToString(createElement(Items, { todos }));
  } finally {
    todos.dispose();
  }
};
