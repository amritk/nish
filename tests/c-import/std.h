/* What it declares depends on the C standard: `std.flags.json` gives
 * `--std c11`, and clang's own default is a later one. */
#define STD_VERSION __STDC_VERSION__

#if __STDC_VERSION__ == 201112L
int std_is_c11(void);
#else
int std_is_another(void);
#endif
