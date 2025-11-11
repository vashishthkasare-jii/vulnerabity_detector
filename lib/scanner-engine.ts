/**
 * SQL Injection Scanner Engine
 * Uses pattern matching to detect SQL injection vulnerabilities in Python code
 */

export interface VulnerabilityMatch {
  line: number
  column: number
  type: "high" | "medium" | "low"
  message: string
  code: string
  suggestion: string
}

export interface ScanResult {
  totalLines: number
  vulnerabilitiesFound: number
  highSeverity: number
  mediumSeverity: number
  lowSeverity: number
  matches: VulnerabilityMatch[]
  scanDuration: number
}

// Patterns for detecting SQL injection vulnerabilities
const PATTERNS = {
  stringConcatenation: {
    pattern: /["'].*?\s*\+\s*["']|f["'][^"']*\{[^}]*\}["']|["'][^"']*%\s*$$[^)]*$$["']/g,
    severity: "high" as const,
    type: "String Concatenation",
    suggestion: "Use parameterized queries or prepared statements instead of string concatenation",
  },
  unsafeFormat: {
    pattern: /\.format\s*$$[^)]*$$|%\s*\(/g,
    severity: "high" as const,
    type: "Unsafe String Formatting",
    suggestion: "Replace with parameterized queries or use ORM query builders",
  },
  directExecution: {
    pattern: /execute\s*\([^)]*["'][^"']*\+/g,
    severity: "high" as const,
    type: "Direct SQL Execution",
    suggestion: "Use prepared statements with parameter binding",
  },
  concatenatedSQL: {
    pattern: /sql\s*=\s*["'][^"']*["']\s*\+|query\s*=\s*["'][^"']*["']\s*\+/g,
    severity: "high" as const,
    type: "SQL String Concatenation",
    suggestion: "Use parameterized queries with placeholders",
  },
  unvalidatedInput: {
    pattern: /request\.(args|form|values)\[[^\]]*\]\s*in\s+(sql|query|db\.|execute)/g,
    severity: "medium" as const,
    type: "Unvalidated Input Usage",
    suggestion: "Validate and sanitize all user inputs before using in queries",
  },
  dynamicQuery: {
    pattern: /WHERE\s+.*\+|SELECT\s+.*\+|INSERT\s+.*\+|UPDATE\s+.*\+|DELETE\s+.*\+/gi,
    severity: "medium" as const,
    type: "Dynamic SQL Query",
    suggestion: "Convert to parameterized queries for safer database access",
  },
}

export function scanCode(code: string): ScanResult {
  const startTime = performance.now()
  const lines = code.split("\n")
  const matches: VulnerabilityMatch[] = []

  lines.forEach((line, lineIndex) => {
    // Skip comments and empty lines
    if (line.trim().startsWith("#") || line.trim().length === 0) {
      return
    }

    // Check against all patterns
    Object.entries(PATTERNS).forEach(([patternName, patternConfig]) => {
      const lineMatches = Array.from(line.matchAll(patternConfig.pattern))

      lineMatches.forEach((match) => {
        matches.push({
          line: lineIndex + 1,
          column: match.index || 0,
          type: patternConfig.severity,
          message: `${patternConfig.type}: Potential SQL injection vulnerability detected`,
          code: match[0],
          suggestion: patternConfig.suggestion,
        })
      })
    })
  })

  // Remove duplicates (same line and column)
  const uniqueMatches = Array.from(new Map(matches.map((m) => [`${m.line}-${m.column}`, m])).values())

  const endTime = performance.now()

  return {
    totalLines: lines.length,
    vulnerabilitiesFound: uniqueMatches.length,
    highSeverity: uniqueMatches.filter((m) => m.type === "high").length,
    mediumSeverity: uniqueMatches.filter((m) => m.type === "medium").length,
    lowSeverity: uniqueMatches.filter((m) => m.type === "low").length,
    matches: uniqueMatches,
    scanDuration: endTime - startTime,
  }
}

export function getVulnerabilityColor(severity: "high" | "medium" | "low"): string {
  switch (severity) {
    case "high":
      return "#ef4444" // red
    case "medium":
      return "#f97316" // orange
    case "low":
      return "#eab308" // yellow
    default:
      return "#6b7280" // gray
  }
}
