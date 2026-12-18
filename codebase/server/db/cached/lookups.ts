import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { listCategories } from "@/server/db/categories"
import { listDepartments } from "@/server/db/departments"

export async function listDepartmentsCached() {
  "use cache"
  cacheTag(cacheTags.departments)
  cacheLife("hours")
  return listDepartments()
}

export async function listCategoriesCached() {
  "use cache"
  cacheTag(cacheTags.categories)
  cacheLife("hours")
  return listCategories()
}
