"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { notificationService } from "@/lib/notification-service"
import type { QueueToken } from "@/lib/types"
import { Ticket, Phone, User, Briefcase, AlertCircle } from "lucide-react"

interface TakeTokenFormProps {
  onTokenGenerated: (token: QueueToken) => void
}

export function TakeTokenForm({ onTokenGenerated }: TakeTokenFormProps) {
  const [customerName, setCustomerName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [serviceType, setServiceType] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [phoneError, setPhoneError] = useState("")

  const validatePhoneNumber = (phone: string) => {
    if (!phone) {
      setPhoneError("")
      return true
    }

    const validation = notificationService.validatePhoneNumber(phone)
    if (!validation.isValid) {
      setPhoneError(validation.error || "Invalid phone number")
      return false
    }

    setPhoneError("")
    return true
  }

  const handlePhoneChange = (value: string) => {
    setPhoneNumber(value)
    validatePhoneNumber(value)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsGenerating(true)

    try {
      // Validate phone number if provided
      if (phoneNumber && !validatePhoneNumber(phoneNumber)) {
        setIsGenerating(false)
        return
      }

      const token = await queueStore.generateToken(
        customerName || undefined,
        phoneNumber || undefined,
        serviceType || "General",
      )

      if (phoneNumber) {
        const snsStatus = notificationService.getSNSStatus()
        const notificationMethod = snsStatus.isConfigured ? "AWS SNS" : "SMS Simulator"

        console.log(`[Token Generated] Using ${notificationMethod} for notifications`)

        await notificationService.sendSMSNotification(
          phoneNumber,
          `Welcome ${customerName || "Customer"}! Your token #${token.tokenNumber} has been generated. Estimated wait time: ${token.estimatedWaitTime} minutes.`,
          token.id,
        )
      }

      onTokenGenerated(token)

      // Reset form
      setCustomerName("")
      setPhoneNumber("")
      setServiceType("")
      setPhoneError("")
    } catch (error) {
      console.error("Error generating token:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5" />
          Take a Token
        </CardTitle>
        <CardDescription>Get your queue number and estimated wait time</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Name (Optional)
            </Label>
            <Input
              id="customerName"
              placeholder="Enter your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number (Optional)
            </Label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="+911234567890"
              value={phoneNumber}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={phoneError ? "border-red-500" : ""}
            />
            {phoneError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{phoneError}</AlertDescription>
              </Alert>
            )}
            <p className="text-xs text-muted-foreground">
              We'll notify you via SMS when your turn is near (format: +911234567890)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceType" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Service Type
            </Label>
            <Select value={serviceType} onValueChange={setServiceType}>
              <SelectTrigger>
                <SelectValue placeholder="Select service type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="General">General Service</SelectItem>
                <SelectItem value="Account Opening">Account Opening</SelectItem>
                <SelectItem value="Loan Application">Loan Application</SelectItem>
                <SelectItem value="Customer Support">Customer Support</SelectItem>
                <SelectItem value="Consultation">Consultation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={isGenerating || !!phoneError}>
            {isGenerating ? "Generating Token..." : "Get My Token"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
