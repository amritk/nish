// `nish/json-schema-file` on the files under `tree/`: which rule reads a file,
// where a reference leads, what an error says, and that the root holds. The
// working directory is the repository's root.
import { fileClose, fileOpen, fileReadAt, realpathSync } from "nish:fs";
import { SCHEMA_INVALID, SCHEMA_VALID, Schema, SchemaCompiler } from "nish/json-schema";
import { SchemaFileLoader, schemaFilePrefix } from "nish/json-schema-file";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";
import { Suite } from "nish/testing";
import { split, trim } from "nish/text";

const TREE: string = "tests/link/std_json_schema_file/tree";

/** `text` with the tree's own URI written as `TREE:`, so an error reads the same everywhere. */
const placed = (text: string): string =>
  split(text, `file://${realpathSync(".").unwrapOr("")}/${TREE}`).join("TREE:");

/** The verdict on `value`: `valid`, `invalid`, or why there is no schema. */
const verdict = (compiled: Result<Schema, string>, value: string): string => {
  if (compiled.isErr()) {
    return placed(compiled.error);
  }
  const doc: JsonDocument = new JsonDocument(new JsonLimits());
  const root = doc.parseText(value);
  const result = compiled.value.validate(doc, root);
  if (result.state === SCHEMA_VALID) {
    return "valid";
  }
  return result.state === SCHEMA_INVALID ? "invalid" : result.reason;
};

/** A loader that reads only under `tree/root`. */
const fenced = (): SchemaFileLoader => {
  const files: SchemaFileLoader = new SchemaFileLoader(new SchemaCompiler());
  files.setRoot(`${TREE}/root`);
  return files;
};

/** The verdict of the schema in one file on `value`, read under the root. */
const ofFile = (name: string, value: string): string => verdict(fenced().compileFile(`${TREE}/root/${name}`), value);

/** The verdict on `null` of a schema that is `ref` alone, its base a file in `tree/root`. */
const ofRef = (files: SchemaFileLoader, compiler: SchemaCompiler, ref: string): string => {
  compiler.setBaseUri(`file://${realpathSync(".").unwrapOr("")}/${TREE}/root/inline.json`);
  const doc: JsonDocument = new JsonDocument(new JsonLimits());
  const root = doc.parseText(`{ "$ref": "${ref}" }`);
  return verdict(files.compile(doc, root), "null");
};

/** `ofRef` with nothing loaded before, and with the root when `inside`. */
const refAlone = (ref: string, inside: boolean): string => {
  const compiler: SchemaCompiler = new SchemaCompiler();
  const files: SchemaFileLoader = new SchemaFileLoader(compiler);
  if (inside) {
    files.setRoot(`${TREE}/root`);
  }
  return ofRef(files, compiler, ref);
};

