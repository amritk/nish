/* A header whose own include is in a directory only `-I` names. The macro's
 * value comes from that include, so the preprocessor run and the probe need
 * the directory as much as the declarations do. */
#include <include-dir-part.h>

#define INCLUDE_DIR_LIMIT (PART_LIMIT + 1)

/** Takes a type the included header names. */
int include_dir_use(part_size n);
/** Holds a tagged union of the included header. */
struct holds_part { int kind; union part_tagged data; };
int include_dir_holds(struct holds_part *p);
