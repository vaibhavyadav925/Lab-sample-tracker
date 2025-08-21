"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Upload, Plus, Trash2, FileText, ImageIcon, File, AlertTriangle, CheckCircle } from "lucide-react"
import type { Test, TestResult, UploadedFile } from "@/lib/types"

interface TestResultsUploadProps {
  test: Test
  onResultsUploaded?: (results: TestResult[]) => void
}

interface ResultEntry {
  parameter: string
  value: string
  unit: string
  referenceRange: string
  flag: "normal" | "high" | "low" | "critical"
}

export function TestResultsUpload({ test, onResultsUploaded }: TestResultsUploadProps) {
  const [results, setResults] = useState<ResultEntry[]>([
    { parameter: "", value: "", unit: "", referenceRange: "", flag: "normal" },
  ])
  const [files, setFiles] = useState<File[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [completedBy, setCompletedBy] = useState("")
  const { toast } = useToast()

  const addResultRow = () => {
    setResults([...results, { parameter: "", value: "", unit: "", referenceRange: "", flag: "normal" }])
  }

  const removeResultRow = (index: number) => {
    if (results.length > 1) {
      setResults(results.filter((_, i) => i !== index))
    }
  }

  const updateResult = (index: number, field: keyof ResultEntry, value: string) => {
    const updatedResults = [...results]
    updatedResults[index] = { ...updatedResults[index], [field]: value }
    setResults(updatedResults)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setFiles([...files, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const uploadFiles = async (): Promise<UploadedFile[]> => {
    if (files.length === 0) return []

    const formData = new FormData()
    files.forEach((file) => {
      formData.append("files", file)
    })
    formData.append("testId", test.id)

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })

    const result = await response.json()
    if (!result.success) {
      throw new Error(result.error || "Failed to upload files")
    }

    return result.data
  }

  const handleSubmit = async () => {
    if (!completedBy.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter who completed the test.",
        variant: "destructive",
      })
      return
    }

    const validResults = results.filter((r) => r.parameter.trim() && r.value.trim())
    if (validResults.length === 0) {
      toast({
        title: "No Results",
        description: "Please enter at least one test result.",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)

    try {
      // Upload files first
      const uploadedFileData = await uploadFiles()
      setUploadedFiles(uploadedFileData)

      // Submit test results
      const response = await fetch(`/api/tests/${test.id}/results`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          results: validResults.map((result) => ({
            ...result,
            uploadedFiles: uploadedFileData,
          })),
          completedBy,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Results Uploaded Successfully",
          description: `${validResults.length} result(s) and ${files.length} file(s) uploaded.`,
        })
        onResultsUploaded?.(result.data)

        // Reset form
        setResults([{ parameter: "", value: "", unit: "", referenceRange: "", flag: "normal" }])
        setFiles([])
        setCompletedBy("")
      } else {
        throw new Error(result.error || "Failed to upload results")
      }
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return <ImageIcon className="h-4 w-4" />
    if (fileType.includes("pdf") || fileType.includes("document")) return <FileText className="h-4 w-4" />
    return <File className="h-4 w-4" />
  }

  const getFlagColor = (flag: string) => {
    switch (flag) {
      case "critical":
        return "text-red-600"
      case "high":
        return "text-orange-600"
      case "low":
        return "text-yellow-600"
      default:
        return "text-green-600"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Test Results
        </CardTitle>
        <CardDescription>
          Enter test results and upload supporting files for {test.testName} ({test.testCode})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Test Information */}
        <div className="p-4 bg-muted rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Test:</span> {test.testName}
            </div>
            <div>
              <span className="font-medium">Code:</span> {test.testCode}
            </div>
            <div>
              <span className="font-medium">Requested By:</span> {test.requestedBy}
            </div>
            <div>
              <span className="font-medium">Status:</span>
              <span className="ml-1 capitalize">{test.status}</span>
            </div>
          </div>
        </div>

        {/* Results Entry */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Test Results</h3>
            <Button onClick={addResultRow} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Result
            </Button>
          </div>

          {results.map((result, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end p-4 border rounded-lg">
              <div className="col-span-3">
                <Label className="text-xs">Parameter</Label>
                <Input
                  placeholder="e.g., Hemoglobin"
                  value={result.parameter}
                  onChange={(e) => updateResult(index, "parameter", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Value</Label>
                <Input
                  placeholder="12.5"
                  value={result.value}
                  onChange={(e) => updateResult(index, "value", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Unit</Label>
                <Input
                  placeholder="g/dL"
                  value={result.unit}
                  onChange={(e) => updateResult(index, "unit", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Reference Range</Label>
                <Input
                  placeholder="12.0-15.5"
                  value={result.referenceRange}
                  onChange={(e) => updateResult(index, "referenceRange", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Flag</Label>
                <Select value={result.flag} onValueChange={(value: any) => updateResult(index, "flag", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Button
                  onClick={() => removeResultRow(index)}
                  variant="outline"
                  size="sm"
                  disabled={results.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* File Upload */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Supporting Files</h3>

          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
            <div className="text-center">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <Label htmlFor="file-upload" className="cursor-pointer">
                <span className="text-sm font-medium text-primary hover:text-primary/80">Click to upload files</span>
                <span className="text-sm text-muted-foreground"> or drag and drop</span>
              </Label>
              <Input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
              />
              <p className="text-xs text-muted-foreground mt-1">PDF, DOC, images up to 10MB each</p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Selected Files:</h4>
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                  <div className="flex items-center gap-2">
                    {getFileIcon(file.type)}
                    <span className="text-sm">{file.name}</span>
                    <span className="text-xs text-muted-foreground">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                  <Button onClick={() => removeFile(index)} variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed By */}
        <div className="space-y-2">
          <Label htmlFor="completedBy">Completed By *</Label>
          <Input
            id="completedBy"
            placeholder="Enter your name"
            value={completedBy}
            onChange={(e) => setCompletedBy(e.target.value)}
            required
          />
        </div>

        {/* Critical Results Warning */}
        {results.some((r) => r.flag === "critical") && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="text-sm text-red-800 dark:text-red-200">
              This test contains <strong>CRITICAL</strong> results that require immediate attention.
            </span>
          </div>
        )}

        {/* Submit Button */}
        <Button onClick={handleSubmit} disabled={isUploading} className="w-full">
          <CheckCircle className="h-4 w-4 mr-2" />
          {isUploading ? "Uploading Results..." : "Upload Test Results"}
        </Button>
      </CardContent>
    </Card>
  )
}