/** The files that load: the rule for each name, and where a reference leads. */
const loads = (t: Suite): void => {
  const order: string = "order.json";
  t.eqStr("a schema split over JSON and YAML files compiles", ofFile(order, '{"id": 1, "items": [{"name": "abc", "weight": 2}]}'), "valid");
  t.eqStr("the extensionless YAML file holds", ofFile(order, '{"id": "1"}'), "invalid");
  t.eqStr("the .yml file a YAML file names holds", ofFile(order, '{"id": 1, "items": [{"name": "abcd"}]}'), "invalid");
  t.eqStr("the .json file a YAML file names holds", ofFile(order, '{"id": 1, "items": [{"name": "a", "weight": -1}]}'), "invalid");
  t.eqStr("a cycle of files closes", ofFile(order, '{"id": 1, "items": [{"name": "a", "within": {"id": 2}}]}'), "valid");
  t.eqStr("and the first file holds inside the second", ofFile(order, '{"id": 1, "items": [{"name": "a", "within": {}}]}'), "invalid");
  t.eqStr("a name with no extension is read as JSON", ofFile("parts/plain", "1"), "valid");
  t.eqStr("and as YAML when it is not JSON", ofFile("parts/id", "1"), "valid");
  t.eqStr("a name in capitals is no .json", ofFile("upper.JSON", '"a"'), "valid");
  t.eqStr("a $id moves where references are read", ofFile("moved/based.json", "-1"), "invalid");
  t.eqStr("a $id moves where references are read, and the file there holds", ofFile("moved/based.json", "1"), "valid");
  t.eqStr("a path of any bytes is a URI", ofFile("odd names/50% é#.json", "null"), "valid");
  t.eqStr("a reference is percent-decoded", refAlone("odd%20names/50%25%20%C3%A9%23.json", true), "valid");
  t.eqStr("localhost is this host", refAlone(`file://localhost${realpathSync(".").unwrapOr("")}/${TREE}/root/odd%20names/50%25%20%C3%A9%23.json`, true), "valid");
  t.eqStr("an absolute path compiles too", verdict(fenced().compileFile(`${realpathSync(".").unwrapOr("")}/${TREE}/root/parts/plain`), "1"), "valid");
  t.eqStr("a path is followed as the system does, a link before its ..", verdict(fenced().compileFile(`${TREE}/root/link-dir/../root/parts/plain`), "1"), "valid");
  t.eqStr("a file beside the working directory's own is found", verdict(new SchemaFileLoader(new SchemaCompiler()).compileFile("package.json"), "null"), "#/type: must be the name of a type, or an array of them");
  t.eqStr("without a root, any file is read", refAlone("../outside/secret.json", false), "valid");
};

/** What cannot be read, and what the error says. */
const refuses = (t: Suite): void => {
  t.eqStr("a .json file of YAML", ofFile("bad.json", "1"), "TREE:/root/bad.json: not JSON: 1:2 (code -1)");
  t.eqStr("a .yaml file with an error", ofFile("bad.yaml", "1"), "TREE:/root/bad.yaml: not YAML: 1:7: Missing closing quote");
  t.eqStr("a key twice in .yaml", ofFile("twice.yaml", "1"), "TREE:/root/twice.yaml: not YAML: 1:21: Map key \"type\" is duplicated");
  t.eqStr("a key twice in .json", ofFile("twice.json", "1"), "TREE:/root/twice.json: not JSON: 1:21 (code -30)");
  t.eqStr("two YAML documents", ofFile("two.yaml", "1"), "TREE:/root/two.yaml: the file holds more than one YAML document");
  t.eqStr("a YAML number JSON has none for", ofFile("infinite.yaml", "1"), "TREE:/root/infinite.yaml: cannot be read as JSON values: 2:10 (code -42)");
  t.eqStr("an empty file", ofFile("empty.json", "1"), "TREE:/root/empty.json: the file is empty");
  t.eqStr("a directory", ofFile("folder.json", "1"), "TREE:/root/folder.json: the file could not be opened (errno 21)");
  t.eqStr("a file in a missing directory", verdict(fenced().compileFile(`${TREE}/none/../root/parts/plain`), "1"), `${TREE}/none/../root/parts/plain: its directory cannot be found`);
  t.eqStr("a path that ends in ..", verdict(fenced().compileFile(`${TREE}/root/parts/..`), "1"), "TREE:/root/parts/..: no such file under the root");
  t.eqStr("a backslash in a name is escaped", verdict(new SchemaFileLoader(new SchemaCompiler()).compileFile(`${TREE}/root/a\\b.json`), "1"), "TREE:/root/a%5Cb.json: the file could not be opened (errno 2)");
  t.eqStr("a missing file is named, not the one that asks", refAlone("parts/none.json", false), "TREE:/root/parts/none.json: the file could not be opened (errno 2)");
  t.eqStr("another scheme", refAlone("https://example.com/a.json", true), "https://example.com/a.json: only file: URIs are read");
  t.eqStr("another host", refAlone("file://example.com/a.json", true), "file://example.com/a.json: the file is on another host");
  t.eqStr("a port", refAlone("file://localhost:80/a.json", true), "file://localhost:80/a.json: the file is on another host");
  t.eqStr("a user", refAlone("file://me@localhost/a.json", true), "file://me@localhost/a.json: the file is on another host");
  t.eqStr("a password", refAlone("file://:me@localhost/a.json", true), "file://:me@localhost/a.json: the file is on another host");
  t.eqStr("a query", refAlone("parts/plain?v=1", true), "TREE:/root/parts/plain?v=1: a file has no query");
  t.eqStr("an escaped NUL", refAlone("parts/plain%00.json", true), "TREE:/root/parts/plain%00.json: the URI has no path to a file");
  t.eqStr("a path that is not UTF-8", refAlone("parts/%FF.json", true), "TREE:/root/parts/%FF.json: the URI has no path to a file");
};

