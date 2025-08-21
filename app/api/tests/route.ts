import { type NextRequest, NextResponse } from "next/server"
import { mockTests, mockSamples } from "@/lib/mock-data"
import type { Test } from "@/lib/types"

// GET /api/tests - List all tests with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sampleId = searchParams.get("sampleId")
    const status = searchParams.get("status")

    let filteredTests = [...mockTests]

    if (sampleId) {
      filteredTests = filteredTests.filter((test) => test.sampleId === sampleId)
    }
    if (status) {
      filteredTests = filteredTests.filter((test) => test.status === status)
    }

    return NextResponse.json({
      success: true,
      data: filteredTests,
      total: filteredTests.length,
    })
  } catch (error) {
    console.error("Error fetching tests:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch tests" }, { status: 500 })
  }
}

// POST /api/tests - Create a new test
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Verify sample exists
    const sample = mockSamples.find((s) => s.id === body.sampleId)
    if (!sample) {
      return NextResponse.json({ success: false, error: "Sample not found" }, { status: 404 })
    }

    const newTest: Test = {
      id: (mockTests.length + 1).toString(),
      sampleId: body.sampleId,
      testName: body.testName,
      testCode: body.testCode,
      status: "pending",
      requestedBy: body.requestedBy,
      notes: body.notes || "",
    }

    // Add to mock data
    mockTests.push(newTest)

    // Add test to sample
    sample.tests.push(newTest)
    sample.updatedAt = new Date()

    return NextResponse.json(
      {
        success: true,
        data: newTest,
        message: "Test created successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating test:", error)
    return NextResponse.json({ success: false, error: "Failed to create test" }, { status: 500 })
  }
}
