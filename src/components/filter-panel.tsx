"use client"

import { useState, useEffect } from "react"
import { Phase } from "../types"
import { api } from "../api"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

interface FilterPanelProps {
  selectedMerchant: string
  selectedDate: string
  onLoadProcessed: (merchant: string, phase: Phase, country: string) => void
  onLoadSummary: (merchant: string, phase: Phase, fromDate: string, toDate: string) => void
}

export function FilterPanel({ selectedMerchant, selectedDate, onLoadProcessed, onLoadSummary }: FilterPanelProps) {
  const [merchant, setMerchant] = useState(selectedMerchant)
  const [countries, setCountries] = useState<string[]>([])
  const [selectedCountry, setSelectedCountry] = useState("")
  const [selectedPhase, setSelectedPhase] = useState<Phase>(Phase.SALES)
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [loading, setLoading] = useState(false)

  // Update merchant when selected from raw table
  useEffect(() => {
    if (selectedMerchant) {
      setMerchant(selectedMerchant)
    }
  }, [selectedMerchant])

  // Update date range when selected from raw table
  useEffect(() => {
    if (selectedDate) {
      const date = new Date(selectedDate)
      const from = new Date(date)
      from.setDate(from.getDate() - 7)
      setFromDate(from.toISOString().split("T")[0])
      setToDate(date.toISOString().split("T")[0])
    } else {
      // Default to last 7 days
      const today = new Date()
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      setFromDate(weekAgo.toISOString().split("T")[0])
      setToDate(today.toISOString().split("T")[0])
    }
  }, [selectedDate])

  const handleLoadMerchant = async () => {
    if (!merchant) return
    setLoading(true)
    try {
      const countryList = await api.getCountriesByMerchant(merchant)
      setCountries(countryList)
      if (countryList.length > 0) {
        setSelectedCountry(countryList[0])
      }
    } catch (error) {
      console.error("Error loading countries:", error)
      setCountries([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Label htmlFor="merchant">Merchant</Label>
        <div className="flex gap-2">
          <Input
            id="merchant"
            placeholder="Enter merchant name..."
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleLoadMerchant} disabled={!merchant || loading}>
            {loading ? "Loading..." : "Load"}
          </Button>
        </div>
      </div>

      {countries.length > 0 && (
        <div className="space-y-2">
          <Label>Available Countries</Label>
          <div className="flex flex-wrap gap-2">
            {countries.map((country) => (
              <Badge
                key={country}
                variant={selectedCountry === country ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedCountry(country)}
              >
                {country}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="phase">Phase</Label>
        <Select value={selectedPhase} onValueChange={(value) => setSelectedPhase(value as Phase)}>
          <SelectTrigger id="phase">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Phase).map((phase) => (
              <SelectItem key={phase} value={phase}>
                {phase}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="from">From</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="to">To</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input id="to" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="pl-9" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          onClick={() => onLoadProcessed(merchant, selectedPhase, selectedCountry)}
          disabled={!merchant || !selectedPhase || !selectedCountry}
        >
          Load Processed
        </Button>
        <Button
          variant="secondary"
          onClick={() => onLoadSummary(merchant, selectedPhase, fromDate, toDate)}
          disabled={!merchant || !selectedPhase || !fromDate || !toDate}
        >
          Load Summary
        </Button>
      </div>
    </div>
  )
}
