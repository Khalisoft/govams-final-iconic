"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import type {
  CreateUserInput,
  UpdateUserInput,
  UserDto,
} from "@/lib/validators/users"
import type {
  CreateRoleInput,
  RoleDto,
  UpdateRoleInput,
} from "@/lib/validators/roles"
import { showToast } from "@/components/feedback/show-toast"

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
}

export function useUsers() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: userKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<UserDto[]>("get", endpoints.users.list)
      return data
    },
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateUserInput) => {
      const { data } = await apiRequest("post", endpoints.users.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      showToast.success("User created")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateUser(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateUserInput) => {
      const { data } = await apiRequest("patch", endpoints.users.detail(id), {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      showToast.success("User updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
}

export function useRoles() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: roleKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<RoleDto[]>("get", endpoints.roles.list)
      return data
    },
  })
}

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateRoleInput) => {
      const { data } = await apiRequest("post", endpoints.roles.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      showToast.success("Role created")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateRole(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateRoleInput) => {
      const { data } = await apiRequest("patch", endpoints.roles.detail(id), {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      showToast.success("Role updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("delete", endpoints.roles.detail(id))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      showToast.success("Role deleted")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { name: string; code: string }) => {
      const { data } = await apiRequest("post", endpoints.departments.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] })
      showToast.success("Department created")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateDepartment(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { name?: string; code?: string }) => {
      const { data } = await apiRequest("patch", endpoints.departments.detail(id), {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] })
      showToast.success("Department updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("delete", endpoints.departments.detail(id))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] })
      showToast.success("Department deleted")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}
