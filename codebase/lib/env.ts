import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    AUTH_SECRET: z.string().min(32),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    CDN_LINNG_API_URL: z.string().url().optional(),
    CDN_LINNG_API_KEY: z.string().min(1).optional(),
    CDN_LINNG_PUBLIC_BASE: z.string().url().optional(),
  },
  client: {
    NEXT_PUBLIC_CDN_BASE: z.string().url().optional(),
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    NODE_ENV: process.env.NODE_ENV,
    CDN_LINNG_API_URL: process.env.CDN_LINNG_API_URL,
    CDN_LINNG_API_KEY: process.env.CDN_LINNG_API_KEY,
    CDN_LINNG_PUBLIC_BASE: process.env.CDN_LINNG_PUBLIC_BASE,
    NEXT_PUBLIC_CDN_BASE: process.env.NEXT_PUBLIC_CDN_BASE,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
})
