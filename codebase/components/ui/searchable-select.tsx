"use client"

import { useMemo, useState } from "react"
import { CaretUpDownIcon, CheckIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export type SearchableSelectOption = {
  label: string
  value: string
  description?: string
}

type SearchableSelectProps = {
  options: SearchableSelectOption[]
  value?: string
  onValueChange: (value: string | undefined) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyLabel?: string
  disabled?: boolean
  className?: string
  allowClear?: boolean
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyLabel = "No results found",
  disabled,
  className,
  allowClear = true,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const selected = options.find((option) => option.value === value)

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return options
    return options.filter((option) => {
      const haystack = `${option.label} ${option.description ?? ""}`.toLowerCase()
      return haystack.includes(normalized)
    })
  }, [options, query])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-10 w-full justify-between font-normal",
            !selected && "text-muted-foreground",
            className
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <CaretUpDownIcon className="size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-[var(--radix-popover-trigger-width)] flex-col gap-0 overflow-hidden border bg-popover p-0 shadow-md"
        align="start"
      >
        <div className="shrink-0 border-b bg-popover p-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 bg-background"
          />
        </div>
        <div
          className="h-60 min-h-0 overflow-y-auto overflow-x-hidden touch-pan-y bg-popover p-1"
          onWheel={(event) => event.stopPropagation()}
        >
          {allowClear ? (
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-sm bg-popover px-2 py-2 text-left text-sm hover:bg-accent"
              onClick={() => {
                onValueChange(undefined)
                setOpen(false)
                setQuery("")
              }}
            >
              <CheckIcon
                className={cn("size-4", !value ? "opacity-100" : "opacity-0")}
              />
              All
            </button>
          ) : null}
          {filtered.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              {emptyLabel}
            </p>
          ) : (
            filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                className="flex w-full items-start gap-2 rounded-sm bg-popover px-2 py-2 text-left text-sm hover:bg-accent"
                onClick={() => {
                  onValueChange(option.value)
                  setOpen(false)
                  setQuery("")
                }}
              >
                <CheckIcon
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    value === option.value ? "opacity-100" : "opacity-0"
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  {option.description ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  ) : null}
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
