/* What nish/gfx/mesh's C half (runtime/gfx/nish-gfx.c, "the meshes") refuses.
 * std/gfx/mesh.ts checks most of it first, so no Nish program reaches these
 * guards: this one makes the calls itself. tests/gfx/checks/meshes.js builds it
 * against the shim, and against a copy of the shim for each guard taken out.
 * It answers 77 when no adapter does. */
#include "nish-gfx.h"

#include <stdint.h>
#include <stdio.h>

/* The shim exports these to a linked program, and to nothing that includes its
 * header. */
void *nishgfx_meshes_bind(NishGfxDevice *dev);
void nishgfx_meshes_unbind(void *lend);
int32_t nishgfx_meshes_drawable(int32_t mesh, uint32_t stride);
void nishgfx_meshes_write_instances(const float *data, size_t count, size_t floats);
void nishgfx_pass_draw_mesh(NishGfxPass *p, int32_t mesh, int32_t last, uint32_t first, uint32_t instances);
int32_t nishPageGfxMeshNew(uint32_t floats, uint32_t indices, uint32_t flags);
int32_t nishPageGfxMeshVertices(int32_t mesh, uint32_t to, const float *data, uint32_t at, uint32_t n);
int32_t nishPageGfxMeshIndices(int32_t mesh, uint32_t to, const int32_t *data, uint32_t at, uint32_t n);

#define FLOATS_MAX 33554432u
#define INDICES_MAX 33554432u
#define WINDOW 65536u

static const float corners[WINDOW + 4];
static int32_t order[WINDOW + 4];

static uint32_t buffers(NishGfxDevice *dev) { return nishgfx_device_created(dev, NISHGFX_CREATED_BUFFERS); }

/* NULL, or what was not refused. */
static const char *lends(NishGfxDevice *dev) {
  if (nishPageGfxMeshNew(12, 3, 0) != 0) return "a mesh with no device lent was not refused";
  if (nishgfx_meshes_bind(NULL) != NULL) return "a null device was lent";
  void *lend = nishgfx_meshes_bind(dev);
  if (lend == NULL || nishgfx_meshes_bind(dev) != NULL) return "a device was not lent once";
  if (nishPageGfxMeshNew(12, 3, 0) != 1) return "the first mesh is not 1";
  nishgfx_meshes_unbind(dev);
  if (nishPageGfxMeshNew(12, 3, 0) != 2) return "a pointer that is no lend ended it";
  if (nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 1) return "a mesh's vertices were refused";
  nishgfx_meshes_unbind(lend);
  if (nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 0) return "a mesh outlived its lend";
  return NULL;
}

static const char *declares(NishGfxDevice *dev) {
  void *lend = nishgfx_meshes_bind(dev);
  uint32_t before = buffers(dev);
  if (nishPageGfxMeshNew(0, 3, 0) != 0) return "a mesh of no vertices was not refused";
  if (nishPageGfxMeshNew(12, 0, 0) != 0) return "a mesh of no indices was not refused";
  if (nishPageGfxMeshNew(12, 3, 2) != 0) return "an unknown flag was not refused";
  if (nishPageGfxMeshNew(FLOATS_MAX + 1, 3, 0) != 0) return "vertices past 128 MiB were not refused";
  if (nishPageGfxMeshNew(12, INDICES_MAX + 1, 0) != 0) return "indices past 64 MiB were not refused";
  if (buffers(dev) != before) return "a refused mesh made a buffer";
  if (nishPageGfxMeshNew(FLOATS_MAX, 3, 0) != 1) return "the meshes of an earlier lend were counted";
  if (nishPageGfxMeshNew(1, 3, 0) != 0) return "vertices past 128 MiB together were not refused";
  nishgfx_meshes_unbind(lend);
  lend = nishgfx_meshes_bind(dev);
  /* An odd count takes the half word after it too. */
  if (nishPageGfxMeshNew(12, INDICES_MAX - 3, 0) != 1 || nishPageGfxMeshNew(12, 1, 0) != 2)
    return "the indices of an earlier lend were counted";
  if (nishPageGfxMeshNew(12, 1, 0) != 0) return "indices past 64 MiB together were not refused";
  nishgfx_meshes_unbind(lend);
  return NULL;
}

