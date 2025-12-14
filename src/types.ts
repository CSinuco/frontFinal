export enum InfoSource {
  TRANSCRIPT = "TRANSCRIPT",
  EMAIL = "EMAIL",
  SLACK = "SLACK",
}

export enum Phase {
  SALES = "SALES",
  INTEGRATION = "INTEGRATION",
  SUPPORT = "SUPPORT",
  LIVE = "LIVE",
}

export interface RawEvent {
  id: number
  merchant: string
  date: string
  country: string
  source: InfoSource
  snippet: string
}

export interface ProcessedData {
  id_processed: number
  merchant: string
  country: string
  phase: Phase
  summary: string | null
  project_name: string | null
  payment: string | null
  risk: string | null
  legal: string | null
  technical: string | null
  commercial: string | null
  last_updated: string
}

export interface SummaryData {
  merchant: string
  phase: Phase
  summary: string
  date_range: {
    from: string
    to: string
  }
}
