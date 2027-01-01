// Exercises docs/check-links.mjs on a small repository of its own: every case
// is one line of Markdown (or a few) in one of the files the check reads, and
// the problems the check should print for it. The cases are about URLs written
// without a Markdown link around them, which are links on GitHub all the same,
// and about the length of paragraphs, against a list of long ones of its own.
//
//   node tests/check-links.test.mjs
//
// `npm test` runs it.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const CHECK = path.join("docs", "check-links.mjs")

const GITHUB = "https://github.com/amritk/nish"
const RAW = "https://raw.githubusercontent.com/amritk/nish"
const BLOB = `${GITHUB}/blob/main`

// What the check refuses to start without, and the targets the cases link.
const TREE = {
  "CLAUDE.md": "",
  "AGENTS.md": "",
  "llms.txt": "",
  "bench/README.md": "",
  "contracts/README.md": "",
  "skills/writing-nish/SKILL.md": "",
  ".claude/rules.md": "",
  "docs/kept.md": "# Kept\n",
  "docs/guide/page.md": "",
  "scalar.config.json": JSON.stringify({
    navigation: { routes: { "/page": { type: "page", filepath: "docs/guide/page.md" } } },
  }),
}

const LIST = "scripts/long-paragraphs.txt"

/**
 * Runs the check with `args` over {@link TREE} and `files` (content by path),
 * and gives what it did and what it left as the list of long paragraphs. A
 * file whose content is null is not there.
 */
