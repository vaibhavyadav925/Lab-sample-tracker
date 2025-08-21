import { type NextRequest, NextResponse } from "next/server"
import { mockTests, mockSamples } from "@/lib/mock-data"

// GET /api/tests/[id] - Get a specific test
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const test = mockTests.find((t) => t.id === params.id)

    if (!test) {
      return NextResponse.json({ success: false, error: "Test not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: test,
    })
  } catch (error) {
    console.error("Error fetching test:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch test" }, { status: 500 })
  }
}

// PUT /api/tests/[id] - Update a test
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const testIndex = mockTests.findIndex((t) => t.id === params.id)

    if (testIndex === -1) {
      return NextResponse.json({ success: false, error: "Test not found" }, { status: 404 })
    }

    // Update test
    const updatedTest = {
      ...mockTests[testIndex],
      ...body,
    }

    if (body.status === "completed" && !updatedTest.completedAt) {
      updatedTest.completedAt = new Date()
    }

    mockTests[testIndex] = updatedTest

    // Update test in sample
    const sample = mockSamples.find((s) => s.id === updatedTest.sampleId)
    if (sample) {
      const sampleTestIndex = sample.tests.findIndex((t) => t.id === params.id)
      if (sampleTestIndex !== -1) {
        sample.tests[sampleTestIndex] = updatedTest
        sample.updatedAt = new Date()
      }
    }

    return NextResponse.json({
      success: true,
      data: updatedTest,
      message: "Test updated successfully",
    })
  } catch (error) {
    console.error("Error updating test:", error)
    return NextResponse.json({ success: false, error: "Failed to update test" }, { status: 500 })
  }
}
