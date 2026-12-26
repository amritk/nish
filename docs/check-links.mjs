#!/usr/bin/env node
// Check every relative Markdown link (and heading anchor) in the repository's
// docs, and the length of the paragraphs in those written for readers.
//
//   node docs/check-links.mjs            exit 1 and list every problem
//   node docs/check-links.mjs --update   the same, and lower the counts of
//                                        scripts/long-paragraphs.txt that can
//                                        come down; it never raises or adds one
//
// Scans README.md, CHANGELOG.md, std/README.md, src/README.md, the instruction
// files (CLAUDE.md, AGENTS.md, llms.txt, .claude/*.md, bench/README.md,
// contracts/README.md, skills/writing-nish/SKILL.md), and docs/**/*.md. For each `[text](target)` or
// `[ref]: target` outside a fenced code block: http(s)/mailto targets are
// skipped; a relative path must exist; a `#fragment` must match a heading of
// the target file (GitHub slug rules: lower-case, punctuation deleted, each
// remaining space to one `-`, duplicates suffixed `-1`, `-2`, ... -- see
// headingSlugs below, which is written to agree with github-slugger rather than
// to approximate it). A bare `#fragment` refers to the current file. Absolute
// paths and directories are allowed as targets.
//
// A raw URL at `main` (raw.githubusercontent.com, with or without
// `refs/heads/`, or github.com/.../raw/main/) is read as the blob link.
//
// A link to this repository on github.com at `main`
// (`https://github.com/amritk/nish/blob/main/<path>`, or `tree/main/` for a
// directory) is checked as the relative link to `<path>` would be: the file
// must exist here and its `#fragment` must name a heading. So is one written
// with no Markdown link around it, bare or in angle brackets, because GitHub
// links that too; inside a code span it is an example and is left alone. A URL
// pinned to a commit is not checked: it names a file as it was then.
//
// The pages scalar.config.json routes are published as a site, which serves
// those pages and hands any other file a page links to back as a download. So
// a routed page links another routed page relatively (the site resolves it to
// that page) and any other file of the repository by its GitHub URL, and a
// relative link from a routed page to a file that is not one is reported, as
// is a GitHub URL, bracketed or bare, from a routed page to a file the site
// has a page for: a routed file, or docs/LANGUAGE.md, which the site has as
// the per-section pages scripts/gen-reference.mjs cuts it into.
//
// It also reads scalar.config.json, the navigation of the user guide's site:
// every route's `filepath` must be an existing .md file, and every page under
// docs/guide/ must be reached by some route, so a page cannot be written and
// then never published.
//
// In the pages `boundToLength` lists, a paragraph or a list item over 120 words
// fails (scripts/long-paragraphs.mjs counts them), unless the file holds no
// more of them than its line in scripts/long-paragraphs.txt allows. The paths
// are here and not in that module, which a test runs on a tree of its own.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { pageOpenedBy } from "../scripts/language-pages.mjs"
import { checkLongParagraphs } from "../scripts/long-paragraphs.mjs"

const args = process.argv.slice(2)
const unknown = args.find((arg) => arg !== "--update")
if (unknown !== undefined) {
  console.error(`check-links: unknown argument ${unknown}; the one flag is --update`)
  process.exit(2)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

const listMarkdown = (dir) => {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) {
        continue
      }
      out.push(...listMarkdown(full))
    } else if (entry.name.endsWith(".md")) {
      out.push(full)
    }
  }
  return out
}

