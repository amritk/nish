/* WP99 S8: `allow` picks variables as it picks functions. */
#include "globals-clash.h"
int zz_open(void);
extern int zz_count;
extern int yy_count;
extern int other_count;
/* Only a function the overrides leave out takes this one. */
struct yy_only { union { int a; float b; }; };
int yy_take(struct yy_only *);
struct yy_handle;
int yy_close(struct yy_handle *);
/* A function the overrides leave out gives its name back to the struct. */
struct yy_same { int a; };
int yy_same(struct yy_same *);
int zz_same(struct yy_same *);
