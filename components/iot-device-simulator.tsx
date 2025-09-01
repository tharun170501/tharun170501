"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { mqttSimulator } from "@/lib/mqtt-simulator"
import { Wifi, WifiOff, Zap, RotateCcw, Play, SkipForward, Activity } from "lucide-react"

export function IoTDeviceSimulator() {
  const [isConnected, setIsConnected] = useState(false)
  const [messages, setMessages] = useState<Array<{ topic: string; payload: any; timestamp: Date }>>([])
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    setIsConnected(mqttSimulator.isConnected())

    // Subscribe to queue updates
    const unsubscribe = mqttSimulator.subscribe("queue/updates", (message) => {
      setMessages((prev) => [message, ...prev.slice(0, 9)]) // Keep last 10 messages
    })

    return unsubscribe
  }, [])

  const handleConnect = async () => {
    setIsProcessing(true)
    try {
      await mqttSimulator.connect()
      setIsConnected(true)

      // Publish connection message
      mqttSimulator.publish("device/status", {
        deviceId: "kiosk-001",
        status: "connected",
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Failed to connect:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDisconnect = () => {
    mqttSimulator.disconnect()
    setIsConnected(false)
    setMessages([])
  }

  const simulateIoTAction = (action: "next" | "skip" | "reset") => {
    if (!isConnected) return

    setIsProcessing(true)

    // Simulate IoT device action
    queueStore.simulateIoTUpdate(action)

    // Publish MQTT message
    mqttSimulator.publish("queue/updates", {
      action,
      deviceId: "kiosk-001",
      timestamp: new Date().toISOString(),
      queueStats: queueStore.getStats(),
    })

    setTimeout(() => setIsProcessing(false), 1000)
  }

  const generateTestToken = () => {
    const testCustomers = [
      { name: "John Doe", phone: "+919676123559", service: "Account Opening" },
      { name: "Jane Smith", phone: "+917286833559", service: "Loan Application" },
      { name: "Bob Johnson", phone: "+919676123559", service: "Customer Support" },
      { name: "Alice Brown", phone: "+9172868633559", service: "Consultation" },
    ]

    const customer = testCustomers[Math.floor(Math.random() * testCustomers.length)]
    const token = queueStore.generateToken(customer.name, customer.phone, customer.service)

    // Publish token generation event
    if (isConnected) {
      mqttSimulator.publish("queue/token-generated", {
        tokenId: token.id,
        tokenNumber: token.tokenNumber,
        customerName: token.customerName,
        serviceType: token.serviceType,
        timestamp: token.timestamp.toISOString(),
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isConnected ? <Wifi className="h-5 w-5 text-green-600" /> : <WifiOff className="h-5 w-5 text-red-600" />}
            IoT Device Connection
          </CardTitle>
          <CardDescription>Simulate AWS IoT Core connection for queue management devices</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Badge variant={isConnected ? "default" : "destructive"}>
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
              <p className="text-sm text-muted-foreground mt-2">Device ID: kiosk-001</p>
            </div>
            <div className="flex gap-2">
              {!isConnected ? (
                <Button onClick={handleConnect} disabled={isProcessing}>
                  <Wifi className="h-4 w-4 mr-2" />
                  Connect
                </Button>
              ) : (
                <Button onClick={handleDisconnect} variant="outline">
                  <WifiOff className="h-4 w-4 mr-2" />
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Device Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Device Actions</CardTitle>
          <CardDescription>Simulate actions from IoT devices like kiosks or token machines</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button onClick={() => simulateIoTAction("next")} disabled={!isConnected || isProcessing} className="h-16">
              <Play className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Serve Next</div>
                <div className="text-xs opacity-75">IoT trigger</div>
              </div>
            </Button>

            <Button
              onClick={() => simulateIoTAction("skip")}
              disabled={!isConnected || isProcessing}
              variant="outline"
              className="h-16"
            >
              <SkipForward className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Skip Current</div>
                <div className="text-xs opacity-75">IoT trigger</div>
              </div>
            </Button>

            <Button
              onClick={() => simulateIoTAction("reset")}
              disabled={!isConnected || isProcessing}
              variant="destructive"
              className="h-16"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Reset Queue</div>
                <div className="text-xs opacity-75">IoT trigger</div>
              </div>
            </Button>

            <Button onClick={generateTestToken} disabled={!isConnected} variant="secondary" className="h-16">
              <Zap className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Generate Token</div>
                <div className="text-xs opacity-75">Test data</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* MQTT Message Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            MQTT Message Log
          </CardTitle>
          <CardDescription>Real-time messages from IoT devices and queue updates</CardDescription>
        </CardHeader>
        <CardContent>
          {messages.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {messages.map((message, index) => (
                <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">{message.topic}</Badge>
                    <span className="text-xs text-muted-foreground">{message.timestamp.toLocaleTimeString()}</span>
                  </div>
                  <pre className="text-sm text-muted-foreground overflow-x-auto">
                    {JSON.stringify(message.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No MQTT messages yet</p>
              <p className="text-sm">Connect to IoT Core to see real-time updates</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Connection Info */}
      {isConnected && (
        <Alert>
          <Wifi className="h-4 w-4" />
          <AlertDescription>
            <strong>IoT Core Connected:</strong> Device kiosk-001 is now receiving real-time queue updates via MQTT
            protocol. All queue actions will be synchronized across connected devices.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
