// `nish/gfx/image` makes GPU images from a program's pixels (WP113 S1).
const changelog = "images a 3D shape can sample"

export const declared = [
  {
    program: "tests/link/gfx_image/main.ts",
    file: "exit",
    changelog,
    why: "the program imports nish/gfx/image, new in this release, so the seed's standard library lacks it and refuses the program",
  },
]
