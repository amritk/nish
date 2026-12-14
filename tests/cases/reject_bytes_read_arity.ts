// NL2061: `readBytesSync` takes the path and nothing else; there is no
// encoding to name, since the bytes come back as they are on disk.
export const size = (path: string): number => {
  const b = readBytesSync(path, "utf8");
  return b.ok ? b.value.length : 0;
};
