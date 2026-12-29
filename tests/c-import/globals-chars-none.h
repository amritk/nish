/* A plain char variable that is listed and not bound: the struct's class keeps
   its name. So the module binds no plain char and records no sign, and a
   `char *` is a CPtr under either one. */
struct mark { int x; };
extern char mark;
extern signed char small;
extern char *text;
