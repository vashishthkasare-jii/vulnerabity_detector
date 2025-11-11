"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function HelpDialog() {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} variant="outline" size="sm" className="fixed bottom-4 right-4">
        Help & Documentation
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="bg-card border-border max-w-2xl max-h-96 overflow-y-auto w-full">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">SQL Injection Scanner Guide</h2>
            <Button onClick={() => setIsOpen(false)} variant="ghost" size="sm" className="h-8 w-8 p-0">
              ✕
            </Button>
          </div>

          {/* Getting Started */}
          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">Getting Started</h3>
            <p className="text-sm text-foreground mb-3">
              The SQL Injection Scanner is a Static Application Security Testing (SAST) tool designed to detect
              potential SQL injection vulnerabilities in your Python code.
            </p>
            <ol className="text-sm text-foreground space-y-2 list-decimal list-inside">
              <li>Paste your Python code in the editor or upload a .py file</li>
              <li>Click "Scan for Vulnerabilities" to analyze the code</li>
              <li>Review the results showing detected issues and severity levels</li>
              <li>Use the suggestions to fix vulnerabilities</li>
            </ol>
          </div>

          {/* Vulnerability Types */}
          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">Detected Vulnerability Types</h3>
            <div className="space-y-2 text-sm">
              <div className="border-l-2 border-destructive pl-3 py-1">
                <p className="font-medium text-destructive">High Severity</p>
                <p className="text-muted-foreground">
                  String concatenation, unsafe formatting, direct SQL execution with user input
                </p>
              </div>
              <div className="border-l-2 border-warning pl-3 py-1">
                <p className="font-medium text-warning">Medium Severity</p>
                <p className="text-muted-foreground">Unvalidated input usage, dynamic query construction</p>
              </div>
              <div className="border-l-2 border-yellow-600 pl-3 py-1">
                <p className="font-medium text-yellow-600">Low Severity</p>
                <p className="text-muted-foreground">Potential security concerns that may need review</p>
              </div>
            </div>
          </div>

          {/* Fixes */}
          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">Common Fixes</h3>
            <div className="space-y-2 text-sm font-mono bg-secondary/50 p-3 rounded-md text-foreground">
              <div>
                <p className="text-destructive mb-1"># VULNERABLE:</p>
                <p className="text-muted-foreground">query = "SELECT * FROM users WHERE id = " + str(user_id)</p>
              </div>
              <div className="my-2 border-t border-border"></div>
              <div>
                <p className="text-green-600 mb-1"># SAFE:</p>
                <p className="text-muted-foreground">cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))</p>
              </div>
            </div>
          </div>

          {/* Best Practices */}
          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">SQL Security Best Practices</h3>
            <ul className="text-sm text-foreground space-y-1 list-disc list-inside">
              <li>Always use parameterized queries (prepared statements)</li>
              <li>Never concatenate user input directly into SQL queries</li>
              <li>Validate and sanitize all user inputs</li>
              <li>Use an ORM (SQLAlchemy, Django ORM) when possible</li>
              <li>Apply principle of least privilege to database users</li>
              <li>Keep frameworks and libraries up to date</li>
            </ul>
          </div>

          {/* File Info */}
          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">File Requirements</h3>
            <ul className="text-sm text-foreground space-y-1">
              <li>Supported format: Python (.py) files only</li>
              <li>Maximum file size: 5MB</li>
              <li>Scan history is stored locally in your browser</li>
              <li>Code is only analyzed, never stored on servers</li>
            </ul>
          </div>

          <Button
            onClick={() => setIsOpen(false)}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground mt-4"
          >
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
