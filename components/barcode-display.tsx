"use client"

import { useState, useEffect } from "react"
import { generateBarcodeSVG, type BarcodeData } from "@/lib/barcode-generator"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Download, Printer } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BarcodeDisplayProps {
  value: string
  width?: number
  height?: number
  displayValue?: boolean
  showControls?: boolean
  title?: string
}

export function BarcodeDisplay({
  value,
  width = 200,
  height = 60,
  displayValue = true,
  showControls = true,
  title = "Sample Barcode",
}: BarcodeDisplayProps) {
  const [svgContent, setSvgContent] = useState<string>("")
  const { toast } = useToast()

  useEffect(() => {
    const barcodeData: BarcodeData = {
      value,
      width,
      height,
      displayValue,
    }

    const svg = generateBarcodeSVG(barcodeData)
    setSvgContent(svg)
  }, [value, width, height, displayValue])

  const handleCopyBarcode = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast({
        title: "Copied to Clipboard",
        description: `Barcode ${value} copied successfully.`,
      })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy barcode to clipboard.",
        variant: "destructive",
      })
    }
  }

  const handleDownloadBarcode = () => {
    const blob = new Blob([svgContent], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `barcode-${value}.svg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Download Started",
      description: `Barcode ${value} is being downloaded.`,
    })
  }

  const handlePrintBarcode = () => {
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Barcode - ${value}</title>
            <style>
              body { 
                margin: 0; 
                padding: 20px; 
                display: flex; 
                justify-content: center; 
                align-items: center; 
                min-height: 100vh;
                font-family: monospace;
              }
              .barcode-container {
                text-align: center;
                border: 2px solid #000;
                padding: 20px;
                background: white;
              }
              .barcode-title {
                margin-bottom: 10px;
                font-size: 14px;
                font-weight: bold;
              }
              .barcode-value {
                margin-top: 10px;
                font-size: 12px;
                letter-spacing: 2px;
              }
            </style>
          </head>
          <body>
            <div class="barcode-container">
              <div class="barcode-title">${title}</div>
              ${svgContent}
              <div class="barcode-value">${value}</div>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <Card className="w-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center p-4 bg-white border rounded-lg">
          <div dangerouslySetInnerHTML={{ __html: svgContent }} />
        </div>

        {showControls && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyBarcode}>
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadBarcode}>
              <Download className="h-4 w-4 mr-1" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrintBarcode}>
              <Printer className="h-4 w-4 mr-1" />
              Print
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
