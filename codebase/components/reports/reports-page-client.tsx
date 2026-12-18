"use client"

import { DownloadIcon } from "@phosphor-icons/react"

import { PageHeader } from "@/components/layout/page-header"
import { FormModal } from "@/components/modals/form-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { endpoints } from "@/lib/api/endpoints"
import { useState } from "react"

const REPORT_TYPES = [
  { id: "assets", label: "Asset register" },
  { id: "transfers", label: "Transfers" },
  { id: "maintenance", label: "Maintenance" },
  { id: "disposal", label: "Disposal" },
]

export function ReportsPageClient() {
  const [exportOpen, setExportOpen] = useState(false)
  const [selectedType, setSelectedType] = useState("assets")
  const [format, setFormat] = useState<"pdf" | "xlsx">("xlsx")

  function handleExport(type: string, exportFormat: "pdf" | "xlsx") {
    window.open(`/api/${endpoints.reports.export(type)}?format=${exportFormat}`, "_blank")
  }

  return (
    <>
      <PageHeader
        title="Reports"
        description="Generate audit-ready exports for internal and external review."
      />

      <Tabs defaultValue="assets">
        <TabsList>
          {REPORT_TYPES.map((type) => (
            <TabsTrigger key={type.id} value={type.id}>
              {type.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {REPORT_TYPES.map((type) => (
          <TabsContent key={type.id} value={type.id}>
            <Card className="rounded-sm shadow-none">
              <CardHeader>
                <CardTitle className="text-base">{type.label}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleExport(type.id, "xlsx")}
                >
                  <DownloadIcon className="size-4" />
                  Export Excel
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleExport(type.id, "pdf")}
                >
                  <DownloadIcon className="size-4" />
                  Export PDF
                </Button>
                <Button
                  onClick={() => {
                    setSelectedType(type.id)
                    setExportOpen(true)
                  }}
                >
                  Export with options
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <FormModal
        open={exportOpen}
        onOpenChange={setExportOpen}
        title="Export report"
        description="Choose export format for the selected register."
        footer={
          <>
            <Button variant="outline" onClick={() => setExportOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleExport(selectedType, format)
                setExportOpen(false)
              }}
            >
              Download
            </Button>
          </>
        }
      >
        <div className="flex gap-2">
          <Button
            variant={format === "xlsx" ? "default" : "outline"}
            onClick={() => setFormat("xlsx")}
          >
            Excel
          </Button>
          <Button
            variant={format === "pdf" ? "default" : "outline"}
            onClick={() => setFormat("pdf")}
          >
            PDF
          </Button>
        </div>
      </FormModal>
    </>
  )
}
