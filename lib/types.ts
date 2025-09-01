export interface QueueToken {
  id: string
  tokenNumber: number
  timestamp: Date
  status: "waiting" | "serving" | "served" | "cancelled" | "skipped"
  customerName?: string
  phoneNumber?: string
  estimatedWaitTime?: number
  serviceType?: string
  userId?: string // Added userId to link tokens to authenticated users
}

export interface QueueStats {
  totalTokens: number
  currentlyServing: number
  averageWaitTime: number
  tokensServed: number
  tokensWaiting: number
}

export interface NotificationSettings {
  smsEnabled: boolean
  notifyWhenNear: number // notify when this many positions away
}
