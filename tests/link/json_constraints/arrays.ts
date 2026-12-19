// The array and map keywords: item counts, `uniqueItems` reported at the
// array's `[`, and a map's property counts.

/** Each count keyword once. */
export class Lists {
  static readonly json = {
    optional: ["tags", "ids", "flags", "big", "props"],
    constraints: {
      tags: { minItems: 1, maxItems: 3, uniqueItems: true },
      ids: { uniqueItems: true },
      flags: { uniqueItems: true },
      big: { uniqueItems: true },
      props: { minProperties: 1, maxProperties: 2 },
    },
  };
  tags: string[];
  ids: i32[] | null = null;
  flags: boolean[] | null = null;
  big: u64[] | null = null;
  props: Map<string, i32> | null = null;

  constructor() {
    this.tags = [];
  }
}
