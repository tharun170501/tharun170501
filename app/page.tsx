"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { useAuth } from "@/contexts/auth-context"
import type { QueueToken, QueueStats } from "@/lib/types"
import { Users, Hash, Monitor, LogIn, Settings, AlertCircle, LogOut } from "lucide-react"
import { TakeTokenForm } from "@/components/take-token-form"
import { TokenStatusChecker } from "@/components/token-status-checker"
import { TokenSuccessModal } from "@/components/token-success-modal"
import { RealTimeQueueWidget } from "@/components/real-time-queue-widget"
import { MyTokensDisplay } from "@/components/my-tokens-display"

export default function QueueManagementHome() {
  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<QueueStats>({
    totalTokens: 0,
    currentlyServing: 0,
    averageWaitTime: 0,
    tokensServed: 0,
    tokensWaiting: 0,
  })
  const [currentlyServing, setCurrentlyServing] = useState<QueueToken | null>(null)
  const [waitingTokens, setWaitingTokens] = useState<QueueToken[]>([])
  const [activeView, setActiveView] = useState<"dashboard" | "take-token" | "check-status">("dashboard")
  const [generatedToken, setGeneratedToken] = useState<QueueToken | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push("/")
    } catch (error) {
      console.error("Sign out error:", error)
    }
  }

  useEffect(() => {
    const updateData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const [statsData, servingData, waitingData] = await Promise.all([
          queueStore.getStats(),
          queueStore.getCurrentlyServing(),
          queueStore.getWaitingTokens(),
        ])

        setStats(statsData)
        setCurrentlyServing(servingData)
        setWaitingTokens(waitingData)
      } catch (err) {
        console.error("Failed to load queue data:", err)
        setError("Failed to load queue data. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    updateData()
    const unsubscribe = queueStore.subscribe(updateData)

    return unsubscribe
  }, [])

  const handleTokenGenerated = (token: QueueToken) => {
    setGeneratedToken(token)
    setActiveView("dashboard")
  }

  const handleCloseSuccessModal = () => {
    setGeneratedToken(null)
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <div></div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Digital Queue Management</h1>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Welcome, {user?.username}</span>
                  {user?.role === "admin" && (
                    <Button variant="outline" size="sm" onClick={() => router.push("/admin")}>
                      <Settings className="h-4 w-4 mr-2" />
                      Admin
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => router.push("/auth")}>
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              )}
            </div>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Smart queue system for clinics, banks, and service centers
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Real-time Status Widget */}
        <div className="mb-6">
          <RealTimeQueueWidget />
        </div>

        {/* My Tokens section for authenticated users */}
        {isAuthenticated && (
          <div className="mb-6">
            <MyTokensDisplay />
          </div>
        )}

        {/* Navigation */}
        <div className="flex flex-wrap gap-4 justify-center mb-8">
          <Button
            size="lg"
            variant={activeView === "dashboard" ? "default" : "outline"}
            onClick={() => setActiveView("dashboard")}
          >
            Dashboard
          </Button>
          <Button
            size="lg"
            variant={activeView === "take-token" ? "default" : "outline"}
            onClick={() => setActiveView("take-token")}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Take a Token
          </Button>
          <Button
            size="lg"
            variant={activeView === "check-status" ? "default" : "outline"}
            onClick={() => setActiveView("check-status")}
          >
            Check My Status
          </Button>
          <Button size="lg" variant="outline" onClick={() => window.open("/live", "_blank")}>
            <Monitor className="h-4 w-4 mr-2" />
            Live Display
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading queue data...</p>
          </div>
        ) : (
          <>
            {/* Content based on active view */}
            {activeView === "dashboard" && (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Now Serving</CardTitle>
                      <Hash className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {currentlyServing ? `#${currentlyServing.tokenNumber}` : "None"}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {currentlyServing ? currentlyServing.customerName || "Customer" : "No active service"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Waiting</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.tokensWaiting}</div>
                      <p className="text-xs text-muted-foreground">Customers in queue</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Avg Wait Time</CardTitle>
                      <CardDescription>Estimated wait time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.averageWaitTime}m</div>
                      <p className="text-xs text-muted-foreground">Estimated wait time</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Served Today</CardTitle>
                      <CardDescription>Completed services</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.tokensServed}</div>
                      <p className="text-xs text-muted-foreground">Completed services</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Current Status */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Currently Serving</CardTitle>
                      <CardDescription>Active service counter</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {currentlyServing ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold text-blue-600">#{currentlyServing.tokenNumber}</span>
                            <Badge variant="default">Serving</Badge>
                          </div>
                          <div className="space-y-2">
                            <p>
                              <strong>Customer:</strong> {currentlyServing.customerName || "Walk-in"}
                            </p>
                            <p>
                              <strong>Service:</strong> {currentlyServing.serviceType || "General"}
                            </p>
                            <p>
                              <strong>Started:</strong> {currentlyServing.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No customer currently being served</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Queue Status</CardTitle>
                      <CardDescription>Next customers in line</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {waitingTokens.length > 0 ? (
                        <div className="space-y-3">
                          {waitingTokens.slice(0, 5).map((token, index) => (
                            <div
                              key={token.id}
                              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                            >
                              <div className="flex items-center space-x-3">
                                <span className="font-semibold text-lg">#{token.tokenNumber}</span>
                                <div>
                                  <p className="font-medium">{token.customerName || "Walk-in"}</p>
                                  <p className="text-sm text-gray-500">{token.serviceType || "General"}</p>
                                </div>
                              </div>
                              <Badge variant={index === 0 ? "default" : "secondary"}>
                                {index === 0 ? "Next" : `+${index}`}
                              </Badge>
                            </div>
                          ))}
                          {waitingTokens.length > 5 && (
                            <p className="text-center text-sm text-gray-500 pt-2">
                              +{waitingTokens.length - 5} more customers waiting
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No customers waiting in queue</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {activeView === "take-token" && (
              <div className="flex justify-center">
                <TakeTokenForm onTokenGenerated={handleTokenGenerated} />
              </div>
            )}

            {activeView === "check-status" && (
              <div className="flex justify-center">
                <TokenStatusChecker />
              </div>
            )}
          </>
        )}

        {/* Success Modal */}
        {generatedToken && <TokenSuccessModal token={generatedToken} onClose={handleCloseSuccessModal} />}
      </div>
    </div>
  )
}
