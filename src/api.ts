import type { RawEvent, ProcessedData, SummaryData, Phase, InfoSource } from "./types"

const BASE_URL = "http://localhost:8052/api"

const MOCK_RAW_EVENTS: RawEvent[] = [
  {
    id: 1,
    merchant: "TechCorp",
    date: "2025-12-14T15:41:11.081",
    country: "US",
    source: "EMAIL" as InfoSource,
    snippet: "Discussion about payment integration timeline...",
  },
  {
    id: 2,
    merchant: "RetailPlus",
    date: "2025-12-13T10:20:00.000",
    country: "UK",
    source: "SLACK" as InfoSource,
    snippet: "Technical requirements for API implementation...",
  },
  {
    id: 3,
    merchant: "TechCorp",
    date: "2025-12-12T14:15:00.000",
    country: "US",
    source: "TRANSCRIPT" as InfoSource,
    snippet: "Call notes regarding security compliance...",
  },
]

const MOCK_COUNTRIES = ["US", "UK", "CA"]

const MOCK_PROCESSED: ProcessedData[] = [
  {
    id_processed: 1,
    merchant: "TechCorp",
    country: "US",
    phase: "INTEGRATION" as Phase,
    summary: "Payment integration in progress with estimated completion in Q1 2025",
    project_name: "TechCorp Payment Gateway",
    payment: "Stripe integration required with support for multiple currencies",
    risk: "Low risk - standard implementation with proven technology stack",
    legal: "Terms of service review completed",
    technical: "REST API integration with webhook support for real-time notifications",
    commercial: "Standard pricing tier with volume discounts after 10K transactions",
    last_updated: "2025-12-14T15:41:11.081Z",
  },
]

export const api = {
  async getRawEvents(): Promise<RawEvent[]> {
    try {
      const response = await fetch(`${BASE_URL}/raw-table`)
      if (!response.ok) throw new Error("Failed to fetch raw events")
      return response.json()
    } catch (error) {
      console.warn("⚠️ Backend unavailable, using fallback data:", error)
      // Return mock data as fallback
      return MOCK_RAW_EVENTS
    }
  },

  async getCountriesByMerchant(merchant: string): Promise<string[]> {
    try {
      const response = await fetch(`${BASE_URL}/processed/by-merchant?merchant=${encodeURIComponent(merchant)}`)
      if (!response.ok) throw new Error("Failed to fetch countries")
      const data = await response.json()

      console.log("[v0] Backend response for countries:", data)
      console.log("[v0] First item type:", typeof data[0], data[0])

      // If backend returns ProcessedData objects, extract unique countries
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === "object" && "country" in data[0]) {
        const uniqueCountries = [...new Set(data.map((item: any) => item.country))]
        console.log("[v0] Extracted countries:", uniqueCountries)
        return uniqueCountries.filter(Boolean) as string[]
      }

      // If backend returns string array directly, use as is
      console.log("[v0] Using data as string array:", data)
      return data
    } catch (error) {
      console.warn("⚠️ Backend unavailable, using fallback data:", error)
      return MOCK_COUNTRIES
    }
  },

  async getProcessedData(merchant: string, phase: string): Promise<ProcessedData[]> {
    try {
      const response = await fetch(
        `${BASE_URL}/processed?merchant=${encodeURIComponent(merchant)}&phase=${encodeURIComponent(phase)}`,
      )
      if (!response.ok) throw new Error("Failed to fetch processed data")
      return response.json()
    } catch (error) {
      console.warn("⚠️ Backend unavailable, using fallback data:", error)
      return MOCK_PROCESSED.filter((p) => p.merchant === merchant && p.phase === phase)
    }
  },

  async getSummary(merchant: string, phase: string, from: string, to: string): Promise<SummaryData> {
    try {
      const response = await fetch(
        `${BASE_URL}/summary?merchant=${encodeURIComponent(merchant)}&phase=${encodeURIComponent(
          phase,
        )}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      )
      if (!response.ok) throw new Error("Failed to fetch summary")
      return response.json()
    } catch (error) {
      console.warn("⚠️ Backend unavailable, no summary available:", error)
      throw error
    }
  },

  async getAllProcessedData(): Promise<ProcessedData[]> {
    try {
      const response = await fetch(`${BASE_URL}/processed`)
      if (!response.ok) throw new Error("Failed to fetch all processed data")
      return response.json()
    } catch (error) {
      console.warn("⚠️ Backend unavailable, using fallback data:", error)
      return MOCK_PROCESSED
    }
  },

  async updateProcessedData(id: number, data: Partial<ProcessedData>): Promise<ProcessedData> {
    try {
      console.log("[v0] Updating processed data:", { id, data })
      const url = `${BASE_URL}/processed/${id}`

      let response = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      console.log("[v0] PATCH response status:", response.status)

      // If PATCH fails with 405, try PUT
      if (response.status === 405) {
        console.log("[v0] PATCH not allowed, trying PUT...")
        response = await fetch(url, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })
        console.log("[v0] PUT response status:", response.status)
      }

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] Error response:", errorText)
        throw new Error(`Failed to update processed data: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      console.log("[v0] Update successful:", result)
      return result
    } catch (error) {
      console.error("Error updating processed data:", error)
      throw error
    }
  },
}
