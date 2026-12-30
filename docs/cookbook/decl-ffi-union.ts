enum Tag {
  Key = 1,
  Ratio = 2,
}
interface KeyEvent {
  readonly type: Tag.Key
  key: i32
}
interface RatioEvent {
  readonly type: Tag.Ratio
  ratio: f64
}
declare class Event {
  type: i32
  data: KeyEvent | RatioEvent
}
declare function nextEvent(event: Event): void

export const main = (): i32 => {
  const event = new Event()
  nextEvent(event)
  const data = event.data
  return data.type === Tag.Key ? data.key : -1
}
