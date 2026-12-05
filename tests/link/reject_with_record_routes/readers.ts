/** Answers its parameter, so as a named reader it keeps the view. */
export function kept(record: readonly u8[]): readonly u8[] {
  return record;
}

export class Hoard {
  all: (readonly u8[])[] = [];
  /** Lets `record` go: it pushes it onto a field. */
  take(record: readonly u8[]): void {
    this.all.push(record);
  }
}
