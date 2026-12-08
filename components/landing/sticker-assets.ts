/**
 * Hero stickers: the 11 coins and objects from the Figma hero (node 1900:2101), each trimmed to
 * its visible pixels, scaled so its longest edge is 440px, and centred in one identical
 * 440x440 transparent WebP (see public/landing/stickers). Every sprite therefore draws at the
 * same size. `hit` is the art's real size inside that square, so collisions follow the art
 * rather than the empty padding; `shape` is the physics body to use.
 */
export interface StickerAsset {
  src: string
  width: number
  height: number
  shape: "circle" | "rect"
  /** Visible art size in sprite pixels. Defaults to the full sprite. */
  hit?: { width: number; height: number }
}

const SPRITE = 440

const sticker = (
  name: string,
  shape: StickerAsset["shape"],
  hitWidth: number,
  hitHeight: number,
): StickerAsset => ({
  src: `/landing/stickers/${name}.webp`,
  width: SPRITE,
  height: SPRITE,
  shape,
  hit: { width: hitWidth, height: hitHeight },
})

export const stickerAssets: StickerAsset[] = [
  sticker("coin-eth", "circle", 439, 440),
  sticker("pyramid", "rect", 440, 402),
  sticker("coin-btc", "circle", 377, 440),
  sticker("coin-xrp", "circle", 423, 440),
  sticker("coin-euro-purple", "circle", 411, 440),
  sticker("globe", "circle", 432, 440),
  sticker("coin-usdt", "circle", 408, 440),
  sticker("coin-pound", "circle", 405, 440),
  sticker("coin-avax", "circle", 417, 440),
  sticker("coin-euro-blue", "circle", 413, 440),
  sticker("money-bag", "rect", 346, 440),
]
