import type { Sample, Test, User } from "./types"

export const mockUsers: User[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    email: "sarah.johnson@lab.com",
    role: "pathologist",
    department: "Hematology",
  },
  {
    id: "2",
    name: "Mike Chen",
    email: "mike.chen@lab.com",
    role: "technician",
    department: "Chemistry",
  },
  {
    id: "3",
    name: "Lisa Rodriguez",
    email: "lisa.rodriguez@lab.com",
    role: "admin",
    department: "Administration",
  },
]

export const mockSamples: Sample[] = [
  {
    id: "1",
    barcode: "LAB001234567",
    patientId: "P001",
    patientName: "John Smith",
    sampleType: "blood",
    collectionDate: new Date("2024-01-15"),
    collectionTime: "09:30",
    collectedBy: "Mike Chen",
    priority: "routine",
    status: "processing",
    tests: [],
    notes: "Fasting sample",
    createdAt: new Date("2024-01-15T09:30:00"),
    updatedAt: new Date("2024-01-15T10:15:00"),
  },
  {
    id: "2",
    barcode: "LAB001234568",
    patientId: "P002",
    patientName: "Jane Doe",
    sampleType: "urine",
    collectionDate: new Date("2024-01-15"),
    collectionTime: "11:45",
    collectedBy: "Mike Chen",
    priority: "urgent",
    status: "completed",
    tests: [],
    notes: "Mid-stream sample",
    createdAt: new Date("2024-01-15T11:45:00"),
    updatedAt: new Date("2024-01-15T14:20:00"),
  },
]

export const mockTests: Test[] = [
  {
    id: "1",
    sampleId: "1",
    testName: "Complete Blood Count",
    testCode: "CBC",
    status: "in-progress",
    requestedBy: "Dr. Sarah Johnson",
    notes: "Check for anemia",
  },
  {
    id: "2",
    sampleId: "2",
    testName: "Urinalysis",
    testCode: "UA",
    status: "completed",
    requestedBy: "Dr. Sarah Johnson",
    completedBy: "Mike Chen",
    completedAt: new Date("2024-01-15T14:20:00"),
    results: [
      {
        id: "1",
        testId: "2",
        parameter: "Protein",
        value: "Negative",
        referenceRange: "Negative",
        flag: "normal",
      },
      {
        id: "2",
        testId: "2",
        parameter: "Glucose",
        value: "Negative",
        referenceRange: "Negative",
        flag: "normal",
      },
    ],
  },
]

// Update mock samples with tests
mockSamples[0].tests = [mockTests[0]]
mockSamples[1].tests = [mockTests[1]]
