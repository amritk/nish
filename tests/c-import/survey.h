/*
 * The WP99 S0 survey fixture: one declaration per shape c-import binds today,
 * each called by scripts/interop-survey.mjs to prove the call costs nothing
 * over C's, and one per shape a later WP99 stage binds, which today is in the
 * module's Not bound list. A stage that binds a shape raises the bound count
 * tests/run.js pins for this header.
 */
#include <stdarg.h>
#include <stddef.h>
#include <stdint.h>
#include "survey/part.h"
#define NOTE(text) __attribute__((annotate(text)))

/* Bound today. */
typedef struct survey_db survey_db;
typedef struct survey_lock survey_lock;
typedef struct survey_pt { int32_t x; double y; } survey_pt;
enum survey_mode { SURVEY_READ, SURVEY_WRITE = 2 };

int32_t survey_i32(int32_t a, int32_t b);
uint32_t survey_u32(uint32_t a);
int64_t survey_i64(int64_t a);
uint64_t survey_u64(uint64_t a);
uint8_t survey_u8(uint8_t a);
uint16_t survey_u16(uint16_t a);
float survey_f32(float a);
double survey_f64(double a, float b);
void survey_void(void);
size_t survey_strlen(const char *s);
const char *survey_name(int32_t i) NOTE("nish:string");
int32_t survey_open(const char *path, survey_db **out NOTE("nish:out"));
int32_t survey_exec(survey_db *db, int64_t n);
void survey_close(survey_db *db);
int32_t survey_count(int32_t *out NOTE("nish:out"));
double survey_norm(const survey_pt *p);
int32_t survey_set_mode(enum survey_mode m);
survey_lock *survey_lock_new(void);
int32_t survey_lock_take(survey_lock *l);
void survey_lock_free(survey_lock *l);

/* WP99 S2: small signed integers, _Bool and plain char. */
int16_t survey_short(int16_t a);
signed char survey_schar(signed char a);
_Bool survey_bool(_Bool a);
int survey_char(char c);

/* WP99 S4: wider buffers and string arrays. */
double survey_sum_f64(const double *xs, size_t n);
int survey_exec_argv(const char *const *argv);

/* WP99 S5: a struct by value. */
survey_pt survey_pt_make(int32_t x, double y);
double survey_pt_len(survey_pt p);

/* WP99 S6: a union, a bitfield, a packed struct and an anonymous member. */
union survey_num { int32_t i; float f; };
struct survey_flags { unsigned a : 3; unsigned b : 5; };
struct __attribute__((packed)) survey_packed { uint8_t tag; uint32_t value; };
struct survey_anon { int32_t kind; union { int32_t i; float f; }; };
int32_t survey_num_get(const union survey_num *n);
int32_t survey_flags_get(const struct survey_flags *f);

/* WP99 S7: variadic calls and va_list. */
int survey_printf(const char *fmt, ...);
int survey_vprintf(const char *fmt, va_list ap);

/* WP99 S8: a C global. */
extern int32_t survey_global;

/* WP99 S9: a function-like macro and a static inline function. */
#define SURVEY_OPEN(p, out) survey_open((p), (out))
static inline int32_t survey_twice(int32_t x) { return x * 2; }

/* WP99 S10: a stored callback with user data, a function-pointer field and
   a function-pointer result. */
typedef void (*survey_cb)(void *user, int32_t event);
int32_t survey_on_event(survey_db *db, survey_cb cb, void *user);
struct survey_vtable { int32_t (*read)(void *self); };
survey_cb survey_current(survey_db *db);
