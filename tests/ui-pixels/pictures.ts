// Prints every picture of `shots.ts` as the CPU painter draws it: a line
// `picture <name> <width> <height>` and then a line for each row, six hex digits
// to a pixel. The section `ui_paint` (tests/suite/gfx.js) compares them with the
// PNG of the same name, and UPDATE_GOLDENS=1 writes the PNGs.
import { fixture } from '../cases/ui_text_lines/spell'
import { print, takeShots } from 'ui-shots'

export const main = (): i32 => {
  for (const shot of takeShots(fixture())) {
    shot.update()
    const painter = shot.draw(shot.isOver)
    {
      using a = arena()
      print(shot.name, painter, shot.wide, shot.high)
    }
  }
  return 0
}