// The instruction files an agent follows are read too, so a rename cannot leave
// their pointers broken; llms.txt is plain text with Markdown links.
const instructionFiles = [
  "CLAUDE.md",
  "AGENTS.md",
  "llms.txt",
  "bench/README.md",
  "contracts/README.md",
  "skills/writing-nish/SKILL.md",
  ...fs
    .readdirSync(path.join(root, ".claude"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => `.claude/${f}`),
]

const missing = instructionFiles.filter((f) => !fs.existsSync(path.join(root, f)))
if (missing.length > 0) {
  console.error(`instruction file(s) missing, so their links cannot be checked: ${missing.join(", ")}`)
  process.exit(1)
}

const files = ["README.md", "CHANGELOG.md", "std/README.md", "src/README.md", ...instructionFiles]
  .map((f) => path.join(root, f))
  .filter((f) => fs.existsSync(f))
  .concat(listMarkdown(path.join(root, "docs")))

/**
 * Lines of a file with fenced code blocks blanked out (links inside them are
 * not links). A fence closes at a bare run of its own character at least as
 * long, so one inside a longer fence is text. One in a block quote ends with
 * the quote, closed or not. A backtick later on the line of a backtick run
 * makes that run a code span, not a fence.
 */
const proseLines = (text) => {
  let open = null
  return text.split(/\r?\n/).map((line) => {
    const [, quote, run, info] = /^\s*((?:>\s*)*)(`{3,}(?=[^`]*$)|~{3,})(.*)$/.exec(line) ?? []
    if (open?.quote && !/^\s*>/.test(line)) {
      open = null
    }
    if (open === null) {
      if (run === undefined) {
        return line
      }
      open = { quote, run }
      return ""
    }
    if (run?.startsWith(open.run) && info.trim() === "" && !quote === !open.quote) {
      open = null
    }
    return ""
  })
}