/** The root: what is under it is read, and nothing else is, however it is named. */
const holds = (t: Suite): void => {
  t.eqStr("../ out of the root", refAlone("../outside/secret.json", true), "TREE:/outside/secret.json: no such file under the root");
  t.eqStr("../ with its slash escaped", refAlone("..%2Foutside%2Fsecret.json", true), "TREE:/root/..%2Foutside%2Fsecret.json: the URI has no path to a file");
  // The two answers would differ for a directory that is there and one that is not.
  t.eqStr("a way back through a directory outside", refAlone("..%2Foutside%2F..%2Froot%2Fparts%2Fplain", true), "TREE:/root/..%2Foutside%2F..%2Froot%2Fparts%2Fplain: the URI has no path to a file");
  t.eqStr("and through one that is not there", refAlone("..%2Fnone%2F..%2Froot%2Fparts%2Fplain", true), "TREE:/root/..%2Fnone%2F..%2Froot%2Fparts%2Fplain: the URI has no path to a file");
  t.eqStr("a file link out of the root", refAlone("link-out.json", true), "TREE:/root/link-out.json: no such file under the root");
  t.eqStr("a directory link out of the root", refAlone("link-dir/secret.json", true), "TREE:/root/link-dir/secret.json: no such file under the root");
  t.eqStr("a directory whose name starts with the root's", refAlone("../root-beside/secret.json", true), "TREE:/root-beside/secret.json: no such file under the root");
  t.eqStr("a missing file outside gets the same answer", refAlone("../outside/none.json", true), "TREE:/outside/none.json: no such file under the root");
  t.eqStr("and so does one inside", refAlone("none.json", true), "TREE:/root/none.json: no such file under the root");
  t.eqStr("the first file is held to the root", verdict(fenced().compileFile(`${TREE}/outside/secret.json`), "null"), "TREE:/outside/secret.json: no such file under the root");
  const held: SchemaCompiler = new SchemaCompiler();
  const later: SchemaFileLoader = new SchemaFileLoader(held);
  t.eqStr("a file outside, read before there was a root", ofRef(later, held, "../outside/secret.json"), "valid");
  later.setRoot(`${TREE}/root`);
  t.eqStr("stays in the compiler after it", ofRef(later, held, "../outside/secret.json"), "valid");
  t.eqStr("a link that stays inside is read", ofFile("link-in.yaml", "1"), "valid");

  const linked: SchemaFileLoader = new SchemaFileLoader(new SchemaCompiler());
  t.eqBool("a root may be a link", linked.setRoot(`${TREE}/root-link`), true);
  t.eqStr("and its files are read by either name", verdict(linked.compileFile(`${TREE}/root-link/link-in.yaml`), "1"), "valid");
  t.eqStr("as by their own", verdict(linked.compileFile(`${TREE}/root/parts/plain`), "1"), "valid");

  const failed: SchemaFileLoader = fenced();
  t.eqBool("a file is no root", failed.setRoot(`${TREE}/root/order.json`), false);
  t.eqStr("after a root that failed, nothing is read", verdict(failed.compileFile(`${TREE}/root/parts/plain`), "1"), "TREE:/root/parts/plain: no such file under the root");
  t.eqBool("a missing directory is no root", failed.setRoot(`${TREE}/none`), false);
  t.eqBool("a root can be set again", failed.setRoot(`${TREE}/root/parts/`), true);
  t.eqStr("and then it holds", verdict(failed.compileFile(`${TREE}/root/parts/plain`), "1"), "valid");
  t.eqStr("and only it", verdict(failed.compileFile(`${TREE}/root/bad.json`), "1"), "TREE:/root/bad.json: no such file under the root");
  t.eqBool("the root of the file system is one", failed.setRoot("/"), true);
  t.eqStr("and every file is under it", verdict(failed.compileFile(`${TREE}/outside/secret.json`), "null"), "valid");
};

