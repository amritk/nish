// WP67: `Failure.public(code, message)` builds a head a caller may be shown.
enum UserCode { NotFound = "USER_NOT_FOUND" }

const find = (id: string): Result<string, Failure<UserCode>> => {
  if (id.length === 0) {
    return Err(Failure.public(UserCode.NotFound, "User does not exist"));
  }
  return Ok(id);
};

export const main = (): i32 => {
  const r = find("");
  if (r.ok) {
    return 1;
  }
  console.log(`${String(r.error.code)} ${r.error.public} ${r.error.message}`);
  return 0;
};
