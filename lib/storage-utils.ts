/**
 * Local storage utilities for scan history management
 */

export interface StoredScanResult {
  id: string
  filename: string
  timestamp: number
  code: string
  vulnerabilitiesFound: number
  highSeverity: number
  mediumSeverity: number
  lowSeverity: number
  scanDuration: number
  codePreview: string // First 100 chars of code
}

const STORAGE_KEY = "sql_scanner_history"
const MAX_HISTORY = 20

export function getScanHistory(): StoredScanResult[] {
  try {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function saveScanResult(
  filename: string,
  code: string,
  result: {
    vulnerabilitiesFound: number
    highSeverity: number
    mediumSeverity: number
    lowSeverity: number
    scanDuration: number
  },
): StoredScanResult {
  const history = getScanHistory()

  const scanResult: StoredScanResult = {
    id: Date.now().toString(),
    filename,
    timestamp: Date.now(),
    code,
    codePreview: code.substring(0, 100).replace(/\n/g, " "),
    ...result,
  }

  const newHistory = [scanResult, ...history].slice(0, MAX_HISTORY)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory))
  } catch {
    console.warn("Failed to save scan result to localStorage")
  }

  return scanResult
}

export function deleteScanResult(id: string): void {
  const history = getScanHistory()
  const filtered = history.filter((item) => item.id !== id)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  } catch {
    console.warn("Failed to delete scan result from localStorage")
  }
}

export function clearScanHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    console.warn("Failed to clear scan history")
  }
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return "just now"
  if (diffMins < 60) return `${diffMins}m ago`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}
