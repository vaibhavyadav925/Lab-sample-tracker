import { type NextRequest, NextResponse } from "next/server"
import { mockTests, mockSamples } from "@/lib/mock-data"
import type { TestResult } from "@/lib/types"

// GET /api/tests/[id]/results - Get test results
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const test = mockTests.find((t) => t.id === params.id)

    if (!test) {
      return NextResponse.json({ success: false, error: "Test not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: test.results || [],
    })
  } catch (error) {
    console.error("Error fetching test results:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch test results" }, { status: 500 })
  }
}

// POST /api/tests/[id]/results - Add test results
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const testIndex = mockTests.findIndex((t) => t.id === params.id)

    if (testIndex === -1) {
      return NextResponse.json({ success: false, error: "Test not found" }, { status: 404 })
    }

    const test = mockTests[testIndex]

    // Create new test results
    const newResults: TestResult[] = body.results.map((result: any, index: number) => ({
      id: `result_${Date.now()}_${index}`,
      testId: params.id,
      parameter: result.parameter,
      value: result.value,
      unit: result.unit || "",
      referenceRange: result.referenceRange || "",
      flag: result.flag || "normal",
      uploadedFiles: result.uploadedFiles || [],
    }))

    // Update test with results
    test.results = [...(test.results || []), ...newResults]
    test.status = "completed"
    test.completedAt = new Date()
    test.completedBy = body.completedBy || "Current User"

    // Update test in sample
    const sample = mockSamples.find((s) => s.id === test.sampleId)
    if (sample) {
      const sampleTestIndex = sample.tests.findIndex((t) => t.id === params.id)
      if (sampleTestIndex !== -1) {
        sample.tests[sampleTestIndex] = test
        sample.updatedAt = new Date()

        // Update sample status if all tests are completed
        const allTestsCompleted = sample.tests.every((t) => t.status === "completed")
        if (allTestsCompleted) {
          sample.status = "completed"
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: newResults,
        message: "Test results added successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error adding test results:", error)
    return NextResponse.json({ success: false, error: "Failed to add test results" }, { status: 500 })
  }
}
