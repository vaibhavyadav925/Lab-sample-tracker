export interface BarcodeData {
  value: string
  width: number
  height: number
  displayValue: boolean
}

// Simple Code 128 barcode pattern generator
const CODE128_PATTERNS = {
  "0": "11011001100",
  "1": "11001101100",
  "2": "11001100110",
  "3": "10010011000",
  "4": "10010001100",
  "5": "10001001100",
  "6": "10011001000",
  "7": "10011000100",
  "8": "10001100100",
  "9": "11001001000",
  A: "11001000100",
  B: "11000100100",
  C: "10110011100",
  D: "10011011100",
  E: "10011001110",
  F: "10111001000",
  G: "10011101000",
  H: "10011100100",
  I: "11001110010",
  J: "11001011100",
  K: "11001001110",
  L: "11011100100",
  M: "11001110100",
  N: "11101101110",
  O: "11101001100",
  P: "11100101100",
  Q: "11100100110",
  R: "11101100100",
  S: "11100110100",
  T: "11100110010",
  U: "11011011000",
  V: "11011000110",
  W: "11000110110",
  X: "10100011000",
  Y: "10001011000",
  Z: "10001000110",
}

export function generateBarcodePattern(value: string): string {
  // Start pattern for Code 128
  let pattern = "11010010000"

  // Convert each character to its pattern
  for (const char of value.toUpperCase()) {
    if (CODE128_PATTERNS[char as keyof typeof CODE128_PATTERNS]) {
      pattern += CODE128_PATTERNS[char as keyof typeof CODE128_PATTERNS]
    } else {
      // Default pattern for unsupported characters
      pattern += "10001011000"
    }
  }

  // Stop pattern
  pattern += "1100011101011"

  return pattern
}

export function generateBarcodeSVG(data: BarcodeData): string {
  const pattern = generateBarcodePattern(data.value)
  const barWidth = 2
  const totalWidth = pattern.length * barWidth
  const height = data.height

  let svg = `<svg width="${totalWidth}" height="${height + (data.displayValue ? 20 : 0)}" xmlns="http://www.w3.org/2000/svg">`

  // Draw bars
  let x = 0
  for (const bit of pattern) {
    if (bit === "1") {
      svg += `<rect x="${x}" y="0" width="${barWidth}" height="${height}" fill="black"/>`
    }
    x += barWidth
  }

  // Add text if requested
  if (data.displayValue) {
    svg += `<text x="${totalWidth / 2}" y="${height + 15}" text-anchor="middle" font-family="monospace" font-size="12" fill="black">${data.value}</text>`
  }

  svg += "</svg>"
  return svg
}

export function generateSampleBarcode(): string {
  const timestamp = Date.now().toString()
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0")
  return `LAB${timestamp.slice(-6)}${random}`
}
