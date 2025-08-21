import { NextResponse } from "next/server"
import { mockSamples, mockTests } from "@/lib/mock-data"

// GET /api/stats - Get dashboard statistics
export async function GET() {
  try {
    const totalSamples = mockSamples.length
    const pendingTests = mockTests.filter((test) => test.status === "pending" || test.status === "in-progress").length

    const today = new Date().toDateString()
    const completedToday = mockSamples.filter(
      (sample) => sample.updatedAt.toDateString() === today && sample.status === "completed",
    ).length

    const samplesByStatus = {
      collected: mockSamples.filter((s) => s.status === "collected").length,
      processing: mockSamples.filter((s) => s.status === "processing").length,
      completed: mockSamples.filter((s) => s.status === "completed").length,
      rejected: mockSamples.filter((s) => s.status === "rejected").length,
    }

    const samplesByPriority = {
      routine: mockSamples.filter((s) => s.priority === "routine").length,
      urgent: mockSamples.filter((s) => s.priority === "urgent").length,
      stat: mockSamples.filter((s) => s.priority === "stat").length,
    }

    return NextResponse.json({
      success: true,
      data: {
        totalSamples,
        pendingTests,
        completedToday,
        samplesByStatus,
        samplesByPriority,
      },
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch statistics" }, { status: 500 })
  }
}
