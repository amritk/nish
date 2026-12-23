// Exercises docs/check-links.mjs on a small repository of its own: every case
// is one line of Markdown (or a few) in one of the files the check reads, and
// the problems the check should print for it. The cases are about URLs written
// without a Markdown link around them, which are links on GitHub all the same.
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

/** Runs the check over {@link TREE} with `text` as its file `at`. */
const run = (at, text) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-links-"))
  try {
    for (const [name, content] of Object.entries({ ...TREE, [at]: text })) {
      const file = path.join(dir, name)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, content)
    }
    // The check takes its own parent directory as the repository, so it runs
    // from a copy, with scripts/ where a relative import would look for it.
    fs.copyFileSync(path.join(root, CHECK), path.join(dir, CHECK))
    fs.symlinkSync(path.join(root, "scripts"), path.join(dir, "scripts"))
    return spawnSync(process.execPath, [path.join(dir, CHECK)], { cwd: dir, encoding: "utf8" })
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

let failed = 0
for (const [label, text, wanted, at = "docs/note.md"] of cases) {
  const r = run(at, text)
  // The problems come one to a line, then a blank line and the count.
  const problems = r.stderr.split("\n\n")[0].split("\n").filter(Boolean)
  const ok = r.status === (wanted.length > 0 ? 1 : 0) && problems.join("\n") === wanted.join("\n")
  if (!ok) {
    failed++
  }
  console.log(`${ok ? "pass" : "FAIL"}  ${wanted.length > 0 ? "REPORT" : "ALLOW "}  ${label}`)
  if (!ok) {
    console.log(`exit ${r.status}, wanted:\n${wanted.join("\n")}\ngot:\n${r.stdout}${r.stderr}`.replace(/^/gm, "        "))
  }
}

console.log(failed === 0 ? `\nall ${cases.length} cases pass` : `\n${failed} case(s) failed`)
process.exit(failed === 0 ? 0 : 1)
