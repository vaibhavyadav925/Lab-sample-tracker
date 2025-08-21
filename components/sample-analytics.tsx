"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { mockSamples, mockTests } from "@/lib/mock-data"
import { TrendingUp, TrendingDown, Activity, AlertTriangle } from "lucide-react"

export function SampleAnalytics() {
  const totalSamples = mockSamples.length
  const completedSamples = mockSamples.filter((s) => s.status === "completed").length
  const processingSamples = mockSamples.filter((s) => s.status === "processing").length
  const pendingSamples = mockSamples.filter((s) => s.status === "collected").length
  const rejectedSamples = mockSamples.filter((s) => s.status === "rejected").length

  const completionRate = totalSamples > 0 ? (completedSamples / totalSamples) * 100 : 0
  const processingRate = totalSamples > 0 ? (processingSamples / totalSamples) * 100 : 0

  const totalTests = mockTests.length
  const completedTests = mockTests.filter((t) => t.status === "completed").length
  const pendingTests = mockTests.filter((t) => t.status === "pending" || t.status === "in-progress").length
  const failedTests = mockTests.filter((t) => t.status === "failed").length

  const testCompletionRate = totalTests > 0 ? (completedTests / totalTests) * 100 : 0

  const criticalResults = mockTests.reduce((count, test) => {
    return count + (test.results?.filter((r) => r.flag === "critical").length || 0)
  }, 0)

  const urgentSamples = mockSamples.filter((s) => s.priority === "urgent" || s.priority === "stat").length

  const samplesByType = {
    blood: mockSamples.filter((s) => s.sampleType === "blood").length,
    urine: mockSamples.filter((s) => s.sampleType === "urine").length,
    tissue: mockSamples.filter((s) => s.sampleType === "tissue").length,
    swab: mockSamples.filter((s) => s.sampleType === "swab").length,
    other: mockSamples.filter((s) => s.sampleType === "other").length,
  }

  const today = new Date().toDateString()
  const todaySamples = mockSamples.filter((s) => s.createdAt.toDateString() === today).length
  const todayCompleted = mockSamples.filter(
    (s) => s.updatedAt.toDateString() === today && s.status === "completed",
  ).length

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Sample Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sample Status Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completion Rate</span>
              <span className="font-medium">{completionRate.toFixed(1)}%</span>
            </div>
            <Progress value={completionRate} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center p-2 bg-green-50 dark:bg-green-950 rounded">
              <div className="font-semibold text-green-700 dark:text-green-300">{completedSamples}</div>
              <div className="text-green-600 dark:text-green-400">Completed</div>
            </div>
            <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded">
              <div className="font-semibold text-blue-700 dark:text-blue-300">{processingSamples}</div>
              <div className="text-blue-600 dark:text-blue-400">Processing</div>
            </div>
            <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-950 rounded">
              <div className="font-semibold text-yellow-700 dark:text-yellow-300">{pendingSamples}</div>
              <div className="text-yellow-600 dark:text-yellow-400">Pending</div>
            </div>
            <div className="text-center p-2 bg-red-50 dark:bg-red-950 rounded">
              <div className="font-semibold text-red-700 dark:text-red-300">{rejectedSamples}</div>
              <div className="text-red-600 dark:text-red-400">Rejected</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Test Analytics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Test Completion Rate</span>
              <span className="font-medium">{testCompletionRate.toFixed(1)}%</span>
            </div>
            <Progress value={testCompletionRate} className="h-2" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Completed Tests</span>
              <Badge variant="outline" className="text-green-600">
                {completedTests}/{totalTests}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Pending Tests</span>
              <Badge variant="outline" className="text-orange-600">
                {pendingTests}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Failed Tests</span>
              <Badge variant="outline" className="text-red-600">
                {failedTests}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Priority & Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Priority & Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Critical Results</span>
              <Badge variant="destructive">{criticalResults}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Urgent Samples</span>
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                {urgentSamples}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Today's Samples</span>
              <Badge variant="outline">{todaySamples}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Today's Completed</span>
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                {todayCompleted}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sample Types Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sample Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(samplesByType).map(([type, count]) => (
              <div key={type} className="flex justify-between items-center">
                <span className="text-sm capitalize">{type}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${totalSamples > 0 ? (count / totalSamples) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-6">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Processing Efficiency</span>
            <div className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-600">+12%</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Average Turnaround</span>
            <span className="text-sm font-medium">2.3 days</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Quality Score</span>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-green-600">98.5%</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Error Rate</span>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-green-600">0.8%</span>
              <TrendingDown className="h-4 w-4 text-green-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{totalSamples}</div>
            <div className="text-sm text-muted-foreground">Total Samples</div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-green-600">{completedTests}</div>
              <div className="text-xs text-muted-foreground">Tests Done</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-orange-600">{pendingTests}</div>
              <div className="text-xs text-muted-foreground">Tests Pending</div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <div className="text-center">
              <div className="text-sm font-medium">Lab Efficiency</div>
              <div className="text-xs text-muted-foreground">{completionRate.toFixed(0)}% completion rate</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
