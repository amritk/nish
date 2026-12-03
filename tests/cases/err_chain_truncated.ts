// WP67 S3: the render walk stops after 64 links, and at a link it has read
// before, and then adds `(cause chain truncated)`; `toLogJson` adds
// `"truncated":true`.
enum Code { Step = "STEP" }

class Loop implements Error {
  readonly name: string = "Loop";
  readonly message: string = "again";
  cause: Error | null = null;
}

export const main = (): i32 => {
  let f = Failure.internal(Code.Step, "0");
  for (let i = 1; i < 70; i++) {
    f = f.wrap(Code.Step, `${i}`);
  }
  const lines = errorChain(f);
  console.log(`${lines.length}`);
  for (let i = 62; i < lines.length; i++) {
    console.log(i < 64 ? lines[i].substring(0, 9) : lines[i]);
  }
  const short = Failure.internal(Code.Step, "a").wrap(Code.Step, "b");
  console.log(`${errorChain(short).length}`);
  const a = new Loop();
  const b = new Loop();
  a.cause = b;
  b.cause = a;
  console.log(errorText(a));
  const cut = ',"truncated":true}';
  const looped = Failure.from(a, Code.Step, "c");
  console.log(`${f.toLogJson().indexOf(cut) > 0} ${looped.toLogJson().indexOf(cut) > 0} ${short.toLogJson().indexOf(cut) > 0}`);
  let rest = looped.toLogJson();
  let loops = 0;
  let at = rest.indexOf('"name":"Loop"');
  while (at >= 0 && loops < 100) {
    loops += 1;
    rest = rest.substring(at, rest.length);
    rest = rest.substring(1, rest.length);
    at = rest.indexOf('"name":"Loop"');
  }
  console.log(`${loops}`);
  return lines.length === 65 ? 0 : 1;
};
