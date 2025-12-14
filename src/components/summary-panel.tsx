"use client"

import type { SummaryData, ProcessedData } from "../types"
import { copyToClipboard } from "../utils/normalize"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SummaryPanelProps {
  summary: SummaryData | null
  processedDataFallback: ProcessedData[]
  loading: boolean
}

export function SummaryPanel({ summary, processedDataFallback, loading }: SummaryPanelProps) {
  const { toast } = useToast()

  const handleCopy = () => {
    const content = summary?.summary || JSON.stringify(processedDataFallback, null, 2)
    copyToClipboard(content)
    toast({
      title: "Copied to clipboard",
      description: summary ? "Summary copied successfully" : "Processed data copied as fallback",
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading summary...</div>
      </div>
    )
  }

  if (!summary && processedDataFallback.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-muted-foreground">No summary available</p>
          <p className="text-sm text-muted-foreground mt-2">Load processed data and summary to view results</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {!summary && processedDataFallback.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No summary available from the backend. Showing processed data as fallback.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={handleCopy}>
          <Copy className="w-4 h-4 mr-2" />
          Copy {summary ? "Summary" : "Fallback Data"}
        </Button>
      </div>

      {summary ? (
        <Card>
          <CardHeader>
            <CardTitle>{summary.merchant}</CardTitle>
            <CardDescription>
              {summary.phase} • {summary.date_range.from} to {summary.date_range.to}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{summary.summary}</div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {processedDataFallback.map((item) => (
            <Card key={item.id_processed}>
              <CardHeader>
                <CardTitle className="text-base">{item.merchant}</CardTitle>
                <CardDescription>
                  {item.country} • {item.phase}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {item.summary && <p>{item.summary}</p>}
                  {item.commercial && (
                    <p>
                      <span className="font-medium">Commercial:</span> {item.commercial}
                    </p>
                  )}
                  {item.technical && (
                    <p>
                      <span className="font-medium">Technical:</span> {item.technical}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