const run = (files, args = []) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-links-"))
  try {
    for (const [name, content] of Object.entries({ ...TREE, [LIST]: "", ...files })) {
      const file = path.join(dir, name)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      if (content !== null) {
        fs.writeFileSync(file, content)
      }
    }
    // The check takes its own parent directory as the repository, so it runs
    // from a copy, with scripts/ where a relative import would look for it. The
    // list there is the case's own, so `--update` never writes the real one.
    fs.copyFileSync(path.join(root, CHECK), path.join(dir, CHECK))
    for (const name of fs.readdirSync(path.join(root, "scripts"))) {
      if (name !== path.basename(LIST)) {
        fs.symlinkSync(path.join(root, "scripts", name), path.join(dir, "scripts", name))
      }
    }
    const r = spawnSync(process.execPath, [path.join(dir, CHECK), ...args], { cwd: dir, encoding: "utf8" })
    const list = path.join(dir, LIST)
    return { ...r, list: fs.existsSync(list) ? fs.readFileSync(list, "utf8") : "" }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** The problem printed for `url` at line `line` of `at`, when `file` is not there. */
const gone = (url, { at = "docs/note.md", line = 1, file = "docs/gone.md" } = {}) =>
  `${at}:${line}: broken link \`${url}\` (no such file: ${file})`

/** The problem printed for `url`, to a heading docs/kept.md does not have. */
const lost = (url) => `docs/note.md:1: broken anchor \`${url}\` (no heading #lost in docs/kept.md)`

/** The problem printed for `url` at line `line` of the routed page, which should link `link`. */
const leaves = (url, link, line = 1) =>
  `docs/guide/page.md:${line}: \`${url}\` is a page of the docs site, which this GitHub URL leaves for github.com; link ${link} instead`

// [label, the text, the problems, the file the text is in (docs/note.md)].
const cases = [
  ["a bare blob URL", `See ${BLOB}/docs/gone.md for it.`, [gone(`${BLOB}/docs/gone.md`)]],
  ["an angle-bracketed URL", `See <${BLOB}/docs/gone.md>.`, [gone(`${BLOB}/docs/gone.md`)]],
  ["a bare tree URL", `${GITHUB}/tree/main/gone/`, [gone(`${GITHUB}/tree/main/gone/`, { file: "gone" })]],
  ...[`${RAW}/main`, `${RAW}/refs/heads/main`, `${GITHUB}/raw/main`, `${GITHUB}/raw/refs/heads/main`].map(
    (base) => [`a bare raw URL under ${base}`, `${base}/docs/gone.md`, [gone(`${base}/docs/gone.md`)]]
  ),
  ["a URL with a query", `${BLOB}/docs/gone.md?plain=1#L3`, [gone(`${BLOB}/docs/gone.md?plain=1#L3`)]],
  [
    "a URL in an instruction file",
    `${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { at: "CLAUDE.md" })],
    "CLAUDE.md",
  ],
  [
    "a URL in llms.txt",
    `${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { at: "llms.txt" })],
    "llms.txt",
  ],
  [
    "a URL in a routed page",
    `${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { at: "docs/guide/page.md" })],
    "docs/guide/page.md",
  ],
  [
    "a URL after a code span",
    `A \`span\` and \`\`one ' \` ' inside\`\`, then ${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`)],
  ],
  [
    "a URL between an unpaired backtick and one in the next block",
    `- A stray \` here\n- ${BLOB}/docs/gone.md and \` there`,
    [gone(`${BLOB}/docs/gone.md`, { line: 2 })],
  ],
  ["a URL between escaped backticks", `\\\` ${BLOB}/docs/gone.md \\\``, [gone(`${BLOB}/docs/gone.md`)]],
  [
    "a URL between backtick runs of two lengths",
    `- \`\` ${BLOB}/docs/gone.md \`\n- \` ${BLOB}/docs/gone.md \`\``,
    [gone(`${BLOB}/docs/gone.md`), gone(`${BLOB}/docs/gone.md`, { line: 2 })],
  ],
  [
    "a URL after a fence that holds a shorter one",
    `\`\`\`\`md\n\`\`\`\n\`\`\`\`\n${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { line: 4 })],
  ],
  [
    "a URL after a quote that leaves its fence open",
    `> \`\`\`sh\n> curl\n${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { line: 3 })],
  ],
  [
    "a URL after lines that start with a code span of three backticks",
    `\`\`\`a\`\`\` x\n\`\`\`b\`\`\` y\n${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`, { line: 3 })],
  ],
  [
    "a link after lines that start with a code span of three backticks",
    "```a``` x\n```b``` y\n[y](gone.md)",
    [gone("gone.md", { line: 3 })],
  ],
  // Each pair of lines is two blocks, so the backtick in one does not pair with that in the other.
  ...[
    ["a heading", "## Press `"],
    ["a heading in a quote", "> ## Press `"],
    ["a heading in a list", "1. - ## Press `"],
    ["an HTML comment", "<!-- a stray ` -->"],
    ["a reference definition", '[kept]: kept.md "a stray `"'],
    ["a table row", "a | b\n--- | ---\nx ` | y"],
    ["a table row with no pipe", "| a |\n|:-:|\nfirst row\nx `"],
    ["a quoted table row", "> a | b\n> --- | ---\n> x ` | y"],
  ].map(([label, above]) => [
    `a URL between a backtick in ${label} and one in the line under it`,
    `${above}\nSee ${BLOB}/docs/gone.md then \` again`,
    [gone(`${BLOB}/docs/gone.md`, { line: above.split("\n").length + 1 })],
  ]),
  [
    "a routed page's URL to a page of the site, between backticks of two blocks",
    `## Press \`\nSee ${BLOB}/docs/guide/page.md then \` again`,
    [leaves(`${BLOB}/docs/guide/page.md`, "page.md", 2)],
    "docs/guide/page.md",
  ],
  ...["<br>", "<br>- x", "<br>.", "<br>-x", "<br>.x", "<sup>1</sup>", "<b>- x</b>", "[^1]", "[1].", "**", "~~."].map(
    (end) => [`a URL before ${end}`, `${BLOB}/docs/gone.md${end}`, [gone(`${BLOB}/docs/gone.md`)]]
  ),
  ...["<br>", "<br>- x", "<br>-x", "<sup>1</sup>", "<b>- x</b>", "[^1]", "[1]."].map((end) => [
    `a URL to a missing heading before ${end}`,
    `${BLOB}/docs/kept.md#lost${end}`,
    [lost(`${BLOB}/docs/kept.md#lost`)],
  ]),
  [
    "a routed page's URL to a page of the site, before tags",
    `# Page\n${BLOB}/docs/guide/page.md<br>- x\n${BLOB}/docs/guide/page.md#page<br>`,
    [
      leaves(`${BLOB}/docs/guide/page.md`, "page.md", 2),
      leaves(`${BLOB}/docs/guide/page.md#page`, "page.md#page", 3),
    ],
    "docs/guide/page.md",
  ],
  [
    "a missing file with a template in its fragment",
    `${BLOB}/docs/gone.md#kept-{n}`,
    [gone(`${BLOB}/docs/gone.md`)],
  ],
  [
    "a bracketed link, once",
    `[gone](${BLOB}/docs/gone.md) and\n[\`gone\`]: ${BLOB}/docs/gone.md`,
    [gone(`${BLOB}/docs/gone.md`), gone(`${BLOB}/docs/gone.md`, { line: 2 })],
  ],
  [
    "a bare URL to a missing heading",
    `${BLOB}/docs/kept.md#lost`,
    [lost(`${BLOB}/docs/kept.md#lost`)],
  ],

  ["a bare URL to a file", `See ${BLOB}/docs/kept.md, or ${BLOB}/docs/kept.md#kept.`, []],
  ["an angle-bracketed URL to a file", `<${BLOB}/docs/kept.md>`, []],
  ["a bare URL to a directory", `(${GITHUB}/tree/main/docs/)`, []],
  ["a URL to a file with a query", `${BLOB}/docs/kept.md?plain=1#L1`, []],
  [
    "a routed page's URL to the source of another",
    `${BLOB}/docs/guide/page.md?plain=1`,
    [],
    "docs/guide/page.md",
  ],
  [
    "a bare URL from a routed page to a page of the site, once",
    `See ${BLOB}/docs/guide/page.md.`,
    [leaves(`${BLOB}/docs/guide/page.md`, "page.md")],
    "docs/guide/page.md",
  ],
  ["emphasis and quotes around a URL", `**${BLOB}/docs/kept.md** <a href="${BLOB}/docs/kept.md">it</a>`, []],
  ["a link's text", `[${BLOB}/docs/kept.md][kept]\n\n[kept]: kept.md`, []],
  ["a table cell and a link in brackets", `|${BLOB}/docs/kept.md|[${BLOB}/docs/kept.md]|`, []],
  ["a code span", `Links as \`${BLOB}/docs/gone.md\`.`, []],
  ["a code span holding a backtick", `Links as \`\`a \` ${BLOB}/docs/gone.md\`\`.`, []],
  ["a code span over two lines", `Links as \`curl\n${BLOB}/docs/gone.md\`.`, []],
  ["a fence", `\`\`\`sh\ncurl ${BLOB}/docs/gone.md\n\`\`\``, []],
  ["a code span over an indented line", `- Links as \`curl\n  ${BLOB}/docs/gone.md\`.`, []],
  ...[
    ["a table and a blank line", "a | b\n--- | ---\nx | y\n\n"],
    ["a rule", "---\n"],
    ["a word that starts with #", "#3768 and "],
  ].map(([label, above]) => [
    `a code span over two lines after ${label}`,
    `${above}\`curl\n${BLOB}/docs/gone.md\``,
    [],
  ]),
  ["a fence in a file with CRLF line ends", `\`\`\`sh\r\n${BLOB}/docs/gone.md\r\n\`\`\`\r\n`, []],
  ["a fence in a quote", `> \`\`\`sh\n> curl ${BLOB}/docs/gone.md\n> \`\`\``, []],
  ["a quoted fence line inside a fence", `\`\`\`md\n> \`\`\`\n${BLOB}/docs/gone.md\n\`\`\``, []],
  ["a fence inside a longer one", `\`\`\`\`md\n\`\`\`\n${BLOB}/docs/gone.md\n\`\`\`\n\`\`\`\``, []],
  ["a tilde fence with a backtick after it", `~~~ \`sh\n${BLOB}/docs/gone.md\n~~~`, []],
  ["a fence with an opening fence inside", `~~~\n~~~ts\n${BLOB}/docs/gone.md\n~~~`, []],
  ["a URL pinned to a commit", `${GITHUB}/blob/87923f3d1/docs/gone.md ${RAW}/87923f3d1/docs/gone.md`, []],
  ["a placeholder", `${BLOB}/<path>`, []],
  ["templates", `${BLOB}/docs/gone-{name}.md ${BLOB}/docs/gone-$NAME.md ${BLOB}/docs/gone_(x).md`, []],
  ["templates inside a name", `${BLOB}/docs/wp<N>-design.md ${BLOB}/docs/wp[N].md`, []],
  [
    "templates in a fragment",
    ["kept-{n}", "kept-<n>", "<heading name>", "wp<N>-design", "wp[N]-design"]
      .map((fragment) => `${BLOB}/docs/kept.md#${fragment}`)
      .join("\n"),
    [],
  ],
  [
    "names in other characters",
    ["gon*.md", "caf\u00e9.md", "cafe\u0301.md", "gone~x"].map((name) => `${BLOB}/docs/${name}`).join("\n"),
    [],
  ],
  ["a percent sign", `${BLOB}/docs/gone%.md`, []],
  [
    "punctuation around a URL",
    ["—and", "…", "”", "。", "}", "&nbsp;", "_", "~~", ", and", "'s"].map((end) => `${BLOB}/docs/kept.md${end}`).join("\n"),
    [],
  ],
  ["another repository's URL", "https://github.com/amritk/ai/blob/main/docs/gone.md", []],
]

