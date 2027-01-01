// A builder in an exported signature has no host type.
import { Builder, builder } from "nish:string"

export class Page {
  text: Builder
  constructor(text: Builder) {
    this.text = text
  }
}

export const fill = (page: Page, text: string): void => {
  page.text.append(text)
}

export const main = (): i32 => 0
