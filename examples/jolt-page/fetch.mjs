// Fetches Jolt and joltc at the commits pinned here. An archive is checked
// against its sha256 before anything unpacks it, and one that does not match
// leaves nothing behind.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

/**
 * What the example is built from, both MIT licensed. The digest is of the
 * archive GitHub makes of the commit. Move one by changing its commit and digest
 * together.
 */
export const PINS = {
  // Jolt Physics v5.7.0.
  jolt: {
    url: "https://github.com/jrouwe/JoltPhysics/archive/cf16769bb0ede9c45d57d06068ff0689e9702f5c.tar.gz",
    sha256: "4a6b3fed152fd0fa3d9a855f0e8ed06e74ecd5fa1021ae2e1fc3249c30d769bd",
  },
  // joltc, a C interface to it, at the commit that moved to that Jolt.
  joltc: {
    url: "https://github.com/amerkoleci/joltc/archive/add2fadd57f06468c1a5f70d0833ad6cf669a95d.tar.gz",
    sha256: "32a4c1cde998dd0b8fb24d8fe83c47eceeb31af8331a8467bc480c60a8f4dfd0",
  },
}

/** Longer than the 300 seconds curl is given below, so that curl gets to say what went wrong. */
const PATIENCE = 330000

/** Runs a program, and throws what it said when it fails or is not done in time. */
const run = (command, args) => {
  const done = spawnSync(command, args, { encoding: "utf8", timeout: PATIENCE })
  if (done.status !== 0) {
    throw new Error(`${command} failed: ${done.error?.message ?? done.stderr.trim()}`)
  }
}

/**
 * Unpacks `archive` into `into`, in place of what was there. The archive's one
 * outer directory is left out. Throws, and changes nothing, when the archive's
 * digest is not `sha256`.
 */
export const unpack = (archive, sha256, into) => {
  const found = createHash("sha256").update(readFileSync(archive)).digest("hex")
  if (found !== sha256) {
    throw new Error(`${path.basename(archive)} has the sha256 ${found}, not the pinned ${sha256}`)
  }
  // Unpacked beside and moved into place, so a run that is stopped halfway
  // leaves no half of a library to build.
  const staging = `${into}.new`
  rmSync(staging, { recursive: true, force: true })
  mkdirSync(staging, { recursive: true })
  run("tar", ["-xzf", archive, "-C", staging, "--strip-components=1"])
  writeFileSync(path.join(staging, ".sha256"), sha256)
  rmSync(into, { recursive: true, force: true })
  renameSync(staging, into)
}

/** Puts the library `name` of `PINS` in `into`, unless it is there already. */
export const fetchPin = (name, into) => {
  const { url, sha256 } = PINS[name]
  const stamp = path.join(into, ".sha256")
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === sha256) {
    return
  }
  mkdirSync(path.dirname(into), { recursive: true })
  const archive = `${into}.tar.gz`
  // A redirect must stay on https too.
  const https = ["--proto", "=https", "--proto-redir", "=https", "--tlsv1.2"]
  // A server that stops answering ends the build, and does not hang it.
  const patience = ["--connect-timeout", "30", "--max-time", "300"]
  run("curl", [...https, ...patience, "-fsSL", "--retry", "3", "-o", archive, url])
  try {
    unpack(archive, sha256, into)
  } finally {
    rmSync(archive, { force: true })
  }
}
