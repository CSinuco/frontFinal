"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { RawEvent } from "../src/types"
import { api } from "../src/api"
import { RawTable } from "../src/components/raw-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function HomePage() {
  const router = useRouter()
  const [rawEvents, setRawEvents] = useState<RawEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [usingFallback, setUsingFallback] = useState(false)

  // Load raw events on mount
  useEffect(() => {
    loadRawEvents()
  }, [])

  const loadRawEvents = async () => {
    setLoading(true)
    try {
      const events = await api.getRawEvents()
      setRawEvents(events)
      const backendUrl =  "http://localhost:8052/api"
      try {
        await fetch(`${backendUrl}/raw-table`, { method: "HEAD" })
        setUsingFallback(false)
      } catch {
        setUsingFallback(true)
      }
    } catch (error) {
      console.error("Error loading raw events:", error)
      setRawEvents([])
      setUsingFallback(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectEvent = (merchant: string, date: string) => {
    router.push(`/filters?merchant=${encodeURIComponent(merchant)}&date=${encodeURIComponent(date)}`)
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
        {usingFallback && (
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Using Fallback Demo Data</AlertTitle>
            <AlertDescription>
              Backend API is not connected. To connect your real backend, add the{" "}
              <code className="bg-muted px-1 py-0.5 rounded">NEXT_PUBLIC_API_BASE_URL</code> environment variable in the{" "}
              <strong>Vars</strong> section of the in-chat sidebar (e.g., https://your-api.com)
            </AlertDescription>
          </Alert>
        )}

        <Card className="max-w-6xl mx-auto">
          <CardHeader>
            <CardTitle className="text-lg">Raw Events</CardTitle>
            <p className="text-sm text-muted-foreground">Select a merchant to begin exploring their data</p>
          </CardHeader>
          <CardContent className="h-[calc(100vh-280px)]">
            <RawTable events={rawEvents} loading={loading} onSelectEvent={handleSelectEvent} />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
