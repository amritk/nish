// What a cargo project needs to build and link a Nish library (WP99 S16, D7):
// `--emit-cargo` writes the module its build script calls, and the bindings
// `--emit-rust` writes beside a `--lib static` archive end in the directives
// that module prints. The module runs the compiler on every build, so the
// directives are always those of the program as it is then, where a list
// written into the module would go stale with the next import.
import { Compilation } from "../driver/compilation"
import { LinkSet } from "../driver/run-cache"
import { hexDigitLower, StringBuilder } from "../support/strings"
import { banner, isIdentByteOf, pushAll } from "./abi"
import { isRustKeyword } from "./rust"

/** What starts a directive's line in the bindings, before cargo's own `cargo:`. */
const DIRECTIVE: string = "// cargo:"

/** `text` as a Rust string literal: every control character is escaped. */
const rustQuote = (text: string): string => {
  const out = new StringBuilder()
  out.add('"')
  let i = 0
  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (c === 34 || c === 92) {
      out.add("\\")
      out.addChar(c)
    } else if (c < 32 || c === 127) {
      out.add("\\u{")
      out.add(hexDigitLower(c >> 4))
      out.add(hexDigitLower(c))
      out.add("}")
    } else {
      out.addChar(c)
    }
    i = i + 1
  }
  out.add('"')
  return out.toText()
}

/** `stem` as the name of the library, its bindings and the module that includes them, never a Rust keyword. */
export const cargoName = (stem: string): string => {
  const out = new StringBuilder()
  let i = 0
  while (i < stem.length) {
    const c = stem.charCodeAt(i)
    if (i === 0 && c >= 48 && c <= 57) {
      out.add("_")
    }
    out.addChar(isIdentByteOf(c) ? c : 95)
    i = i + 1
  }
  const name = out.toText()
  return name === "_" || isRustKeyword(name) ? `${name}_` : name
}

/**
 * The file `--emit-cargo` writes: a module for a `build.rs`, which needs no
 * crate. `args` is the command line it repeats, less `--emit-cargo` itself.
 */
export const generateCargo = (compilation: Compilation, name: string, args: string[]): string => {
  const lines: string[] = []
  lines.push(banner(compilation, "--emit-cargo", "// "))
  lines.push(`//
// Builds the Nish library \`${name}\` when cargo runs the build script, and links
// it into the crate. In build.rs:
//
//     mod nish_build;
//
//     fn main() {
//         nish_build::build();
//     }
//
// And in the crate:
//
//     mod ${name} {
//         include!(concat!(env!("OUT_DIR"), "/${name}.rs"));
//     }
//
// It runs the compiler the variable NISH names, or else \`nish\` from PATH, in
// the package's own directory.

/// The program and its flags, as \`--emit-cargo\` was given them.
const ARGUMENTS: &[&str] = &[`)
  pushAll(
    lines,
    args.map((arg): string => `    ${rustQuote(arg)},`)
  )
  lines.push(`];

/// Compiles the library into \`OUT_DIR\` and prints what cargo needs to link it.
pub fn build() {
    let set = |name: &str| {
        std::env::var_os(name)
            .unwrap_or_else(|| panic!("{} is not set: only a build script can call build()", name))
    };
    let out = std::path::PathBuf::from(set("OUT_DIR"));
    let bindings = out.join("${name}.rs");
    for name in ["NISH", "CC", "NISH_SYSROOT", "NISH_SQLITE_CFLAGS"] {
        println!("cargo:rerun-if-env-changed={}", name);
    }
    let nish = std::env::var_os("NISH").unwrap_or_else(|| "nish".into());
    let status = std::process::Command::new(&nish)
        .args(ARGUMENTS)
        .arg("--target")
        .arg(set("TARGET"))
        .args(["--lib", "static", "--link"])
        .arg(out.join("libnish_${name}.a"))
        .arg("-o")
        .arg(out.join("nish_${name}/"))
        .arg("--emit-header")
        .arg(out.join("${name}.h"))
        .arg("--emit-rust")
        .arg(&bindings)
        .stdout(std::process::Stdio::null())
        .status()
        .unwrap_or_else(|error| panic!("cannot run {:?}: {}", nish, error));
    assert!(status.success(), "{:?} could not build the library \`${name}\`: {}", nish, status);
    let directives = std::fs::read_to_string(&bindings)
        .unwrap_or_else(|error| panic!("cannot read {:?}: {}", bindings, error));
    println!("cargo:rustc-link-search=native={}", out.display());
    println!("cargo:rustc-link-lib=static=nish_${name}");
    for line in directives.lines().filter(|line| line.starts_with("${DIRECTIVE}")) {
        println!("{}", &line["// ".len()..]);
    }
}
`)
  return lines.join("\n")
}

/**
 * The lines the bindings of a static library end in: what cargo watches, and
 * what the archive leaves for its host to link. The program, the runtime and
 * every C source and prebuilt file are in the archive already.
 */
export const cargoDirectives = (
  watched: string[],
  links: LinkSet,
  darwin: boolean,
  trustStore: boolean
): string[] => {
  const out: string[] = []
  pushAll(
    out,
    watched.map((path): string => `${DIRECTIVE}rerun-if-changed=${path}`)
  )
  pushAll(
    out,
    links.libraryDirs.map((dir): string => `${DIRECTIVE}rustc-link-search=native=${dir}`)
  )
  pushAll(
    out,
    links.libraries.map((library): string => `${DIRECTIVE}rustc-link-lib=${library}`)
  )
  pushAll(
    out,
    links.frameworks.map((framework): string => `${DIRECTIVE}rustc-link-lib=framework=${framework}`)
  )
  if (trustStore) {
    out.push(`${DIRECTIVE}rustc-link-lib=framework=Security`)
    out.push(`${DIRECTIVE}rustc-link-lib=framework=CoreFoundation`)
  }
  const cxx = links.sources.some((source) => source.path.endsWith(".cpp") || source.path.endsWith(".cc"))
  if (cxx) {
    out.push(`${DIRECTIVE}rustc-link-lib=${darwin ? "c++" : "stdc++"}`)
  }
  out.push(`${DIRECTIVE}rustc-link-lib=pthread`)
  out.push(`${DIRECTIVE}rustc-link-lib=m`)
  pushAll(
    out,
    links.rpaths.map((rpath): string => {
      // As scripts/build.sh spells it for macOS, whose loader has no `$ORIGIN`.
      const run = darwin && rpath.startsWith("$ORIGIN") ? `@loader_path${rpath.slice(7)}` : rpath
      return `${DIRECTIVE}rustc-link-arg=-Wl,-rpath,${run}`
    })
  )
  return out
}
