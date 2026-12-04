# Licence of the ported feed

The files here come from two places.

- `rec.ts` and `out.ts` are ported from the contest submission
  `submissions/nish-std-amritk` (`src/rec.ts` and `src/out.ts`) in the
  [twelve-dollar server challenge](https://github.com/arjaythedev/twelve-dollar-server-challenge)'s
  repository, at commit 64b01bfa. Each names the file it comes from and what
  was changed. `main.ts`'s `before` form is the submission's
  `readFeedCursors` (`src/server.ts`), its index walk and its writes ported
  into the bench's loop. The submission is the Nish contributors' own work,
  under the same MIT licence as this repository (its `LICENSE`, reproduced
  below), so it needs no third-party notice: this file records where it came
  from.
- `run.mjs`'s reference query is the challenge's `SPEC.md` post object with
  the feed's order and limit, under the challenge's MIT licence
  (`bench/sqlite/LICENSE.md`, whose notice `run.mjs` carries). The database
  is the one `bench/sqlite`'s seed makes; see that directory's licence.

`main.ts`'s `after` form, `widen` and `check`, and `run.mjs`'s loops are
written here.

The submission's licence, reproduced verbatim from its `LICENSE`:

```text
MIT License

Copyright (c) 2026 Nish contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
