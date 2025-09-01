"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/auth-context"
import { Mail, Shield, AlertCircle, CheckCircle } from "lucide-react"

interface VerifyEmailFormProps {
  email: string
  onSuccess?: () => void
  onBack?: () => void
}

export function VerifyEmailForm({ email, onSuccess, onBack }: VerifyEmailFormProps) {
  const [confirmationCode, setConfirmationCode] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const { confirmSignUp, resendConfirmationCode } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      await confirmSignUp(email, confirmationCode)
      setSuccess("Email verified successfully! You can now sign in.")
      setTimeout(() => {
        onSuccess?.()
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Verification failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendCode = async () => {
    setError("")
    setIsResending(true)

    try {
      await resendConfirmationCode(email)
      setSuccess("Verification code sent! Check your email.")
    } catch (err: any) {
      setError(err.message || "Failed to resend code")
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Verify Your Email
        </CardTitle>
        <CardDescription>
          We've sent a verification code to <strong>{email}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="confirmationCode" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Verification Code
            </Label>
            <Input
              id="confirmationCode"
              placeholder="Enter 6-digit code"
              value={confirmationCode}
              onChange={(e) => setConfirmationCode(e.target.value)}
              maxLength={6}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Verifying..." : "Verify Email"}
          </Button>

          <div className="space-y-2 text-center text-sm">
            <div className="text-muted-foreground">
              Didn't receive the code?{" "}
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto"
                onClick={handleResendCode}
                disabled={isResending}
              >
                {isResending ? "Sending..." : "Resend code"}
              </Button>
            </div>
            <div>
              <Button type="button" variant="link" className="p-0 h-auto" onClick={onBack}>
                Back to sign in
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
