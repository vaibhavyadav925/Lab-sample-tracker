"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BarcodeDisplay } from "@/components/barcode-display"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { generateSampleBarcode } from "@/lib/barcode-generator"
import { ArrowLeft, RefreshCw, QrCode } from "lucide-react"
import Link from "next/link"
import type { Sample } from "@/lib/types"

export default function BarcodePage() {
  const [customBarcode, setCustomBarcode] = useState("")
  const [generatedBarcode, setGeneratedBarcode] = useState(generateSampleBarcode())
  const [foundSample, setFoundSample] = useState<Sample | null>(null)

  const handleGenerateNew = () => {
    setGeneratedBarcode(generateSampleBarcode())
  }

  const handleSampleFound = (sample: Sample) => {
    setFoundSample(sample)
  }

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
              <QrCode className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Barcode Management</h1>
                <p className="text-sm text-muted-foreground">Generate and scan sample barcodes</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Barcode Generation */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generate New Barcode</CardTitle>
                <CardDescription>Create a new barcode for sample identification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button onClick={handleGenerateNew} variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate New
                  </Button>
                  <span className="text-sm text-muted-foreground">Auto-generated: {generatedBarcode}</span>
                </div>

                <BarcodeDisplay value={generatedBarcode} title="Generated Sample Barcode" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Custom Barcode</CardTitle>
                <CardDescription>Generate a barcode from custom text</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customBarcode">Enter Custom Text</Label>
                  <Input
                    id="customBarcode"
                    value={customBarcode}
                    onChange={(e) => setCustomBarcode(e.target.value)}
                    placeholder="LAB001234567"
                    className="font-mono"
                  />
                </div>

                {customBarcode && <BarcodeDisplay value={customBarcode} title="Custom Barcode" />}
              </CardContent>
            </Card>
          </div>

          {/* Barcode Scanner */}
          <div className="space-y-6">
            <BarcodeScanner onSampleFound={handleSampleFound} />

            {foundSample && (
              <Card>
                <CardHeader>
                  <CardTitle>Sample Details</CardTitle>
                  <CardDescription>Complete information for scanned sample</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-muted-foreground">Patient ID:</span>
                      <p className="font-mono">{foundSample.patientId}</p>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Priority:</span>
                      <p className="capitalize">{foundSample.priority}</p>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Collected By:</span>
                      <p>{foundSample.collectedBy}</p>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Tests:</span>
                      <p>{foundSample.tests.length} test(s)</p>
                    </div>
                  </div>

                  {foundSample.notes && (
                    <div>
                      <span className="font-medium text-muted-foreground">Notes:</span>
                      <p className="text-sm mt-1 p-2 bg-muted rounded">{foundSample.notes}</p>
                    </div>
                  )}

                  <div className="pt-2">
                    <BarcodeDisplay
                      value={foundSample.barcode}
                      title="Sample Barcode"
                      height={40}
                      showControls={false}
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
