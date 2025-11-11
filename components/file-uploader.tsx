"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface FileUploaderProps {
  onFileLoaded: (content: string, filename: string) => void
  isLoading?: boolean
}

export function FileUploader({ onFileLoaded, isLoading = false }: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setError(null)

    if (!file.name.endsWith(".py")) {
      setError("Only Python (.py) files are supported")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB")
      return
    }

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to upload file")
      }

      const data = await response.json()
      onFileLoaded(data.content, data.filename)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process file")
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
          isDragging ? "border-accent bg-accent/5" : "border-border bg-card/50 hover:bg-card/75"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".py"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              handleFile(e.target.files[0])
            }
          }}
          className="hidden"
          disabled={isLoading}
        />

        <div className="flex flex-col items-center gap-2">
          <div className="text-2xl">📁</div>
          <p className="text-sm font-medium text-foreground">Drop your Python file here</p>
          <p className="text-xs text-muted-foreground">or click to browse</p>
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="outline"
            size="sm"
            className="mt-2"
            disabled={isLoading}
          >
            Select File
          </Button>
          <p className="text-xs text-muted-foreground mt-2">Max 5MB • .py files only</p>
        </div>
      </div>

      {error && (
        <Card className="bg-destructive/10 border-destructive/30 p-3">
          <p className="text-xs text-destructive">{error}</p>
        </Card>
      )}
    </div>
  )
}
