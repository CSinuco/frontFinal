import { Phase } from "../types"

export function normalizeMerchant(merchant: string): string {
  return merchant.replace(/\s+/g, " ").trim()
}

export function normalizePhase(phase: string): Phase {
  const cleaned = phase.trim().toUpperCase()

  // Map to enum
  if (cleaned.includes("SALES")) return Phase.SALES
  if (cleaned.includes("INTEGRATION")) return Phase.INTEGRATION
  if (cleaned.includes("SUPPORT")) return Phase.SUPPORT
  if (cleaned.includes("LIVE")) return Phase.LIVE

  return Phase.SALES // default
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function copyToClipboard(text: string): void {
  navigator.clipboard.writeText(text)
}
