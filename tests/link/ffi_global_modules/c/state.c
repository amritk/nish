/* The library `sys.ts` binds: C defines each variable once, and every module
   that names one reaches this storage. */
struct Spot {
  int x;
  int y;
};

const int limit = 12;
int level = 3;
struct Spot origin = {5, 6};

int level_in_c(void) { return level; }
