import { cacheLife, cacheTag } from "next/cache"

import { cacheTags } from "@/lib/constants/cache-tags"
import { getExampleById, listExamples } from "@/server/db/examples"

export async function listExamplesCached() {
  "use cache"
  cacheTag(cacheTags.examples)
  cacheLife("minutes")
  return listExamples()
}

export async function getExampleByIdCached(id: string) {
  "use cache"
  cacheTag(cacheTags.examples, cacheTags.example(id))
  cacheLife("minutes")
  return getExampleById(id)
}
