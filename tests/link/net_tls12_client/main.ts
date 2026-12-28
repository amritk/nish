// `nish/net/tls/client12`: the opt-in TLS 1.2 client against a sans-IO server
// that can break each rule of the profile.
import { clientSuite } from "./checks";

export const main = (): i32 => clientSuite();
