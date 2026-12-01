// WP67: `Failure.from` over a string enum error: the link's message is the
// member's text.
enum IoCode { Denied = "EACCES" }
enum AppCode { Open = "OPEN" }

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
  const code: IoCode = IoCode.Denied;
  const f = Failure.from(code, AppCode.Open, "cannot open");
  console.log(chain(f));
  return 0;
};
