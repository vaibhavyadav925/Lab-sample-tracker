import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { mockSamples, mockTests } from "@/lib/mock-data"
import type { Sample } from "@/lib/types"
import Link from "next/link"
import { TestTube, Upload, BarChart3, Plus, Search, QrCode, FileText, Activity } from "lucide-react"

function getStatusColor(status: Sample["status"]) {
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

function getPriorityColor(priority: Sample["priority"]) {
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

export default function Dashboard() {
  const totalSamples = mockSamples.length
  const pendingTests = mockTests.filter((test) => test.status === "pending" || test.status === "in-progress").length
  const completedToday = mockSamples.filter(
    (sample) => sample.updatedAt.toDateString() === new Date().toDateString() && sample.status === "completed",
  ).length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TestTube className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Lab Sample Tracker</h1>
                <p className="text-sm text-muted-foreground">Professional Laboratory Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Link href="/barcode">
                <Button variant="outline" size="sm">
                  <QrCode className="h-4 w-4 mr-2" />
                  Barcodes
                </Button>
              </Link>
              <Link href="/results">
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Results
                </Button>
              </Link>
              <Link href="/tracking">
                <Button variant="outline" size="sm">
                  <Activity className="h-4 w-4 mr-2" />
                  Tracking
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Sample
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
              <TestTube className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{totalSamples}</div>
              <p className="text-xs text-muted-foreground">Active in system</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tests</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{pendingTests}</div>
              <p className="text-xs text-muted-foreground">Awaiting results</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completedToday}</div>
              <p className="text-xs text-muted-foreground">Results uploaded</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Samples */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Samples</CardTitle>
            <CardDescription>Latest samples registered in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSamples.map((sample) => (
                <div key={sample.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="font-mono text-sm font-medium">{sample.barcode}</span>
                      <span className="text-sm text-muted-foreground">{sample.patientName}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium capitalize">{sample.sampleType}</span>
                      <span className="text-xs text-muted-foreground">
                        {sample.collectionDate.toLocaleDateString()} at {sample.collectionTime}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getPriorityColor(sample.priority)}>{sample.priority.toUpperCase()}</Badge>
                    <Badge className={getStatusColor(sample.status)}>{sample.status.toUpperCase()}</Badge>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
