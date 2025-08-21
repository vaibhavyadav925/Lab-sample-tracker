"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Scan, AlertCircle, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Sample } from "@/lib/types"

interface BarcodeScannerProps {
  onSampleFound?: (sample: Sample) => void
  className?: string
}

export function BarcodeScanner({ onSampleFound, className }: BarcodeScannerProps) {
  const [barcode, setBarcode] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [foundSample, setFoundSample] = useState<Sample | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const { toast } = useToast()

  const handleSearch = async () => {
    if (!barcode.trim()) {
      toast({
        title: "Invalid Barcode",
        description: "Please enter a barcode to search.",
        variant: "destructive",
      })
      return
    }

    setIsSearching(true)
    setSearchError(null)
    setFoundSample(null)

    try {
      // Search for sample by barcode
      const response = await fetch(`/api/samples?search=${encodeURIComponent(barcode)}`)
      const result = await response.json()

      if (result.success && result.data.length > 0) {
        const sample = result.data.find((s: Sample) => s.barcode === barcode)
        if (sample) {
          setFoundSample(sample)
          onSampleFound?.(sample)
          toast({
            title: "Sample Found",
            description: `Found sample for ${sample.patientName}`,
          })
        } else {
          setSearchError("No sample found with this barcode")
        }
      } else {
        setSearchError("No sample found with this barcode")
      }
    } catch (error) {
      console.error("Search error:", error)
      setSearchError("Error searching for sample")
      toast({
        title: "Search Failed",
        description: "Unable to search for sample. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const getStatusColor = (status: Sample["status"]) => {
    switch (status) {
      case "collected":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "processing":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Barcode Scanner
          </CardTitle>
          <CardDescription>Enter or scan a barcode to find sample information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter barcode (e.g., LAB001234567)"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyPress={handleKeyPress}
              className="font-mono"
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              <Search className="h-4 w-4 mr-2" />
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </div>

          {searchError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-800 dark:text-red-200">{searchError}</span>
            </div>
          )}

          {foundSample && (
            <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-800 dark:text-green-200">Sample Found</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Barcode:</span>
                  <span className="font-mono text-sm">{foundSample.barcode}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Patient:</span>
                  <span className="text-sm">{foundSample.patientName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Sample Type:</span>
                  <span className="text-sm capitalize">{foundSample.sampleType}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge className={getStatusColor(foundSample.status)}>{foundSample.status.toUpperCase()}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Collection Date:</span>
                  <span className="text-sm">
                    {foundSample.collectionDate.toLocaleDateString()} at {foundSample.collectionTime}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
