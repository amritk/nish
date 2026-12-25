// Which page of the docs site holds each heading of docs/LANGUAGE.md.
//
// scripts/gen-reference.mjs cuts the spec into pages by this rule and
// docs/check-links.mjs checks links against it, so the rule lives here once.
// Every `##` section is a page. A section too long to read as one also gives
// each of its `###` subsections a page, listed under it in the sidebar.

export const languageDir = "docs/reference/language"

/**
 * The `##` sections whose `###` subsections are pages of their own, by GitHub
 * slug. `beside` names the subsections listed next to the section rather than
 * under it, because a reader looks for them by name.
 */
export const splitSections = new Map([["semantics-decisions", { beside: ["memory-model"] }]])

/**
 * The page the heading `slug` of `level` opens, inside the `##` section
 * `section`, or null when it stays on the page it is written on.
 */
export const pageOpenedBy = (level, slug, section) => {
  if (level === 2) {
    return `${languageDir}/${slug}.md`
  }
  const split = splitSections.get(section)
  if (level !== 3 || split === undefined) {
    return null
  }
  return split.beside.includes(slug) ? `${languageDir}/${slug}.md` : `${languageDir}/${section}/${slug}.md`
}
