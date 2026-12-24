// expect: exit 1 slice out of range
// Nine handlers of no parameters that each capture: the compiler stops on its own panic (issue 3507). Eight compile.
type Run = () => i32

class Command {
  run: Run
  constructor(run: Run) {
    this.run = run
  }
}

export const main = (): i32 => {
  const n: i32 = process.argv.length
  const commands: Command[] = []
  commands.push(new Command(() => n + 1))
  commands.push(new Command(() => n + 2))
  commands.push(new Command(() => n + 3))
  commands.push(new Command(() => n + 4))
  commands.push(new Command(() => n + 5))
  commands.push(new Command(() => n + 6))
  commands.push(new Command(() => n + 7))
  commands.push(new Command(() => n + 8))
  commands.push(new Command(() => n + 9))
  let sum: i32 = 0
  for (const command of commands) {
    sum = sum + command.run()
  }
  return sum - 54
}
