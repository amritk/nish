// An exponent literal is already a double when the parser hands it over, so
// past 2^53 it has been rounded: an i64 constant refuses to take that as exact.
const BIG: i64 = 1e18;
