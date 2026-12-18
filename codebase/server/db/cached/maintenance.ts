import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { listMaintenanceRequests } from "@/server/db/maintenance"

export async function listMaintenanceCached() {
  "use cache"
  cacheTag(cacheTags.maintenance)
  cacheLife("minutes")
  return listMaintenanceRequests()
}