const PAGE = "docs/guide/page.md"

/** `count` words on lines of ten, each line after the first opening with `indent`. */
const words = (count, indent = "") =>
  Array.from({ length: count }, (_, i) => (i > 0 && i % 10 === 0 ? `\n${indent}word` : "word"))
    .join(" ")
    .replaceAll(" \n", "\n")

/** The problem printed for a block of `count` words at `line` of `at`; `known` is what it says of the list. */
const long = (count, { at = PAGE, line = 1, kind = "paragraph", known = "" } = {}) =>
  `${at}:${line}: a ${kind} of ${count} words, over the limit of 120; split it${known}`

/** What a problem says of a file that holds `held` long blocks where the list allows `allowed`. */
const over = (held, allowed) => ` (${held} such in this file, and ${LIST} allows ${allowed})`

const item = (count, line = 1) => long(count, { line, kind: "list item" })
const two = `${words(121)}\n\n${words(122)}`
const twoOverOne = [long(121, { known: over(2, 1) }), long(122, { line: 15, known: over(2, 1) })]

/** The notice for `file`, down to `to` long blocks where the list allows `from`; `then` is what it says of the list. */
const down = (file, from, to, then = "run `node docs/check-links.mjs --update` to lower it") =>
  `${LIST}: ${file} is down from ${from} to ${to} long paragraphs: ${then}`

