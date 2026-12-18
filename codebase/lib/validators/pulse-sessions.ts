import { z } from "zod"

import { idSchema } from "@/lib/id"

export const pulseChatMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  structured: z.record(z.string(), z.unknown()).optional(),
})

export const pulseChatSessionDtoSchema = z.object({
  id: idSchema,
  title: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  messages: z.array(pulseChatMessageSchema),
})

export const createPulseSessionSchema = z.object({
  id: idSchema.optional(),
  title: z.string().max(200).optional(),
  messages: z.array(pulseChatMessageSchema).optional(),
})

export const updatePulseSessionSchema = z.object({
  title: z.string().max(200).optional(),
  messages: z.array(pulseChatMessageSchema).optional(),
})

export type PulseChatMessageDto = z.infer<typeof pulseChatMessageSchema>
export type PulseChatSessionDto = z.infer<typeof pulseChatSessionDtoSchema>
export type CreatePulseSessionInput = z.infer<typeof createPulseSessionSchema>
export type UpdatePulseSessionInput = z.infer<typeof updatePulseSessionSchema>
