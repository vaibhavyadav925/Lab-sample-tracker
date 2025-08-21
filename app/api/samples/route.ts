import { type NextRequest, NextResponse } from "next/server"
import { mockSamples } from "@/lib/mock-data"
import type { Sample } from "@/lib/types"

// GET /api/samples - List all samples with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const sampleType = searchParams.get("sampleType")
    const search = searchParams.get("search")

    let filteredSamples = [...mockSamples]

    // Apply filters
    if (status) {
      filteredSamples = filteredSamples.filter((sample) => sample.status === status)
    }
    if (priority) {
      filteredSamples = filteredSamples.filter((sample) => sample.priority === priority)
    }
    if (sampleType) {
      filteredSamples = filteredSamples.filter((sample) => sample.sampleType === sampleType)
    }
    if (search) {
      const searchLower = search.toLowerCase()
      filteredSamples = filteredSamples.filter(
        (sample) =>
          sample.barcode.toLowerCase().includes(searchLower) ||
          sample.patientName.toLowerCase().includes(searchLower) ||
          sample.patientId.toLowerCase().includes(searchLower),
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredSamples,
      total: filteredSamples.length,
    })
  } catch (error) {
    console.error("Error fetching samples:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch samples" }, { status: 500 })
  }
}

// POST /api/samples - Create a new sample
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Generate new sample ID and barcode
    const newId = (mockSamples.length + 1).toString()
    const newBarcode = `LAB${Date.now().toString().slice(-9)}`

    const newSample: Sample = {
      id: newId,
      barcode: newBarcode,
      patientId: body.patientId,
      patientName: body.patientName,
      sampleType: body.sampleType,
      collectionDate: new Date(body.collectionDate),
      collectionTime: body.collectionTime,
      collectedBy: body.collectedBy,
      priority: body.priority || "routine",
      status: "collected",
      tests: [],
      notes: body.notes || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Add to mock data (in real app, this would be saved to database)
    mockSamples.push(newSample)

    return NextResponse.json(
      {
        success: true,
        data: newSample,
        message: "Sample created successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating sample:", error)
    return NextResponse.json({ success: false, error: "Failed to create sample" }, { status: 500 })
  }
}
