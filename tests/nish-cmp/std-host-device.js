// WP115 S5: nish/host/device is a module the seed's standard library lacks.
const changelog = "nish/host/device, vibrate and share"
const why =
  "a case new in this change: it imports nish/host/device, which the reference's standard library does not have, so the reference refuses it"

export const declared = [
  "tests/link/std_host_device/main.ts",
  "tests/link/std_host_device_wasm32/main.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
