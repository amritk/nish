// A clause refused for something other than running on is not taken to leave the
// `switch`: every clause here returns, so `text` is not null below it, and the
// read of `length` is not reported too. tests/suite/cases.js counts the
// diagnostics, which the `.err` cannot.
const size = (n: number, text: string | null): number => {
  if (text === null) {
    switch (n) {
      case 1:
        return 1;
        n + 1;
      default:
        return 2;
    }
  }
  return text.length;
};

export const test = (): number => size(1, "a");
