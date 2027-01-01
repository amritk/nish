// A workspace package: `node_modules/http` links here.
export const fetchText = (port: i32): i32 => {
  const page = readFileSync("data/page.txt");
  return page.ok ? page.value.length + port : port;
};
