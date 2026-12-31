// The two Android triples, which the last release refuses, and the save folder
// `nish/host/save-place` answers for a phone.
const changelog = "Nish programs build for Android"
const why =
  "the program names an Android triple: the reference has no such target and refuses it, and the candidate compiles it"

export const declared = [
  ...["ffi_by_value_android", "ffi_narrow_android"].map((name) => ({
    program: `tests/cases/${name}.ts`,
    file: "exit",
    changelog,
    why,
  })),
  ...["std_host_save", "std_host_save_wasm32"].map((name) => ({
    program: `tests/link/${name}/main.ts`,
    file: "save-place.ll",
    changelog,
    why: '`saveFolders` also compares its `system` with `"android"`, twice, so the module holds one more string and two more branches',
  })),
]
