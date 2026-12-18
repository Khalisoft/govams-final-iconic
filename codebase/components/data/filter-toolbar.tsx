"use client"

import type { ReactNode } from "react"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { cn } from "@/lib/utils"

type FilterOption = { label: string; value: string }

type FilterToolbarProps = {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: Array<{
    key: string
    label: string
    value?: string
    options: FilterOption[]
    onChange: (value: string | undefined) => void
  }>
  actions?: ReactNode
  viewToggle?: ReactNode
  className?: string
}

export function FilterToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  filters = [],
  actions,
  viewToggle,
  className,
}: FilterToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border bg-card p-3 lg:flex-row lg:items-center",
        className
      )}
    >
      <div className="relative min-w-[220px] flex-1">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          className="pl-9"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) =>
          filter.options.length > 3 ? (
            <SearchableSelect
              key={filter.key}
              className="w-[180px]"
              placeholder={`All ${filter.label}`}
              options={filter.options}
              value={filter.value}
              onValueChange={filter.onChange}
            />
          ) : (
            <Select
              key={filter.key}
              value={filter.value ?? "all"}
              onValueChange={(value) =>
                filter.onChange(value === "all" ? undefined : value)
              }
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder={filter.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All {filter.label}</SelectItem>
                {filter.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        )}
        {viewToggle}
        {actions}
      </div>
    </div>
  )
}
