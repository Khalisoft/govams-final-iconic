import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { listDisposalRequests } from "@/server/db/disposal"

export async function listDisposalCached() {
  "use cache"
  cacheTag(cacheTags.disposal)
  cacheLife("minutes")
  return listDisposalRequests()
}
