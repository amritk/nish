// `nish/gfx/picture` loads a picture file into an image (WP113 S8).
const changelog = "picture files on images"

export const declared = [
  {
    program: "tests/link/gfx_picture/main.ts",
    file: "exit",
    changelog,
    why: "the program imports nish/gfx/picture, new in this release, so the seed's standard library lacks it and refuses the program",
  },
]
