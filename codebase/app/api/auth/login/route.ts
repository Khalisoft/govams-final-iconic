import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { getDefaultPermissionsForRole } from "@/lib/auth/role-permissions"
import { authenticateUser } from "@/server/db/users"
import { createSession } from "@/lib/auth/session"
import { AppError } from "@/lib/errors/app-error"
import { z } from "zod"

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json())

    const user = await authenticateUser(body.email, body.password)

    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401)
    }

    await createSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      roleName: user.roleName,
      permissions: user.permissions ?? getDefaultPermissionsForRole(user.role),
    })

    return jsonSuccess({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
