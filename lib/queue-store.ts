// import type { QueueToken, QueueStats } from "./types"
// import { notificationService } from "./notification-service"
// import { DynamoDBService } from "./dynamodb-service"

// class QueueStore {
//   private listeners: Set<() => void> = new Set()
//   private useDynamoDB = true // Flag to use DynamoDB instead of localStorage

//   constructor() {
//     this.useDynamoDB = !!(process.env.AWS_DYNAMODB_TABLE_NAME && process.env.AWS_ACCESS_KEY_ID)
//     console.log(`Queue is Using ${this.useDynamoDB ? "DynamoDB" : "localStorage"} for queue management`)
//   }

//   private notify() {
//     this.listeners.forEach((listener) => listener())
//   }

//   subscribe(listener: () => void) {
//     this.listeners.add(listener)
//     return () => this.listeners.delete(listener)
//   }

//   async generateToken(
//     customerName?: string,
//     phoneNumber?: string,
//     serviceType?: string,
//     userId?: string,
//   ): Promise<QueueToken> {
//     const currentTokenNumber = this.useDynamoDB
//       ? await DynamoDBService.getCurrentTokenNumber()
//       : this.getLocalTokenNumber()

//     const token: QueueToken = {
//       id: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//       tokenNumber: currentTokenNumber,
//       timestamp: new Date(),
//       status: "waiting",
//       customerName,
//       phoneNumber,
//       serviceType,
//       userId, // Include userId in token
//       estimatedWaitTime: await this.calculateEstimatedWaitTime(),
//     }
//     console.log(token)

//     if (this.useDynamoDB) {
//       await DynamoDBService.storeToken(token, userId)
//     } else {
//       this.storeTokenLocally(token)
//     }

//     this.notify()
//     notificationService.notifyTokenGenerated(token)
//     return token
//   }

//   async getTokens(): Promise<QueueToken[]> {
//     if (this.useDynamoDB) {
//       return await DynamoDBService.getTokens()
//     } else {
//       return this.getLocalTokens()
//     }
//   }

//   async getWaitingTokens(): Promise<QueueToken[]> {
//     if (this.useDynamoDB) {
//       return await DynamoDBService.getTokensByStatus("waiting")
//     } else {
//       const tokens = this.getLocalTokens()
//       return tokens.filter((token) => token.status === "waiting").sort((a, b) => a.tokenNumber - b.tokenNumber)
//     }
//   }

//   async getCurrentlyServing(): Promise<QueueToken | null> {
//     if (this.useDynamoDB) {
//       const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//       return servingTokens[0] || null
//     } else {
//       const tokens = this.getLocalTokens()
//       return tokens.find((token) => token.status === "serving") || null
//     }
//   }

//   async updateTokenStatus(tokenId: string, status: QueueToken["status"]): Promise<boolean> {
//     if (this.useDynamoDB) {
//       const token = await DynamoDBService.getTokenById(tokenId)
//       if (!token) return false

//       if (status === "serving") {
//         const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//         for (const servingToken of servingTokens) {
//           await DynamoDBService.updateTokenStatus(
//             servingToken.tokenNumber.toString(),
//             servingToken.timestamp.getTime(),
//             "served",
//           )
//           notificationService.notifyTokenCompleted(servingToken)
//         }
//       }

//       const success = await DynamoDBService.updateTokenStatus(
//         token.tokenNumber.toString(),
//         token.timestamp.getTime(),
//         status,
//       )

//       if (success) {
//         const updatedToken = { ...token, status }
//         this.handleStatusChangeNotifications(updatedToken, status)
//         this.notify()
//       }

//       return success
//     } else {
//       return this.updateLocalTokenStatus(tokenId, status)
//     }
//   }

//   private async handleStatusChangeNotifications(token: QueueToken, status: QueueToken["status"]) {
//     switch (status) {
//       case "serving":
//         notificationService.notifyTokenReady(token)
//         break
//       case "served":
//         notificationService.notifyTokenCompleted(token)
//         break
//       case "skipped":
//         notificationService.notifyTokenSkipped(token)
//         break
//     }

//     // Notify waiting customers about their position
//     const waitingTokens = await this.getWaitingTokens()
//     waitingTokens.forEach((waitingToken, index) => {
//       const position = index + 1
//       if (position <= 3 && waitingToken.phoneNumber) {
//         notificationService.notifyTokenNearServing(waitingToken, position)
//       }
//     })
//   }

//   async cancelToken(tokenId: string): Promise<boolean> {
//     return await this.updateTokenStatus(tokenId, "cancelled")
//   }

//   async getTokenById(tokenId: string): Promise<QueueToken | null> {
//     if (this.useDynamoDB) {
//       return await DynamoDBService.getTokenById(tokenId)
//     } else {
//       const tokens = this.getLocalTokens()
//       return tokens.find((token) => token.id === tokenId) || null
//     }
//   }

//   async getTokenByNumber(tokenNumber: number): Promise<QueueToken | null> {
//     const tokens = await this.getTokens()
//     return tokens.find((token) => token.tokenNumber === tokenNumber) || null
//   }

//   async getTokensByUserId(userId: string): Promise<QueueToken[]> {
//     if (this.useDynamoDB) {
//       return await DynamoDBService.getTokensByUserId(userId)
//     } else {
//       const tokens = this.getLocalTokens()
//       return tokens.filter((token) => token.userId === userId)
//     }
//   }

