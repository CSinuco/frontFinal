"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { SummaryData, ProcessedData, Phase } from "../../src/types"
import { api } from "../../src/api"
import { SummaryPanel } from "../../src/components/summary-panel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Database, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function SummaryPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const merchant = searchParams.get("merchant") || ""
  const phase = searchParams.get("phase") as Phase
  const fromDate = searchParams.get("from") || ""
  const toDate = searchParams.get("to") || ""

  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [processedDataFallback, setProcessedDataFallback] = useState<ProcessedData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSummaryData()
  }, [merchant, phase, fromDate, toDate])

  const loadSummaryData = async () => {
    if (!merchant || !phase || !fromDate || !toDate) return

    setLoading(true)
    try {
      const data = await api.getSummary(merchant, phase, fromDate, toDate)
      setSummary(data)
    } catch (error) {
      console.error("Error loading summary:", error)
      // Load processed data as fallback
      try {
        const processed = await api.getProcessedData(merchant, phase)
        setProcessedDataFallback(processed)
      } catch (fallbackError) {
        console.error("Error loading fallback data:", fallbackError)
      }
      setSummary(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-semibold text-balance">Merchant Memory Hub</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <Link href={`/filters?merchant=${encodeURIComponent(merchant)}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Filters
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
              <div className="flex gap-2 text-sm text-muted-foreground">
                <span className="font-medium">{merchant}</span>
                <span>•</span>
                <span>{phase}</span>
                <span>•</span>
                <span>
                  {fromDate} to {toDate}
                </span>
              </div>
            </CardHeader>
            <CardContent className="min-h-[calc(100vh-300px)]">
              <SummaryPanel summary={summary} processedDataFallback={processedDataFallback} loading={loading} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