/** The byte limit, and a loader that is used again. */
const bounds = (t: Suite): void => {
  // plain is 60 bytes and weight.json 35, by `wc -c`.
  const exact: SchemaFileLoader = fenced();
  exact.maxBytes = 60;
  t.eqStr("a file of maxBytes is read", verdict(exact.compileFile(`${TREE}/root/parts/plain`), "1"), "valid");
  exact.maxBytes = 100;
  t.eqStr("and with some to spare", verdict(exact.compileFile(`${TREE}/root/parts/plain`), "1"), "valid");
  t.eqStr("and again, for the limit is one call's", verdict(exact.compileFile(`${TREE}/root/parts/plain`), "1"), "valid");
  const short: SchemaFileLoader = fenced();
  short.maxBytes = 59;
  t.eqStr("a file of one byte more is not", verdict(short.compileFile(`${TREE}/root/parts/plain`), "1"), "TREE:/root/parts/plain: the file is larger than the 59 bytes left to read");
  const both: SchemaFileLoader = fenced();
  both.maxBytes = 90;
  t.contains("the limit is over all the files", verdict(both.compileFile(`${TREE}/root/moved/based.json`), "1"), "TREE:/root/parts/weight.json: the file is larger than the");
  // Two files that refer to each other, 50 and 68 bytes.
  const spelled: SchemaFileLoader = fenced();
  spelled.maxBytes = 118;
  t.eqStr("a name with @ or + is one file by its path and by a reference", verdict(spelled.compileFile(`${TREE}/root/odd names/a@b.json`), '{"a":{"a":{"a":1}}}'), "invalid");
  // based.json refers to weight.json, which refers to nothing.
  const pairs: SchemaCompiler = new SchemaCompiler();
  const pair: SchemaFileLoader = new SchemaFileLoader(pairs);
  pair.maxFiles = 2;
  t.eqStr("maxFiles files are read", verdict(pair.compileFile(`${TREE}/root/moved/based.json`), "1"), "valid");
  t.eqStr("and as many by compileFile again", verdict(pair.compileFile(`${TREE}/root/order.json`), "1"), "TREE:/root/parts/item.yaml: more files than maxFiles allows (2)");
  t.eqStr("and by compile", ofRef(pair, pairs, "bad.yaml#/x"), "TREE:/root/bad.yaml: not YAML: 1:7: Missing closing quote");
  const single: SchemaFileLoader = fenced();
  single.maxFiles = 1;
  t.eqStr("one more is not", verdict(single.compileFile(`${TREE}/root/moved/based.json`), "1"), "TREE:/root/parts/weight.json: more files than maxFiles allows (1)");
  const none: SchemaFileLoader = fenced();
  none.maxBytes = -1;
  t.eqStr("a limit below 0 reads nothing", verdict(none.compileFile(`${TREE}/root/parts/plain`), "1"), "TREE:/root/parts/plain: the file is larger than the 0 bytes left to read");

  const compiler: SchemaCompiler = new SchemaCompiler();
  const files: SchemaFileLoader = new SchemaFileLoader(compiler);
  files.setRoot(`${TREE}/root`);
  t.eqStr("one that fails", ofRef(files, compiler, "../outside/secret.json"), "TREE:/outside/secret.json: no such file under the root");
  t.eqStr("does not stop the next", ofRef(files, compiler, "parts/plain"), "invalid");
  t.eqStr("nor the one after", ofRef(files, compiler, "odd%20names/50%25%20%C3%A9%23.json"), "valid");
  const one: SchemaCompiler = new SchemaCompiler();
  const each: SchemaFileLoader = new SchemaFileLoader(one);
  each.maxBytes = 100;
  t.eqStr("a file under the limit", ofRef(each, one, "parts/plain"), "invalid");
  t.eqStr("and another, for the limit is one compile's too", ofRef(each, one, "parts/plain.copy"), "invalid");
  t.eqStr("and still fails", ofRef(files, compiler, "../outside/secret.json"), "TREE:/outside/secret.json: no such file under the root");
  const given: JsonDocument = new JsonDocument(new JsonLimits());
  compiler.addResource("https://example.com/a.json", given, given.parseText('{ "type": "null" }'));
  t.eqStr("a resource the compiler was given is not looked for", ofRef(files, compiler, "https://example.com/a.json"), "valid");
};

