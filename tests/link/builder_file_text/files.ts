// What `main.ts` asks of a file: whether a write failed, and what it holds.
export const failed = (what: string, r: Result<void, i32>): boolean => {
  if (r.ok) {
    return false;
  }
  console.error(`${what}: ${r.error}`);
  return true;
};

export const textOf = (path: string): string => {
  const r = readFileSync(path);
  return r.ok ? r.value : `unread: ${r.error}`;
};
