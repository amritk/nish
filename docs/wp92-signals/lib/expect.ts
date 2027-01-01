// What a sketch checks: each line prints, and a wrong one makes the run exit 1.

export const expect = (what: string, got: boolean): void => {
  console.log(`${got ? 'ok  ' : 'FAIL'} ${what}`)
  if (!got) {
    process.exit(1)
  }
}
