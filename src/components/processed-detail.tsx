"use client"

import type { ProcessedData } from "../types"
import { formatDate, copyToClipboard } from "../utils/normalize"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ProcessedDetailProps {
  data: ProcessedData[]
  loading: boolean
}

export function ProcessedDetail({ data, loading }: ProcessedDetailProps) {
  const { toast } = useToast()

  const handleCopy = () => {
    copyToClipboard(JSON.stringify(data, null, 2))
    toast({
      title: "Copied to clipboard",
      description: "Processed data JSON copied successfully",
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading processed data...</div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-muted-foreground">No processed data available</p>
          <p className="text-sm text-muted-foreground mt-2">Select merchant, phase, and country to load data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge>{data.length} records</Badge>
          {data[0] && (
            <>
              <Badge variant="outline">{data[0].country}</Badge>
              <Badge variant="secondary">{data[0].phase}</Badge>
            </>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={handleCopy}>
          <Copy className="w-4 h-4 mr-2" />
          Copy JSON
        </Button>
      </div>

      <div className="space-y-4 overflow-auto max-h-[calc(100vh-200px)]">
        {data.map((item) => (
          <Card key={item.id_processed}>
            <CardHeader>
              <CardTitle className="text-lg">{item.merchant}</CardTitle>
              <CardDescription>
                {item.project_name && <span className="font-medium">{item.project_name} • </span>}
                Updated {formatDate(item.last_updated)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {item.summary && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Summary</h4>
                  <p className="text-sm">{item.summary}</p>
                </div>
              )}

              {item.commercial && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Commercial</h4>
                  <p className="text-sm">{item.commercial}</p>
                </div>
              )}

              {item.technical && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Technical</h4>
                  <p className="text-sm">{item.technical}</p>
                </div>
              )}

              {item.payment && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Payment</h4>
                  <p className="text-sm">{item.payment}</p>
                </div>
              )}

              {item.risk && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Risk</h4>
                  <p className="text-sm">{item.risk}</p>
                </div>
              )}

              {item.legal && (
                <div>
                  <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Legal</h4>
                  <p className="text-sm">{item.legal}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
