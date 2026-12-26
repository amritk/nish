// What each borrower does when its pool refuses a buffer it gives back: the
// record reader answers false, and the TLS, HTTP/2, HTTP/3 and QUIC stream
// layers fail the connection with their internal error. The checks are in
// `checks.ts`.
import { misgivenChecks } from "./checks";

export const main = (): i32 => misgivenChecks();
