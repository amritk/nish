// Not named on the command line: `op` is a field only this program sets.
type Step = (n: i32) => i32

export class Stage {
  op: Step
  constructor(op: Step) {
    this.op = op
  }
}
