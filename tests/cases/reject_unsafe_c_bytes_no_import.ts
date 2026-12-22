// WP99 S3: `readCBytes` and `writeCBytes` are called only through an import of
// `nish:unsafe`, as the module's other exports are.
declare function here(): CPtr;

export const main = (): i32 => {
  const xs = readCBytes(here(), 4);
  writeCBytes(here(), xs);
  return 0;
};