//   async getQueuePosition(tokenId: string): Promise<number> {
//     const token = await this.getTokenById(tokenId)
//     if (!token || token.status !== "waiting") return -1

//     const waitingTokens = await this.getWaitingTokens()
//     return waitingTokens.findIndex((t) => t.id === tokenId) + 1
//   }

//   async getStats(): Promise<QueueStats> {
//     const tokens = await this.getTokens()
//     const totalTokens = tokens.length
//     const currentlyServing = (await this.getCurrentlyServing())?.tokenNumber || 0
//     const tokensServed = tokens.filter((t) => t.status === "served").length
//     const tokensWaiting = tokens.filter((t) => t.status === "waiting").length

//     const servedTokens = tokens.filter((t) => t.status === "served")
//     const averageWaitTime =
//       servedTokens.length > 0
//         ? servedTokens.reduce((sum, token) => {
//             const waitTime = new Date().getTime() - token.timestamp.getTime()
//             return sum + waitTime
//           }, 0) /
//           servedTokens.length /
//           (1000 * 60)
//         : 5

//     return {
//       totalTokens,
//       currentlyServing,
//       averageWaitTime: Math.round(averageWaitTime),
//       tokensServed,
//       tokensWaiting,
//     }
//   }

//   private async calculateEstimatedWaitTime(): Promise<number> {
//     const waitingTokens = await this.getWaitingTokens()
//     const averageServiceTime = 5
//     return waitingTokens.length * averageServiceTime
//   }

//   async clearAllTokens(): Promise<void> {
//     if (this.useDynamoDB) {
//       await DynamoDBService.clearAllTokens()
//     } else {
//       this.clearLocalTokens()
//     }
//     this.notify()
//   }

//   async simulateIoTUpdate(action: "next" | "skip" | "reset"): Promise<void> {
//     const currentlyServing = await this.getCurrentlyServing()

//     switch (action) {
//       case "next":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "served")
//         }
//         const nextWaiting = (await this.getWaitingTokens())[0]
//         if (nextWaiting) {
//           await this.updateTokenStatus(nextWaiting.id, "serving")
//         }
//         break

//       case "skip":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "skipped")
//         }
//         const nextAfterSkip = (await this.getWaitingTokens())[0]
//         if (nextAfterSkip) {
//           await this.updateTokenStatus(nextAfterSkip.id, "serving")
//         }
//         break

//       case "reset":
//         await this.clearAllTokens()
//         break
//     }
//   }

//   private getLocalTokens(): QueueToken[] {
//     if (typeof window === "undefined") return []
//     const stored = localStorage.getItem("queueTokens")
//     return stored
//       ? JSON.parse(stored).map((token: any) => ({
//           ...token,
//           timestamp: new Date(token.timestamp),
//         }))
//       : []
//   }

//   private getLocalTokenNumber(): number {
//     if (typeof window === "undefined") return 1
//     const stored = localStorage.getItem("currentTokenNumber")
//     return stored ? Number.parseInt(stored) : 1
//   }

//   private storeTokenLocally(token: QueueToken): void {
//     if (typeof window === "undefined") return
//     const tokens = this.getLocalTokens()
//     tokens.push(token)
//     localStorage.setItem("queueTokens", JSON.stringify(tokens))
//     localStorage.setItem("currentTokenNumber", (token.tokenNumber + 1).toString())
//   }

//   private updateLocalTokenStatus(tokenId: string, status: QueueToken["status"]): boolean {
//     if (typeof window === "undefined") return false
//     const tokens = this.getLocalTokens()
//     const token = tokens.find((t) => t.id === tokenId)
//     if (!token) return false

//     if (status === "serving") {
//       tokens.forEach((t) => {
//         if (t.status === "serving") {
//           t.status = "served"
//           notificationService.notifyTokenCompleted(t)
//         }
//       })
//     }

//     token.status = status
//     this.handleStatusChangeNotifications(token, status)
//     localStorage.setItem("queueTokens", JSON.stringify(tokens))
//     this.notify()
//     return true
//   }

//   private clearLocalTokens(): void {
//     if (typeof window === "undefined") return
//     localStorage.removeItem("queueTokens")
//     localStorage.setItem("currentTokenNumber", "1")
//   }
// }

// // Singleton instance
// export const queueStore = new QueueStore()

// -----------------------------------------------------------

import type { QueueToken, QueueStats } from "./types"
import { notificationService } from "./notification-service"
import { DynamoDBService } from "./dynamodb-service"
import { validateAWSConfig } from "./aws-config"

class QueueStore {
  private listeners: Set<() => void> = new Set()
  private useDynamoDB = false // Flag to use DynamoDB instead of localStorage

  constructor() {
    const config = validateAWSConfig()
    this.useDynamoDB = config.canUseDynamoDB
    console.log(`Queue Queue Store initialized - Using ${this.useDynamoDB ? "DynamoDB" : "localStorage"}`)
    console.log(`Queue AWS Config validation result:`, config)

    if (!this.useDynamoDB) {
      console.log("Queue DynamoDB not available. Missing:", config.missingVars)
      console.log("Queue Will use localStorage for token storage")
    }
  }

