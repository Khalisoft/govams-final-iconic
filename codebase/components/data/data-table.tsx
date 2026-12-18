"use client"

import { useEffect, useState } from "react"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { EmptyState } from "./empty-state"
import {
  DataTablePagination,
  DEFAULT_PAGE_SIZE,
} from "./data-table-pagination"

type DataTableProps<TData> = {
  columns: ColumnDef<TData, unknown>[]
  data: TData[]
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  onRowClick?: (row: TData) => void
  className?: string
  pagination?: "none" | "client" | "server"
  pageSize?: number
  page?: number
  total?: number
  totalPages?: number
  onPageChange?: (page: number) => void
}

export function DataTable<TData>({
  columns,
  data,
  isLoading,
  emptyTitle = "No records found",
  emptyDescription,
  onRowClick,
  className,
  pagination = "client",
  pageSize = DEFAULT_PAGE_SIZE,
  page: serverPage = 1,
  total: serverTotal,
  totalPages: serverTotalPages = 1,
  onPageChange,
}: DataTableProps<TData>) {
  const [clientPage, setClientPage] = useState(0)

  useEffect(() => {
    if (pagination !== "client") return
    const maxPage = Math.max(0, Math.ceil(data.length / pageSize) - 1)
    if (clientPage > maxPage) setClientPage(maxPage)
  }, [clientPage, data.length, pageSize, pagination])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    ...(pagination === "client"
      ? {
          getPaginationRowModel: getPaginationRowModel(),
          state: { pagination: { pageIndex: clientPage, pageSize } },
          onPaginationChange: (updater) => {
            const next =
              typeof updater === "function"
                ? updater({ pageIndex: clientPage, pageSize })
                : updater
            setClientPage(next.pageIndex)
          },
        }
      : {}),
  })

  const showPagination = pagination !== "none"
  const clientTotal = data.length
  const clientTotalPages = Math.max(1, Math.ceil(clientTotal / pageSize))
  const paginationPage =
    pagination === "server" ? serverPage : clientPage + 1
  const paginationTotal =
    pagination === "server" ? (serverTotal ?? data.length) : clientTotal
  const paginationTotalPages =
    pagination === "server" ? serverTotalPages : clientTotalPages

  function handlePageChange(nextPage: number) {
    if (pagination === "server") {
      onPageChange?.(nextPage)
      return
    }
    setClientPage(nextPage - 1)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center border bg-card py-16">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="border bg-card">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  const rows =
    pagination === "client"
      ? table.getRowModel().rows
      : table.getCoreRowModel().rows

  return (
    <div className={cn("overflow-hidden rounded-sm border bg-card", className)}>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              className="border-b bg-muted/30 hover:bg-muted/30"
            >
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="h-9 px-4 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className={cn(
                "border-b border-border/50 transition-colors last:border-0 hover:bg-muted/40",
                onRowClick && "cursor-pointer"
              )}
              onClick={() => onRowClick?.(row.original)}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="px-4 py-2.5 text-sm">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {showPagination ? (
        <DataTablePagination
          page={paginationPage}
          pageSize={pageSize}
          total={paginationTotal}
          totalPages={paginationTotalPages}
          onPageChange={handlePageChange}
        />
      ) : null}
    </div>
  )
}

export { DEFAULT_PAGE_SIZE } from "./data-table-pagination"
