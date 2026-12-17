// The module that registers `visit`: C keeps it from `cb_keep`.
declare function cb_keep(f: (i: i32) => void): void
declare function cb_fire_kept(): void

const visit = (i: i32): void => {
  console.log(`visited ${i}`)
};

export const keep = (): void => {
  cb_keep(visit)
}

export const fireKept = (): void => {
  cb_fire_kept()
}
