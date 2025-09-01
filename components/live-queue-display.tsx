"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRealTimeQueue } from "@/hooks/use-real-time-queue"
import { Volume2, VolumeX, Wifi, WifiOff, RefreshCw } from "lucide-react"
import { useState, useEffect } from "react"

export function LiveQueueDisplay() {
  const {
    stats,
    currentlyServing,
    waitingTokens,
    lastUpdate,
    isConnected,
    soundEnabled,
    enableSound,
    disableSound,
    refresh,
  } = useRealTimeQueue(true, 3000)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "F11" || (e.key === "f" && e.ctrlKey)) {
        e.preventDefault()
        toggleFullscreen()
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  return (
    <div className={`${isFullscreen ? "fixed inset-0 z-50 bg-white dark:bg-gray-900" : ""} p-4`}>
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Live Queue Display</h1>
          <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center gap-1">
            {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isConnected ? "Connected" : "Offline"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={soundEnabled ? disableSound : enableSound}>
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </Button>
        </div>
      </div>

      {/* Now Serving - Large Display */}
      <Card className="mb-6">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Now Serving</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          {currentlyServing ? (
            <div className="space-y-4">
              <div className="text-8xl font-bold text-blue-600 animate-pulse">#{currentlyServing.tokenNumber}</div>
              <div className="text-2xl text-gray-600 dark:text-gray-300">
                {currentlyServing.customerName || "Customer"}
              </div>
              <Badge variant="default" className="text-lg px-4 py-2">
                {currentlyServing.serviceType || "General Service"}
              </Badge>
            </div>
          ) : (
            <div className="py-12">
              <div className="text-6xl font-bold text-gray-400 mb-4">--</div>
              <div className="text-xl text-gray-500">No customer being served</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Queue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-lg">Waiting</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-orange-600">{stats.tokensWaiting}</div>
            <p className="text-sm text-muted-foreground">Customers in queue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-lg">Average Wait</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-green-600">{stats.averageWaitTime}m</div>
            <p className="text-sm text-muted-foreground">Estimated time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-lg">Served Today</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-purple-600">{stats.tokensServed}</div>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Next in Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-center">Next in Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {waitingTokens.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {waitingTokens.slice(0, 6).map((token, index) => (
                <div
                  key={token.id}
                  className={`p-4 rounded-lg border-2 text-center ${
                    index === 0
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div className="text-2xl font-bold text-blue-600">#{token.tokenNumber}</div>
                  <div className="text-sm font-medium">{token.customerName || "Walk-in"}</div>
                  <div className="text-xs text-muted-foreground">{token.serviceType || "General"}</div>
                  {index === 0 && <Badge className="mt-2">Next</Badge>}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-xl">No customers waiting</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center mt-6 text-sm text-muted-foreground">
        Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refresh every 3 seconds
      </div>
    </div>
  )
}
