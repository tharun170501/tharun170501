"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { notificationService } from "@/lib/notification-service"
import type { QueueToken, QueueStats } from "@/lib/types"
import { Play, SkipForward, RotateCcw, CheckCircle, XCircle, Clock, Users, AlertTriangle } from "lucide-react"

interface AdminQueueControlsProps {
  currentlyServing: QueueToken | null
  waitingTokens: QueueToken[]
  stats: QueueStats
}

export function AdminQueueControls({ currentlyServing, waitingTokens, stats }: AdminQueueControlsProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [lastAction, setLastAction] = useState<string>("")

  const handleServeNext = async () => {
    setIsProcessing(true)
    try {
      // Mark current as served and serve next
      if (currentlyServing) {
        queueStore.updateTokenStatus(currentlyServing.id, "served")

        // Send completion notification
        if (currentlyServing.phoneNumber) {
          await notificationService.sendSMSNotification(
            currentlyServing.phoneNumber,
            `Thank you ${currentlyServing.customerName || "Customer"}! Your service for token #${currentlyServing.tokenNumber} has been completed.`,
          )
        }
      }

      const nextToken = waitingTokens[0]
      if (nextToken) {
        queueStore.updateTokenStatus(nextToken.id, "serving")
        setLastAction(`Now serving token #${nextToken.tokenNumber}`)

        // Send ready notification
        if (nextToken.phoneNumber) {
          await notificationService.notifyTokenReady(nextToken)
        }
      } else {
        setLastAction("No more customers in queue")
      }
    } catch (error) {
      console.error("Error serving next customer:", error)
      setLastAction("Error processing request")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSkipCurrent = async () => {
    if (!currentlyServing) return

    setIsProcessing(true)
    try {
      queueStore.updateTokenStatus(currentlyServing.id, "skipped")

      // Send skip notification
      if (currentlyServing.phoneNumber) {
        await notificationService.sendSMSNotification(
          currentlyServing.phoneNumber,
          `Your token #${currentlyServing.tokenNumber} was skipped. Please contact staff if you're still waiting.`,
        )
      }

      const nextToken = waitingTokens[0]
      if (nextToken) {
        queueStore.updateTokenStatus(nextToken.id, "serving")
        setLastAction(`Skipped #${currentlyServing.tokenNumber}, now serving #${nextToken.tokenNumber}`)

        if (nextToken.phoneNumber) {
          await notificationService.notifyTokenReady(nextToken)
        }
      } else {
        setLastAction(`Skipped #${currentlyServing.tokenNumber}, no more customers`)
      }
    } catch (error) {
      console.error("Error skipping customer:", error)
      setLastAction("Error processing request")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleResetQueue = () => {
    if (confirm("Are you sure you want to reset the entire queue? This will clear all tokens.")) {
      queueStore.clearAllTokens()
      setLastAction("Queue reset - all tokens cleared")
    }
  }

  const handleMarkServed = async () => {
    if (!currentlyServing) return

    setIsProcessing(true)
    try {
      queueStore.updateTokenStatus(currentlyServing.id, "served")
      setLastAction(`Marked token #${currentlyServing.tokenNumber} as served`)

      if (currentlyServing.phoneNumber) {
        await notificationService.sendSMSNotification(
          currentlyServing.phoneNumber,
          `Thank you ${currentlyServing.customerName || "Customer"}! Your service for token #${currentlyServing.tokenNumber} has been completed.`,
        )
      }
    } catch (error) {
      console.error("Error marking as served:", error)
      setLastAction("Error processing request")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Service Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current Service</CardTitle>
            <CardDescription>Customer being served right now</CardDescription>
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
                  <p>
                    <strong>Phone:</strong> {currentlyServing.phoneNumber || "Not provided"}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleMarkServed} disabled={isProcessing} className="flex-1">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Served
                  </Button>
                  <Button
                    onClick={handleSkipCurrent}
                    variant="outline"
                    disabled={isProcessing}
                    className="flex-1 bg-transparent"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Skip
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No customer currently being served</p>
                {waitingTokens.length > 0 && (
                  <Button onClick={handleServeNext} disabled={isProcessing} className="mt-4">
                    <Play className="h-4 w-4 mr-2" />
                    Start Serving Next
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Queue Overview</CardTitle>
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
                    <Badge variant={index === 0 ? "default" : "secondary"}>{index === 0 ? "Next" : `+${index}`}</Badge>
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
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No customers waiting in queue</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Queue Control Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Queue Control Actions</CardTitle>
          <CardDescription>Manage the queue flow and operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={handleServeNext}
              disabled={isProcessing || waitingTokens.length === 0}
              size="lg"
              className="h-16"
            >
              <Play className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Serve Next</div>
                <div className="text-xs opacity-75">Complete current & serve next</div>
              </div>
            </Button>

            <Button
              onClick={handleSkipCurrent}
              variant="outline"
              disabled={isProcessing || !currentlyServing}
              size="lg"
              className="h-16 bg-transparent"
            >
              <SkipForward className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Skip Current</div>
                <div className="text-xs opacity-75">Skip & serve next customer</div>
              </div>
            </Button>

            <Button onClick={handleResetQueue} variant="destructive" disabled={isProcessing} size="lg" className="h-16">
              <RotateCcw className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Reset Queue</div>
                <div className="text-xs opacity-75">Clear all tokens</div>
              </div>
            </Button>
          </div>

          {lastAction && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Last Action:</strong> {lastAction}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
