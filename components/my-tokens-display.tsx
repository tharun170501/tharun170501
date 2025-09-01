"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { useAuth } from "@/contexts/auth-context"
import type { QueueToken } from "@/lib/types"
import { Clock, MapPin, Bell, Hash, X, Zap } from "lucide-react"

export function MyTokensDisplay() {
  const { user, isAuthenticated } = useAuth()
  const [userTokens, setUserTokens] = useState<QueueToken[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentlyServing, setCurrentlyServing] = useState<QueueToken | null>(null)

  useEffect(() => {
    const updateUserTokens = async () => {
      if (!isAuthenticated || !user?.id) {
        setUserTokens([])
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        const [tokens, serving] = await Promise.all([
          queueStore.getTokensByUserId(user.id),
          queueStore.getCurrentlyServing(),
        ])

        // Filter out completed/cancelled tokens, show only active ones
        const activeTokens = tokens.filter((token) => token.status === "waiting" || token.status === "serving")

        setUserTokens(activeTokens)
        setCurrentlyServing(serving)
      } catch (error) {
        console.error("Failed to load user tokens:", error)
      } finally {
        setIsLoading(false)
      }
    }

    updateUserTokens()
    const unsubscribe = queueStore.subscribe(updateUserTokens)
    return unsubscribe
  }, [isAuthenticated, user?.id])

  const handleCancelToken = async (tokenId: string) => {
    const success = await queueStore.cancelToken(tokenId)
    if (success) {
      // Update will happen automatically via subscription
    }
  }

  const getQueuePosition = async (tokenId: string): Promise<number> => {
    return await queueStore.getQueuePosition(tokenId)
  }

  const getStatusColor = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "default"
      case "serving":
        return "default"
      default:
        return "secondary"
    }
  }

  const getStatusText = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "Waiting in Queue"
      case "serving":
        return "Now Being Served"
      default:
        return status
    }
  }

  if (!isAuthenticated) {
    return null
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            My Tokens
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading your tokens...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (userTokens.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            My Tokens
          </CardTitle>
          <CardDescription>Your active queue tokens</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>You don't have any active tokens</p>
            <p className="text-sm text-muted-foreground mt-2">Take a token to join the queue</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Hash className="h-5 w-5" />
          My Tokens
        </CardTitle>
        <CardDescription>Your active queue tokens with live updates</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {userTokens.map((token) => (
          <TokenCard key={token.id} token={token} currentlyServing={currentlyServing} onCancel={handleCancelToken} />
        ))}
      </CardContent>
    </Card>
  )
}

interface TokenCardProps {
  token: QueueToken
  currentlyServing: QueueToken | null
  onCancel: (tokenId: string) => void
}

function TokenCard({ token, currentlyServing, onCancel }: TokenCardProps) {
  const [queuePosition, setQueuePosition] = useState<number>(-1)

  useEffect(() => {
    if (token.status === "waiting") {
      queueStore.getQueuePosition(token.id).then(setQueuePosition)
    }
  }, [token.id, token.status])

  const getStatusColor = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "default"
      case "serving":
        return "default"
      default:
        return "secondary"
    }
  }

  const getStatusText = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "Waiting in Queue"
      case "serving":
        return "Now Being Served"
      default:
        return status
    }
  }

  const isMyTurn = currentlyServing?.id === token.id
  const isUpNext = token.status === "waiting" && queuePosition === 1

  return (
    <div
      className={`p-4 rounded-lg border-2 ${
        isMyTurn
          ? "border-green-500 bg-green-50 dark:bg-green-900/20"
          : isUpNext
            ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
            : "border-gray-200 dark:border-gray-700"
      }`}
    >
      {/* Status Alert */}
      {isMyTurn && (
        <Alert className="mb-4 border-green-200 bg-green-50 dark:bg-green-900/20">
          <Zap className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-400">
            <strong>Your turn!</strong> Please proceed to the service counter now.
          </AlertDescription>
        </Alert>
      )}

      {isUpNext && (
        <Alert className="mb-4 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <Bell className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-700 dark:text-orange-400">
            <strong>You're next!</strong> Please be ready to proceed.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl font-bold text-blue-600">#{token.tokenNumber}</span>
        <Badge variant={getStatusColor(token.status)}>{getStatusText(token.status)}</Badge>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>Generated: {token.timestamp.toLocaleString()}</span>
        </div>

        {token.serviceType && (
          <div className="flex items-center gap-2">
            <span className="font-medium">Service:</span>
            <span>{token.serviceType}</span>
          </div>
        )}

        {token.status === "waiting" && queuePosition > 0 && (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>
              Position in queue: <strong className="text-lg text-blue-600">#{queuePosition}</strong>
            </span>
          </div>
        )}

        {token.estimatedWaitTime && token.status === "waiting" && (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>
              Estimated wait: <strong className="text-green-600">{token.estimatedWaitTime} minutes</strong>
            </span>
          </div>
        )}
      </div>

      {token.status === "waiting" && (
        <Button variant="destructive" size="sm" onClick={() => onCancel(token.id)} className="w-full mt-3">
          <X className="h-4 w-4 mr-2" />
          Cancel Token
        </Button>
      )}
    </div>
  )
}
