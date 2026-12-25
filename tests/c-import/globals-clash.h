/* WP99 S8: a name C has twice. The struct's class keeps it, then the
   variable, then the macro. */
struct counter { int count; };
extern struct counter counter;
extern int total;
#define total 7
