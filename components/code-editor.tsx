"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  isScanning?: boolean
  onScan: () => void
}

export function CodeEditor({ value, onChange, isScanning = false, onScan }: CodeEditorProps) {
  const [lineCount, setLineCount] = useState(1)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value
      onChange(newValue)
      setLineCount(newValue.split("\n").length)
    },
    [onChange],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault()
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newValue = value.substring(0, start) + "\t" + value.substring(end)
      onChange(newValue)
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1
      }, 0)
    }
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <Card className="flex-1 flex flex-col bg-card border border-border overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/30">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent"></div>
            <span className="text-sm font-medium text-foreground">Python Code</span>
          </div>
          <span className="text-xs text-muted-foreground">{lineCount} lines</span>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-12 bg-secondary/50 border-r border-border px-2 py-4 text-right">
            <div className="text-xs text-muted-foreground leading-6">
              {Array.from({ length: lineCount }, (_, i) => i + 1).map((num) => (
                <div key={num} className="h-6">
                  {num}
                </div>
              ))}
            </div>
          </div>

          <textarea
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Paste your Python code here to scan for SQL injection vulnerabilities..."
            className="flex-1 bg-card text-foreground font-mono text-sm p-4 resize-none focus:outline-none border-0 bg-transparent"
            spellCheck="false"
          />
        </div>
      </Card>

      <Button
        onClick={onScan}
        disabled={isScanning || !value.trim()}
        size="lg"
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
      >
        {isScanning ? (
          <span className="flex items-center gap-2">
            <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Scanning...
          </span>
        ) : (
          "Scan for Vulnerabilities"
        )}
      </Button>
    </div>
  )
}
