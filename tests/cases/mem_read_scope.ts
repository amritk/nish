// `readFileSync` bumps its text out of the arena, so a function that returns
// its `Result` must not get an automatic arena scope (WP6): the scope's
// `nish_arena_release` would rewind past the bytes the caller is about to
// read. The template literal is here to give the function an allocation that
// *does* flow locally, which is what made the missing site visible.
export const load = (path: string): Result<string, i32> => {
  const label = `read ${path}`;
  console.log(label);
  return readFileSync(path);
};
