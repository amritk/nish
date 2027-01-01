// An `await` as an `if` condition: name the answer first (NL2642).
const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  if (await load(1) > 0) {
    console.log("yes")
  }
};

export const main = (): i32 => 0