static const char *packs(NishGfxDevice *dev) {
  void *lend = nishgfx_meshes_bind(dev);
  uint32_t before = buffers(dev);
  for (int32_t i = 1; i <= 1024; i++)
    if (nishPageGfxMeshNew(12, 3, 0) != i) return "one of 1,024 meshes was refused";
  if (nishPageGfxMeshNew(12, 3, 0) != 0) return "a mesh past 1,024 was not refused";
  if (buffers(dev) != before + 2) return "1,024 small meshes do not share two buffers";
  nishgfx_meshes_unbind(lend);
  lend = nishgfx_meshes_bind(dev);
  before = buffers(dev);
  /* 4 MiB of vertices fill a buffer, so the next mesh opens another; one float
   * more has a buffer of its own, and the mesh after it still shares. */
  if (nishPageGfxMeshNew(1048576, 3, 0) != 1 || buffers(dev) != before + 2) return "4 MiB do not fill one buffer";
  if (nishPageGfxMeshNew(12, 3, 0) != 2 || buffers(dev) != before + 3) return "a full buffer took another mesh";
  if (nishPageGfxMeshNew(1048577, 3, 0) != 3 || buffers(dev) != before + 4) return "a large mesh has no buffer of its own";
  if (nishPageGfxMeshNew(12, 3, 0) != 4 || buffers(dev) != before + 4) return "a mesh after a large one does not share";
  nishgfx_meshes_unbind(lend);
  return NULL;
}

static const char *writes(NishGfxDevice *dev) {
  void *lend = nishgfx_meshes_bind(dev);
  if (nishPageGfxMeshNew(WINDOW + 4, WINDOW + 3, 0) != 1 || nishPageGfxMeshNew(12, 3, 0) != 2)
    return "a mesh was refused";
  if (nishPageGfxMeshVertices(INT32_MIN, 0, corners, 0, 12) != 0 || nishPageGfxMeshIndices(INT32_MIN, 0, order, 0, 2) != 0)
    return "a negative mesh was not refused";
  if (nishPageGfxMeshVertices(INT32_MAX, 0, corners, 0, 12) != 0 || nishPageGfxMeshIndices(INT32_MAX, 0, order, 0, 2) != 0)
    return "a mesh that was not declared was not refused";
  if (nishPageGfxMeshVertices(0, 0, NULL, 0, 12) != 0) return "null vertices were not refused";
  if (nishPageGfxMeshIndices(0, 0, NULL, 0, 2) != 0) return "null indices were not refused";
  if (nishPageGfxMeshVertices(0, 0, corners, 0, 0) != 0) return "a window of no vertices was not refused";
  if (nishPageGfxMeshIndices(0, 0, order, 0, 0) != 0) return "a window of no indices was not refused";
  if (nishPageGfxMeshVertices(0, 0, corners, 0, WINDOW + 1) != 0) return "a window past 65,536 vertices was not refused";
  if (nishPageGfxMeshIndices(0, 0, order, 0, WINDOW + 2) != 0) return "a window past 65,536 indices was not refused";
  if (nishPageGfxMeshVertices(1, 4, corners, 0, 4) != 0) return "vertices out of turn were not refused";
  if (nishPageGfxMeshIndices(1, 2, order, 0, 1) != 0) return "indices out of turn were not refused";
  if (nishPageGfxMeshVertices(1, 0, corners, 0, 13) != 0) return "vertices past the mesh were not refused";
  if (nishPageGfxMeshIndices(1, 0, order, 0, 4) != 0) return "indices past the mesh were not refused";
  if (nishPageGfxMeshIndices(1, 0, order, 0, 1) != 0) return "an odd window before the last was not refused";
  order[1] = 65536;
  if (nishPageGfxMeshIndices(1, 0, order, 0, 2) != 0) return "an index past 65,535 was not refused";
  order[1] = -1;
  if (nishPageGfxMeshIndices(1, 0, order, 0, 2) != 0) return "an index below 0 was not refused";
  order[1] = 0;
  nishgfx_meshes_unbind(lend);
  return NULL;
}

static const char *draws(NishGfxDevice *dev) {
  void *lend = nishgfx_meshes_bind(dev);
  if (nishPageGfxMeshNew(12, 5, 0) != 1) return "a mesh was refused";
  if (nishgfx_meshes_drawable(INT32_MIN, 12) != 0) return "a negative mesh is drawable";
  order[1] = 3; /* the largest, in the window before the last */
  if (nishPageGfxMeshIndices(0, 0, order, 0, 4) != 1 || nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 1)
    return "a window inside its mesh was refused";
  if (nishgfx_meshes_drawable(0, 12) != 0) return "a mesh short of an index is drawable";
  if (nishPageGfxMeshIndices(0, 4, order, 0, 1) != 1) return "the last odd window was refused";
  order[1] = 0;
  if (nishgfx_meshes_drawable(0, 12) != 1) return "a whole mesh is not drawable";
  if (nishgfx_meshes_drawable(0, 0) != 0) return "a stride of 0 is drawable";
  if (nishgfx_meshes_drawable(0, 16) != 0) return "an index past the vertices is drawable";
  if (nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 0) return "a whole mesh was written again";
  if (nishPageGfxMeshNew(12, 2, 0) != 2 || nishPageGfxMeshIndices(1, 0, order, 0, 2) != 1 ||
      nishPageGfxMeshVertices(1, 0, corners, 0, 8) != 1)
    return "a window inside its mesh was refused";
  if (nishgfx_meshes_drawable(1, 12) != 0) return "a mesh short of a vertex is drawable";
  nishgfx_pass_draw_mesh(NULL, 0, -1, 0, 1);
  nishgfx_meshes_unbind(lend);
  return NULL;
}