// [label, the files, the problems, { args, notices, list }]: `notices` are the
// lines before the `ok` one, and `list` what the run leaves, when it is not what it was given.
const lengthCases = [
  ["a paragraph of 121 words", { [PAGE]: `# Page\n\n${words(121)}` }, [long(121, { line: 3 })]],
  ["a paragraph of 120 words", { [PAGE]: `# Page\n\n${words(120)}` }, []],
  ["a list item of 121 words", { [PAGE]: `- ${words(121, "  ")}` }, [item(121)]],
  ["a list item of 120 words", { [PAGE]: `- ${words(120, "  ")}` }, []],
  ["a numbered item of 121 words", { [PAGE]: `1. ${words(121, "   ")}` }, [item(121)]],
  ["an item whose lines are not indented", { [PAGE]: `- ${words(121)}` }, [item(121)]],
  ["an item of two paragraphs", { [PAGE]: `- ${words(60, "  ")}\n\n  ${words(61, "  ")}` }, [item(121)]],
  ["an item and one nested in it", { [PAGE]: `- ${words(120, "  ")}\n  - ${words(120, "    ")}` }, []],
  [
    "a long item nested in a short one",
    { [PAGE]: `- word\n  - ${words(121, "    ")}\n\n  word` },
    [item(121, 2)],
  ],
  [
    "an item that goes on after one nested in it",
    { [PAGE]: `- ${words(60, "  ")}\n  - word\n\n  ${words(61, "  ")}` },
    [item(121)],
  ],
  ["two items of a list", { [PAGE]: `- ${words(100, "  ")}\n- ${words(100, "  ")}` }, []],
  ["a paragraph after a list", { [PAGE]: `- word\n\n${words(121)}` }, [long(121, { line: 3 })]],
  ["a paragraph with a line that opens with a year", { [PAGE]: `${words(100)}\n2026. ${words(20)}` }, [long(121)]],
  ["a quoted paragraph", { [PAGE]: `> ${words(121, "> ")}` }, [long(121)]],
  ["a quoted list item", { [PAGE]: `> - ${words(121, ">   ")}` }, [item(121)]],
  ["a paragraph after a quote", { [PAGE]: `> word\n\n${words(121)}` }, [long(121, { line: 3 })]],
  ["an item whose first line is empty", { [PAGE]: `-\n  ${words(121, "  ")}` }, [item(121)]],
  ["a paragraph with CRLF line ends", { [PAGE]: words(121).replaceAll("\n", "\r\n") }, [long(121)]],
  ...["<https://example.com/a>", "<name>", "<abbr>"].map((line) => [
    `a paragraph with a line that is only ${line}`,
    { [PAGE]: `${words(61)}\n${line}\n${words(61)}` },
    [long(123)],
  ]),
  ...[
    ["a fence", `\`\`\`\n${words(121)}\n\`\`\``],
    ["a fence in an item", `- word\n\n  \`\`\`\n  ${words(121, "  ")}\n\n  - x\n  \`\`\``],
    ["an indented block of code", `word\n\n    ${words(121, "    ")}`],
    ["a table", `a | b\n--- | ---\n${words(121)} | x`],
    ["a comment", `<!--\n${words(61)}\n\n${words(121)}\n-->`],
    ["a block of HTML", `<div>\n${words(121)}\n</div>`],
    ["two paragraphs around a heading", `${words(100)}\n## Head\n${words(100)}`],
    ["two paragraphs around a rule", `${words(100)}\n* * *\n${words(100)}`],
    ["two paragraphs around a rule with CRLF line ends", `${words(100)}\n***\n${words(100)}`.replaceAll("\n", "\r\n")],
    ["a paragraph in a block of the docs site", `<scalar-callout type="info">\n${words(120)}\n</scalar-callout>`],
    ...["<hr>", "<h2>Head</h2>", "<blockquote>", "<pre>", "</li>"].map((tag) => [
      `two paragraphs around ${tag}`,
      `${words(100)}\n${tag}\n${words(100)}`,
    ]),
    ["two paragraphs around an anchor", `${words(100)}\n<a id="here"></a>\n${words(100)}`],
  ].map(([label, text]) => [label, { [PAGE]: text }, []]),
  ...[
    "docs/reference/diagnostics/a.md",
    "docs/security/a.md",
    "docs/LANGUAGE.md",
    "docs/INSTALL.md",
    "docs/RUN_UNDER_NODE.md",
    "docs/BENCHMARKS.md",
    "std/README.md",
    "bench/README.md",
    "bench/crypto/aead/README.md",
  ].map((at) => [`a long paragraph in ${at}`, { [at]: words(121) }, [long(121, { at })]]),
  ...["docs/wp1-note.md", "README.md", "bench/NOTES.md"].map((at) => [
    `a long paragraph in ${at}, which is not bound`,
    { [at]: words(121) },
    [],
  ]),

  ["a listed file at its count", { [PAGE]: two, [LIST]: `# why\n${PAGE} 2\n` }, []],
  [
    "a listed file over its count",
    { [PAGE]: two, [LIST]: `${PAGE} 1\n` },
    twoOverOne,
  ],
  [
    "a listed file under its count",
    { [PAGE]: two, [LIST]: `${PAGE} 3\n` },
    [],
    { notices: [down(PAGE, 3, 2)] },
  ],
  [
    "a listed file that is gone",
    { [LIST]: "docs/guide/gone.md 3\n" },
    [],
    {
      notices: [
        down("docs/guide/gone.md", 3, 0),
      ],
    },
  ],
  [
    "lines of the list that are not a file and a count, and a second for a file",
    { [PAGE]: two, [LIST]: `${PAGE} 2\n${PAGE}\n${PAGE} 0\n${PAGE} 9\n` },
    [
      `${LIST}:2: not \`<file> <count>\`: ${PAGE}`,
      `${LIST}:3: not \`<file> <count>\`: ${PAGE} 0`,
      `${LIST}:4: a second line for a file: ${PAGE} 9`,
    ],
  ],
  [
    "--update with counts to lower and to drop",
    { [PAGE]: two, [LIST]: `# why\ndocs/guide/gone.md 3\n${PAGE} 3\n` },
    [],
    {
      args: ["--update"],
      notices: [
        down("docs/guide/gone.md", 3, 0, "lowered"),
        down(PAGE, 3, 2, "lowered"),
      ],
      list: `# why\n${PAGE} 2\n`,
    },
  ],
  [
    "--update with a count to raise",
    { [PAGE]: two, [LIST]: `${PAGE} 1\n` },
    twoOverOne,
    { args: ["--update"] },
  ],
  // In these two another count comes down, so that the list is rewritten.
  [
    "--update with a count to raise and one to drop",
    { [PAGE]: two, [LIST]: `${PAGE} 1\ndocs/guide/gone.md 3\n` },
    twoOverOne,
    {
      args: ["--update"],
      notices: [down("docs/guide/gone.md", 3, 0, "lowered")],
      list: `${PAGE} 1\n`,
    },
  ],
  [
    "--update with a file to add and a count to drop",
    { [PAGE]: words(121), [LIST]: "# why\ndocs/guide/gone.md 3\n" },
    [long(121)],
    {
      args: ["--update"],
      notices: [down("docs/guide/gone.md", 3, 0, "lowered")],
      list: "# why\n",
    },
  ],
  ["a list with CRLF line ends", { [PAGE]: two, [LIST]: `# why\r\n${PAGE} 2\r\n` }, []],
  [
    "no list, with a broken link to report as well",
    { [LIST]: null, "docs/note.md": `${BLOB}/docs/gone.md` },
    [gone(`${BLOB}/docs/gone.md`), `${LIST}: no such file`],
  ],
  [
    "--update of a list with a line it cannot read",
    { [LIST]: `${PAGE} 3\nnonsense\n` },
    [`${LIST}:2: not \`<file> <count>\`: nonsense`],
    {
      args: ["--update"],
      notices: [down(PAGE, 3, 0)],
    },
  ],
]