  private notify() {
    this.listeners.forEach((listener) => listener())
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  async generateToken(
    customerName?: string,
    phoneNumber?: string,
    serviceType?: string,
    userId?: string,
  ): Promise<QueueToken> {
    console.log(`Queue Generating token for user: ${userId || "anonymous"}`)
    console.log(`Queue Token parameters - Name: "${customerName}", Service: "${serviceType}", Phone: "${phoneNumber}"`)

    const currentTokenNumber = this.useDynamoDB
      ? await DynamoDBService.getCurrentTokenNumber()
      : this.getLocalTokenNumber()

    const token: QueueToken = {
      id: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      tokenNumber: currentTokenNumber,
      timestamp: new Date(),
      status: "waiting",
      customerName,
      phoneNumber,
      serviceType,
      userId, // Include userId in token
      estimatedWaitTime: await this.calculateEstimatedWaitTime(),
    }

    console.log(`Queue Generated token #${token.tokenNumber} with details:`, {
      id: token.id,
      customerName: token.customerName,
      serviceType: token.serviceType,
      phoneNumber: token.phoneNumber,
    })

    console.log(`Queue Generated token #${token.tokenNumber} with ID: ${token.id}`)

    try {
      if (this.useDynamoDB) {
        await DynamoDBService.storeToken(token, userId)
        console.log("Queue Token stored in DynamoDB successfully")
      } else {
        this.storeTokenLocally(token)
        console.log("Queue Token stored locally")
      }

      this.notify()
      notificationService.notifyTokenGenerated(token)
      return token
    } catch (error) {
      console.error("Queue Error storing token:", error)
      // Fallback to local storage if DynamoDB fails
      if (this.useDynamoDB) {
        console.log("Queue Falling back to local storage")
        this.storeTokenLocally(token)
        this.notify()
        notificationService.notifyTokenGenerated(token)
      }
      return token
    }
  }

  async getTokens(): Promise<QueueToken[]> {
    console.log(`Queue Getting tokens using ${this.useDynamoDB ? "DynamoDB" : "localStorage"}`)

    if (this.useDynamoDB) {
      const tokens = await DynamoDBService.getTokens()
      console.log(`Queue Retrieved ${tokens.length} tokens from DynamoDB:`, tokens)
      return tokens
    } else {
      const tokens = this.getLocalTokens()
      console.log(`Queue Retrieved ${tokens.length} tokens from localStorage:`, tokens)
      return tokens
    }
  }

  async getWaitingTokens(): Promise<QueueToken[]> {
    console.log(`Queue Getting waiting tokens using ${this.useDynamoDB ? "DynamoDB" : "localStorage"}`)

    if (this.useDynamoDB) {
      const tokens = await DynamoDBService.getTokensByStatus("waiting")
      console.log(`Queue Retrieved ${tokens.length} waiting tokens from DynamoDB:`, tokens)
      return tokens
    } else {
      const tokens = this.getLocalTokens()
      const waitingTokens = tokens
        .filter((token) => token.status === "waiting")
        .sort((a, b) => a.tokenNumber - b.tokenNumber)
      console.log(`Queue Retrieved ${waitingTokens.length} waiting tokens from localStorage:`, waitingTokens)
      return waitingTokens
    }
  }

  async getCurrentlyServing(): Promise<QueueToken | null> {
    console.log(`Queue Getting currently serving token using ${this.useDynamoDB ? "DynamoDB" : "localStorage"}`)

    if (this.useDynamoDB) {
      const servingTokens = await DynamoDBService.getTokensByStatus("serving")
      const currentlyServing = servingTokens[0] || null
      console.log(`Queue Currently serving from DynamoDB:`, currentlyServing)
      return currentlyServing
    } else {
      const tokens = this.getLocalTokens()
      const currentlyServing = tokens.find((token) => token.status === "serving") || null
      console.log(`Queue Currently serving from localStorage:`, currentlyServing)
      return currentlyServing
    }
  }

  async updateTokenStatus(tokenId: string, status: QueueToken["status"]): Promise<boolean> {
    if (this.useDynamoDB) {
      const token = await DynamoDBService.getTokenById(tokenId)
      if (!token) return false

      if (status === "serving") {
        const servingTokens = await DynamoDBService.getTokensByStatus("serving")
        for (const servingToken of servingTokens) {
          await DynamoDBService.updateTokenStatus(
            servingToken.tokenNumber.toString(),
            servingToken.timestamp.getTime(),
            "served",
          )
          notificationService.notifyTokenCompleted(servingToken)
        }
      }

      const success = await DynamoDBService.updateTokenStatus(
        token.tokenNumber.toString(),
        token.timestamp.getTime(),
        status,
      )

      if (success) {
        const updatedToken = { ...token, status }
        this.handleStatusChangeNotifications(updatedToken, status)
        this.notify()
      }

      return success
    } else {
      return this.updateLocalTokenStatus(tokenId, status)
    }
  }

  private async handleStatusChangeNotifications(token: QueueToken, status: QueueToken["status"]) {
    switch (status) {
      case "serving":
        notificationService.notifyTokenReady(token)
        break
      case "served":
        notificationService.notifyTokenCompleted(token)
        break
      case "skipped":
        notificationService.notifyTokenSkipped(token)
        break
    }

    // Notify waiting customers about their position
    const waitingTokens = await this.getWaitingTokens()
    waitingTokens.forEach((waitingToken, index) => {
      const position = index + 1
      if (position <= 3 && waitingToken.phoneNumber) {
        notificationService.notifyTokenNearServing(waitingToken, position)
      }
    })
  }

  async cancelToken(tokenId: string): Promise<boolean> {
    return await this.updateTokenStatus(tokenId, "cancelled")
  }

  async getTokenById(tokenId: string): Promise<QueueToken | null> {
    if (this.useDynamoDB) {
      return await DynamoDBService.getTokenById(tokenId)
    } else {
      const tokens = this.getLocalTokens()
      return tokens.find((token) => token.id === tokenId) || null
    }
  }

  async getTokenByNumber(tokenNumber: number): Promise<QueueToken | null> {
    const tokens = await this.getTokens()
    return tokens.find((token) => token.tokenNumber === tokenNumber) || null
  }

  async getTokensByUserId(userId: string): Promise<QueueToken[]> {
    if (this.useDynamoDB) {
      return await DynamoDBService.getTokensByUserId(userId)
    } else {
      const tokens = this.getLocalTokens()
      return tokens.filter((token) => token.userId === userId)
    }
  }

  async getQueuePosition(tokenId: string): Promise<number> {
    const token = await this.getTokenById(tokenId)
    if (!token || token.status !== "waiting") return -1

    const waitingTokens = await this.getWaitingTokens()
    return waitingTokens.findIndex((t) => t.id === tokenId) + 1
  }

  async getStats(): Promise<QueueStats> {
    const tokens = await this.getTokens()
    const totalTokens = tokens.length
    const currentlyServing = (await this.getCurrentlyServing())?.tokenNumber || 0
    const tokensServed = tokens.filter((t) => t.status === "served").length
    const tokensWaiting = tokens.filter((t) => t.status === "waiting").length

    const servedTokens = tokens.filter((t) => t.status === "served")
    const averageWaitTime =
      servedTokens.length > 0
        ? servedTokens.reduce((sum, token) => {
            const waitTime = new Date().getTime() - token.timestamp.getTime()
            return sum + waitTime
          }, 0) /
          servedTokens.length /
          (1000 * 60)
        : 5

    return {
      totalTokens,
      currentlyServing,
      averageWaitTime: Math.round(averageWaitTime),
      tokensServed,
      tokensWaiting,
    }
  }

  private async calculateEstimatedWaitTime(): Promise<number> {
    const waitingTokens = await this.getWaitingTokens()
    const averageServiceTime = 5
    return waitingTokens.length * averageServiceTime
  }

  async clearAllTokens(): Promise<void> {
    if (this.useDynamoDB) {
      await DynamoDBService.clearAllTokens()
    } else {
      this.clearLocalTokens()
    }
    this.notify()
  }

  async simulateIoTUpdate(action: "next" | "skip" | "reset"): Promise<void> {
    const currentlyServing = await this.getCurrentlyServing()

    switch (action) {
      case "next":
        if (currentlyServing) {
          await this.updateTokenStatus(currentlyServing.id, "served")
        }
        const nextWaiting = (await this.getWaitingTokens())[0]
        if (nextWaiting) {
          await this.updateTokenStatus(nextWaiting.id, "serving")
        }
        break

      case "skip":
        if (currentlyServing) {
          await this.updateTokenStatus(currentlyServing.id, "skipped")
        }
        const nextAfterSkip = (await this.getWaitingTokens())[0]
        if (nextAfterSkip) {
          await this.updateTokenStatus(nextAfterSkip.id, "serving")
        }
        break

      case "reset":
        await this.clearAllTokens()
        break
    }
  }

  private getLocalTokens(): QueueToken[] {
    if (typeof window === "undefined") {
      console.log("Queue Window undefined, returning empty array")
      return []
    }

    const stored = localStorage.getItem("queueTokens")
    console.log(`Queue Raw localStorage data:`, stored)

    const tokens = stored
      ? JSON.parse(stored).map((token: any) => ({
          ...token,
          timestamp: new Date(token.timestamp),
        }))
      : []

    console.log(`Queue Parsed ${tokens.length} tokens from localStorage:`, tokens)
    return tokens
  }

  private getLocalTokenNumber(): number {
    if (typeof window === "undefined") {
      console.log("Queue Window undefined, returning token number 1")
      return 1
    }

    const stored = localStorage.getItem("currentTokenNumber")
    const tokenNumber = stored ? Number.parseInt(stored) : 1
    console.log(`Queue Current token number from localStorage: ${tokenNumber}`)
    return tokenNumber
  }

  private storeTokenLocally(token: QueueToken): void {
    if (typeof window === "undefined") {
      console.log("Queue Window undefined, cannot store token locally")
      return
    }

    const tokens = this.getLocalTokens()
    tokens.push(token)

    console.log(`Queue Storing token locally. Total tokens: ${tokens.length}`)
    console.log(`Queue Token being stored:`, token)

    localStorage.setItem("queueTokens", JSON.stringify(tokens))
    localStorage.setItem("currentTokenNumber", (token.tokenNumber + 1).toString())

    console.log(`Queue Token stored. Next token number will be: ${token.tokenNumber + 1}`)

    // Verify storage
    const verification = localStorage.getItem("queueTokens")
    console.log(`Queue Verification - localStorage now contains:`, verification)
  }

  private updateLocalTokenStatus(tokenId: string, status: QueueToken["status"]): boolean {
    if (typeof window === "undefined") {
      console.log("Queue Window undefined, cannot update token status locally")
      return false
    }

    const tokens = this.getLocalTokens()
    const token = tokens.find((t) => t.id === tokenId)
    if (!token) return false

    if (status === "serving") {
      tokens.forEach((t) => {
        if (t.status === "serving") {
          t.status = "served"
          notificationService.notifyTokenCompleted(t)
        }
      })
    }

    token.status = status
    this.handleStatusChangeNotifications(token, status)
    localStorage.setItem("queueTokens", JSON.stringify(tokens))
    this.notify()
    return true
  }

  private clearLocalTokens(): void {
    if (typeof window === "undefined") {
      console.log("Queue Window undefined, cannot clear tokens locally")
      return
    }

    localStorage.removeItem("queueTokens")
    localStorage.setItem("currentTokenNumber", "1")
    console.log("Queue Local storage cleared")
  }
}

// Singleton instance
export const queueStore = new QueueStore()

// --------------------------------------------------------------

// import type { QueueToken, QueueStats } from "./types"
// import { notificationService } from "./notification-service"
// import { DynamoDBService } from "./dynamodb-service"
// import { validateAWSConfig } from "./aws-config"

// class QueueStore {
//   private listeners: Set<() => void> = new Set()
//   private dynamoDBService: DynamoDBService | null = null

//   constructor() {
//     const config = validateAWSConfig()

//     console.log(`[v0] ========== QUEUE STORE INITIALIZATION ==========`)
//     console.log(`[v0] AWS Config Details:`, {
//       canUseDynamoDB: config.canUseDynamoDB,
//       canUseSNS: config.canUseSNS,
//       isValid: config.isValid,
//       missingVars: config.missingVars,
//     })

//     if (!config.canUseDynamoDB) {
//       console.error(`[v0] ❌ DynamoDB REQUIRED - Missing environment variables:`)
//       config.missingVars.forEach((varName) => {
//         console.error(`[v0]    ❌ ${varName}`)
//       })
//       console.error(`[v0] 📝 Please set these environment variables in your Vercel project:`)
//       config.missingVars.forEach((varName) => {
//         console.error(`[v0]    • ${varName}`)
//       })
//       throw new Error(
//         `DynamoDB configuration required. Missing environment variables: ${config.missingVars.join(", ")}`,
//       )
//     }

//     console.log(`[v0] ✅ DynamoDB configuration is valid - tokens will be stored in DynamoDB`)
//     console.log(`[v0] ================================================`)
//   }

//   private notify() {
//     this.listeners.forEach((listener) => listener())
//   }

//   subscribe(listener: () => void) {
//     this.listeners.add(listener)
//     return () => this.listeners.delete(listener)
//   }

//   async generateToken(
//     customerName?: string,
//     phoneNumber?: string,
//     serviceType?: string,
//     userId?: string,
//   ): Promise<QueueToken> {
//     console.log(`[v0] Generating token for user: ${userId || "anonymous"}`)
//     console.log(`[v0] Token parameters - Name: "${customerName}", Service: "${serviceType}", Phone: "${phoneNumber}"`)

//     const currentTokenNumber = await DynamoDBService.getCurrentTokenNumber()

//     const token: QueueToken = {
//       id: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//       tokenNumber: currentTokenNumber,
//       timestamp: new Date(),
//       status: "waiting",
//       customerName,
//       phoneNumber,
//       serviceType,
//       userId,
//       estimatedWaitTime: await this.calculateEstimatedWaitTime(),
//     }

//     console.log(`[v0] Generated token #${token.tokenNumber} with details:`, {
//       id: token.id,
//       customerName: token.customerName,
//       serviceType: token.serviceType,
//       phoneNumber: token.phoneNumber,
//     })

//     await DynamoDBService.storeToken(token, userId)
//     console.log("[v0] Token stored in DynamoDB successfully")

//     this.notify()
//     notificationService.notifyTokenGenerated(token)
//     return token
//   }

//   async getTokens(): Promise<QueueToken[]> {
//     console.log(`[v0] Getting tokens from DynamoDB`)
//     const tokens = await DynamoDBService.getTokens()
//     console.log(`[v0] Retrieved ${tokens.length} tokens from DynamoDB:`, tokens)
//     return tokens
//   }

//   async getWaitingTokens(): Promise<QueueToken[]> {
//     console.log(`[v0] Getting waiting tokens from DynamoDB`)
//     const tokens = await DynamoDBService.getTokensByStatus("waiting")
//     console.log(`[v0] Retrieved ${tokens.length} waiting tokens from DynamoDB:`, tokens)
//     return tokens
//   }

//   async getCurrentlyServing(): Promise<QueueToken | null> {
//     console.log(`[v0] Getting currently serving token from DynamoDB`)
//     const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//     const currentlyServing = servingTokens[0] || null
//     console.log(`[v0] Currently serving from DynamoDB:`, currentlyServing)
//     return currentlyServing
//   }

//   async updateTokenStatus(tokenId: string, status: QueueToken["status"]): Promise<boolean> {
//     const token = await DynamoDBService.getTokenById(tokenId)
//     if (!token) return false

//     if (status === "serving") {
//       const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//       for (const servingToken of servingTokens) {
//         await DynamoDBService.updateTokenStatus(
//           servingToken.tokenNumber.toString(),
//           servingToken.timestamp.getTime(),
//           "served",
//         )
//         notificationService.notifyTokenCompleted(servingToken)
//       }
//     }

//     const success = await DynamoDBService.updateTokenStatus(
//       token.tokenNumber.toString(),
//       token.timestamp.getTime(),
//       status,
//     )

//     if (success) {
//       const updatedToken = { ...token, status }
//       this.handleStatusChangeNotifications(updatedToken, status)
//       this.notify()
//     }

//     return success
//   }

//   private async handleStatusChangeNotifications(token: QueueToken, status: QueueToken["status"]) {
//     switch (status) {
//       case "serving":
//         notificationService.notifyTokenReady(token)
//         break
//       case "served":
//         notificationService.notifyTokenCompleted(token)
//         break
//       case "skipped":
//         notificationService.notifyTokenSkipped(token)
//         break
//     }

//     // Notify waiting customers about their position
//     const waitingTokens = await this.getWaitingTokens()
//     waitingTokens.forEach((waitingToken, index) => {
//       const position = index + 1
//       if (position <= 3 && waitingToken.phoneNumber) {
//         notificationService.notifyTokenNearServing(waitingToken, position)
//       }
//     })
//   }

//   async cancelToken(tokenId: string): Promise<boolean> {
//     return await this.updateTokenStatus(tokenId, "cancelled")
//   }

//   async getTokenById(tokenId: string): Promise<QueueToken | null> {
//     return await DynamoDBService.getTokenById(tokenId)
//   }

//   async getTokenByNumber(tokenNumber: number): Promise<QueueToken | null> {
//     const tokens = await this.getTokens()
//     return tokens.find((token) => token.tokenNumber === tokenNumber) || null
//   }

//   async getTokensByUserId(userId: string): Promise<QueueToken[]> {
//     return await DynamoDBService.getTokensByUserId(userId)
//   }

//   async getQueuePosition(tokenId: string): Promise<number> {
//     const token = await this.getTokenById(tokenId)
//     if (!token || token.status !== "waiting") return -1

//     const waitingTokens = await this.getWaitingTokens()
//     return waitingTokens.findIndex((t) => t.id === tokenId) + 1
//   }

//   async getStats(): Promise<QueueStats> {
//     const tokens = await this.getTokens()
//     const totalTokens = tokens.length
//     const currentlyServing = (await this.getCurrentlyServing())?.tokenNumber || 0
//     const tokensServed = tokens.filter((t) => t.status === "served").length
//     const tokensWaiting = tokens.filter((t) => t.status === "waiting").length

//     const servedTokens = tokens.filter((t) => t.status === "served")
//     const averageWaitTime =
//       servedTokens.length > 0
//         ? servedTokens.reduce((sum, token) => {
//             const waitTime = new Date().getTime() - token.timestamp.getTime()
//             return sum + waitTime
//           }, 0) /
//           servedTokens.length /
//           (1000 * 60)
//         : 5

//     return {
//       totalTokens,
//       currentlyServing,
//       averageWaitTime: Math.round(averageWaitTime),
//       tokensServed,
//       tokensWaiting,
//     }
//   }

//   private async calculateEstimatedWaitTime(): Promise<number> {
//     const waitingTokens = await this.getWaitingTokens()
//     const averageServiceTime = 5
//     return waitingTokens.length * averageServiceTime
//   }

//   async clearAllTokens(): Promise<void> {
//     await DynamoDBService.clearAllTokens()
//     this.notify()
//   }

//   async simulateIoTUpdate(action: "next" | "skip" | "reset"): Promise<void> {
//     const currentlyServing = await this.getCurrentlyServing()

//     switch (action) {
//       case "next":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "served")
//         }
//         const nextWaiting = (await this.getWaitingTokens())[0]
//         if (nextWaiting) {
//           await this.updateTokenStatus(nextWaiting.id, "serving")
//         }
//         break

//       case "skip":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "skipped")
//         }
//         const nextAfterSkip = (await this.getWaitingTokens())[0]
//         if (nextAfterSkip) {
//           await this.updateTokenStatus(nextAfterSkip.id, "serving")
//         }
//         break

//       case "reset":
//         await this.clearAllTokens()
//         break
//     }
//   }
// }

// // Singleton instance
// export const queueStore = new QueueStore()
// import type { QueueToken, QueueStats } from "./types"
// import { notificationService } from "./notification-service"
// import { DynamoDBService } from "./dynamodb-service"
// import { validateAWSConfig } from "./aws-config"

// class QueueStore {
//   private listeners: Set<() => void> = new Set()
//   private dynamoDBService: DynamoDBService | null = null
//   private isConfigured = false

//   constructor() {
//     const config = validateAWSConfig()

//     console.log(`[v0] ========== QUEUE STORE INITIALIZATION ==========`)
//     console.log(`[v0] AWS Config Details:`, {
//       canUseDynamoDB: config.canUseDynamoDB,
//       canUseSNS: config.canUseSNS,
//       isValid: config.isValid,
//       missingVars: config.missingVars,
//     })

//     if (!config.canUseDynamoDB) {
//       console.error(`[v0] ❌ DynamoDB NOT CONFIGURED - Missing environment variables:`)
//       config.missingVars.forEach((varName) => {
//         console.error(`[v0]    ❌ ${varName}`)
//       })
//       console.error(`[v0] 📝 Please set these environment variables in your Vercel project:`)
//       config.missingVars.forEach((varName) => {
//         console.error(`[v0]    • ${varName}`)
//       })
//       this.isConfigured = false
//       console.error(`[v0] ⚠️  Queue will not function until AWS is properly configured`)
//     } else {
//       console.log(`[v0] ✅ DynamoDB configuration is valid - tokens will be stored in DynamoDB`)
//       this.isConfigured = true
//     }
//     console.log(`[v0] ================================================`)
//   }

//   private notify() {
//     this.listeners.forEach((listener) => listener())
//   }

//   subscribe(listener: () => void) {
//     this.listeners.add(listener)
//     return () => this.listeners.delete(listener)
//   }

//   private checkConfiguration(): { configured: boolean; error?: string } {
//     if (!this.isConfigured) {
//       const config = validateAWSConfig()
//       return {
//         configured: false,
//         error: `DynamoDB not configured. Missing: ${config.missingVars.join(", ")}`,
//       }
//     }
//     return { configured: true }
//   }

//   async generateToken(
//     customerName?: string,
//     phoneNumber?: string,
//     serviceType?: string,
//     userId?: string,
//   ): Promise<QueueToken> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot generate token: ${configCheck.error}`)
//       throw new Error(configCheck.error!)
//     }

//     console.log(`[v0] Generating token for user: ${userId || "anonymous"}`)
//     console.log(`[v0] Token parameters - Name: "${customerName}", Service: "${serviceType}", Phone: "${phoneNumber}"`)

//     const currentTokenNumber = await DynamoDBService.getCurrentTokenNumber()

//     const token: QueueToken = {
//       id: `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//       tokenNumber: currentTokenNumber,
//       timestamp: new Date(),
//       status: "waiting",
//       customerName,
//       phoneNumber,
//       serviceType,
//       userId,
//       estimatedWaitTime: await this.calculateEstimatedWaitTime(),
//     }

//     console.log(`[v0] Generated token #${token.tokenNumber} with details:`, {
//       id: token.id,
//       customerName: token.customerName,
//       serviceType: token.serviceType,
//       phoneNumber: token.phoneNumber,
//     })

//     await DynamoDBService.storeToken(token, userId)
//     console.log("[v0] Token stored in DynamoDB successfully")

//     this.notify()
//     notificationService.notifyTokenGenerated(token)
//     return token
//   }

//   async getTokens(): Promise<QueueToken[]> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get tokens: ${configCheck.error}`)
//       return []
//     }

//     console.log(`[v0] Getting tokens from DynamoDB`)
//     const tokens = await DynamoDBService.getTokens()
//     console.log(`[v0] Retrieved ${tokens.length} tokens from DynamoDB:`, tokens)
//     return tokens
//   }

//   async getWaitingTokens(): Promise<QueueToken[]> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get waiting tokens: ${configCheck.error}`)
//       return []
//     }

//     console.log(`[v0] Getting waiting tokens from DynamoDB`)
//     const tokens = await DynamoDBService.getTokensByStatus("waiting")
//     console.log(`[v0] Retrieved ${tokens.length} waiting tokens from DynamoDB:`, tokens)
//     return tokens
//   }

//   async getCurrentlyServing(): Promise<QueueToken | null> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get currently serving: ${configCheck.error}`)
//       return null
//     }

//     console.log(`[v0] Getting currently serving token from DynamoDB`)
//     const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//     const currentlyServing = servingTokens[0] || null
//     console.log(`[v0] Currently serving from DynamoDB:`, currentlyServing)
//     return currentlyServing
//   }

//   async updateTokenStatus(tokenId: string, status: QueueToken["status"]): Promise<boolean> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot update token status: ${configCheck.error}`)
//       return false
//     }

//     const token = await DynamoDBService.getTokenById(tokenId)
//     if (!token) return false

//     if (status === "serving") {
//       const servingTokens = await DynamoDBService.getTokensByStatus("serving")
//       for (const servingToken of servingTokens) {
//         await DynamoDBService.updateTokenStatus(
//           servingToken.tokenNumber.toString(),
//           servingToken.timestamp.getTime(),
//           "served",
//         )
//         notificationService.notifyTokenCompleted(servingToken)
//       }
//     }

//     const success = await DynamoDBService.updateTokenStatus(
//       token.tokenNumber.toString(),
//       token.timestamp.getTime(),
//       status,
//     )

//     if (success) {
//       const updatedToken = { ...token, status }
//       this.handleStatusChangeNotifications(updatedToken, status)
//       this.notify()
//     }

//     return success
//   }

//   async cancelToken(tokenId: string): Promise<boolean> {
//     return await this.updateTokenStatus(tokenId, "cancelled")
//   }

//   async getTokenById(tokenId: string): Promise<QueueToken | null> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get token by ID: ${configCheck.error}`)
//       return null
//     }

//     return await DynamoDBService.getTokenById(tokenId)
//   }

//   async getTokenByNumber(tokenNumber: number): Promise<QueueToken | null> {
//     const tokens = await this.getTokens()
//     return tokens.find((token) => token.tokenNumber === tokenNumber) || null
//   }

//   async getTokensByUserId(userId: string): Promise<QueueToken[]> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get tokens by user ID: ${configCheck.error}`)
//       return []
//     }

//     return await DynamoDBService.getTokensByUserId(userId)
//   }

//   async getQueuePosition(tokenId: string): Promise<number> {
//     const token = await this.getTokenById(tokenId)
//     if (!token || token.status !== "waiting") return -1

//     const waitingTokens = await this.getWaitingTokens()
//     return waitingTokens.findIndex((t) => t.id === tokenId) + 1
//   }

//   async getStats(): Promise<QueueStats> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot get stats: ${configCheck.error}`)
//       return {
//         totalTokens: 0,
//         currentlyServing: 0,
//         averageWaitTime: 0,
//         tokensServed: 0,
//         tokensWaiting: 0,
//       }
//     }

//     const tokens = await this.getTokens()
//     const totalTokens = tokens.length
//     const currentlyServing = (await this.getCurrentlyServing())?.tokenNumber || 0
//     const tokensServed = tokens.filter((t) => t.status === "served").length
//     const tokensWaiting = tokens.filter((t) => t.status === "waiting").length

//     const servedTokens = tokens.filter((t) => t.status === "served")
//     const averageWaitTime =
//       servedTokens.length > 0
//         ? servedTokens.reduce((sum, token) => {
//             const waitTime = new Date().getTime() - token.timestamp.getTime()
//             return sum + waitTime
//           }, 0) /
//           servedTokens.length /
//           (1000 * 60)
//         : 5

//     return {
//       totalTokens,
//       currentlyServing,
//       averageWaitTime: Math.round(averageWaitTime),
//       tokensServed,
//       tokensWaiting,
//     }
//   }

//   private async handleStatusChangeNotifications(token: QueueToken, status: QueueToken["status"]) {
//     switch (status) {
//       case "serving":
//         notificationService.notifyTokenReady(token)
//         break
//       case "served":
//         notificationService.notifyTokenCompleted(token)
//         break
//       case "skipped":
//         notificationService.notifyTokenSkipped(token)
//         break
//     }

//     // Notify waiting customers about their position
//     const waitingTokens = await this.getWaitingTokens()
//     waitingTokens.forEach((waitingToken, index) => {
//       const position = index + 1
//       if (position <= 3 && waitingToken.phoneNumber) {
//         notificationService.notifyTokenNearServing(waitingToken, position)
//       }
//     })
//   }

//   async clearAllTokens(): Promise<void> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot clear tokens: ${configCheck.error}`)
//       return
//     }

//     await DynamoDBService.clearAllTokens()
//     this.notify()
//   }

//   async simulateIoTUpdate(action: "next" | "skip" | "reset"): Promise<void> {
//     const configCheck = this.checkConfiguration()
//     if (!configCheck.configured) {
//       console.error(`[v0] Cannot simulate IoT update: ${configCheck.error}`)
//       return
//     }

//     const currentlyServing = await this.getCurrentlyServing()

//     switch (action) {
//       case "next":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "served")
//         }
//         const nextWaiting = (await this.getWaitingTokens())[0]
//         if (nextWaiting) {
//           await this.updateTokenStatus(nextWaiting.id, "serving")
//         }
//         break

//       case "skip":
//         if (currentlyServing) {
//           await this.updateTokenStatus(currentlyServing.id, "skipped")
//         }
//         const nextAfterSkip = (await this.getWaitingTokens())[0]
//         if (nextAfterSkip) {
//           await this.updateTokenStatus(nextAfterSkip.id, "serving")
//         }
//         break

//       case "reset":
//         await this.clearAllTokens()
//         break
//     }
//   }
// }

// let queueStoreInstance: QueueStore | null = null

// function getQueueStore(): QueueStore {
//   if (!queueStoreInstance) {
//     queueStoreInstance = new QueueStore()
//   }
//   return queueStoreInstance
// }

// export const queueStore = {
//   subscribe: (listener: () => void) => getQueueStore().subscribe(listener),
//   generateToken: (customerName?: string, phoneNumber?: string, serviceType?: string, userId?: string) =>
//     getQueueStore().generateToken(customerName, phoneNumber, serviceType, userId),
//   getTokens: () => getQueueStore().getTokens(),
//   getWaitingTokens: () => getQueueStore().getWaitingTokens(),
//   getCurrentlyServing: () => getQueueStore().getCurrentlyServing(),
//   updateTokenStatus: (tokenId: string, status: QueueToken["status"]) =>
//     getQueueStore().updateTokenStatus(tokenId, status),
//   cancelToken: (tokenId: string) => getQueueStore().cancelToken(tokenId),
//   getTokenById: (tokenId: string) => getQueueStore().getTokenById(tokenId),
//   getTokenByNumber: (tokenNumber: number) => getQueueStore().getTokenByNumber(tokenNumber),
//   getTokensByUserId: (userId: string) => getQueueStore().getTokensByUserId(userId),
//   getQueuePosition: (tokenId: string) => getQueueStore().getQueuePosition(tokenId),
//   getStats: () => getQueueStore().getStats(),
//   clearAllTokens: () => getQueueStore().clearAllTokens(),
//   simulateIoTUpdate: (action: "next" | "skip" | "reset") => getQueueStore().simulateIoTUpdate(action),
// }

// export function isAWSConfigured(): boolean {
//   const config = validateAWSConfig()
//   return config.canUseDynamoDB
// }

// export function getAWSConfigStatus() {
//   return validateAWSConfig()
// }