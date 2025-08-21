import { type NextRequest, NextResponse } from "next/server"

// POST /api/upload - Handle file uploads
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll("files") as File[]
    const testId = formData.get("testId") as string

    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: "No files provided" }, { status: 400 })
    }

    if (!testId) {
      return NextResponse.json({ success: false, error: "Test ID is required" }, { status: 400 })
    }

    // In a real application, you would upload files to a storage service
    // For this demo, we'll simulate file uploads
    const uploadedFiles = files.map((file, index) => ({
      id: `file_${Date.now()}_${index}`,
      filename: file.name,
      fileType: file.type,
      fileSize: file.size,
      uploadedAt: new Date(),
      uploadedBy: "Current User", // In real app, get from auth
      url: `/uploads/${testId}/${file.name}`, // Simulated URL
    }))

    return NextResponse.json(
      {
        success: true,
        data: uploadedFiles,
        message: `${files.length} file(s) uploaded successfully`,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ success: false, error: "Failed to upload files" }, { status: 500 })
  }
}
