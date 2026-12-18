import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import {
  findSimilarAssets,
  getAssetById,
  getDashboardStats,
  getNavCounts,
  listAssets,
} from "@/server/db/assets"
import type { ListAssetsQuery } from "@/lib/validators/assets"

export async function listAssetsCached(query: ListAssetsQuery) {
  "use cache"
  cacheTag(cacheTags.assets)
  cacheLife("minutes")
  return listAssets(query)
}

export async function getAssetByIdCached(id: string) {
  "use cache"
  cacheTag(cacheTags.assets, cacheTags.asset(id))
  cacheLife("minutes")
  return getAssetById(id)
}

export async function findSimilarAssetsCached(
  name?: string,
  serialNumber?: string
) {
  "use cache"
  cacheTag(cacheTags.assets)
  cacheLife("minutes")
  return findSimilarAssets(name, serialNumber)
}

export async function getDashboardStatsCached() {
  "use cache"
  cacheTag(cacheTags.dashboard)
  cacheLife("minutes")
  return getDashboardStats()
}

export async function getNavCountsCached() {
  "use cache"
  cacheTag(cacheTags.navCounts)
  cacheLife("minutes")
  return getNavCounts()
}
