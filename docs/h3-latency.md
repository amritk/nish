# The HTTP/3 pacer's cost at 96 connections

Issue #700, after #694. The microsecond pacer (#694) fixed one connection's
1 ms stall; its acceptance run then measured −3.8% req/s and +3.4% CPU a
request at 100 B and c96m10, against a ±0.8% band, which the fix stage's own
run did not show. This record re-measures every scenario, profiles the
per-flight pacer work and records the decision.

*In progress.*
