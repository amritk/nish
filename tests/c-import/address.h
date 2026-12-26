// WP99 S25: a C array global is bound as its address, `CAddress`.
typedef int address_row[4];
typedef volatile int address_live[4];
typedef struct { int a; } address_point;
typedef struct { volatile int a; } address_port;

extern const char address_version[];
extern unsigned char address_bytes[8];
extern int address_ints[4];
extern address_row address_named;
extern address_row address_rows[3];
extern int address_grid[3][4];
extern address_point address_points[2];
extern const char *address_names[2];
extern void (*address_hooks[3])(int);

// Not bound: `readCBytes` may merge or drop a read that C must see happen.
extern volatile int address_volatile[3];
extern address_live address_volatile_named;
extern int *volatile address_volatile_pointers[4];
extern void (*volatile address_volatile_hooks[3])(int);
extern address_port address_ports[2];

// Not an array: C's own pointer variable, whose pointee has no Nish type.
extern int (*address_pointer)[4];
