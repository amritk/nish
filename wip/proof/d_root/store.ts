export class Box { text: string; constructor(t: string) { this.text = t; } }
const kept = new Array<Box | null>(1);
export const put = (t: string): void => { kept[0] = new Box(t); };
export const show = (): string => { const b = kept[0]; return b === null ? "none" : b.text; };
