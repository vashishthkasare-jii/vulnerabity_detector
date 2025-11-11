"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getScanHistory, deleteScanResult, clearScanHistory, formatDate } from "@/lib/storage-utils"
import type { StoredScanResult } from "@/lib/storage-utils"

interface ScanHistoryProps {
  onSelectScan: (result: StoredScanResult) => void
}

export function ScanHistory({ onSelectScan }: ScanHistoryProps) {
  const [history, setHistory] = useState<StoredScanResult[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setHistory(getScanHistory())
  }, [])

  const handleDelete = (id: string) => {
    deleteScanResult(id)
    setHistory(getScanHistory())
  }

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all scan history?")) {
      clearScanHistory()
      setHistory([])
    }
  }

  const getSeverityIndicator = (high: number, medium: number, low: number): { color: string; text: string } => {
    if (high > 0) return { color: "text-destructive", text: "Critical" }
    if (medium > 0) return { color: "text-warning", text: "Warning" }
    if (low > 0) return { color: "text-yellow-600", text: "Minor" }
    return { color: "text-green-600", text: "Safe" }
  }

  if (history.length === 0) {
    return (
      <Card className="bg-card/50 border-border/50 p-4 text-center">
        <p className="text-sm text-muted-foreground">No scan history yet</p>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:text-accent transition"
        >
          <span>📜</span>
          <span>Scan History ({history.length})</span>
          <span className="text-xs text-muted-foreground">{isOpen ? "▼" : "▶"}</span>
        </button>
        {isOpen && (
          <Button
            onClick={handleClear}
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground hover:text-destructive"
          >
            Clear
          </Button>
        )}
      </div>

      {isOpen && (
        <div className="space-y-2">
          {history.map((scan) => {
            const indicator = getSeverityIndicator(scan.highSeverity, scan.mediumSeverity, scan.lowSeverity)

            return (
              <Card
                key={scan.id}
                className="bg-card/50 border-border/50 p-3 hover:bg-card/75 transition cursor-pointer"
                onClick={() => onSelectScan(scan)}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{scan.filename}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(scan.timestamp)}</p>
                    </div>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(scan.id)
                      }}
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                    >
                      ✕
                    </Button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {scan.vulnerabilitiesFound > 0 ? (
                        <>
                          <Badge variant="destructive" className="text-xs">
                            {scan.vulnerabilitiesFound} issues
                          </Badge>
                          <span className={`text-xs font-medium ${indicator.color}`}>{indicator.text}</span>
                        </>
                      ) : (
                        <span className="text-xs font-medium text-green-600">No issues found</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{scan.scanDuration.toFixed(1)}ms</span>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
