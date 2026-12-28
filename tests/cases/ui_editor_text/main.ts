import { makeBuffer, Selection } from 'nish/ui/editor/buffer'
import { typeText, eraseBack, eraseAhead, newLine, indentLines, unindentLines, toggleComment, moveLines, duplicateLines, deleteLines } from 'nish/ui/editor/commands'
import { Move, moveSelection } from 'nish/ui/editor/moves'
export const main = (): i32 => {
  const m = makeBuffer('let a\n')
  if (m.isErr()) { return 1 }
  const b = m.value
  const s = new Selection()
  moveSelection(b, s, Move.FileEnd, false, 1)
  const a = typeText(b, s, '{', 0)
  const c = newLine(b, s, "  ")
  const d = indentLines(b, s, "  ")
  const e = toggleComment(b, s)
  const f = moveLines(b, s, true)
  const g = duplicateLines(b, s)
  const h = deleteLines(b, s)
  const i = unindentLines(b, s, "  ")
  const j = eraseBack(b, s, 0)
  const k = eraseAhead(b, s, 0)
  console.log(b.text())
  return a.isErr() || c.isErr() || d.isErr() || e.isErr() || f.isErr() || g.isErr() || h || i || j.isErr() || k.isErr() ? 1 : 0
}
