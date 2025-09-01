// MQTT simulator for real-time updates
type MQTTMessage = {
  topic: string
  payload: any
  timestamp: Date
}

type MQTTSubscriber = (message: MQTTMessage) => void

class MQTTSimulator {
  private subscribers: Map<string, Set<MQTTSubscriber>> = new Map()
  private connected = false

  connect(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = true
        console.log("[MQTT Simulator] Connected to IoT Core")
        resolve()
      }, 1000)
    })
  }

  subscribe(topic: string, callback: MQTTSubscriber): () => void {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set())
    }

    this.subscribers.get(topic)!.add(callback)
    console.log(`[MQTT Simulator] Subscribed to topic: ${topic}`)

    return () => {
      this.subscribers.get(topic)?.delete(callback)
    }
  }

  publish(topic: string, payload: any): void {
    if (!this.connected) {
      console.warn("[MQTT Simulator] Not connected, message dropped")
      return
    }

    const message: MQTTMessage = {
      topic,
      payload,
      timestamp: new Date(),
    }

    const subscribers = this.subscribers.get(topic)
    if (subscribers) {
      subscribers.forEach((callback) => {
        try {
          callback(message)
        } catch (error) {
          console.error("[MQTT Simulator] Error in subscriber callback:", error)
        }
      })
    }

    console.log(`[MQTT Simulator] Published to ${topic}:`, payload)
  }

  disconnect(): void {
    this.connected = false
    this.subscribers.clear()
    console.log("[MQTT Simulator] Disconnected")
  }

  isConnected(): boolean {
    return this.connected
  }
}

export const mqttSimulator = new MQTTSimulator()

// Auto-connect when module loads
if (typeof window !== "undefined") {
  mqttSimulator.connect()
}
