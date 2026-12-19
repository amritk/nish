interface T { timeValue: number }
export const main = (): void => {
  const d = new Date(0)
  const t: T = { ...d }
  console.log(t.timeValue)
}
