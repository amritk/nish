/* The small signed integers and plain char as C variables (WP99 S2 and S8).
   Plain char crosses in one variable alone here, so the sign the module
   records comes from that variable. tests/suite/link.js also imports this for
   aarch64 Linux, where the sign is the other one. */
extern signed char small;
extern short wide;
extern const short floor_of;
extern _Bool ready;
extern char letter;
