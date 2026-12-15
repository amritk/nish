export const exists = (path: string): boolean => readFileSync(path).isOk();
