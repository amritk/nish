// A method is named by its class, whose `export` is what lets a host call it.
type Step = (n: i32) => i32

export class Stage {
  op: Step
  constructor(op: Step) {
    this.op = op
  }
}
