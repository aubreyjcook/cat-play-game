/** The kinds of critters a cat can catch. */
export type CritterKind = 'bug' | 'mouse' | 'fish' | 'beetle' | 'butterfly'

/** Visual palette for a critter kind. */
export interface CritterPalette {
  /** Body fill color as an 0xRRGGBB number. */
  body: number
}
