"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SignInForm } from "@/components/auth/sign-in-form"
import { SignUpForm } from "@/components/auth/sign-up-form"
import { VerifyEmailForm } from "@/components/auth/verify-email-form"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { useAuth } from "@/contexts/auth-context"

type AuthMode = "signin" | "signup" | "verify" | "forgot" | "reset"

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("signin")
  const [email, setEmail] = useState("")
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on user role
      if (user.role === "admin") {
        router.push("/admin")
      } else {
        router.push("/")
      }
    }
  }, [isAuthenticated, user, router])

  const handleSuccess = () => {
    // Redirect will be handled by useEffect
  }

  const handleSignUpSuccess = (userEmail: string) => {
    setEmail(userEmail)
    setMode("verify")
  }

  const handleForgotPasswordSuccess = (userEmail: string) => {
    setEmail(userEmail)
    setMode("reset")
  }

  const handleVerificationSuccess = () => {
    setMode("signin")
  }

  const handleResetSuccess = () => {
    setMode("signin")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        {mode === "signin" && (
          <SignInForm
            onSuccess={handleSuccess}
            onSwitchToSignUp={() => setMode("signup")}
            onSwitchToForgotPassword={() => setMode("forgot")}
          />
        )}
        {mode === "signup" && <SignUpForm onSuccess={handleSignUpSuccess} onSwitchToSignIn={() => setMode("signin")} />}
        {mode === "verify" && (
          <VerifyEmailForm email={email} onSuccess={handleVerificationSuccess} onBack={() => setMode("signin")} />
        )}
        {mode === "forgot" && (
          <ForgotPasswordForm onSuccess={handleForgotPasswordSuccess} onBack={() => setMode("signin")} />
        )}
        {mode === "reset" && (
          <ResetPasswordForm email={email} onSuccess={handleResetSuccess} onBack={() => setMode("signin")} />
        )}
      </div>
    </div>
  )
}
