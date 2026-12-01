// WP67: `Failure.from` over a string error makes it a `new Error` link.
enum AppCode { Save = "SAVE" }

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
  const why: string = "disk full";
  const f = Failure.from(why, AppCode.Save, "cannot save");
  console.log(chain(f));
  return 0;
};
