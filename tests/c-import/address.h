// WP99 S25: a C array global is bound as its address, `CAddress`.
#include "nested/chain.h"
typedef int address_row[4];
typedef volatile int address_live[4];
typedef address_live address_live_alias;
typedef volatile int address_live_int;
typedef struct { int a; } address_point;
typedef struct { volatile int a; } address_port;
typedef struct { address_port ports[2]; } address_bank;
typedef struct { address_bank bank; } address_board;
typedef struct { int a; struct { volatile int b; }; } address_joined;
typedef struct { struct { address_bank c; } named; } address_wrapped;
typedef struct {
  union { int a; float b; };
  address_port *port;
  struct { volatile int c; } *unnamed;
  void (*hook)(int);
} address_plain;
typedef address_port address_port_row[2];
typedef address_port_row address_port_alias;
typedef struct { address_port_row rows[3]; } address_rack;
// A result is by value too: c-import does not tell it from a field.
typedef struct { struct { volatile int e; } (*give)(int); } address_giver;

extern const char address_version[];
extern unsigned char address_bytes[8];
extern int address_ints[4];
extern address_row address_named;
extern address_row address_rows[3];
extern int address_grid[3][4];
extern address_point address_points[2];
// Nothing in it is `volatile` by value: only what `port` and `unnamed` point at is.
extern address_plain address_plains[2];
// 2^32 paths lead to the innermost struct, so each struct is asked once.
extern struct chain32 address_chains[2];
extern const char *address_names[2];
extern void (*address_hooks[3])(int);

// An array of pointers to functions that return a function pointer.
extern void (*(*address_hook_makers[3])(int))(int);
// An enum without a name, declared after a struct whose `volatile` is behind a pointer.
struct address_kinds { struct { volatile int a; } *before; enum { KIND_A, KIND_B } kind; int n; };
extern struct address_kinds address_kinded[2];
// No Nish type, and read well enough to know it is not `volatile`.
extern __int128 address_wide[2];
struct address_widest { __int128 wide; };
extern struct address_widest address_wides[2];

// Not bound: `readCBytes` may merge or drop a read that C must see happen.
extern volatile int address_volatile[3];
extern address_live address_volatile_named;
extern address_live_alias address_volatile_aliased;
// clang resolves no typedef under an array.
extern address_live address_volatile_rows[2];
extern address_live_int address_volatile_ints[2];
extern int *volatile address_volatile_pointers[4];
extern void (*volatile address_volatile_hooks[3])(int);
extern address_port address_ports[2];
// The `volatile` field sits in an array field, two structs down, or in a
// struct the header gives no name.
extern address_bank address_banks[2];
extern address_board address_boards[2];
extern address_joined address_joins[2];
extern address_wrapped address_wraps[2];
// The element is a typedef of an array of them, here or in a field.
extern address_port_row address_port_rows[3];
extern address_port_alias address_port_aliases[3];
extern address_rack address_racks[2];
extern address_giver address_givers[2];
// clang spells both structs `address_twin`, so either may be the one meant.
typedef struct { volatile int a; } address_twin;
struct address_twin { address_twin member[2]; };
extern struct address_twin address_twins[2];
struct address_twin2 { int a; };
typedef struct { volatile int a; } address_twin2;
extern address_twin2 address_twins2[2];
typedef struct { int a; } address_twin3;
struct address_twin3 { volatile int a; struct address_inner { volatile int b; } inner; };
extern struct address_twin3 address_twins3[2];
extern struct address_inner address_inners[2];
struct address_twin4 { volatile int a; };
typedef struct { int a; } address_twin4;
extern struct address_twin4 address_twins4[2];

// A class may not take the name of the type an array is declared as.
struct CAddress { int a; };
int address_reserved(struct CAddress *p);

// Not an array: C's own pointer variable, whose pointee has no Nish type.
extern int (*address_pointer)[4];

// Pointers too, however many brackets the type holds: to an array, and to a
// function with a parameter that is one.
extern void (*(*address_to_hooks)[3])(int);
extern int (*(*address_to_maker)(int (*)[3]))(int);

// An array of such pointers, named or in a field, binds as `int (*x[2])[4]` does.
typedef int (*address_row_ptr)[4];
typedef int (*(*address_row_maker)(void))[4];
struct address_rows { int (*rows)[4]; int n; };
extern int (*address_rows_direct[2])[4];
extern address_row_ptr address_rows_named[2];
extern address_row_maker address_row_makers[2];
extern struct address_rows address_rows_held[2];
// Not bound: here the pointer itself is `volatile`.
typedef int (*volatile address_row_slot)[4];
struct address_row_slots { int (*volatile rows)[4]; };
extern address_row_slot address_row_register[2];
extern struct address_row_slots address_row_registers[2];

// Not bound: what `typeof` names is not followed, and here it is `volatile`.
extern volatile int address_register;
typedef __typeof__(address_register) address_register_type;
extern address_register_type address_registers[4];
struct address_device { address_register_type value[2]; };
extern struct address_device address_devices[2];
// `_Atomic` is one answer, through a typedef or not.
typedef _Atomic int address_atomic;
extern address_atomic address_atomics[3];
extern _Atomic int address_atomics_direct[3];
// A typedef of an array of a struct without a name, as a field.
typedef struct { volatile int a; } address_pair[2];
struct address_pairs { address_pair pair; };
extern struct address_pairs address_paired[2];
// A nullability word beside the typedef does not hide what it names.
typedef int *volatile address_slot;
extern address_slot _Nonnull address_slots[2];
// Nor does `restrict`, which clang writes before the name wherever the header
// has it: not for a pointer to an array, nor for one to a scalar.
extern restrict address_row_slot address_restrict_rows[2];
extern address_row_slot restrict address_restrict_rows_after[2];
extern const restrict address_row_slot address_restrict_rows_const[2];
struct address_restrict_row { restrict address_row_slot rows[2]; };
extern struct address_restrict_row address_restrict_rows_held[2];
typedef restrict address_row_slot address_restrict_slot;
extern address_restrict_slot address_restrict_rows_named[2];
extern restrict address_slot address_restrict_slots[2];
// Bound: the pointers are `restrict` and not `volatile`.
extern restrict address_row_ptr address_restrict_plain[2];
