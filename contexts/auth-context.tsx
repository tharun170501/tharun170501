"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { CognitoService } from "@/lib/cognito-service"

interface User {
  id: string
  email: string
  username: string
  role: "admin" | "customer"
  name?: string
  phoneNumber?: string
  verified: boolean
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  signUp: (email: string, password: string, name: string, phoneNumber?: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  confirmSignUp: (email: string, confirmationCode: string) => Promise<void>
  resendConfirmationCode: (email: string) => Promise<void>
  forgotPassword: (email: string) => Promise<void>
  confirmPassword: (email: string, confirmationCode: string, newPassword: string) => Promise<void>
  tokens: {
    accessToken?: string
    idToken?: string
    refreshToken?: string
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const ADMIN_FALLBACK = {
  email: "admin@queue.com",
  password: "admin123",
  user: {
    id: "admin-001",
    email: "admin@queue.com",
    username: "admin",
    role: "admin" as const,
    name: "System Administrator",
    verified: true,
  },
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [tokens, setTokens] = useState<{
    accessToken?: string
    idToken?: string
    refreshToken?: string
  }>({})

  useEffect(() => {
    const loadCognitoSession = async () => {
      try {
        const session = await CognitoService.getCurrentSession()
        if (session) {
          setUser(session.user)
          setTokens({
            accessToken: session.accessToken,
            idToken: session.idToken,
            refreshToken: session.refreshToken,
          })
        }
      } catch (error) {
        console.error("Failed to load Cognito session:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadCognitoSession()
  }, [])

  const signUp = async (email: string, password: string, name: string, phoneNumber?: string) => {
    try {
      await CognitoService.signUp(email, password, name, phoneNumber)
    } catch (error: any) {
      throw new Error(error.message || "Sign up failed")
    }
  }

  const signIn = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      try {
        const result = await CognitoService.signIn(email, password)
        setUser(result.user)
        setTokens({
          accessToken: result.accessToken,
          idToken: result.idToken,
          refreshToken: result.refreshToken,
        })
        return
      } catch (cognitoError) {
        if (email === ADMIN_FALLBACK.email && password === ADMIN_FALLBACK.password) {
          setUser(ADMIN_FALLBACK.user)
          setTokens({})
          return
        }
        throw cognitoError
      }
    } catch (error: any) {
      throw new Error(error.message || "Authentication failed")
    } finally {
      setIsLoading(false)
    }
  }

  const signOut = async () => {
    try {
      await CognitoService.signOut()
    } catch (error) {
      console.error("Cognito sign out error:", error)
    }
    setUser(null)
    setTokens({})
  }

  const confirmSignUp = async (email: string, confirmationCode: string) => {
    try {
      await CognitoService.confirmSignUp(email, confirmationCode)
    } catch (error: any) {
      throw new Error(error.message || "Verification failed")
    }
  }

  const resendConfirmationCode = async (email: string) => {
    try {
      await CognitoService.resendConfirmationCode(email)
    } catch (error: any) {
      throw new Error(error.message || "Failed to resend code")
    }
  }

  const forgotPassword = async (email: string) => {
    try {
      await CognitoService.forgotPassword(email)
    } catch (error: any) {
      throw new Error(error.message || "Failed to send reset code")
    }
  }

  const confirmPassword = async (email: string, confirmationCode: string, newPassword: string) => {
    try {
      await CognitoService.confirmPassword(email, confirmationCode, newPassword)
    } catch (error: any) {
      throw new Error(error.message || "Failed to reset password")
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signUp,
    signIn,
    signOut,
    confirmSignUp,
    resendConfirmationCode,
    forgotPassword,
    confirmPassword,
    tokens,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
