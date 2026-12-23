// The mutants tests/host-fetch/page/mutants.mjs runs: each takes one guard or
// one step out of runtime/page-fetch.mjs, or of the file of runtime/ its `file`
// names, and names the check of check.mjs that fails first without it.
// check.mjs applies one to the text it loads, so
// no edited copy of the page file is ever on disk.

/** `what` as `from` turned into `to`, and the check that `fails` on it. */
export const MUTANTS = [
  {
    what: "that keeps the request word",
    from: "      w[WORD_REQUEST] = 0;\n",
    to: "",
    fails: "page: a request is taken once",
  },
  {
    what: "that takes any request word for a GET",
    from: "if (request === REQUEST_GET || request === REQUEST_POST) {",
    to: "if (request !== 0) {",
    fails: "page: a request word it does not know is ignored",
  },
  {
    what: "that sends every site's cookies",
    from: 'credentials: "same-origin"',
    to: 'credentials: "include"',
    fails: "page: a GET sends cookies to its own origin alone, and follows redirects",
  },
  {
    what: "that takes no base from the page",
    from: "options.base ?? globalThis.location?.href",
    to: "options.base",
    fails: "page: a relative URL resolves against the page",
  },
  {
    what: "that needs a location",
    from: "globalThis.location?.href",
    to: "globalThis.location.href",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that keeps the base's user name",
    from: '      from.username = "";\n',
    to: "",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that keeps the base's password",
    from: '      from.password = "";\n',
    to: "",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that asks for any scheme",
    from: '(url.protocol === "http:" || url.protocol === "https:") && ',
    to: "",
    fails: "page: no other scheme is",
  },
  {
    what: "that asks for a URL with a user name",
    from: 'url.username === "" && ',
    to: "",
    fails: "page: a URL with a user name or a password is refused",
  },
  {
    what: "that asks for a URL with a password",
    from: ' && url.password === ""',
    to: "",
    fails: "page: a URL with a user name or a password is refused",
  },
  {
    what: "that reads a negative length",
    from: "length < 0 || length > entry.length",
    to: "length > entry.length",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that reads past a storage's end",
    from: "length < 0 || length > entry.length",
    to: "length < 0",
    fails: "page: a URL length past its storage is refused",
  },
  {
    what: "that sends a POST whose type it could not read",
    from: "type === null || body === null",
    to: "body === null",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that sends a POST whose body it could not read",
    from: "type === null || body === null",
    to: "type === null",
    fails: "page: a negative request body length is refused",
  },
  {
    what: "that sends the module's own bytes",
    from: "new Uint8Array(memory.buffer, entry.at, length).slice()",
    to: "new Uint8Array(memory.buffer, entry.at, length)",
    fails: "page: a request's bytes are the ones it was made with",
  },
  {
    what: "that sets an empty content type",
    from: "if (type.length > 0) {",
    to: "if (true) {",
    fails: "page: a POST with no content type sets no header",
  },
  {
    what: "that sends a POST without the type it was given",
    from: "      } catch {\n        return null;\n      }\n    }\n    return [url, { ...init",
    to: "      } catch {}\n    }\n    return [url, { ...init",
    fails: "page: a content type that is not a header's value is refused",
  },
  {
    what: "that throws at a content type a header refuses",
    from: "      } catch {\n        return null;\n      }\n    }\n    return [url, { ...init",
    to: "      } finally {}\n    }\n    return [url, { ...init",
    fails: "page: the checks ran to the end",
  },
  {
    what: "that gives a body no signal to stop it",
    from: "{ ...init, signal: job.abort.signal }",
    to: "{ ...init, signal: new AbortController().signal }",
    fails: "page: an answered request's timer and connection are let go",
  },
  {
    what: "that needs an answer to have a body",
    from: "response.body?.getReader()",
    to: "response.body.getReader()",
    fails: "page: a 204 has no bytes",
  },
  {
    what: "that takes one byte too many",
    from: "value.length > BODY_BYTES - length",
    to: "value.length > BODY_BYTES + 1 - length",
    fails: "page: one byte more is FETCH_TOO_LONG, with no body",
  },
  {
    what: "that takes one byte too few",
    from: "value.length > BODY_BYTES - length",
    to: "value.length >= BODY_BYTES - length",
    fails: "page: a body of exactly FETCH_BODY bytes is given whole",
  },
  {
    what: "that puts every piece at the start",
    from: "body.set(value, length);",
    to: "body.set(value);",
    fails: "page: a body is its pieces in order",
  },
  {
    what: "that reads on for a dropped request",
    from: "      if (job !== live) {\n        return;\n      }\n",
    to: "",
    fails: "page: a dropped request's long body is not told",
  },
  {
    what: "that ends the new request with the old one's answer",
    from: "    if (job === live) {\n      finish(0,",
    to: "    {\n      finish(0,",
    fails: "page: a dropped request's answer is not told",
  },
  {
    what: "that ends the new request with the old one's failure",
    from: "      if (job === live) {\n        finish(LOST);\n      }",
    to: "      finish(LOST);",
    fails: "page: a silent server times out",
  },
  {
    what: "that leaves the old request going",
    from: "    drop();\n    ended = null;\n    words()",
    to: "    ended = null;\n    words()",
    fails: "page: a request over another drops the first",
  },
  {
    what: "that tells the old request's end as the new one's",
    from: "    drop();\n    ended = null;\n    words()",
    to: "    drop();\n    words()",
    fails: "page: an answer nobody was told is dropped with its request",
  },
  {
    what: "that keeps the timer",
    from: "      clearTimeout(timer);\n",
    to: "",
    fails: "page: an answered request's timer and connection are let go",
  },
  {
    what: "that keeps the connection",
    from: "      abort.abort();\n",
    to: "",
    fails: "page: an answered request's timer and connection are let go",
  },
  {
    what: "that keeps a finished request live",
    from: "    drop();\n    ended = {",
    to: "    ended = {",
    fails: "page: an answered request's timer and connection are let go",
  },
  {
    what: "with no time limit",
    from: "() => finish(TIMED_OUT)",
    to: "() => {}",
    fails: "page: a silent server is stopped at the time limit",
  },
  {
    what: "that tells an answer at every step",
    from: "        ended = null;\n        if (body",
    to: "        if (body",
    fails: "page: an answer is told once",
  },
  {
    what: "that keeps a view of memory that has moved",
    from: "view === null || view.buffer !== memory.buffer",
    to: "view === null",
    fails: "page: memory may grow while a request is under way",
  },
  {
    what: "that calls the page's fetch as another object's method",
    from: "    const response = await ask(url, {",
    to: "    const response = await { ask }.ask(url, {",
    fails: "page: without options.fetch it is the page's own, called on no object",
  },
  {
    what: "that takes control words before the memory",
    from: "!(ctrlField?.at >= 0)",
    to: "!ctrlField",
    fails: "page: control words it cannot read are refused",
  },
  {
    what: "that takes control words off their alignment",
    from: "ctrlField.at % 4 !== 0 || ",
    to: "",
    fails: "page: control words it cannot read are refused",
  },
  {
    what: "that takes too few control words",
    from: " || !(ctrlField.length >= WORDS)",
    to: "",
    fails: "page: control words it cannot read are refused",
  },
  {
    what: "that takes a layout with a storage missing",
    from: "entry === undefined || entry === null",
    to: "entry === null",
    fails: "page: a layout without FETCH_URL is refused",
  },
  {
    what: "that takes a layout with a storage of null",
    from: "entry === undefined || entry === null",
    to: "entry === undefined",
    fails: "page: a layout without FETCH_URL is refused",
  },
  {
    what: "that takes a storage at half a byte",
    from: "!Number.isInteger(entry.at) || ",
    to: "",
    fails: "page: a FETCH_URL it cannot read is refused",
  },
  {
    what: "that takes a storage before the memory",
    from: "entry.at < 0 || ",
    to: "",
    fails: "page: a FETCH_URL it cannot read is refused",
  },
  {
    what: "that takes a storage of half a byte",
    from: "!Number.isInteger(entry.length) || ",
    to: "",
    fails: "page: a FETCH_URL it cannot read is refused",
  },
  {
    what: "that takes a FETCH_BODY too short for a body",
    from: " || entry.length < least",
    to: "",
    fails: "page: a FETCH_URL it cannot read is refused",
  },
  {
    what: "that takes any base",
    from: 'options.base !== undefined && resolve("", options.base) === null',
    to: "false",
    fails: "page: a base that is no http or https URL is refused",
  },
  {
    what: "that takes a time limit that is no number",
    from: 'typeof timeoutMs !== "number" || ',
    to: "",
    fails: "page: a time limit no timer keeps is refused",
  },
  {
    what: "that takes a negative time limit",
    from: "timeoutMs >= 0 && ",
    to: "",
    fails: "page: a time limit no timer keeps is refused",
  },
  {
    what: "that takes a time limit past a timer's",
    from: " && timeoutMs <= I32_MAX",
    to: "",
    fails: "page: a time limit no timer keeps is refused",
  },
  {
    file: "page-parts.mjs",
    what: "that looks for another storage",
    from: 'key: "FETCH_CTRL"',
    to: 'key: "FETCH_CONTROL"',
    fails: "parts: a module that keeps FETCH_CTRL is asked for, with the page's options",
  },
  {
    file: "page-parts.mjs",
    what: "that hands the part another option",
    from: 'option: "fetch"',
    to: 'option: "request"',
    fails: "parts: a module that keeps FETCH_CTRL is asked for, with the page's options",
  },
  {
    file: "page-parts.mjs",
    what: "that never runs the requests before a step",
    from: "file.attachFetch),\n    beforeStep: (pump) => pump.beforeStep(),\n",
    to: "file.attachFetch),\n",
    fails: "parts: a module that keeps FETCH_CTRL is asked for, with the page's options",
  },
  {
    file: "page-parts.mjs",
    what: "that leaves a request under way when the page stops",
    from: "file.attachFetch),\n    beforeStep: (pump) => pump.beforeStep(),\n    close: (pump) => pump.close(),\n",
    to: "file.attachFetch),\n    beforeStep: (pump) => pump.beforeStep(),\n",
    fails: "parts: closing them stops the request under way, and its timer",
  },
];

/** The file of `runtime/` mutant `index` edits. */
export const fileOf = (index) => MUTANTS[index].file ?? "page-fetch.mjs";

/** `source` with mutant `index` made, in memory alone. */
export const mutated = (source, index) => {
  const { what, from, to } = MUTANTS[index];
  const found = source.split(from).length - 1;
  if (found !== 1) {
    throw new Error(`the text of "${what}" is ${found} times in ${fileOf(index)}, not once`);
  }
  return source.replace(from, () => to);
};
