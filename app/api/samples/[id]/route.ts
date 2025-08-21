import { type NextRequest, NextResponse } from "next/server"
import { mockSamples } from "@/lib/mock-data"

// GET /api/samples/[id] - Get a specific sample
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const sample = mockSamples.find((s) => s.id === params.id)

    if (!sample) {
      return NextResponse.json({ success: false, error: "Sample not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: sample,
    })
  } catch (error) {
    console.error("Error fetching sample:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch sample" }, { status: 500 })
  }
}

// PUT /api/samples/[id] - Update a sample
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const sampleIndex = mockSamples.findIndex((s) => s.id === params.id)

    if (sampleIndex === -1) {
      return NextResponse.json({ success: false, error: "Sample not found" }, { status: 404 })
    }

    // Update sample
    const updatedSample = {
      ...mockSamples[sampleIndex],
      ...body,
      updatedAt: new Date(),
    }

    mockSamples[sampleIndex] = updatedSample

    return NextResponse.json({
      success: true,
      data: updatedSample,
      message: "Sample updated successfully",
    })
  } catch (error) {
    console.error("Error updating sample:", error)
    return NextResponse.json({ success: false, error: "Failed to update sample" }, { status: 500 })
  }
}

// DELETE /api/samples/[id] - Delete a sample
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const sampleIndex = mockSamples.findIndex((s) => s.id === params.id)

    if (sampleIndex === -1) {
      return NextResponse.json({ success: false, error: "Sample not found" }, { status: 404 })
    }

    // Remove sample from mock data
    const deletedSample = mockSamples.splice(sampleIndex, 1)[0]

    return NextResponse.json({
      success: true,
      data: deletedSample,
      message: "Sample deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting sample:", error)
    return NextResponse.json({ success: false, error: "Failed to delete sample" }, { status: 500 })
  }
}
