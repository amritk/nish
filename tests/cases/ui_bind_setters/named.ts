// Names for the nodes of a tree, so that a `ui_*` case can say which nodes a write
// marked and which a frame redid. `nish/ui` has no names: a count would pass with the
// wrong nodes.
import { Mark } from 'nish/ui/dirty'
import { Ui, UiNode } from 'nish/ui/node'

class Name {
  text: string
  node: UiNode

  constructor(text: string, node: UiNode) {
    this.text = text
    this.node = node
  }
}

export class Named {
  readonly ui: Ui
  private readonly names: Name[] = []

  constructor(ui: Ui) {
    this.ui = ui
  }

  /** Names a node and answers it. */
  as(text: string, node: UiNode): UiNode {
    this.names.push(new Name(text, node))
    return node
  }

  /** The marked nodes in the order they were named, `row:layout title:paint`. */
  marked(): string {
    const marked: string[] = []
    for (const n of this.names) {
      if (n.node.mark !== Mark.None) {
        marked.push(`${n.text}:${n.node.mark === Mark.Layout ? 'layout' : 'paint'}`)
      }
    }
    return marked.join(' ')
  }

  /** Draws a frame, and what it was asked for: `layout page row, paint title`. */
  frame(): string {
    this.ui.dirty.frame()
    return `layout${this.list(this.ui.dirty.laidOut)}, paint${this.list(this.ui.dirty.painted)}`
  }

  private list(nodes: UiNode[]): string {
    const found: string[] = []
    for (const node of nodes) {
      let name = ' ?'
      for (const n of this.names) {
        if (n.node === node) {
          name = ` ${n.text}`
        }
      }
      found.push(name)
    }
    return found.join('')
  }
}
