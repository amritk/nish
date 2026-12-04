// WP67 S3: the render calls take a generic error: each instance renders its
// own kind, an object chain, a string or an enum, and a generic `Failure<C>`
// renders through its methods.
enum AppCode { NotFound = "NOT_FOUND" }

const describe = <E>(e: E): string => errorText(e);

const lines = <E>(e: E): i32 => errorChain(e).length;

const logged = <C>(f: Failure<C>): string => `${f.toPublicJson()} ${f.toLogJson().length > 0}`;

export const main = (): i32 => {
  const f = Failure.internal(AppCode.NotFound, "gone").wrap(AppCode.NotFound, "outer");
  console.log(describe(f));
  console.log(describe("text"));
  console.log(describe(AppCode.NotFound));
  console.log(`${lines(f)} ${lines("x")}`);
  console.log(logged(f));
  return 0;
};
