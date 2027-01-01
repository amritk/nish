// Something with listeners, as the canvas, the document and the window are.
export const target = (extra = {}) => {
  const heard = new Map()
  const removeEventListener = (type, f) => {
    heard.get(type)?.delete(f)
    if (heard.get(type)?.size === 0) {
      heard.delete(type)
    }
  }
  return Object.assign(extra, {
    heard,
    addEventListener: (type, f, options) =>
      heard.set(type, (heard.get(type) ?? new Map()).set(f, options?.once === true)),
    removeEventListener,
    fire: (type, e = {}) => {
      for (const [f, once] of [...(heard.get(type) ?? [])]) {
        if (once) {
          removeEventListener(type, f)
        }
        f(e)
      }
    },
  })
}
