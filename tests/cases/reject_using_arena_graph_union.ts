// The tagged union of a `declare class` is read through the C layout's own view of
// its bytes, which the analysis does not follow.

class Row {
  tags: string[] = [];
}

class Sheet {
  rows: Row[] = [];
  byName: Map<string, Row> = new Map<string, Row>();

  add(name: string): void {
    const row = new Row();
    this.rows.push(row);
    this.byName.set(name, row);
  }
}

enum Tag {
  KEY = 3,
  TEXT = 4,
}

declare class KeyInfo {
  code: i32;
}

interface KeyEvent {
  readonly type: Tag.KEY;
  key: KeyInfo;
}

interface TextEvent {
  readonly type: Tag.TEXT;
  text: f64;
}

declare class Event {
  type: i32;
  data: KeyEvent | TextEvent;
}

export const main = (): i32 => {
  const n = process.argv.length;
  const event = new Event();
  {
    using a = arena();
    const sheet = new Sheet();
    sheet.add(`a ${n}`);
    const data = event.data;
    if (data.type === Tag.KEY) {
      sheet.add("key");
    }
  }
  return 0;
};
