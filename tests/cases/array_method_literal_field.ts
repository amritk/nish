// `push`, `indexOf` and `includes` give a literal argument the element type
// through any receiver (#4506): `this.list`, a field of a field, an element and
// a call, as they do through a local's name.
interface Item {
  id: i32;
  name: string;
}

class Shelf {
  list: Item[] = [];
  marks: f64[] = [];
  bytes: u8[] = [];
  add(id: i32): void {
    this.list.push({ id, name: "x" });
    this.marks.push(1);
    this.marks.push(0.5);
    this.bytes.push(200);
  }
}

class Room {
  shelf: Shelf = new Shelf();
}

const marksOf = (room: Room): f64[] => room.shelf.marks;

export const main = (): i32 => {
  const room = new Room();
  room.shelf.add(1);
  room.shelf.list.push({ id: 2, name: "y" });
  marksOf(room).push(2);
  const rows: f64[][] = [[]];
  rows[0].push(0.25);
  const list = room.shelf.list;
  console.log(`${list.length} ${list[0].name}${list[0].id} ${list[1].name}${list[1].id}`);
  console.log(`${room.shelf.marks.indexOf(0.5)} ${room.shelf.marks.includes(2)} ${room.shelf.marks.includes(3)}`);
  console.log(`${room.shelf.bytes.indexOf(200)} ${rows[0].includes(0.25)}`);
  return 0;
};
