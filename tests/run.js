#!/usr/bin/env node
/**
 * Nish test runner.
 *
 *  A. Golden cases in tests/cases/  (one .ts per case, discovered automatically)
 *       <name>.ts    source
 *       <name>.ll    expected IR (module header stripped). Missing + UPDATE_GOLDENS=1 -> written.
 *       <name>.args  extra CLI flags, whitespace separated
 *       <name>.err   expected error substring; compile must fail (no .ll needed)
 *       <name>.out   expected stdout when linked with <name>.c (or tests/driver.c,
 *                    which prints `test()`) and the two runtime .c files, then run
 *       <name>.argv  command-line arguments for that run, whitespace separated (WP7)
 *       <name>.env   environment for that run, `NAME=value` per line, layered over
 *                    the inherited one (WP19 R1: `getenv` has no other way to be pinned)
 *       <name>.rerun.env  a second run of the same program, under this environment
 *                    in place of `.env`, held to the same `.out` (#943: the runtime
 *                    path `NISH_SIMD=scalar` pins prints what the fast one does)
 *       <name>.portability  the `--warn-portability --json` portability objects, one
 *                    per line (WP33: the case is compiled a second time with the flag)
 *       <name>.caps.json  the `--emit-capabilities` report, byte for byte (WP35: the
 *                    case is compiled a second time with the flag)
 *       <name>.memory  the `--explain-memory` report, its lines from stderr
 *                    (the case is compiled a second time with the flag)
 *     Every successfully compiled case is also assembled with llvm-as.
 *     Every case is compiled by stage1 -- `src/` built by the seed into
 *     `build/nish-test` once per run -- then compared, assembled, linked and
 *     run, `defaultJobs()` cases at a time (tests/pool.js) and reported in
 *     corpus order; the native programs alone take turns, because they share
 *     the files they write. The link is against the runtime and the driver as
 *     object files, built once per run (`runtimeObjects`) rather than
 *     recompiled per case; the `runtime objects:` checks at the end of the run
 *     are what say that is the same link.
 *
 *  B. Pipeline checks: the runtime unit test, inline allocator vs C arena layout
 *     (linked for the host, and asserted per target so wasm32 cannot drift),
 *     size and wasm build profiles, Node wasm host, and the browser harness in
 *     web/ compiling with the compiler's own wasi build.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import {
  DEALT_SECTIONS,
  SHARD,
  buildDir,
  delegate,
  irDelegated,
  linkDir,
  linkShard,
  only,
  pickedLinkTests,
  reportCase,
  root,
  runFixtureUnderNode,
  sectionShard,
  shardJob,
  spawnNish,
  summarise,
} from "./suite/harness.js"
import { ciCostSections } from "./suite/ci-cost.js"
import { codeReservationsSections } from "./suite/code-reservations.js"
import {
  fileSections,
  fnrefWasiSections,
  file2Sections,
  fnrefSections,
  rejectConstRefusedInitializerSections,
  unsafeGetSetSections,
  arenaUsingExitPathsSections,
  rangeExportSections,
  ctorEmptyInitSections,
  fnrefEscapeJoinHeapSections,
  fbS4CountedPanicsSections,
  closureNoAllocSections,
  genConstraintIfaceMethodSections,
} from "./suite/cases.js"
import {
  ajvAnswersSections,
  stdTemporalTzdataSections,
  poolLinkSelectedSections,
  crossLinkSections,
  jsonCoerceCorpusSections,
  classPrivateSections,
  stdRelativeImportSections,
  stdRandomReversedSections,
  runFfiStringChecksSections,
  stdJsonTokenizerSections,
  stdTextIndexOfSections,
  linkSpecimensSize0Sections,
  cImportSections,
  cImport2Sections,
  interopLibSections,
  hppSections,
  rustSections,
  stdJsonValueRangesSections,
  yamlJsonOptionsNodeSections,
  stdJsonRecoverSections,
} from "./suite/link.js"
import { androidSections } from "./suite/android.js"
import { linkGroupsSections } from "./suite/link-groups.js"
import {
  termSections,
  spawnFdsSections,
  ioNishImportSections,
  cliChecksSections,
  runCacheSections,
  buildIdSections,
  stdTermSections,
  pageCSections,
} from "./suite/cli.js"
import {
  releaseChecksSections,
  sandboxGrantsSections,
  licencesSections,
  sandboxSections,
  hardeningSections,
  capabilitiesSections,
} from "./suite/release.js"
import {
  cryptoBenchSections,
  p256SeamsSections,
  cryptoChecksSections,
  cryptoX509RandomWasmSections,
  cryptoPkiSections,
  cryptoPkiPublicSuffixSections,
  ctAsmConstantTimeSections,
  cryptoDitSections,
} from "./suite/crypto.js"
import {
  netTcpSections,
  netMssSections,
  netUdpSections,
  netTlsTcpSections,
  fileServerSections,
  netStartupSections,
  netLimitsSections,
  hostSocketSections,
  netMultipartSections,
  netStaticSections,
  netUrlEncodeSections,
  netSseAllocSections,
  netRelayF64Sections,
  netHttpServerFlushSections,
  netHttp2TlsClockSections,
} from "./suite/net.js"
import {
  nishRunnerSections,
  wasiLinksSections,
  wasmHostExportsSections,
  gameInstallSections,
  hostDatagramE2eSections,
  closureSignalsWasiSections,
  signalsSections,
  pageBox3dSections,
  pageJoltSections,
  wasmSymbolsSections,
  pageSizesSections,
} from "./suite/wasm.js"
import {
  sanitizersSections,
  runtimeCacheSections,
  threadWasiSections,
  arrayChecksSections,
  cSymbolsSections,
  sizeBudgetsSections,
  parDstShortSections,
  threadChannelStringManySections,
  rt4NofollowSections,
  histogramAtomicSections,
  parMapVectorSections,
  fsExistsSyncThreadsLlSections,
  builderRuntimeSections,
  tiersSections,
} from "./suite/runtime.js"
import { stdFsmSections } from "./suite/fsm.js"
import { jsonViewsSections } from "./suite/json-views.js"
import { abiConformanceSections } from "./suite/abi-conformance.js"
import { stdPropertySections } from "./suite/property.js"
import { caseMappingSections } from "./suite/case.js"
import { securityCountsSections } from "./suite/security-counts.js"
import { simdSections, nishSimdSections, cpuLevelSections, jsonTokLanesSections } from "./suite/simd.js"
import { sqliteObjectsSections, sqliteWalFullSections } from "./suite/sqlite.js"
import {
  gfxDemosSections,
  gfxSections,
  uiProgramsSections,
  gfxMat4AllocSections,
  gfxPageScopeSections,
} from "./suite/gfx.js"
import { syncMainSections } from "./suite/sync-main.js"
import {
  memAwfySections,
  benchSections,
  pgoSections,
  netTlsResumeBenchSections,
  speedFlagsSections,
  tfbLockStressSections,
  wp68BeLoadSections,
  realtimeBenchSections,
} from "./suite/bench.js"
import {
  diagnosticsSections,
  portabilitySections,
  selfHostingSections,
  differentialSections,
  faultEvalSections,
  arrowCorpusSections,
  gatheredGuardSections,
} from "./suite/selfhost.js"
import { ciScopeSections, sectionReadsSections, workflowPermissionsSections } from "./suite/ci.js"
import { markStartUpOver } from "./suite/sections.js"
import { outputKeySections } from "./suite/output-key.js"
import { suiteBudgetSections } from "./suite/suite-budget.js"
import {
  breakWebSections,
  guideJsonLinesSections,
  playgroundLlvmSections,
  playgroundSections,
} from "./suite/docs.js"

markStartUpOver()
await fileSections()
await termSections()
await netTcpSections()
spawnFdsSections()
netMssSections()
fnrefWasiSections()
stdTemporalTzdataSections()
file2Sections()
await netUdpSections()
fnrefSections()
await netTlsTcpSections()
ioNishImportSections()
rejectConstRefusedInitializerSections()
await diagnosticsSections()
await memAwfySections()
portabilitySections()
const linkDealtAway = pickedLinkTests.filter((name) => linkShard(name) !== SHARD)
await poolLinkSelectedSections()

// `tests/link/builder_file_text` and `file_create_text` again, natively and
// under Node, for the file each leaves rather than what it prints (#3842): the
// link programs check its output, which says nothing about the bytes. Each runs
// where that program does, and is reported as part of it.
const comparedFiles = ["builder_file_text", "file_create_text"]
// The twin's constructor is public JavaScript, so it is what refuses the
// descriptor the checker refuses in a program (NL2407).
const forgedUnderNode = () => {
  const ran = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      'const { FileWriter } = await import("./runtime/core/host.mjs"); try { new FileWriter(1) } catch (e) { console.log(String(e)) }',
    ],
    { cwd: root, encoding: "utf8", timeout: 60000 }
  )
  return {
    kind: "check",
    label: "link/file_create_text: `new FileWriter(1)` throws under Node",
    ok: ran.status === 0 && ran.stdout === "TypeError: a FileWriter is made by fileCreate(path)\n",
    detail: `exit ${ran.status}\n${ran.stdout}${ran.stderr}`,
  }
}
for (const name of pickedLinkTests.filter((n) => comparedFiles.includes(n) && linkShard(n) === SHARD)) {
  const entry = path.join(linkDir, name, "main.ts")
  const exe = path.join(buildDir, `${name}-bytes`)
  const wrote = path.join(buildDir, `${name}.txt`)
  const built = spawnNish([entry, "--link", exe, "-o", `${exe}-ir/`], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
  })
  const fileFrom = (run) => {
    fs.rmSync(wrote, { force: true })
    const ran = run()
    const bytes = fs.existsSync(wrote) ? fs.readFileSync(wrote) : Buffer.alloc(0)
    return { ok: ran.status === 0, bytes, said: `exit ${ran.status}, ${bytes.length} bytes\n${ran.stderr}` }
  }
  const native = fileFrom(() =>
    built.status === 0 ? spawnSync(exe, { cwd: root, encoding: "utf8", timeout: 60000 }) : built
  )
  const hosted = fileFrom(() => runFixtureUnderNode(entry, "utf8"))
  reportCase({
    steps: [
      {
        kind: "check",
        label: `link/${name}: the file it writes is the same natively and under Node`,
        ok: native.ok && hosted.ok && native.bytes.length > 0 && native.bytes.equals(hosted.bytes),
        detail: `native: ${native.said}\nNode: ${hosted.said}`,
      },
      ...(name === "file_create_text" ? [forgedUnderNode()] : []),
    ],
  })
}
await selfHostingSections()

// The end of a sharded run's split: shard 1 names the link programs it dealt
// away, and every other shard names everything after this point and stops.
if (linkDealtAway.length > 0) {
  const byShard = new Map()
  for (const name of linkDealtAway) {
    byShard.set(linkShard(name), (byShard.get(linkShard(name)) ?? 0) + 1)
  }
  for (const [i, count] of [...byShard].sort((a, b) => a[0] - b[0])) {
    delegate(`${count} tests/link program(s)`, shardJob(i))
  }
}
if (irDelegated > 0) {
  delegate(
    `the compile's checks of ${irDelegated} tests/link program(s) (--delegate-ir-checks)`,
    "ci.yml's `test` job, which runs every tests/link program on Linux"
  )
}
await cryptoBenchSections()
sanitizersSections()
nishRunnerSections()
await benchSections()
runtimeCacheSections()
stdFsmSections()
jsonViewsSections()
abiConformanceSections()
stdPropertySections()
caseMappingSections()
sqliteObjectsSections()
await crossLinkSections()
await androidSections()
await fileServerSections()
breakWebSections()
gfxDemosSections()
differentialSections()
p256SeamsSections()
netStartupSections()
threadWasiSections()
cryptoChecksSections()
await arrayChecksSections()
simdSections()
cliChecksSections()
await releaseChecksSections()
cSymbolsSections()
await runCacheSections()
netLimitsSections()
sandboxGrantsSections()
await wasiLinksSections()
sizeBudgetsSections()
pgoSections()
await licencesSections()
await faultEvalSections()
sqliteWalFullSections()
gfxSections()
await hostSocketSections()
jsonCoerceCorpusSections()
uiProgramsSections()
securityCountsSections()

// A filtered run's `tail` groups are shard 1's, and the line below names them.
for (const [key, section] of Object.entries(DEALT_SECTIONS)) {
  if (section.selected && SHARD !== sectionShard(key) && !(only && section.tail)) {
    delegate(section.name, shardJob(sectionShard(key)))
  }
}
if (SHARD > 1) {
  delegate("every section after the tests/link programs that is not dealt", shardJob(1))
  summarise()
}
await ciScopeSections()
sectionReadsSections()
classPrivateSections()
await workflowPermissionsSections()
stdRelativeImportSections()
buildIdSections()
cryptoX509RandomWasmSections()
netMultipartSections()
cryptoPkiSections()
parDstShortSections()
netTlsResumeBenchSections()
threadChannelStringManySections()
sandboxSections()
await netStaticSections()
unsafeGetSetSections()
nishSimdSections()
rt4NofollowSections()
arenaUsingExitPathsSections()
stdRandomReversedSections()
stdTermSections()
histogramAtomicSections()
runFfiStringChecksSections()
parMapVectorSections()
stdJsonTokenizerSections()
netUrlEncodeSections()
await stdTextIndexOfSections()
rangeExportSections()
cpuLevelSections()
hardeningSections()
arrowCorpusSections()
linkSpecimensSize0Sections()
fsExistsSyncThreadsLlSections()
capabilitiesSections()
ctorEmptyInitSections()
cImportSections()
wasmHostExportsSections()
gfxMat4AllocSections()
fnrefEscapeJoinHeapSections()
guideJsonLinesSections()
ajvAnswersSections()
jsonTokLanesSections()
fbS4CountedPanicsSections()
speedFlagsSections()
playgroundLlvmSections()
hostDatagramE2eSections()
await gameInstallSections()
await playgroundSections()
closureNoAllocSections()
await closureSignalsWasiSections()
genConstraintIfaceMethodSections()
cImport2Sections()
cryptoPkiPublicSuffixSections()
signalsSections()
netSseAllocSections()
await ctAsmConstantTimeSections()
await interopLibSections()
await hppSections()
await rustSections()
tfbLockStressSections()
cryptoDitSections()
await netRelayF64Sections()
await stdJsonValueRangesSections()
builderRuntimeSections()
netHttpServerFlushSections()
wp68BeLoadSections()
pageSizesSections()
await realtimeBenchSections()
gfxPageScopeSections()
yamlJsonOptionsNodeSections()
gatheredGuardSections()
await stdJsonRecoverSections()
netHttp2TlsClockSections()
await wasmSymbolsSections()
tiersSections()
pageCSections()
await pageJoltSections()
pageBox3dSections()
await outputKeySections()
await linkGroupsSections()
syncMainSections()
ciCostSections()
codeReservationsSections()
suiteBudgetSections()

summarise()
