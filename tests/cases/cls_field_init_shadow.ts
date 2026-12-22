// A field initializer may use a name the constructor also declares when the
// name is its own arrow's parameter or local: it reads nothing of the
// constructor's. A dotted read of a module constant is evaluated too.
const title: string = "abc";

class Grid {
  cells: i32[] = [1, 2].map((size) => size + 1);
  doubled: i32[] = [3, 4].map((x): i32 => {
    const total = x * 2;
    return total;
  });
  width: i32 = title.length;

  constructor(size: i32) {
    const total = size + 1;
    this.cells.push(total);
  }
}

export const main = (): void => {
  const g = new Grid(8);
  console.log(`${g.cells[0]} ${g.cells[1]} ${g.cells[2]}`);
  console.log(`${g.doubled[0]} ${g.doubled[1]}`);
  console.log(g.width);
};
