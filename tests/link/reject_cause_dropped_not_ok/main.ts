// WP67 S6 (NL2851): `!r.ok` narrows `r` to its error arm as `r.isErr()` does,
// so an enum error built in its place drops `r`'s failure.
enum ConfigError {
  BadPort,
}

const parsePort = (text: string): Result<i32, string> => {
  return text === "8080" ? Ok(8080) : Err(`cannot parse '${text}'`);
};

const loadPort = (text: string): Result<i32, ConfigError> => {
  const r = parsePort(text);
  if (!r.ok) {
    return Err(ConfigError.BadPort);
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return loadPort("8080").unwrapOr(0);
};
