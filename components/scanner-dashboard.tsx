"use client"

import { useState, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { CodeEditor } from "@/components/code-editor"
import { VulnerabilityReport } from "@/components/vulnerability-report"
import { FileUploader } from "@/components/file-uploader"
import { ScanHistory } from "@/components/scan-history"
import { HelpDialog } from "@/components/help-dialog"
import { saveScanResult } from "@/lib/storage-utils"
import type { ScanResult } from "@/lib/scanner-engine"
import type { StoredScanResult } from "@/lib/storage-utils"

export function ScannerDashboard() {
  const [code, setCode] = useState(
    `# Example: Vulnerable SQL code\nimport sqlite3\n\ndef get_user(user_id):\n    conn = sqlite3.connect('users.db')\n    cursor = conn.cursor()\n    \n    # Vulnerable: String concatenation\n    query = "SELECT * FROM users WHERE id = " + str(user_id)\n    cursor.execute(query)\n    \n    return cursor.fetchone()\n\ndef search_users(search_term):\n    conn = sqlite3.connect('users.db')\n    cursor = conn.cursor()\n    \n    # Vulnerable: Using format without parameterization\n    sql = "SELECT * FROM users WHERE name LIKE '%{}%'".format(search_term)\n    cursor.execute(sql)\n    \n    return cursor.fetchall()`,
  )
  const [filename, setFilename] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleScan = useCallback(async () => {
    setIsScanning(true)
    setError(null)

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })

      if (!response.ok) {
        throw new Error("Failed to scan code")
      }

      const result: ScanResult = await response.json()
      setScanResult(result)

      saveScanResult(filename || "Untitled.py", code, {
        vulnerabilitiesFound: result.vulnerabilitiesFound,
        highSeverity: result.highSeverity,
        mediumSeverity: result.mediumSeverity,
        lowSeverity: result.lowSeverity,
        scanDuration: result.scanDuration,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred during scanning")
      setScanResult(null)
    } finally {
      setIsScanning(false)
    }
  }, [code, filename])

  const handleFileLoaded = useCallback((content: string, name: string) => {
    setCode(content)
    setFilename(name)
    setScanResult(null)
  }, [])

  const handleSelectHistoricalScan = useCallback((storedResult: StoredScanResult) => {
    setCode(storedResult.code)
    setFilename(storedResult.filename)
    setScanResult({
      totalLines: storedResult.code.split("\n").length,
      vulnerabilitiesFound: storedResult.vulnerabilitiesFound,
      highSeverity: storedResult.highSeverity,
      mediumSeverity: storedResult.mediumSeverity,
      lowSeverity: storedResult.lowSeverity,
      scanDuration: storedResult.scanDuration,
      matches: [],
    })
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-primary flex items-center justify-center">
              <span className="text-accent-foreground font-bold text-sm">⚔</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">SQL Injection Scanner</h1>
          </div>
          <p className="text-muted-foreground">
            Static Application Security Testing (SAST) tool to detect SQL injection vulnerabilities in Python code
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Code Editor */}
          <div className="lg:col-span-2 space-y-4">
            <FileUploader onFileLoaded={handleFileLoaded} isLoading={isScanning} />

            <CodeEditor value={code} onChange={setCode} isScanning={isScanning} onScan={handleScan} />

            {filename && (
              <Card className="bg-secondary/30 border-border/50 p-3">
                <p className="text-xs text-muted-foreground mb-1">Current File</p>
                <p className="text-sm font-medium text-foreground truncate">{filename}</p>
              </Card>
            )}
          </div>

          {/* Results Panel */}
          <div className="flex flex-col gap-4">
            {error && (
              <Card className="bg-destructive/10 border-destructive/30 p-4">
                <p className="text-sm text-destructive font-medium">Error</p>
                <p className="text-sm text-destructive/80 mt-1">{error}</p>
              </Card>
            )}

            {scanResult && <VulnerabilityReport result={scanResult} />}

            {!scanResult && !isScanning && (
              <Card className="bg-card/50 border-border/50 p-4 flex flex-col items-center justify-center min-h-32 text-center">
                <div className="h-12 w-12 rounded-lg bg-secondary/50 flex items-center justify-center mb-3">
                  <span className="text-xl">📊</span>
                </div>
                <p className="text-sm font-medium text-foreground mb-1">No scan results yet</p>
                <p className="text-xs text-muted-foreground">Paste your Python code or upload a file to scan</p>
              </Card>
            )}

            <ScanHistory onSelectScan={handleSelectHistoricalScan} />
          </div>
        </div>
      </main>

      {/* Help Dialog */}
      <HelpDialog />
    </div>
  )
}
