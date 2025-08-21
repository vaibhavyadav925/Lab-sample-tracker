"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TestResultsUpload } from "@/components/test-results-upload"
import { mockTests, mockSamples } from "@/lib/mock-data"
import { ArrowLeft, Search, Upload, FileText, AlertTriangle } from "lucide-react"
import Link from "next/link"
import type { Test, TestResult } from "@/lib/types"

export default function ResultsPage() {
  const [tests, setTests] = useState<Test[]>(mockTests)
  const [selectedTest, setSelectedTest] = useState<Test | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filteredTests = tests.filter((test) => {
    const matchesSearch =
      test.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.testCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.requestedBy.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || test.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: Test["status"]) => {
    switch (status) {
      case "pending":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      case "in-progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "failed":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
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

  const handleResultsUploaded = (results: TestResult[]) => {
    // Update the test status and refresh the list
    if (selectedTest) {
      const updatedTests = tests.map((test) =>
        test.id === selectedTest.id
          ? { ...test, status: "completed" as const, results: [...(test.results || []), ...results] }
          : test,
      )
      setTests(updatedTests)
      setSelectedTest(null)
    }
  }

  const getSampleInfo = (sampleId: string) => {
    return mockSamples.find((sample) => sample.id === sampleId)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Test Results Management</h1>
                <p className="text-sm text-muted-foreground">Upload and manage laboratory test results</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {selectedTest ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button onClick={() => setSelectedTest(null)} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tests
              </Button>
              <div>
                <h2 className="text-lg font-semibold">{selectedTest.testName}</h2>
                <p className="text-sm text-muted-foreground">
                  Sample: {getSampleInfo(selectedTest.sampleId)?.barcode} -{" "}
                  {getSampleInfo(selectedTest.sampleId)?.patientName}
                </p>
              </div>
            </div>

            <TestResultsUpload test={selectedTest} onResultsUploaded={handleResultsUploaded} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Test Results Overview</CardTitle>
                <CardDescription>Manage and upload results for laboratory tests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search tests by name, code, or requested by..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tests List */}
            <div className="grid gap-4">
              {filteredTests.map((test) => {
                const sample = getSampleInfo(test.sampleId)
                const hasCriticalResults = test.results?.some((r) => r.flag === "critical")

                return (
                  <Card key={test.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold">{test.testName}</h3>
                            <Badge variant="outline">{test.testCode}</Badge>
                            <Badge className={getStatusColor(test.status)}>{test.status.toUpperCase()}</Badge>
                            {hasCriticalResults && (
                              <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                CRITICAL
                              </Badge>
                            )}
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium">Sample:</span> {sample?.barcode}
                            </div>
                            <div>
                              <span className="font-medium">Patient:</span> {sample?.patientName}
                            </div>
                            <div>
                              <span className="font-medium">Requested By:</span> {test.requestedBy}
                            </div>
                            <div>
                              <span className="font-medium">Results:</span> {test.results?.length || 0}
                            </div>
                          </div>

                          {test.results && test.results.length > 0 && (
                            <div className="mt-3 p-3 bg-muted rounded-lg">
                              <h4 className="text-sm font-medium mb-2">Latest Results:</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                {test.results.slice(0, 4).map((result) => (
                                  <div key={result.id} className="flex justify-between">
                                    <span>{result.parameter}:</span>
                                    <span className={`font-medium ${getFlagColor(result.flag || "normal")}`}>
                                      {result.value} {result.unit}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {test.results.length > 4 && (
                                <p className="text-xs text-muted-foreground mt-2">
                                  +{test.results.length - 4} more results
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          {test.status !== "completed" && (
                            <Button onClick={() => setSelectedTest(test)}>
                              <Upload className="h-4 w-4 mr-2" />
                              Upload Results
                            </Button>
                          )}
                          <Button variant="outline" size="sm">
                            <FileText className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {filteredTests.length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No tests found matching your criteria.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
