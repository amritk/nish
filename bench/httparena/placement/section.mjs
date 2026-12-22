// The generated section docs/BENCHMARKS.md holds.
const BEGIN = "<!-- httparena-placement:begin -->"
const END = "<!-- httparena-placement:end -->"

/** Why a document's section is not `text`, or null when it is. */
export const sectionProblem = (document, text) => {
  const begin = document.indexOf(BEGIN)
  const end = document.indexOf(END)
  if (begin === -1 || end < begin) {
    return `no section between ${BEGIN} and ${END}`
  }
  const section = document.slice(begin + BEGIN.length, end)
  return section.trim() === text.trim() ? null : "the generated section is not what the samples give"
}
