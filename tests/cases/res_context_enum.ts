// WP67: `r.context` on a string enum error: the link's message is the
// member's text.
enum IoCode { Missing = "ENOENT" }
enum AppCode { Open = "OPEN" }

const open = (): Result<i32, IoCode> => Err(IoCode.Missing);

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
};

export const main = (): i32 => {
  const r = open().context(AppCode.Open, "cannot open");
  if (r.ok) {
    return 1;
  }
  console.log(`${String(r.error.code)} ${chain(r.error)}`);
  return 0;
};