// GitHub slugs a heading with `github-slugger`, which is three steps and no
// more: lower-case it, DELETE every character that is not a letter, a number, a
// mark, `_` or `-`, then turn each remaining space into one `-`. The deletion
// and the substitution are separate passes, so a character that vanishes
// between two spaces leaves both spaces behind and the slug keeps a hyphen for
// each: `G5 — Distribution` is `g5--distribution`, with two.
//
// This checker used to collapse whitespace runs instead (`.replace(/\s+/g,
// "-")`), which is the same answer for every heading whose words are separated
// by one space and a different one for every heading containing an em dash, a
// slash or any other deleted character with a space on both sides. Every anchor
// of that shape passed here and landed nowhere on github.com -- a link gate
// that is green while the links are broken, which is worth more attention than
// the five links it was hiding. It also dropped `_`, which GitHub keeps.
//
// The character class below is `[^\p{L}\p{N}\p{M}\p{Pc}\- ]`, which agrees with
// github-slugger 2.0.0 on all 886 headings in this repository. It is not
// character-for-character that package's 8 KB generated table: the table is
// generated against the Unicode version of the day and deletes code points
// unassigned back then that are letters now, which is a difference in scripts
// no heading here is written in.
/** Each heading of a Markdown file, in order: its level and its GitHub-style slug. */
const githubHeadings = (text) => {
  const seen = new Map()
  const out = []
  for (const line of proseLines(text)) {
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
    if (!m) {
      continue
    }
    let slug = m[2]
      .replace(/`([^`]*)`/g, "$1") // inline code keeps its text
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\p{Pc}\- ]/gu, "") // deleted, not replaced
      .replace(/ /g, "-") // one hyphen per space, runs included
    const n = seen.get(slug) ?? 0
    seen.set(slug, n + 1)
    if (n > 0) {
      slug = `${slug}-${n}`
    }
    out.push({ level: m[1].length, slug })
  }
  return out
}

/** GitHub-style heading slugs for a Markdown file. */
const headingSlugs = (text) => new Set(githubHeadings(text).map((h) => h.slug))

// The docs site (Scalar) slugs a heading its own way, which is not GitHub's:
// it deletes `_` and every character but a letter, a number, a mark, `-`, `.`
// and a space, turns each space into `-`, then collapses each run of `-` to
// one and trims `-` from both ends, so `` `--fix` `` is `fix` there and
// `--fix` on GitHub, and "4. Exit codes" keeps its dot. Only headings of levels
// 1 to 4 get an ID at all. This agrees with the site's preview on all 1,230
// such headings of its 90 pages. A link that has to land on both sites names a
// heading whose two slugs agree, or an `<a id="...">` written above it.
/** The docs site's heading IDs for a Markdown file. */
const scalarHeadingSlugs = (text) => {
  const seen = new Map()
  const slugs = new Set()
  for (const line of proseLines(text)) {
    const m = /^#{1,4}\s+(.*?)\s*#*\s*$/.exec(line)
    if (!m) {
      continue
    }
    let slug = m[1]
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\-. ]/gu, "")
      .replace(/ /g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
    const n = seen.get(slug) ?? 0
    seen.set(slug, n + 1)
    if (n > 0) {
      slug = `${slug}-${n}`
    }
    slugs.add(slug)
  }
  return slugs
}

/** The IDs a file's own HTML gives (`<a id="...">`), which hold on both sites. */
const htmlIds = (text) =>
  new Set(proseLines(text).flatMap((line) => [...line.matchAll(/<a\s+id="([^"]+)"/g)].map((m) => m[1])))

const slugCache = new Map()
const slugsOf = (file) => {
  if (!slugCache.has(file)) {
    const text = fs.readFileSync(file, "utf8")
    const ids = htmlIds(text)
    slugCache.set(file, {
      github: new Set([...headingSlugs(text), ...ids]),
      site: new Set([...scalarHeadingSlugs(text), ...ids]),
    })
  }
  return slugCache.get(file)
}

// Inline links `[text](target)` (target up to the first unbalanced `)`) and reference definitions `[ref]: target`.
const INLINE = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g
const REFDEF = /^\s*\[[^\]]+\]:\s*(\S+)/

// This repository's files on github.com, at main. A query (`?plain=1#L3`) shows the
// source, where a fragment is a line and not a heading, so the fragment is dropped.
const REPO_URL = /^https:\/\/github\.com\/amritk\/nish\/(?:blob|tree)\/main\/([^#?]*)(?:\?.*|(#.*))?$/
// llms.txt links the same files by their raw URL, which is checked as the github.com one.
const RAW_URL =
  /^https:\/\/(?:raw\.githubusercontent\.com\/amritk\/nish\/(?:refs\/heads\/)?|github\.com\/amritk\/nish\/raw\/(?:refs\/heads\/)?)main\//
// One in running prose. Its path is the characters this repository's file names use, less
// a trailing `.` or `_`, so the punctuation or markup around a URL is not read as part of it. A path
// that goes on as a name (`docs/{name}.md`, `docs/wp<N>.md`, `100%`, `docs/*.md`, `docs/café.md`)
// is not judged. A fragment that goes on as a template (`#wp-{n}`, `#wp-<n>`, `#wp<N>-design`) is
// dropped and the path is judged alone. A `<br>` is markup in both, and so is any other tag or a
// footnote mark that no name continues.
const BARE_REPO_URL =
  /https:\/\/(?:github\.com\/amritk\/nish\/(?:blob|tree|raw(?:\/refs\/heads)?)|raw\.githubusercontent\.com\/amritk\/nish(?:\/refs\/heads)?)\/main\/[\w./@+-]*[A-Za-z0-9/@+-](?![._]*(?:[\p{L}\p{N}\p{M}/@+{$(%-]|[*~]+\.?\w|(?!<br>)[<[]\w+[>\]][.-]\w))(?:\?[\w=&-]*)?(?:#[\p{L}\p{N}_-]*(?![\p{L}\p{N}_{$%-]|(?!<br>)(?:(?<=[#_-])[<[]|[<[]\w+[>\]][.-]\w)))?/gu

// A code span: a run of backticks up to the next run of the same length.
const CODE_SPAN = /(?<![`\\])(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g
// A line the next one never continues: a heading, in a quote or a list item or not, the end
// of an HTML comment, or a reference definition.
const ONE_LINE_BLOCK = /^[ \t]*(?:(?:>|[-*+]|\d+[.)])[ \t]*)*#{1,6}(?:[ \t]|$)|-->[ \t]*$|^\s*\[[^\]]+\]:/
// The row under a table's header. Every line from there to a blank one is a row of its own,
// with or without a pipe.
const TABLE_DELIMITER = /^(?=.*[|:])[\s>|:-]+$/
/**
 * Prose lines with their code spans blanked out, brackets around a span left
 * standing. A span crosses a line end only inside one block, so that a stray
 * backtick does not hide the URLs of the next: onto a line that starts with a
 * letter, which cannot open a list, a quote or a table, and not from a line
 * that is a block by itself.
 */
const withoutCodeSpans = (lines) => {
  const blocks = []
  let inTable = false
  let ended = true
  for (const line of lines) {
    if (ended || !/^[ \t]*[A-Za-z]/.test(line)) {
      blocks.push([line])
    } else {
      blocks.at(-1).push(line)
    }
    inTable = line.trim() !== "" && (inTable || TABLE_DELIMITER.test(line))
    ended = inTable || ONE_LINE_BLOCK.test(line)
  }
  return blocks.flatMap((block) =>
    block
      .join("\n")
      .replace(CODE_SPAN, (span) => span.replace(/[^\n]/g, " "))
      .split("\n")
  )
}

// The site's pages, by absolute path, from scalar.config.json's routes.
const scalarConfig = path.join(root, "scalar.config.json")
const routes = JSON.parse(fs.readFileSync(scalarConfig, "utf8")).navigation.routes
const routedPages = new Set()
const collectPages = (entries) => {
  for (const entry of Object.values(entries)) {
    if (entry.filepath !== undefined) {
      routedPages.add(path.join(root, entry.filepath))
    }
    if (entry.children !== undefined) {
      collectPages(entry.children)
    }
  }
}
collectPages(routes)

// docs/LANGUAGE.md is not routed, but scripts/gen-reference.mjs publishes it
// cut into pages by scripts/language-pages.mjs, keeping every heading's anchor,
// so a routed page links a section of the spec there. Each GitHub heading slug
// of the spec, to the page holding it and whether it is that page's title.
const languageFile = "docs/LANGUAGE.md"
let languageHome = null
const languageHeading = (fragment) => {
  if (languageHome === null) {
    languageHome = new Map()
    let section = null
    let page = "docs/reference/language.md"
    for (const { level, slug } of githubHeadings(fs.readFileSync(path.join(root, languageFile), "utf8"))) {
      const opened = pageOpenedBy(level, slug, section)
      section = level === 2 ? slug : section
      page = opened ?? page
      languageHome.set(slug, { page, title: opened !== null })
    }
  }
  return languageHome.get(fragment.toLowerCase())
}

/**
 * The site page a link to the repository file `rel` (and `fragment`) names,
 * as a repository path with its fragment: `rel` itself when it is routed, the
 * spec's generated section page for docs/LANGUAGE.md; null when the site has
 * no page for it.
 */
const sitePageOf = (rel, fragment) => {
  if (rel === languageFile) {
    if (fragment === undefined || fragment === "") {
      return "docs/reference/language.md"
    }
    const heading = languageHeading(fragment)
    if (heading === undefined || !routedPages.has(path.join(root, heading.page))) {
      return null
    }
    return heading.title ? heading.page : `${heading.page}#${fragment}`
  }
  if (!routedPages.has(path.join(root, rel))) {
    return null
  }
  return fragment === undefined ? rel : `${rel}#${fragment}`
}

const problems = []
let checked = 0
for (const file of files) {
  const text = fs.readFileSync(file, "utf8")
  const lines = proseLines(text)
  const plainLines = withoutCodeSpans(lines)
  lines.forEach((line, index) => {
    const targets = []
    for (const m of line.matchAll(INLINE)) {
      targets.push(m[1])
    }
    const ref = REFDEF.exec(line)
    if (ref) {
      targets.push(ref[1])
    }
    const bare = plainLines[index].replace(INLINE, "").replace(REFDEF, "").match(BARE_REPO_URL)
    targets.push(...(bare ?? []))
    const where = `${path.relative(root, file)}:${index + 1}`
    // A routed page names another page of the site relatively, bracketed or
    // bare: a GitHub URL to it takes the reader off the site. One with a query
    // is for the source, which the site does not show.
    if (routedPages.has(file)) {
      for (const target of targets) {
        const repo = REPO_URL.exec(
          target.replace(/^<|>$/g, "").replace(RAW_URL, "https://github.com/amritk/nish/blob/main/")
        )
        const page =
          repo === null || target.includes("?")
            ? null
            : sitePageOf(decodeURIComponent(repo[1]).replace(/\/$/, ""), repo[2]?.slice(1))
        if (page !== null) {
          const [pagePath, hash] = page.split("#")
          const rel = path.relative(path.dirname(file), path.join(root, pagePath)).split(path.sep).join("/")
          problems.push(
            `${where}: \`${target}\` is a page of the docs site, which this GitHub URL leaves for github.com; link ${rel}${hash === undefined ? "" : `#${hash}`} instead`
          )
        }
      }
    }
    for (let target of targets) {
      // Reports print the target as written, so a search for it finds the line.
      const written = target
      target = target.replace(/^<|>$/g, "").replace(RAW_URL, "https://github.com/amritk/nish/blob/main/")
      const repo = REPO_URL.exec(target)
      if (repo === null && /^(https?:|mailto:|tel:)/i.test(target)) {
        continue
      }
      checked++
      const [pathPart, fragment] = repo === null ? target.split("#") : [repo[1], repo[2]?.slice(1)]
      let resolved = file
      if (pathPart) {
        resolved =
          repo === null
            ? path.resolve(path.dirname(file), decodeURIComponent(pathPart))
            : path.join(root, decodeURIComponent(pathPart))
        if (repo === null && routedPages.has(file) && !routedPages.has(resolved) && fs.existsSync(resolved)) {
          const rel = path.relative(root, resolved).split(path.sep).join("/")
          const kind = fs.statSync(resolved).isDirectory() ? "tree" : "blob"
          problems.push(
            `${where}: \`${target}\` is not a page of the docs site (scalar.config.json), which would serve it as a download; link https://github.com/amritk/nish/${kind}/main/${rel}${fragment !== undefined ? `#${fragment}` : ""} instead, or give it a route`
          )
          continue
        }
        if (!fs.existsSync(resolved)) {
          problems.push(
            `${where}: broken link \`${written}\` (no such file: ${path.relative(root, resolved)})`
          )
          continue
        }
      }
      if (fragment !== undefined && fragment !== "") {
        if (!resolved.endsWith(".md") || fs.statSync(resolved).isDirectory()) {
          continue
        }
        if (!slugsOf(resolved).github.has(fragment.toLowerCase())) {
          problems.push(
            `${where}: broken anchor \`${written}\` (no heading #${fragment} in ${path.relative(root, resolved)})`
          )
        } else if (
          repo === null &&
          routedPages.has(file) &&
          routedPages.has(resolved) &&
          !slugsOf(resolved).site.has(fragment.toLowerCase())
        ) {
          problems.push(
            `${where}: anchor \`${target}\` lands on GitHub but not on the docs site, which spells that heading's ID differently (or gives a heading below level 4 none); write <a id="${fragment}"></a> on its own line above the heading in ${path.relative(root, resolved)}`
          )
        }
      }
    }
  })
}

// The guide's navigation. A route to anything but an existing .md file (a typo,
// a directory) is a dead page on the site, and a guide page no route names is
// one nobody can reach from it.
const walkRoutes = (entries, prefix) => {
  for (const [route, entry] of Object.entries(entries)) {
    // A page must name its file; a group or a link legitimately has none.
    if (entry.type === "page" || entry.filepath !== undefined) {
      const file = path.join(root, entry.filepath ?? "")
      if (!(file.endsWith(".md") && fs.existsSync(file) && fs.statSync(file).isFile())) {
        problems.push(
          `scalar.config.json: route \`${prefix}${route}\` names no Markdown page: ${entry.filepath ?? "(no filepath)"}`
        )
      }
    }
    if (entry.children !== undefined) {
      walkRoutes(entry.children, prefix + route)
    }
  }
}
walkRoutes(routes, "")
const guideDir = path.join(root, "docs", "guide") + path.sep
for (const page of files.filter((f) => f.startsWith(guideDir))) {
  if (!routedPages.has(page)) {
    problems.push(`${path.relative(root, page)}: no route in scalar.config.json reaches this guide page`)
  }
}

/** Whether the page at `rel` is written for readers, so that its paragraphs are held to a length. */
const boundToLength = (rel) =>
  /^docs\/(?:guide|reference|security)\//.test(rel) ||
  /^bench\/(?:.*\/)?README\.md$/.test(rel) ||
  [
    "docs/BENCHMARKS.md",
    "docs/INSTALL.md",
    "docs/LANGUAGE.md",
    "docs/RUN_UNDER_NODE.md",
    "std/README.md",
  ].includes(rel)

const long = checkLongParagraphs({
  root,
  files: [...new Set([...files, ...listMarkdown(path.join(root, "bench"))])]
    .map((file) => path.relative(root, file).split(path.sep).join("/"))
    .filter(boundToLength),
  list: "scripts/long-paragraphs.txt",
  command: "node docs/check-links.mjs --update",
  update: args.includes("--update"),
})
problems.push(...long.problems)
if (long.notices.length > 0) {
  console.log(long.notices.join("\n"))
}

if (problems.length > 0) {
  console.error(problems.join("\n"))
  console.error(`\n${problems.length} problem(s) in ${files.length} files (${checked} links checked)`)
  process.exit(1)
}
console.log(`ok: ${checked} links in ${files.length} Markdown files`)
