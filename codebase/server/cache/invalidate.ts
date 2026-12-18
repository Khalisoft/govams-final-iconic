import { revalidateTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"

export function invalidateExamplesCache(exampleId?: string) {
  revalidateTag(cacheTags.examples, { expire: 0 })
  if (exampleId) {
    revalidateTag(cacheTags.example(exampleId), { expire: 0 })
  }
}

export function invalidateAssetsCache(assetId?: string) {
  revalidateTag(cacheTags.assets, { expire: 0 })
  revalidateTag(cacheTags.dashboard, { expire: 0 })
  revalidateTag(cacheTags.navCounts, { expire: 0 })
  if (assetId) {
    revalidateTag(cacheTags.asset(assetId), { expire: 0 })
  }
}

export function invalidateTransfersCache(assetId?: string) {
  revalidateTag(cacheTags.transfers, { expire: 0 })
  revalidateTag(cacheTags.dashboard, { expire: 0 })
  revalidateTag(cacheTags.navCounts, { expire: 0 })
  invalidateAssetsCache(assetId)
}

export function invalidateMaintenanceCache() {
  revalidateTag(cacheTags.maintenance, { expire: 0 })
  revalidateTag(cacheTags.dashboard, { expire: 0 })
  revalidateTag(cacheTags.navCounts, { expire: 0 })
  invalidateAssetsCache()
}

export function invalidateRolesCache() {
  revalidateTag(cacheTags.roles, { expire: 0 })
}

export function invalidateDisposalCache() {
  revalidateTag(cacheTags.disposal, { expire: 0 })
  revalidateTag(cacheTags.dashboard, { expire: 0 })
  revalidateTag(cacheTags.navCounts, { expire: 0 })
  invalidateAssetsCache()
}
