# SENDs per response for bench/handler-ring/run.sh under BENCH_URING_STATS=1.
# poke.sh sends SIGUSR1 to every ring server process twice, at times ta and
# tb (CLOCK_MONOTONIC seconds, loadgen's clock), and each process prints a
# `uring-stats signal ... sends=N ...` line per ring set on stderr, N the
# SENDs its ring wrote since it started. The file is that stderr; the first
# `mark` signal lines answer the first signal and the rest the second (a
# listener's `uring-stats close` line is not read). The SENDs between the
# two are the second batch's sum less the first's; the responses between
# them are loadgen's window rate (`rps` in `line`) times tb - ta, the rate
# the window measured, not a count of those seconds' own responses.
#
#   awk -v mark=1 -v ta=712.1 -v tb=714.6 -v line="$line" -f sends.awk server.err
#
# Prints `sends_rsp=X.XXX sig_a=A sig_b=B`, A and B the signals' times in
# seconds after the window opened (loadgen's win_lo). sends_rsp is n/a when
# there is no first batch, the two batches differ in size (a set opened or
# closed between them, or a line never came), no response fell between
# them, or a signal fell outside [win_lo, win_hi]: one sent in the warmup or
# after the window would count SENDs at a rate the window did not measure.
BEGIN {
  nf = split(line, f, " ")
  for (i = 1; i <= nf; i++) { split(f[i], kv, "="); v[kv[1]] = kv[2] }
  lo = v["win_lo"] + 0
  hi = v["win_hi"] + 0
  rsp = v["rps"] * (tb - ta)
}
/^uring-stats signal / {
  n++
  s = 0
  for (i = 3; i <= NF; i++) if (substr($i, 1, 6) == "sends=") s = substr($i, 7) + 0
  if (n <= mark) a += s
  else b += s
}
END {
  where = (ta > 0 && hi > lo) ? sprintf(" sig_a=%.2f sig_b=%.2f", ta - lo, tb - lo) : " sig_a=n/a sig_b=n/a"
  if (mark <= 0 || n != 2 * mark || rsp <= 0 || hi <= lo || ta < lo || tb > hi) {
    print "sends_rsp=n/a" where
    exit
  }
  printf "sends_rsp=%.3f%s\n", (b - a) / rsp, where
}
