"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SampleTimeline } from "@/components/sample-timeline"
import { SampleAnalytics } from "@/components/sample-analytics"
import { BarcodeDisplay } from "@/components/barcode-display"
import { mockSamples } from "@/lib/mock-data"
import { ArrowLeft, Search, Eye, BarChart3, Clock, AlertTriangle } from "lucide-react"
import Link from "next/link"
import type { Sample } from "@/lib/types"

export default function TrackingPage() {
  const [samples, setSamples] = useState<Sample[]>(mockSamples)
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [showAnalytics, setShowAnalytics] = useState(false)

  const filteredSamples = samples.filter((sample) => {
    const matchesSearch =
      sample.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.patientId.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || sample.status === statusFilter
    const matchesPriority = priorityFilter === "all" || sample.priority === priorityFilter
    const matchesType = typeFilter === "all" || sample.sampleType === typeFilter

    return matchesSearch && matchesStatus && matchesPriority && matchesType
  })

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

  const getPriorityColor = (priority: Sample["priority"]) => {
    switch (priority) {
      case "stat":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "urgent":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      case "routine":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getProgressPercentage = (sample: Sample) => {
    if (sample.status === "completed") return 100
    if (sample.status === "rejected") return 0

    const totalTests = sample.tests.length
    if (totalTests === 0) return sample.status === "collected" ? 25 : 50

    const completedTests = sample.tests.filter((t) => t.status === "completed").length
    const baseProgress = sample.status === "collected" ? 25 : 50
    const testProgress = (completedTests / totalTests) * 50

    return Math.min(baseProgress + testProgress, 95)
  }

  const hasCriticalResults = (sample: Sample) => {
    return sample.tests.some((test) => test.results?.some((result) => result.flag === "critical"))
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
              <BarChart3 className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Sample Tracking Dashboard</h1>
                <p className="text-sm text-muted-foreground">Monitor and track sample progress in real-time</p>
              </div>
            </div>
            <div className="ml-auto">
              <Button onClick={() => setShowAnalytics(!showAnalytics)} variant={showAnalytics ? "default" : "outline"}>
                <BarChart3 className="h-4 w-4 mr-2" />
                {showAnalytics ? "Hide Analytics" : "Show Analytics"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {selectedSample ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button onClick={() => setSelectedSample(null)} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Samples
              </Button>
              <div>
                <h2 className="text-lg font-semibold">Sample Details: {selectedSample.barcode}</h2>
                <p className="text-sm text-muted-foreground">
                  {selectedSample.patientName} - {selectedSample.sampleType}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sample Information */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Sample Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Patient ID:</span>
                        <p className="font-mono">{selectedSample.patientId}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Patient Name:</span>
                        <p>{selectedSample.patientName}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Sample Type:</span>
                        <p className="capitalize">{selectedSample.sampleType}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Priority:</span>
                        <Badge className={getPriorityColor(selectedSample.priority)}>
                          {selectedSample.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Collection Date:</span>
                        <p>
                          {selectedSample.collectionDate.toLocaleDateString()} at {selectedSample.collectionTime}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Collected By:</span>
                        <p>{selectedSample.collectedBy}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Status:</span>
                        <Badge className={getStatusColor(selectedSample.status)}>
                          {selectedSample.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Tests:</span>
                        <p>{selectedSample.tests.length} test(s)</p>
                      </div>
                    </div>

                    {selectedSample.notes && (
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Notes:</span>
                        <p className="mt-1 p-2 bg-muted rounded text-sm">{selectedSample.notes}</p>
                      </div>
                    )}

                    {hasCriticalResults(selectedSample) && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span className="text-sm text-red-800 dark:text-red-200 font-medium">
                          This sample contains CRITICAL results requiring immediate attention.
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <SampleTimeline sample={selectedSample} />
              </div>

              {/* Barcode and Progress */}
              <div className="space-y-6">
                <BarcodeDisplay value={selectedSample.barcode} title="Sample Barcode" showControls={true} />

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Progress Tracking</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Overall Progress</span>
                        <span className="font-medium">{getProgressPercentage(selectedSample)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${getProgressPercentage(selectedSample)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Test Status</h4>
                      {selectedSample.tests.map((test) => (
                        <div key={test.id} className="flex justify-between items-center text-sm">
                          <span>{test.testCode}</span>
                          <Badge className={getStatusColor(test.status as any)}>{test.status.toUpperCase()}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {showAnalytics && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Laboratory Analytics</CardTitle>
                    <CardDescription>Real-time insights and performance metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <SampleAnalytics />
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Sample Tracking</CardTitle>
                <CardDescription>Track and monitor all samples in the laboratory system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2">
                    <Input
                      placeholder="Search by barcode, patient name, or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="collected">Collected</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="routine">Routine</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="stat">STAT</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="blood">Blood</SelectItem>
                      <SelectItem value="urine">Urine</SelectItem>
                      <SelectItem value="tissue">Tissue</SelectItem>
                      <SelectItem value="swab">Swab</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Samples List */}
            <div className="grid gap-4">
              {filteredSamples.map((sample) => (
                <Card key={sample.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-mono font-semibold">{sample.barcode}</h3>
                          <Badge className={getStatusColor(sample.status)}>{sample.status.toUpperCase()}</Badge>
                          <Badge className={getPriorityColor(sample.priority)}>{sample.priority.toUpperCase()}</Badge>
                          {hasCriticalResults(sample) && (
                            <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              CRITICAL
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Patient:</span> {sample.patientName}
                          </div>
                          <div>
                            <span className="font-medium">Type:</span> {sample.sampleType}
                          </div>
                          <div>
                            <span className="font-medium">Collection:</span>{" "}
                            {sample.collectionDate.toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Tests:</span> {sample.tests.length}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{getProgressPercentage(sample)}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-1.5">
                            <div
                              className="bg-primary h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${getProgressPercentage(sample)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button onClick={() => setSelectedSample(sample)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        <Button variant="outline" size="sm">
                          <Clock className="h-4 w-4 mr-2" />
                          Timeline
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredSamples.length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No samples found matching your criteria.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
