"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRealTimeQueue } from "@/hooks/use-real-time-queue"
import { queueStore } from "@/lib/queue-store"
import type { QueueToken } from "@/lib/types"
import { Clock, MapPin, Bell, BellOff, Zap } from "lucide-react"

interface RealTimeTokenStatusProps {
  tokenId: string
  onTokenUpdate?: (token: QueueToken) => void
}

export function RealTimeTokenStatus({ tokenId, onTokenUpdate }: RealTimeTokenStatusProps) {
  const { refresh, playSound } = useRealTimeQueue(true, 2000)
  const [token, setToken] = useState<QueueToken | null>(null)
  const [previousStatus, setPreviousStatus] = useState<string>("")
  const [notifications, setNotifications] = useState(true)

  useEffect(() => {
    const updateToken = () => {
      const currentToken = queueStore.getTokenById(tokenId)
      if (currentToken) {
        // Check for status changes
        if (previousStatus && previousStatus !== currentToken.status) {
          if (notifications) {
            playSound("queue-update")

            // Show browser notification if permission granted
            if (Notification.permission === "granted") {
              new Notification(`Token #${currentToken.tokenNumber} Status Update`, {
                body: `Status changed to: ${getStatusText(currentToken.status)}`,
                icon: "/favicon.ico",
              })
            }
          }
        }

        setPreviousStatus(currentToken.status)
        setToken(currentToken)
        onTokenUpdate?.(currentToken)
      }
    }

    updateToken()
    const unsubscribe = queueStore.subscribe(updateToken)

    return unsubscribe
  }, [tokenId, previousStatus, notifications, playSound, onTokenUpdate])

  const requestNotificationPermission = async () => {
    if (Notification.permission === "default") {
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        setNotifications(true)
      }
    }
  }

  const getStatusColor = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "default"
      case "serving":
        return "default"
      case "served":
        return "secondary"
      case "cancelled":
        return "destructive"
      case "skipped":
        return "destructive"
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
      case "served":
        return "Service Completed"
      case "cancelled":
        return "Cancelled"
      case "skipped":
        return "Skipped"
      default:
        return status
    }
  }

  const queuePosition = token ? queueStore.getQueuePosition(token.id) : -1

  if (!token) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">Token not found</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Real-time Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              Live Token Status
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={notifications ? () => setNotifications(false) : requestNotificationPermission}
            >
              {notifications ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </Button>
          </div>
          <CardDescription>Real-time updates for Token #{token.tokenNumber}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold text-blue-600">#{token.tokenNumber}</span>
            <Badge variant={getStatusColor(token.status)} className="text-sm">
              {getStatusText(token.status)}
            </Badge>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Generated: {token.timestamp.toLocaleString()}</span>
            </div>

            {token.customerName && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Customer:</span>
                <span>{token.customerName}</span>
              </div>
            )}

            {token.serviceType && (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Service:</span>
                <span>{token.serviceType}</span>
              </div>
            )}

            {token.status === "waiting" && queuePosition > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>
                  Position in queue: <strong className="text-lg text-blue-600">{queuePosition}</strong>
                </span>
              </div>
            )}

            {token.estimatedWaitTime && token.status === "waiting" && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>
                  Estimated wait: <strong className="text-lg text-green-600">{token.estimatedWaitTime} minutes</strong>
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status-specific Alerts */}
      {token.status === "serving" && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <Zap className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-400">
            <strong>Your turn!</strong> Please proceed to the service counter immediately.
          </AlertDescription>
        </Alert>
      )}

      {token.status === "waiting" && queuePosition <= 3 && queuePosition > 0 && (
        <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <Bell className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-700 dark:text-orange-400">
            <strong>Almost your turn!</strong> You're #{queuePosition} in line. Please be ready.
          </AlertDescription>
        </Alert>
      )}

      {token.status === "served" && (
        <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
          <AlertDescription className="text-blue-700 dark:text-blue-400">
            <strong>Service completed.</strong> Thank you for using our queue system!
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
