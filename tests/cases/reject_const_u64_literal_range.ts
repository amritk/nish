// A u64 literal past 2^64 - 1 has no u64 value, so the constant is refused.
const BIG: u64 = 0x1_0000_0000_0000_0000;
