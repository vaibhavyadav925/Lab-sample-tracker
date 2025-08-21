"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Clock, XCircle, TestTube, Upload, FileText } from "lucide-react"
import type { Sample } from "@/lib/types"

interface SampleTimelineProps {
  sample: Sample
}

interface TimelineEvent {
  id: string
  title: string
  description: string
  timestamp: Date
  status: "completed" | "current" | "pending" | "failed"
  icon: React.ReactNode
}

export function SampleTimeline({ sample }: SampleTimelineProps) {
  const generateTimelineEvents = (): TimelineEvent[] => {
    const events: TimelineEvent[] = []

    // Sample collection
    events.push({
      id: "collection",
      title: "Sample Collected",
      description: `Collected by ${sample.collectedBy}`,
      timestamp: sample.createdAt,
      status: "completed",
      icon: <TestTube className="h-4 w-4" />,
    })

    // Sample registration
    events.push({
      id: "registration",
      title: "Sample Registered",
      description: `Barcode: ${sample.barcode}`,
      timestamp: sample.createdAt,
      status: "completed",
      icon: <FileText className="h-4 w-4" />,
    })

    // Tests processing
    sample.tests.forEach((test, index) => {
      events.push({
        id: `test-${test.id}`,
        title: `${test.testName} Test`,
        description: `${test.testCode} - ${test.status}`,
        timestamp: test.completedAt || sample.updatedAt,
        status:
          test.status === "completed"
            ? "completed"
            : test.status === "failed"
              ? "failed"
              : test.status === "in-progress"
                ? "current"
                : "pending",
        icon: <Upload className="h-4 w-4" />,
      })
    })

    // Final completion
    if (sample.status === "completed") {
      events.push({
        id: "completion",
        title: "Sample Completed",
        description: "All tests completed and results available",
        timestamp: sample.updatedAt,
        status: "completed",
        icon: <CheckCircle className="h-4 w-4" />,
      })
    }

    return events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  }

  const events = generateTimelineEvents()

  const getStatusIcon = (status: TimelineEvent["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "current":
        return <Clock className="h-5 w-5 text-blue-600" />
      case "pending":
        return <Clock className="h-5 w-5 text-gray-400" />
      case "failed":
        return <XCircle className="h-5 w-5 text-red-600" />
    }
  }

  const getStatusColor = (status: TimelineEvent["status"]) => {
    switch (status) {
      case "completed":
        return "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950"
      case "current":
        return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950"
      case "pending":
        return "border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950"
      case "failed":
        return "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Sample Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event, index) => (
            <div key={event.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                {getStatusIcon(event.status)}
                {index < events.length - 1 && <div className="w-px h-8 bg-border mt-2" />}
              </div>
              <div className={`flex-1 p-3 rounded-lg border ${getStatusColor(event.status)}`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-sm">{event.title}</h4>
                  <span className="text-xs text-muted-foreground">{event.timestamp.toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
