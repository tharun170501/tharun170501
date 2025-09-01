"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRealTimeQueue } from "@/hooks/use-real-time-queue"
import { Clock, Users, Hash, Wifi, WifiOff } from "lucide-react"

interface RealTimeQueueWidgetProps {
  compact?: boolean
  showConnection?: boolean
}

export function RealTimeQueueWidget({ compact = false, showConnection = true }: RealTimeQueueWidgetProps) {
  const { stats, currentlyServing, isConnected, lastUpdate } = useRealTimeQueue(true, 5000)

  if (compact) {
    return (
      <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-blue-600" />
          <span className="font-semibold">{currentlyServing ? `#${currentlyServing.tokenNumber}` : "--"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-orange-600" />
          <span>{stats.tokensWaiting}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-green-600" />
          <span>{stats.averageWaitTime}m</span>
        </div>
        {showConnection && (
          <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
            {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          </Badge>
        )}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Live Queue Status</CardTitle>
          {showConnection && (
            <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
              {isConnected ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
              {isConnected ? "Live" : "Offline"}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {currentlyServing ? `#${currentlyServing.tokenNumber}` : "--"}
            </div>
            <p className="text-xs text-muted-foreground">Now Serving</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.tokensWaiting}</div>
            <p className="text-xs text-muted-foreground">Waiting</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.averageWaitTime}m</div>
            <p className="text-xs text-muted-foreground">Avg Wait</p>
          </div>
        </div>

        <div className="text-xs text-center text-muted-foreground">Updated: {lastUpdate.toLocaleTimeString()}</div>
      </CardContent>
    </Card>
  )
}
