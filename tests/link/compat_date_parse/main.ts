// Under `date`, `Date.parse` is still refused: the feature parses no string.
export const main = (): void => {
  console.log(Date.parse("2024-02-29T00:00:00Z"));
};
