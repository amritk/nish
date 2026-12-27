/* The C behind owned.h, for the round trip in tests/run.js: each call prints
   or returns something only the right arguments give. */
#include "owned.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
struct file {
  char n;
};
struct file *file_open(const char *p, int f) {
  setvbuf(stdout, NULL, _IONBF, 0);
  printf("open %s\n", p);
  if (f == 0)
    return NULL;
  struct file *x = malloc(sizeof *x);
  x->n = p[0];
  return x;
}
void file_close(struct file *f) {
  printf("close %c\n", f->n);
  free(f);
}
int file_read(struct file *f, uint8_t *b, size_t n) {
  memset(b, 9, n);
  return n;
}
int file_write(struct file *f, const uint8_t *b, uint32_t n) { return b[0] + n; }
void file_label(struct file *f, const char *l) { printf("label %s\n", l ? l : "null"); }
int file_tag(int k, struct file *f, const char *t) { return k + t[0]; }
int file_copy(struct file *t, struct file *f) { return t->n * 1000 + f->n; }
const char *file_error(const struct file *f) { return 0; }
int file_p(struct file *f, int a, int b) { return a * 10 + b; }
image *image_new(int w, int h, const char *t) {
  image *i = malloc(sizeof *i);
  i->width = w;
  i->height = h;
  return i;
}
int image_free(image *i) {
  puts("image_free");
  free(i);
  return 1;
}
int image_width(const image *i) { return i->width; }
void image_draw(image *i, struct file *f) { printf("draw %d %c\n", i->width, f->n); }
struct node {
  int d;
};
struct node *node_new(void) {
  struct node *n = malloc(4);
  n->d = 7;
  return n;
}
union cell *cell_new(void) { return 0; }
void pool_free(void *p) {
  puts("pool_free");
  free(p);
}
int node_depth(struct node *n) { return n->d; }
void file_finish(struct file *f) {}
