export interface Sample {
  id: string
  barcode: string
  patientId: string
  patientName: string
  sampleType: "blood" | "urine" | "tissue" | "swab" | "other"
  collectionDate: Date
  collectionTime: string
  collectedBy: string
  priority: "routine" | "urgent" | "stat"
  status: "collected" | "processing" | "completed" | "rejected"
  tests: Test[]
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface Test {
  id: string
  sampleId: string
  testName: string
  testCode: string
  status: "pending" | "in-progress" | "completed" | "failed"
  results?: TestResult[]
  requestedBy: string
  completedBy?: string
  completedAt?: Date
  notes?: string
}

export interface TestResult {
  id: string
  testId: string
  parameter: string
  value: string
  unit?: string
  referenceRange?: string
  flag?: "normal" | "high" | "low" | "critical"
  uploadedFiles?: UploadedFile[]
}

export interface UploadedFile {
  id: string
  filename: string
  fileType: string
  fileSize: number
  uploadedAt: Date
  uploadedBy: string
  url: string
}

export interface User {
  id: string
  name: string
  email: string
  role: "technician" | "pathologist" | "admin"
  department: string
}
