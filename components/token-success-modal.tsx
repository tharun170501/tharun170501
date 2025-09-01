"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { QueueToken } from "@/lib/types"
import { CheckCircle, Clock, MapPin, Phone, Printer } from "lucide-react"

interface TokenSuccessModalProps {
  token: QueueToken
  onClose: () => void
}

export function TokenSuccessModal({ token, onClose }: TokenSuccessModalProps) {
  const handlePrint = () => {
    const printContent = `
      <div style="text-align: center; font-family: Arial, sans-serif; padding: 20px;">
        <h2>Queue Token</h2>
        <div style="font-size: 48px; font-weight: bold; margin: 20px 0;">#${token.tokenNumber}</div>
        <p><strong>Customer:</strong> ${token.customerName || "Walk-in"}</p>
        <p><strong>Service:</strong> ${token.serviceType || "General"}</p>
        <p><strong>Generated:</strong> ${token.timestamp.toLocaleString()}</p>
        <p><strong>Estimated Wait:</strong> ${token.estimatedWaitTime} minutes</p>
        <hr style="margin: 20px 0;">
        <p style="font-size: 12px;">Please keep this token for reference</p>
      </div>
    `

    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
      printWindow.close()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle>Token Generated Successfully!</CardTitle>
          <CardDescription>Your queue number is ready</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-6xl font-bold text-blue-600 mb-2">#{token.tokenNumber}</div>
            <Badge variant="default" className="text-sm">
              {token.serviceType || "General Service"}
            </Badge>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                Estimated wait time: <strong>{token.estimatedWaitTime} minutes</strong>
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>Generated at: {token.timestamp.toLocaleTimeString()}</span>
            </div>

            {token.phoneNumber && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>SMS notifications enabled</span>
              </div>
            )}
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400">
              <strong>Important:</strong> Keep your token number safe. You can check your status anytime using the
              "Check My Status" feature.
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline" className="flex-1 bg-transparent">
              <Printer className="h-4 w-4 mr-2" />
              Print Token
            </Button>
            <Button onClick={onClose} className="flex-1">
              Done
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