/**
 * The most memory this process has held, in KB: 0 where the host has no `/proc`.
 * It is read through the descriptor because `/proc` says its files are empty.
 */
const peak = (): i32 => {
  const fd: i32 = fileOpen("/proc/self/status").unwrapOr(toI32(-1));
  const bytes: u8[] = new Array<u8>(4096);
  const n: i32 = fileReadAt(fd, bytes, 0, 4096, toI64(0)).unwrapOr(toI32(0));
  fileClose(fd).isOk();
  const parts: string[] = split(String.fromBytes(bytes, 0, n), "VmHWM:");
  return parts.length < 2 ? 0 : parseInt(trim(split(parts[1], "kB")[0]));
};

/**
 * What a chain of files takes, each found only through the one before and with
 * a pattern of some megabytes in it. Six files are 20 MB compiled once; a
 * compile that starts over for each file holds every one it left, 68 MB.
 */
const grows = (t: Suite): void => {
  const before: i32 = peak();
  t.eqStr("a chain of files compiles", ofFile("chain/1.json", '{ "1": 0 }'), "valid");
  under(t, "a chain of files keeps one compile, not one for every file", before, 40000);
};

/** Check that no more than `most` KB were added to `before`, or skip where the host does not say. */
const under = (t: Suite, name: string, before: i32, most: i32): void => {
  if (before === 0) {
    t.skip(name, "no /proc/self/status");
    return;
  }
  t.ok(name, peak() - before < most);
};

/**
 * What references that wait take while a chain is followed: each of 128
 * documents is found only through the one before and has 20 references that
 * lead nowhere. Reading the text of each again for every document is over 200 MB.
 */
const waits = (t: Suite): void => {
  const compiler: SchemaCompiler = new SchemaCompiler();
  for (let i: i32 = 0; i < 128; i++) {
    const doc: JsonDocument = new JsonDocument(new JsonLimits());
    const refs: string[] = [i < 127 ? `{"$ref":"${i + 1}.json"}` : "true"];
    for (let k: i32 = 0; k < 20; k++) {
      refs.push(`{"$ref":"0.json#/x/${i}_${k}"}`);
    }
    compiler.addResource(`https://example.com/${i}.json`, doc, doc.parseText(`{"allOf":[${refs.join(",")}]}`));
  }
  const before: i32 = peak();
  t.eqStr("a reference that waits for a chain", ofRef(new SchemaFileLoader(compiler), compiler, "https://example.com/0.json"), 'https://example.com/0.json#/allOf/1/$ref: "0.json#/x/0_0" leads nowhere in this document');
  under(t, "is read once, not once for every document", before, 8000);
};

/** What a root is compared as. A path with a drive has no form the fence holds, so it is no root. */
const prefixes = (t: Suite): void => {
  t.eqStr("a root ends in a slash", schemaFilePrefix("/srv/schemas"), "/srv/schemas/");
  t.eqStr("the root of the file system is one already", schemaFilePrefix("/"), "/");
  t.eqStr("a path with a drive is no root", schemaFilePrefix("C:/srv/schemas"), "");
  t.eqStr("nor is the root of a drive", schemaFilePrefix("C:/"), "");
  t.eqStr("nor a path that did not resolve", schemaFilePrefix(""), "");
};

/** Every case. */
export const jsfCases = (t: Suite): void => {
  loads(t);
  refuses(t);
  holds(t);
  bounds(t);
  grows(t);
  waits(t);
  prefixes(t);
};
