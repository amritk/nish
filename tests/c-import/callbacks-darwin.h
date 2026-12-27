// A block is a pointer to an object, not to code, so no callback is passed as
// one. Clang reads blocks on Apple's targets.
int block_visit(int n, void (^f)(int));
int block_fine(int n, void (*f)(int));