static const char *moves(NishGfxDevice *dev) {
  void *lend = nishgfx_meshes_bind(dev);
  if (nishPageGfxMeshNew(12, 3, 1) != 1 || nishPageGfxMeshIndices(0, 0, order, 0, 3) != 1)
    return "a changing mesh was refused";
  if (nishgfx_meshes_drawable(0, 12) != 1) return "a changing mesh is not drawable before a write";
  if (nishPageGfxMeshVertices(0, 8, corners, 0, 4) != 1 || nishPageGfxMeshVertices(0, 2, corners, 0, 3) != 1 ||
      nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 1 || nishPageGfxMeshVertices(0, 0, corners, 0, 12) != 1)
    return "a changing mesh was not written where asked";
  if (nishgfx_meshes_drawable(0, 12) != 1) return "a changing mesh is not drawable after a write";
  /* 12 floats less 13 wraps, so the room left cannot refuse this one. */
  if (nishPageGfxMeshVertices(0, 13, corners, 0, 1) != 0) return "a write from past a changing mesh was not refused";
  if (nishPageGfxMeshVertices(0, 12, corners, 0, 1) != 0 || nishPageGfxMeshVertices(0, 8, corners, 0, 5) != 0)
    return "a write past a changing mesh's end was not refused";
  nishgfx_meshes_unbind(lend);
  return NULL;
}

static const char *instances(NishGfxDevice *dev) {
  uint32_t before = buffers(dev);
  nishgfx_meshes_write_instances(corners, WINDOW, 4);
  void *lend = nishgfx_meshes_bind(dev);
  nishgfx_meshes_write_instances(NULL, WINDOW, 4);
  nishgfx_meshes_write_instances(corners, WINDOW, 0);
  if (buffers(dev) != before) return "a frame of no instances made a buffer";
  nishgfx_meshes_write_instances(corners, 4, 5);
  if (buffers(dev) != before) return "instances past their array were not refused";
  nishgfx_meshes_write_instances(corners, WINDOW + 1, WINDOW + 1);
  if (buffers(dev) != before) return "instances past 65,536 floats were not refused";
  nishgfx_meshes_write_instances(corners, WINDOW, WINDOW);
  nishgfx_meshes_write_instances(corners, WINDOW, 4);
  if (buffers(dev) != before + 1) return "the frames' instances do not share one buffer";
  nishgfx_meshes_unbind(lend);
  lend = nishgfx_meshes_bind(dev);
  nishgfx_meshes_write_instances(corners, WINDOW, 4);
  if (buffers(dev) != before + 2) return "the instances outlived their lend";
  nishgfx_meshes_unbind(lend);
  return NULL;
}

int main(void) {
  static const char *(*const parts[])(NishGfxDevice *) = {lends, declares, packs, writes, draws, moves, instances};
  char msg[NISHGFX_ERROR_MESSAGE_MAX + 1];
  NishGfxInstance *inst = nishgfx_instance_create();
  NishGfxAdapter *adapter = nishgfx_adapter_request(inst, NULL, 0);
  if (adapter == NULL) {
    printf("no adapter\n");
    nishgfx_instance_release(inst);
    return 77;
  }
  NishGfxDevice *dev = nishgfx_device_request(inst, adapter);
  if (dev == NULL) {
    fprintf(stderr, "no device\n");
    return 1;
  }
  for (size_t i = 0; i < sizeof parts / sizeof parts[0]; i++) {
    const char *kept = parts[i](dev);
    if (kept != NULL) {
      fprintf(stderr, "%s\n", kept);
      return 1;
    }
  }
  if (nishgfx_error_next(dev, msg, sizeof msg) != NISHGFX_ERROR_NONE) {
    fprintf(stderr, "the device reported: %s\n", msg);
    return 1;
  }
  printf("every guard held\n");
  nishgfx_device_release(dev);
  nishgfx_adapter_release(adapter);
  nishgfx_instance_release(inst);
  return 0;
}
