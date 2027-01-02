# Costs: base 4439cb22 against this change

CPU: Intel(R) Xeon(R) Processor @ 2.80GHz, 4 CPUs, L2 4 MiB, L3 33 MiB. Median [min..max].
`base2` is a second run of the base, so its paired ratio is the noise.

Rerun: `python3 wip/cost/run.py BASE_NISH NEW_NISH OUTDIR [ROUNDS] [REQUESTS] [CONNS] [PAGE_BYTES] [ROUTES]`,
`cmd.py ROUNDS NAME=CMD ...`, `limit.py BASE NEW DIR [ROUNDS]`.

## HttpServer, 8 connections, 9 rounds of 100,000 requests, 4,096-byte page

| Route | Side | CPU us/request | p50 us | p99 us | Peak KiB | Paired CPU |
| --- | --- | --- | --- | --- | --- | --- |
| fill (released before too) | base | 13.18 [9.91..15.01] | 92.8 | 249.9 | 2,796 | |
| | base2 | 13.76 [11.78..20.19] | 99.2 | 253.8 | 2,824 | 1.066 [0.868..1.549] |
| | new | 12.99 [10.92..14.44] | 89.1 | 247.8 | 2,816 | 0.930 [0.846..1.325] |
| parts (the base leaks 8 KiB a request) | base | 21.73 [20.14..26.51] | 162.3 | 390.2 | 856,508 | |
| | base2 | 19.92 [14.91..22.10] | 145.2 | 352.7 | 856,580 | 0.910 [0.562..1.060] |
| | new | 13.27 [11.33..14.89] | 94.0 | 252.5 | 2,800 | 0.585 [0.495..0.690] |

## The same, 1 connection, 7 rounds of 20,000 requests

| Route | Side | CPU us/request | p50 us | p99 us | Peak KiB | Paired CPU |
| --- | --- | --- | --- | --- | --- | --- |
| fill | base | 29.46 [28.34..30.81] | 45.3 | 89.5 | 2,480 | |
| | base2 | 29.18 [28.46..29.65] | 45.3 | 89.4 | 2,492 | 0.993 [0.947..1.044] |
| | new | 29.38 [28.58..30.25] | 45.1 | 91.9 | 2,480 | 1.001 [0.980..1.018] |
| parts | base | 32.24 [31.93..32.81] | 48.7 | 95.5 | 173,224 | |
| | base2 | 32.40 [31.66..35.28] | 48.8 | 96.1 | 173,268 | 1.010 [0.977..1.105] |
| | new | 28.96 [28.40..30.31] | 45.0 | 88.4 | 2,492 | 0.894 [0.877..0.949] |

## The cost of the scope on a small function (`leaf.ts`)

| Mode | base ms | base2 paired | new ms | new paired |
| --- | --- | --- | --- | --- |
| width, scoped on both, 20M calls, 15 rounds | 324.2 [320.5..334.9] | 1.006 [0.972..1.085] | 313.0 [309.2..349.9] | 0.971 [0.927..1.067] |
| labels, newly scoped, 2M calls, 21 rounds | 275.4 [273.7..289.4] | 0.999 [0.952..1.036] | 282.3 [279.3..285.4] | 1.024 [0.970..1.041] |

`labels` pays about 3.5 ns a call of about 138 ns.

## Compiling

The compiler on its own source, to IR, 7 rounds: 4,008.5 [3,861.2..4,209.5] ms to 3,899.2
[3,830.9..4,379.0] ms, paired 0.986 [0.935..1.040], base2 1.003 [0.932..1.314]: within noise. Peak
memory +0.1 %. Compiler text +13,872 bytes (+0.15 %), measured before NL9019 was removed.

One function with a chain of N holders, 5 rounds, ms:

| N | chain base | chain new | fan base | fan new |
| --- | --- | --- | --- | --- |
| 125 | 13.5 | 14.7 | 12.5 | 13.8 |
| 250 | 25.1 | 30.1 | 23.3 | 27.7 |
| 500 | 64.7 | 85.3 | 58.7 | 76.9 |
| 990 | 233.7 | 331.4 | 219.8 | 304.0 |
| 1,100 | 285.4 | 397.1 | 263.3 | 373.3 |
| 2,000 | 873.4 | 1,083.3 | 805.8 | 1,170.6 |

Both sides grow quadratically; the new one adds up to 45 %, without a jump at the 1,000 limit.
