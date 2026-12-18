import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { listRoles } from "@/server/db/roles"

export async function listRolesCached() {
  "use cache"
  cacheTag(cacheTags.roles)
  cacheLife("hours")
  return listRoles()
}
