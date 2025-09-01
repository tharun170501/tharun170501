// "use client"

// import { useState, useEffect, useCallback } from "react"
// import { queueStore } from "@/lib/queue-store"
// import { mqttSimulator } from "@/lib/mqtt-simulator"
// import type { QueueToken, QueueStats } from "@/lib/types"

// export interface RealTimeQueueData {
//   stats: QueueStats
//   currentlyServing: QueueToken | null
//   waitingTokens: QueueToken[]
//   allTokens: QueueToken[]
//   lastUpdate: Date
//   isConnected: boolean
// }

// export function useRealTimeQueue(autoRefresh = true, refreshInterval = 5000) {
//   const [data, setData] = useState<RealTimeQueueData>({
//     stats: {
//       totalTokens: 0,
//       currentlyServing: 0,
//       averageWaitTime: 0,
//       tokensServed: 0,
//       tokensWaiting: 0,
//     },
//     currentlyServing: null,
//     waitingTokens: [],
//     allTokens: [],
//     lastUpdate: new Date(),
//     isConnected: false,
//   })

//   const [soundEnabled, setSoundEnabled] = useState(false)

//   const updateData = useCallback(() => {
//     const newData: RealTimeQueueData = {
//       stats: queueStore.getStats(),
//       currentlyServing: queueStore.getCurrentlyServing(),
//       waitingTokens: queueStore.getWaitingTokens(),
//       allTokens: queueStore.getTokens(),
//       lastUpdate: new Date(),
//       isConnected: mqttSimulator.isConnected(),
//     }
//     console.log("Queue Live display update - Currently serving:", newData.currentlyServing)
//     console.log("Queue Live display update - Waiting tokens:", newData.waitingTokens.length)
//     if (newData.currentlyServing) {
//       console.log("Queue Currently serving details:", {
//         tokenNumber: newData.currentlyServing.tokenNumber,
//         customerName: newData.currentlyServing.customerName,
//         serviceType: newData.currentlyServing.serviceType,
//       })
//     }

//     setData((prevData) => {
//       // Check for changes that should trigger sound notifications
//       if (soundEnabled && prevData.currentlyServing?.tokenNumber !== newData.currentlyServing?.tokenNumber) {
//         playNotificationSound("serving-change")
//       }

//       if (soundEnabled && prevData.stats.tokensWaiting !== newData.stats.tokensWaiting) {
//         playNotificationSound("queue-update")
//       }

//       return newData
//     })
//   }, [soundEnabled])

//   const playNotificationSound = (type: "serving-change" | "queue-update" | "new-token") => {
//     if (!soundEnabled) return

//     // Create audio context for sound notifications
//     const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
//     const oscillator = audioContext.createOscillator()
//     const gainNode = audioContext.createGain()

//     oscillator.connect(gainNode)
//     gainNode.connect(audioContext.destination)

//     // Different tones for different events
//     switch (type) {
//       case "serving-change":
//         oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
//         oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1)
//         break
//       case "queue-update":
//         oscillator.frequency.setValueAtTime(400, audioContext.currentTime)
//         break
//       case "new-token":
//         oscillator.frequency.setValueAtTime(600, audioContext.currentTime)
//         oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1)
//         break
//     }

//     gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
//     gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)

//     oscillator.start(audioContext.currentTime)
//     oscillator.stop(audioContext.currentTime + 0.2)
//   }

//   useEffect(() => {
//     // Initial data load
//     updateData()

//     // Subscribe to queue store changes
//     const unsubscribeStore = queueStore.subscribe(updateData)

//     // Subscribe to MQTT updates
//     const unsubscribeMQTT = mqttSimulator.subscribe("queue/updates", (message) => {
//       console.log("[Real-time] MQTT update received:", message.payload)
//       updateData()
//     })

//     // Auto-refresh interval
//     let intervalId: NodeJS.Timeout | null = null
//     if (autoRefresh) {
//       intervalId = setInterval(updateData, refreshInterval)
//     }

//     return () => {
//       unsubscribeStore()
//       unsubscribeMQTT()
//       if (intervalId) clearInterval(intervalId)
//     }
//   }, [updateData, autoRefresh, refreshInterval])

