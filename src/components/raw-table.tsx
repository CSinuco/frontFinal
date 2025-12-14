"use client"

import { useState } from "react"
import type { RawEvent } from "../types"
import { normalizeMerchant, formatDate, copyToClipboard } from "../utils/normalize"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Copy, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface RawTableProps {
  events: RawEvent[]
  loading: boolean
  onSelectEvent: (merchant: string, date: string) => void
}

export function RawTable({ events, loading, onSelectEvent }: RawTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  const filteredEvents = events.filter((event) =>
    normalizeMerchant(event.merchant).toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleCopy = (event: RawEvent) => {
    copyToClipboard(JSON.stringify(event, null, 2))
    toast({
      title: "Copied to clipboard",
      description: "Raw event JSON copied successfully",
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading raw events...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search merchant..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Badge variant="secondary">{filteredEvents.length} events</Badge>
      </div>

      <div className="flex-1 overflow-auto border rounded-lg">
        <table className="w-full">
          <thead className="sticky top-0 bg-muted/50 backdrop-blur">
            <tr className="border-b">
              <th className="text-left p-3 text-sm font-medium">Date</th>
              <th className="text-left p-3 text-sm font-medium">Merchant</th>
              <th className="text-left p-3 text-sm font-medium">Country</th>
              <th className="text-left p-3 text-sm font-medium">Source</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No events found
                </td>
              </tr>
            ) : (
              filteredEvents.map((event) => (
                <tr
                  key={event.id}
                  className="border-b hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => onSelectEvent(normalizeMerchant(event.merchant), event.date)}
                >
                  <td className="p-3 text-sm">{formatDate(event.date)}</td>
                  <td className="p-3 text-sm font-medium">{normalizeMerchant(event.merchant)}</td>
                  <td className="p-3 text-sm">
                    <Badge variant="outline">{event.country}</Badge>
                  </td>
                  <td className="p-3 text-sm">
                    <Badge
                      variant={
                        event.source === "EMAIL" ? "default" : event.source === "SLACK" ? "secondary" : "outline"
                      }
                    >
                      {event.source}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCopy(event)
                      }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
