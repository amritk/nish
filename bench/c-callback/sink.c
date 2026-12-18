/* The sinks both sides call, kept out of line so neither side's work is
 * folded away: a row count and a checksum of what each callback read. */
static volatile int rows;
static volatile int sum;

__attribute__((noinline)) void cb_sink_n(int n) {
  rows = rows + 1;
  sum = sum + n;
}

__attribute__((noinline)) void cb_sink_pp(const char *a, const char *b) {
  rows = rows + 1;
  sum = sum + (unsigned char)a[0] + (unsigned char)b[0];
}

__attribute__((noinline)) void cb_sink_len(int n) {
  rows = rows + 1;
  sum = sum + n;
}

int cb_bench_rows(void) { return rows; }

int cb_bench_sum(void) { return sum; }
