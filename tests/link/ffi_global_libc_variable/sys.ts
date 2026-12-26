// WP99 S8: `environ` and `stderr` are symbols the C library defines, as its
// functions are, and a variable is what they are.
declare const environ: CPtr | null;
declare const stderr: CPtr | null;

export const bothSet = (): boolean => {
  return environ !== null && stderr !== null;
};
