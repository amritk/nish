// A `+` handed to a method that keeps it is named whole, not by its right operand.
class Label {
  text: string = "";

  set(text: string): void {
    this.text = text;
  }
}

export const main = (): i32 => {
  const label = new Label();
  const names = ["a", "b"];
  {
    using a = arena();
    const more: string[] = [];
    more.push("c");
    for (const name of names) {
      label.set("row " + name);
    }
  }
  console.log(label.text);
  return 0;
};
