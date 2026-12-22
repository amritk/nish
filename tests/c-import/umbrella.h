/* What lzma.h does: declares almost nothing itself and includes the headers
 * that do. `umbrella.flags.json` gives `--include umbrella`, which binds
 * those under umbrella/ and not the one under umbrella-near/. */
#include "umbrella/base.h"
#include "umbrella-near/near.h"
#include "umbrella/../umbrella/more.h"

/** Declared by the umbrella itself. */
int umbrella_own(base_code code);
