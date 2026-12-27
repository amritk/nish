/* No plain char crosses here, so the module records no signedness and builds
   for a target of either. A `char *` is bytes, the same under both. */
short chars_only_short(signed char c);
unsigned long chars_length(const char *s);
