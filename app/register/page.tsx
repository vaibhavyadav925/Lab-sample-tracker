"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, TestTube, Save, User, Calendar, Clock, AlertTriangle } from "lucide-react"
import Link from "next/link"
import type { Sample } from "@/lib/types"

interface SampleFormData {
  patientId: string
  patientName: string
  sampleType: Sample["sampleType"]
  collectionDate: string
  collectionTime: string
  collectedBy: string
  priority: Sample["priority"]
  notes: string
}

export default function RegisterSample() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<SampleFormData>({
    patientId: "",
    patientName: "",
    sampleType: "blood",
    collectionDate: new Date().toISOString().split("T")[0],
    collectionTime: new Date().toTimeString().slice(0, 5),
    collectedBy: "",
    priority: "routine",
    notes: "",
  })

  const handleInputChange = (field: keyof SampleFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/samples", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Sample Registered Successfully",
          description: `Sample ${result.data.barcode} has been created and is ready for processing.`,
        })
        router.push("/")
      } else {
        throw new Error(result.error || "Failed to register sample")
      }
    } catch (error) {
      console.error("Registration error:", error)
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid = formData.patientId && formData.patientName && formData.collectedBy

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <TestTube className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Register New Sample</h1>
                <p className="text-sm text-muted-foreground">Add a new sample to the laboratory system</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Sample Information
            </CardTitle>
            <CardDescription>
              Enter the patient and sample details below. All required fields must be completed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Patient Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground border-b pb-2">Patient Information</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientId" className="text-sm font-medium">
                      Patient ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="patientId"
                      value={formData.patientId}
                      onChange={(e) => handleInputChange("patientId", e.target.value)}
                      placeholder="P001234"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="patientName" className="text-sm font-medium">
                      Patient Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="patientName"
                      value={formData.patientName}
                      onChange={(e) => handleInputChange("patientName", e.target.value)}
                      placeholder="John Smith"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Sample Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground border-b pb-2">Sample Details</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sampleType" className="text-sm font-medium">
                      Sample Type
                    </Label>
                    <Select
                      value={formData.sampleType}
                      onValueChange={(value: Sample["sampleType"]) => handleInputChange("sampleType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="blood">Blood</SelectItem>
                        <SelectItem value="urine">Urine</SelectItem>
                        <SelectItem value="tissue">Tissue</SelectItem>
                        <SelectItem value="swab">Swab</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority" className="text-sm font-medium">
                      Priority Level
                    </Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: Sample["priority"]) => handleInputChange("priority", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="routine">Routine</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="stat">STAT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Collection Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground border-b pb-2">Collection Information</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="collectionDate" className="text-sm font-medium flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Collection Date
                    </Label>
                    <Input
                      id="collectionDate"
                      type="date"
                      value={formData.collectionDate}
                      onChange={(e) => handleInputChange("collectionDate", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collectionTime" className="text-sm font-medium flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Collection Time
                    </Label>
                    <Input
                      id="collectionTime"
                      type="time"
                      value={formData.collectionTime}
                      onChange={(e) => handleInputChange("collectionTime", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collectedBy" className="text-sm font-medium">
                      Collected By <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="collectedBy"
                      value={formData.collectedBy}
                      onChange={(e) => handleInputChange("collectedBy", e.target.value)}
                      placeholder="Technician Name"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium">
                  Additional Notes
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  placeholder="Any special instructions or observations..."
                  rows={3}
                />
              </div>

              {/* Priority Warning */}
              {formData.priority !== "routine" && (
                <div className="flex items-center gap-2 p-3 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <span className="text-sm text-orange-800 dark:text-orange-200">
                    This sample is marked as <strong>{formData.priority.toUpperCase()}</strong> priority and will
                    require expedited processing.
                  </span>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={!isFormValid || isSubmitting} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Registering Sample..." : "Register Sample"}
                </Button>
                <Link href="/">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