let failed = 0
/** Reports one case: whether `r` printed the `wanted` problems, exited to match, and `also` holds. */
const judge = (label, r, wanted, also = true) => {
  // The problems come one to a line, then a blank line and the count.
  const problems = r.stderr.split("\n\n")[0].split("\n").filter(Boolean)
  const ok = also && r.status === (wanted.length > 0 ? 1 : 0) && problems.join("\n") === wanted.join("\n")
  if (!ok) {
    failed++
  }
  console.log(`${ok ? "pass" : "FAIL"}  ${wanted.length > 0 ? "REPORT" : "ALLOW "}  ${label}`)
  if (!ok) {
    const got = `${r.stdout}${r.stderr}list:\n${r.list}`
    console.log(`exit ${r.status}, wanted:\n${wanted.join("\n")}\ngot:\n${got}`.replace(/^/gm, "        "))
  }
}

for (const [label, text, wanted, at = "docs/note.md"] of cases) {
  judge(label, run({ [at]: text }), wanted)
}
for (const [label, files, wanted, { args, notices = [], list = files[LIST] ?? "" } = {}] of lengthCases) {
  const r = run(files, args)
  const noted = r.stdout.split("\n").filter((line) => line !== "" && !line.startsWith("ok: "))
  judge(label, r, wanted, noted.join("\n") === notices.join("\n") && r.list === list)
}

const unknown = run({}, ["--updat"])
const refused = unknown.status === 2 && unknown.stderr.includes("unknown argument --updat;")
if (!refused) {
  failed++
}
console.log(`${refused ? "pass" : "FAIL"}  REFUSE  an unknown argument`)

const total = cases.length + lengthCases.length + 1
console.log(failed === 0 ? `\nall ${total} cases pass` : `\n${failed} case(s) failed`)
process.exit(failed === 0 ? 0 : 1)
