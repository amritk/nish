// The handler as a Node addon's export, over `dispatch`. `tests/suite/cli.js`
// builds it and drive.mjs calls both of its forms.
import { dispatch } from "nish/net/dispatch"
import { caps, handle, routes } from "./handler"

export const answer = async (input: u8[]): Promise<u8[]> =>
  await dispatch(routes(), caps(), handle, input, toI32(input.length))
