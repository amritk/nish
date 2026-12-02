enum ConfigCode {
  BadPort = "BAD_PORT",
}

const parsePort = (text: string): Result<i32, string> => {
  if (text.length === 0) {
    return Err("empty port")
  }
  return Ok(text.length)
}

const loadPort = (text: string): Result<i32, Failure<ConfigCode>> =>
  parsePort(text).context(ConfigCode.BadPort, "bad port")
