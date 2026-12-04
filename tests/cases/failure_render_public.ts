// WP67 S3: `e.toPublic()` shows a caller a public failure's code and message
// and masks an internal one as `INTERNAL`; `toPublicJson()` is it as JSON.
enum AppCode { NotFound = "NOT_FOUND" }

export const main = (): i32 => {
  const shown = Failure.public(AppCode.NotFound, "no \"such\" user");
  const hidden = Failure.internal(AppCode.NotFound, "table users is missing");
  const p = shown.toPublic();
  console.log(`${p.code} ${p.message}`);
  const q = hidden.toPublic();
  console.log(`${q.code} ${q.message}`);
  console.log(shown.toPublicJson());
  console.log(hidden.toPublicJson());
  const wrapped = hidden.wrapPublic(AppCode.NotFound, "user missing");
  console.log(wrapped.toPublicJson());
  const relayed = shown.wrap(AppCode.NotFound, "lookup");
  console.log(relayed.toPublicJson());
  const made = new PublicFailure("X", "y");
  return made.code === "X" ? 0 : 1;
};
