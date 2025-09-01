"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { queueStore } from "@/lib/queue-store"
import type { QueueToken } from "@/lib/types"
import { Search, Clock, MapPin, Phone, X } from "lucide-react"

export function TokenStatusChecker() {
  const [tokenNumber, setTokenNumber] = useState("")
  const [token, setToken] = useState<QueueToken | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState("")
  const [queuePosition, setQueuePosition] = useState(-1)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSearching(true)
    setError("")

    try {
      const foundToken = await queueStore.getTokenByNumber(Number.parseInt(tokenNumber))
      if (foundToken) {
        setToken(foundToken)
      } else {
        setError("Token not found. Please check your token number.")
        setToken(null)
      }
    } catch (error) {
      setError("Invalid token number. Please enter a valid number.")
      setToken(null)
    } finally {
      setIsSearching(false)
    }
  }

  const handleCancelToken = async () => {
    if (!token) return

    const success = await queueStore.cancelToken(token.id)
    if (success) {
      setToken({ ...token, status: "cancelled" })
    }
  }

  useEffect(() => {
    if (token) {
      queueStore.getQueuePosition(token.id).then(setQueuePosition)
    }
  }, [token])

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

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Check Token Status
        </CardTitle>
        <CardDescription>Enter your token number to see your queue status</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tokenNumber">Token Number</Label>
            <div className="flex gap-2">
              <Input
                id="tokenNumber"
                type="number"
                placeholder="Enter token number"
                value={tokenNumber}
                onChange={(e) => setTokenNumber(e.target.value)}
                required
              />
              <Button type="submit" disabled={isSearching}>
                {isSearching ? "..." : "Check"}
              </Button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {token && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Token #{token.tokenNumber}</h3>
                <Badge variant={getStatusColor(token.status)}>{getStatusText(token.status)}</Badge>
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
                      Position in queue: <strong>{queuePosition}</strong>
                    </span>
                  </div>
                )}

                {token.estimatedWaitTime && token.status === "waiting" && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Estimated wait: <strong>{token.estimatedWaitTime} minutes</strong>
                    </span>
                  </div>
                )}

                {token.phoneNumber && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>Notifications enabled</span>
                  </div>
                )}
              </div>

              {token.status === "waiting" && (
                <Button variant="destructive" size="sm" onClick={handleCancelToken} className="w-full">
                  <X className="h-4 w-4 mr-2" />
                  Cancel Token
                </Button>
              )}

              {token.status === "serving" && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    Your turn! Please proceed to the service counter.
                  </p>
                </div>
              )}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
