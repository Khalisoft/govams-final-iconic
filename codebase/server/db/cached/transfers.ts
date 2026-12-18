import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { listTransfers } from "@/server/db/transfers"

export async function listTransfersCached() {
  "use cache"
  cacheTag(cacheTags.transfers)
  cacheLife("minutes")
  return listTransfers()
}
