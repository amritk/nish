// `step` answers a number, and the task it files still holds the payload through an
// object when the block releases. A string handed to a task is copied; an object is not.
import { sleep, spawn } from "nish:async";

class Note {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

const late = async (note: Note): Promise<void> => {
  await sleep(3);
  console.log(note.text);
};

const step = async (path: string): Promise<i32> => {
  const r = readFileSync(path);
  if (r.isErr()) {
    return 0;
  }
  spawn(late(new Note(r.value)));
  return 1;
};

export const main = async (): Promise<i32> => {
  let n = 0;
  {
    using a = arena();
    n = await step("package.json");
  }
  await sleep(10);
  return n;
};
