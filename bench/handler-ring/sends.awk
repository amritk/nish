# SENDs per response for bench/handler-ring/run.sh under BENCH_URING_STATS=1.
# run.sh sends SIGUSR1 to every ring server process twice inside the
# measured window, dt seconds apart, and each process prints a
# `uring-stats signal ... sends=N ...` line per ring set on stderr, N the
# SENDs its ring wrote since it started. The file is that stderr; the first
# `mark` signal lines answer the first signal and the rest the second (a
# listener's `uring-stats close` line is not read). The SENDs between the
# two are the second batch's sum less the first's; the responses between
# them are loadgen's window rate (`rps` in `line`) times dt, the rate the
# window measured, not a count of those seconds' own responses.
#
#   awk -v mark=1 -v dt=2.5 -v line="$line" -f sends.awk server.err
#
# Prints `sends_rsp=X.XXX`, or `sends_rsp=n/a` when there is no first batch,
# the two batches differ in size (a set opened or closed between them, or a
# line never came), or no response fell between them.
BEGIN {
  nf = split(line, f, " ")
  for (i = 1; i <= nf; i++) { split(f[i], kv, "="); v[kv[1]] = kv[2] }
  rsp = v["rps"] * dt
}
/^uring-stats signal / {
  n++
  s = 0
  for (i = 3; i <= NF; i++) if (substr($i, 1, 6) == "sends=") s = substr($i, 7) + 0
  if (n <= mark) a += s
  else b += s
}
END {
  if (mark <= 0 || n != 2 * mark || rsp <= 0) { print "sends_rsp=n/a"; exit }
  printf "sends_rsp=%.3f\n", (b - a) / rsp
}
