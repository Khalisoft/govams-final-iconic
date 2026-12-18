import type { SearchableSelectOption } from "@/components/ui/searchable-select"
import type { UserDto } from "@/lib/validators/users"

export function filterUsersByDepartment(
  users: UserDto[] | undefined,
  departmentId?: string | null,
  { activeOnly = true }: { activeOnly?: boolean } = {}
): UserDto[] {
  if (!users?.length || !departmentId) return []

  return users.filter((user) => {
    if (activeOnly && !user.isActive) return false
    return user.departmentId === departmentId
  })
}

export function toUserSelectOptions(users: UserDto[]): SearchableSelectOption[] {
  return users.map((user) => ({
    label: user.name,
    value: user.id,
    description: user.email,
  }))
}
