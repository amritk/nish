// A block scalar's node keeps its content column in 28 bits, so content at
// column 268435455 (2^28 - 1) is BAD_INDENT over the whole scalar rather than a
// column that wrapped. The text is 256 MiB of spaces and the run peaks near
// 2.1 GiB, which is why the check has a case of its own and not a line in
// std_yaml's negatives.
import { YAML_ERR_BAD_INDENT, YamlOptions, parseYamlWith, yamlErrorName } from "nish/yaml";

export const main = (): number => {
  let spaces: string = " ";
  while (spaces.length < 268435455) {
    spaces = `${spaces}${spaces}`;
  }
  const stream = parseYamlWith(`|\n${spaces.substring(0, 268435455)}x\n`, new YamlOptions());
  const n: i32 = stream.diagnosticCount();
  console.log(`diagnostics ${n}`);
  for (let i: i32 = 0; i < n; i += 1) {
    console.log(`${yamlErrorName(stream.diagnosticCode(i))}@${stream.diagnosticStart(i)}..${stream.diagnosticEnd(i)}`);
  }
  return n === 1 && stream.diagnosticCode(0) === YAML_ERR_BAD_INDENT ? 0 : 1;
};
