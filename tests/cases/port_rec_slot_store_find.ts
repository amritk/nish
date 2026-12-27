// WP105 NL8004: over an array of records, `find` answers a reference into the
// array's block, as `ps[i]` does. A store over the slot is what a held answer
// reads from then on natively, while in TypeScript it still holds the object
// `find` returned. Reported at the store, for the tested maybe and for the
// value `??` picks.
interface Point {
  x: i32;
  y: i32;
}

export const main = (): number => {
  const ps: Point[] = [
    { x: 1, y: 1 },
    { x: 2, y: 2 },
  ];
  const hit = ps.find((p) => p.x === 2);
  if (hit !== undefined) {
    ps[1] = { x: 9, y: 9 };
    console.log(hit.y);
  }

  const first = ps.find((p) => p.x > 100) ?? ps[0];
  ps[0] = { x: 7, y: 7 };
  console.log(first.y);
  return 0;
};
