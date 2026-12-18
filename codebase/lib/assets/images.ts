import { z } from "zod"

const urlSchema = z.string().url()

/** Merge legacy `imageUrl` with `imageUrls` into a deduplicated list. */
export function getAssetImageUrls(asset: {
  imageUrl?: string | null
  imageUrls?: string[] | null
}) {
  const fromArray = (asset.imageUrls ?? []).filter(Boolean)
  if (fromArray.length > 0) {
    return [...new Set(fromArray)]
  }
  return asset.imageUrl ? [asset.imageUrl] : []
}

/** Persist primary + full list consistently. */
export function serializeAssetImages(urls: string[]) {
  const unique = [...new Set(urls.filter(Boolean))]
  return {
    imageUrl: unique[0] ?? null,
    imageUrls: unique,
  }
}

export const MAX_ASSET_IMAGES = 5

export const assetImagesSchema = z.array(urlSchema).max(MAX_ASSET_IMAGES).optional()
