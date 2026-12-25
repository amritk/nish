/** Reached by nothing `main.ts` imports, so its layout stays out of that module. */
export class Unrelated {
  only: i32

  constructor(only: i32) {
    this.only = only
  }

  read(): i32 {
    return this.only
  }
}

/** The low bounds cover the numbers the compiler gives this program's own types. */
export class Settings {
  from13: integer<13, 99> = 13
  from14: integer<14, 99> = 14
  from15: integer<15, 99> = 15
  from16: integer<16, 99> = 16
  from17: integer<17, 99> = 17
  from18: integer<18, 99> = 18
  from19: integer<19, 99> = 19
  from20: integer<20, 99> = 20
  from21: integer<21, 99> = 21
  from22: integer<22, 99> = 22
  from23: integer<23, 99> = 23
  from24: integer<24, 99> = 24
  from25: integer<25, 99> = 25
  from26: integer<26, 99> = 26
  from27: integer<27, 99> = 27
  from28: integer<28, 99> = 28
  from29: integer<29, 99> = 29
  from30: integer<30, 99> = 30
  from31: integer<31, 99> = 31
  from32: integer<32, 99> = 32
}

export const settings = (): Settings => {
  const made = new Settings()
  if (new Unrelated(20).read() === 20) {
    made.from13 = 21
  }
  return made
}