//   const enableSound = () => setSoundEnabled(true)
//   const disableSound = () => setSoundEnabled(false)

//   return {
//     ...data,
//     soundEnabled,
//     enableSound,
//     disableSound,
//     refresh: updateData,
//     playSound: playNotificationSound,
//   }
// }
"use client"

import { useState, useEffect, useCallback } from "react"
import { queueStore } from "@/lib/queue-store"
import { mqttSimulator } from "@/lib/mqtt-simulator"
import type { QueueToken, QueueStats } from "@/lib/types"

export interface RealTimeQueueData {
  stats: QueueStats
  currentlyServing: QueueToken | null
  waitingTokens: QueueToken[]
  allTokens: QueueToken[]
  lastUpdate: Date
  isConnected: boolean
}

export function useRealTimeQueue(autoRefresh = true, refreshInterval = 5000) {
  const [data, setData] = useState<RealTimeQueueData>({
    stats: {
      totalTokens: 0,
      currentlyServing: 0,
      averageWaitTime: 0,
      tokensServed: 0,
      tokensWaiting: 0,
    },
    currentlyServing: null,
    waitingTokens: [],
    allTokens: [],
    lastUpdate: new Date(),
    isConnected: false,
  })

  const [soundEnabled, setSoundEnabled] = useState(false)

  const updateData = useCallback(async () => {
    try {
      const [stats, currentlyServing, waitingTokens, allTokens] = await Promise.all([
        queueStore.getStats(),
        queueStore.getCurrentlyServing(),
        queueStore.getWaitingTokens(),
        queueStore.getTokens(),
      ])

      const newData: RealTimeQueueData = {
        stats,
        currentlyServing,
        waitingTokens,
        allTokens,
        lastUpdate: new Date(),
        isConnected: mqttSimulator.isConnected(),
      }

      console.log("Queue Live display update - Currently serving:", newData.currentlyServing)
      console.log("Queue Live display update - Waiting tokens:", newData.waitingTokens?.length || 0)
      if (newData.currentlyServing) {
        console.log("Queue Currently serving details:", {
          tokenNumber: newData.currentlyServing.tokenNumber,
          customerName: newData.currentlyServing.customerName,
          serviceType: newData.currentlyServing.serviceType,
        })
      }

      setData((prevData) => {
        // Check for changes that should trigger sound notifications
        if (soundEnabled && prevData.currentlyServing?.tokenNumber !== newData.currentlyServing?.tokenNumber) {
          playNotificationSound("serving-change")
        }

        if (soundEnabled && prevData.stats.tokensWaiting !== newData.stats.tokensWaiting) {
          playNotificationSound("queue-update")
        }

        return newData
      })
    } catch (error) {
      console.error("Queue Error updating queue data:", error)
    }
  }, [soundEnabled])

  const playNotificationSound = (type: "serving-change" | "queue-update" | "new-token") => {
    if (!soundEnabled) return

    // Create audio context for sound notifications
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    // Different tones for different events
    switch (type) {
      case "serving-change":
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1)
        break
      case "queue-update":
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime)
        break
      case "new-token":
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1)
        break
    }

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.2)
  }

  useEffect(() => {
    // Initial data load
    updateData()

    // Subscribe to queue store changes
    const unsubscribeStore = queueStore.subscribe(() => {
      updateData()
    })

    // Subscribe to MQTT updates
    const unsubscribeMQTT = mqttSimulator.subscribe("queue/updates", (message) => {
      console.log("[Real-time] MQTT update received:", message.payload)
      updateData()
    })

    // Auto-refresh interval
    let intervalId: NodeJS.Timeout | null = null
    if (autoRefresh) {
      intervalId = setInterval(() => {
        updateData()
      }, refreshInterval)
    }

    return () => {
      unsubscribeStore()
      unsubscribeMQTT()
      if (intervalId) clearInterval(intervalId)
    }
  }, [updateData, autoRefresh, refreshInterval])

  const enableSound = () => setSoundEnabled(true)
  const disableSound = () => setSoundEnabled(false)

  return {
    ...data,
    soundEnabled,
    enableSound,
    disableSound,
    refresh: updateData,
    playSound: playNotificationSound,
  }
}
