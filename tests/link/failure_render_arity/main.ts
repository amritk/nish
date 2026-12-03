// The render calls are queries of one error (NL2847): `errorChain` and
// `errorText` take exactly one, the render methods none, and a head that is
// no error type is refused (NL2831).
export const main = (): void => {
  const e = Failure.internal("BAD", "read failed")
  const a = errorChain(e, e)
  const b = errorText()
  const c = e.toLogJson("x")
  const d = e.toPublic(1)
  const f = e.toPublicJson(true)
  const g = errorText(4)
  console.log(`${a.length} ${b} ${c} ${d.code} ${f} ${g}`)
}
