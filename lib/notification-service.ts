// import type { QueueToken } from "./types"

// export interface NotificationTemplate {
//   id: string
//   name: string
//   type: "sms" | "email" | "push"
//   subject?: string
//   message: string
//   variables: string[]
// }

// export interface NotificationLog {
//   id: string
//   tokenId: string
//   type: "sms" | "email" | "push"
//   recipient: string
//   message: string
//   status: "sent" | "failed" | "pending"
//   timestamp: Date
//   error?: string
// }

// export interface NotificationSettings {
//   smsEnabled: boolean
//   emailEnabled: boolean
//   pushEnabled: boolean
//   notifyWhenNear: number // positions away
//   notifyOnServing: boolean
//   notifyOnComplete: boolean
//   notifyOnSkip: boolean
// }

// export class NotificationService {
//   private static instance: NotificationService
//   private logs: NotificationLog[] = []
//   private templates: NotificationTemplate[] = []

//   static getInstance(): NotificationService {
//     if (!NotificationService.instance) {
//       NotificationService.instance = new NotificationService()
//     }
//     return NotificationService.instance
//   }

//   constructor() {
//     this.initializeDefaultTemplates()
//     this.loadLogs()
//   }

//   private initializeDefaultTemplates() {
//     this.templates = [
//       {
//         id: "token-generated",
//         name: "Token Generated",
//         type: "sms",
//         message:
//           "Welcome {{customerName}}! Your token #{{tokenNumber}} has been generated. Estimated wait: {{estimatedWaitTime}} minutes. Service: {{serviceType}}",
//         variables: ["customerName", "tokenNumber", "estimatedWaitTime", "serviceType"],
//       },
//       {
//         id: "token-near",
//         name: "Token Near Serving",
//         type: "sms",
//         message: "Hello {{customerName}}! Your token #{{tokenNumber}} is {{position}} positions away. Please be ready.",
//         variables: ["customerName", "tokenNumber", "position"],
//       },
//       {
//         id: "token-ready",
//         name: "Token Ready",
//         type: "sms",
//         message: "Your token #{{tokenNumber}} is now being served! Please proceed to the service counter.",
//         variables: ["tokenNumber"],
//       },
//       {
//         id: "token-completed",
//         name: "Service Completed",
//         type: "sms",
//         message:
//           "Thank you {{customerName}}! Your service for token #{{tokenNumber}} has been completed. We appreciate your visit!",
//         variables: ["customerName", "tokenNumber"],
//       },
//       {
//         id: "token-skipped",
//         name: "Token Skipped",
//         type: "sms",
//         message: "Your token #{{tokenNumber}} was skipped. Please contact staff if you're still waiting for service.",
//         variables: ["tokenNumber"],
//       },
//       {
//         id: "token-cancelled",
//         name: "Token Cancelled",
//         type: "sms",
//         message: "Your token #{{tokenNumber}} has been cancelled. Thank you for using our queue system.",
//         variables: ["tokenNumber"],
//       },
//       // Email templates
//       {
//         id: "token-generated-email",
//         name: "Token Generated (Email)",
//         type: "email",
//         subject: "Queue Token #{{tokenNumber}} - {{serviceType}}",
//         message: `Dear {{customerName}},

// Your queue token has been successfully generated:

// Token Number: #{{tokenNumber}}
// Service Type: {{serviceType}}
// Estimated Wait Time: {{estimatedWaitTime}} minutes
// Generated At: {{timestamp}}

// You can check your status anytime using our queue management system.

// Thank you for choosing our services!`,
//         variables: ["customerName", "tokenNumber", "serviceType", "estimatedWaitTime", "timestamp"],
//       },
//     ]
//   }

//   private loadLogs() {
//     if (typeof window !== "undefined") {
//       const stored = localStorage.getItem("notificationLogs")
//       if (stored) {
//         this.logs = JSON.parse(stored).map((log: any) => ({
//           ...log,
//           timestamp: new Date(log.timestamp),
//         }))
//       }
//     }
//   }

//   private saveLogs() {
//     if (typeof window !== "undefined") {
//       localStorage.setItem("notificationLogs", JSON.stringify(this.logs))
//     }
//   }

//   private generateLogId(): string {
//     return `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
//   }

//   private replaceVariables(template: string, variables: Record<string, any>): string {
//     let message = template
//     Object.entries(variables).forEach(([key, value]) => {
//       const regex = new RegExp(`{{${key}}}`, "g")
//       message = message.replace(regex, String(value))
//     })
//     return message
//   }

//   async sendSMSNotification(phoneNumber: string, message: string, tokenId?: string): Promise<boolean> {
//     const logId = this.generateLogId()

//     // Create log entry
//     const log: NotificationLog = {
//       id: logId,
//       tokenId: tokenId || "",
//       type: "sms",
//       recipient: phoneNumber,
//       message,
//       status: "pending",
//       timestamp: new Date(),
//     }

//     this.logs.unshift(log)
//     this.saveLogs()

//     try {
//       const validation = this.validatePhoneNumber(phoneNumber)
//       if (!validation.isValid) {
//         log.status = "failed"
//         log.error = validation.error
//         this.saveLogs()
//         console.error(`[SMS] Invalid phone number: ${validation.error}`)
//         return false
//       }

//       console.log(`[SMS Simulator] Sending SMS to ${phoneNumber}: ${message}`)

//       // Simulate network delay
//       await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000))
//       const success = Math.random() > 0.05

//       if (success) {
//         log.status = "sent"
//         console.log(`[SMS Simulator] Message sent successfully to ${phoneNumber}`)
//       } else {
//         log.status = "failed"
//         log.error = "Network timeout - SMS gateway unavailable"
//         console.error(`[SMS Simulator] Failed to send message to ${phoneNumber}`)
//       }

//       this.saveLogs()
//       return success
//     } catch (error) {
//       log.status = "failed"
//       log.error = error instanceof Error ? error.message : "Unknown error"
//       this.saveLogs()
//       console.error(`[SMS] Error sending message:`, error)
//       return false
//     }
//   }

//   async sendEmailNotification(email: string, subject: string, message: string, tokenId?: string): Promise<boolean> {
//     const logId = this.generateLogId()

//     const log: NotificationLog = {
//       id: logId,
//       tokenId: tokenId || "",
//       type: "email",
//       recipient: email,
//       message: `Subject: ${subject}\n\n${message}`,
//       status: "pending",
//       timestamp: new Date(),
//     }

//     this.logs.unshift(log)
//     this.saveLogs()

//     console.log(`[Email Simulator] Sending to ${email}`)
//     console.log(`Subject: ${subject}`)
//     console.log(`Message: ${message}`)

//     try {
//       // Simulate network delay
//       await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))

//       // Simulate 98% success rate for emails
//       const success = Math.random() > 0.02

//       if (success) {
//         log.status = "sent"
//         console.log(`[Email Simulator] Email sent successfully to ${email}`)
//       } else {
//         log.status = "failed"
//         log.error = "SMTP server error - recipient mailbox full"
//         console.error(`[Email Simulator] Failed to send email to ${email}`)
//       }

//       this.saveLogs()
//       return success
//     } catch (error) {
//       log.status = "failed"
//       log.error = error instanceof Error ? error.message : "Unknown error"
//       this.saveLogs()
//       return false
//     }
//   }

//   async sendPushNotification(title: string, message: string, tokenId?: string): Promise<boolean> {
//     const logId = this.generateLogId()

//     const log: NotificationLog = {
//       id: logId,
//       tokenId: tokenId || "",
//       type: "push",
//       recipient: "browser",
//       message: `${title}: ${message}`,
//       status: "pending",
//       timestamp: new Date(),
//     }

//     this.logs.unshift(log)
//     this.saveLogs()

//     try {
//       if (Notification.permission === "granted") {
//         new Notification(title, {
//           body: message,
//           icon: "/favicon.ico",
//           badge: "/favicon.ico",
//           tag: tokenId || "queue-update",
//         })

//         log.status = "sent"
//         console.log(`[Push Notification] Sent: ${title} - ${message}`)
//       } else if (Notification.permission === "default") {
//         const permission = await Notification.requestPermission()
//         if (permission === "granted") {
//           new Notification(title, {
//             body: message,
//             icon: "/favicon.ico",
//             badge: "/favicon.ico",
//             tag: tokenId || "queue-update",
//           })
//           log.status = "sent"
//         } else {
//           log.status = "failed"
//           log.error = "Push notification permission denied"
//         }
//       } else {
//         log.status = "failed"
//         log.error = "Push notifications not supported or denied"
//       }

//       this.saveLogs()
//       return log.status === "sent"
//     } catch (error) {
//       log.status = "failed"
//       log.error = error instanceof Error ? error.message : "Unknown error"
//       this.saveLogs()
//       return false
//     }
//   }

//   async sendTemplatedNotification(
//     templateId: string,
//     recipient: { phone?: string; email?: string },
//     variables: Record<string, any>,
//     tokenId?: string,
//   ): Promise<boolean> {
//     const template = this.templates.find((t) => t.id === templateId)
//     if (!template) {
//       console.error(`Template not found: ${templateId}`)
//       return false
//     }

//     const message = this.replaceVariables(template.message, variables)

//     switch (template.type) {
//       case "sms":
//         if (recipient.phone) {
//           return await this.sendSMSNotification(recipient.phone, message, tokenId)
//         }
//         break
//       case "email":
//         if (recipient.email && template.subject) {
//           const subject = this.replaceVariables(template.subject, variables)
//           return await this.sendEmailNotification(recipient.email, subject, message, tokenId)
//         }
//         break
//       case "push":
//         const title = variables.title || "Queue Update"
//         return await this.sendPushNotification(title, message, tokenId)
//     }

//     return false
//   }

//   async notifyTokenGenerated(token: QueueToken): Promise<void> {
//     const variables = {
//       customerName: token.customerName || "Customer",
//       tokenNumber: token.tokenNumber.toString(),
//       estimatedWaitTime: token.estimatedWaitTime?.toString() || "5",
//       serviceType: token.serviceType || "General",
//       timestamp: token.timestamp.toLocaleString(),
//     }

//     const recipient = {
//       phone: token.phoneNumber,
//       email: undefined, // Add email field to QueueToken if needed
//     }

//     // Send SMS if phone provided
//     if (token.phoneNumber) {
//       await this.sendTemplatedNotification("token-generated", recipient, variables, token.id)
//     }

//     // Send push notification
//     await this.sendTemplatedNotification(
//       "token-generated",
//       {},
//       {
//         ...variables,
//         title: "Token Generated",
//       },
//       token.id,
//     )
//   }

//   async notifyTokenNearServing(token: QueueToken, position: number): Promise<void> {
//     if (!token.phoneNumber && Notification.permission !== "granted") return

//     const variables = {
//       customerName: token.customerName || "Customer",
//       tokenNumber: token.tokenNumber.toString(),
//       position: position.toString(),
//     }

//     const recipient = {
//       phone: token.phoneNumber,
//     }

//     // Send SMS if phone provided
//     if (token.phoneNumber) {
//       await this.sendTemplatedNotification("token-near", recipient, variables, token.id)
//     }

//     // Send push notification
//     await this.sendTemplatedNotification(
//       "token-near",
//       {},
//       {
//         ...variables,
//         title: "Almost Your Turn!",
//       },
//       token.id,
//     )
//   }

//   async notifyTokenReady(token: QueueToken): Promise<void> {
//     const variables = {
//       customerName: token.customerName || "Customer",
//       tokenNumber: token.tokenNumber.toString(),
//     }

//     const recipient = {
//       phone: token.phoneNumber,
//     }

//     // Send SMS if phone provided
//     if (token.phoneNumber) {
//       await this.sendTemplatedNotification("token-ready", recipient, variables, token.id)
//     }

//     // Send push notification
//     await this.sendTemplatedNotification(
//       "token-ready",
//       {},
//       {
//         ...variables,
//         title: "Your Turn!",
//       },
//       token.id,
//     )
//   }

//   async notifyTokenCompleted(token: QueueToken): Promise<void> {
//     const variables = {
//       customerName: token.customerName || "Customer",
//       tokenNumber: token.tokenNumber.toString(),
//     }

//     const recipient = {
//       phone: token.phoneNumber,
//     }

//     if (token.phoneNumber) {
//       await this.sendTemplatedNotification("token-completed", recipient, variables, token.id)
//     }
//   }

//   async notifyTokenSkipped(token: QueueToken): Promise<void> {
//     const variables = {
//       tokenNumber: token.tokenNumber.toString(),
//     }

//     const recipient = {
//       phone: token.phoneNumber,
//     }

//     if (token.phoneNumber) {
//       await this.sendTemplatedNotification("token-skipped", recipient, variables, token.id)
//     }
//   }

//   // Admin methods
//   getNotificationLogs(limit = 50): NotificationLog[] {
//     return this.logs.slice(0, limit)
//   }

//   getNotificationStats() {
//     const total = this.logs.length
//     const sent = this.logs.filter((log) => log.status === "sent").length
//     const failed = this.logs.filter((log) => log.status === "failed").length
//     const pending = this.logs.filter((log) => log.status === "pending").length

//     const successRate = total > 0 ? ((sent / total) * 100).toFixed(1) : "0"

//     return {
//       total,
//       sent,
//       failed,
//       pending,
//       successRate: Number.parseFloat(successRate),
//     }
//   }

//   getTemplates(): NotificationTemplate[] {
//     return [...this.templates]
//   }

//   addTemplate(template: Omit<NotificationTemplate, "id">): string {
//     const id = `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
//     this.templates.push({ ...template, id })
//     return id
//   }

//   updateTemplate(id: string, updates: Partial<NotificationTemplate>): boolean {
//     const index = this.templates.findIndex((t) => t.id === id)
//     if (index === -1) return false

//     this.templates[index] = { ...this.templates[index], ...updates }
//     return true
//   }

//   deleteTemplate(id: string): boolean {
//     const index = this.templates.findIndex((t) => t.id === id)
//     if (index === -1) return false

//     this.templates.splice(index, 1)
//     return true
//   }

//   clearLogs(): void {
//     this.logs = []
//     this.saveLogs()
//   }

//   // Test methods for admin
//   async sendTestNotification(type: "sms" | "email" | "push", recipient: string): Promise<boolean> {
//     const testMessages = {
//       sms: "This is a test SMS notification from the queue management system.",
//       email: "This is a test email notification from the queue management system.",
//       push: "This is a test push notification from the queue management system.",
//     }

//     switch (type) {
//       case "sms":
//         return await this.sendSMSNotification(recipient, testMessages.sms)
//       case "email":
//         return await this.sendEmailNotification(recipient, "Test Notification", testMessages.email)
//       case "push":
//         return await this.sendPushNotification("Test Notification", testMessages.push)
//       default:
//         return false
//     }
//   }

//   async sendBulkSMSNotifications(
//     recipients: Array<{ phoneNumber: string; message: string; tokenId?: string }>,
//   ): Promise<{ sent: number; failed: number; results: boolean[] }> {
//     const results: boolean[] = []
//     let sent = 0
//     let failed = 0

//     for (const recipient of recipients) {
//       const success = await this.sendSMSNotification(recipient.phoneNumber, recipient.message, recipient.tokenId)

//       results.push(success)
//       if (success) {
//         sent++
//       } else {
//         failed++
//       }

//       // Small delay between messages
//       await new Promise((resolve) => setTimeout(resolve, 200))
//     }

//     return { sent, failed, results }
//   }

//   getSNSStatus(): {
//     isConfigured: boolean
//     region?: string
//     topicArn?: string
//     missingConfig: string[]
//   } {
//     return {
//       isConfigured: false,
//       missingConfig: ["AWS services removed - using simulation mode"],
//     }
//   }

//   validatePhoneNumber(phoneNumber: string): { isValid: boolean; formatted: string; error?: string } {
//     // Remove all non-digit characters except +
//     const cleaned = phoneNumber.replace(/[^\d+]/g, "")

//     // Check if it's empty
//     if (!cleaned) {
//       return { isValid: false, formatted: "", error: "Phone number is required" }
//     }

//     // Check if it starts with +
//     if (!cleaned.startsWith("+")) {
//       return { isValid: false, formatted: cleaned, error: "Phone number must start with country code (+)" }
//     }

//     // Check minimum length (country code + number)
//     if (cleaned.length < 10) {
//       return { isValid: false, formatted: cleaned, error: "Phone number is too short" }
//     }

//     // Check maximum length
//     if (cleaned.length > 15) {
//       return { isValid: false, formatted: cleaned, error: "Phone number is too long" }
//     }

//     return { isValid: true, formatted: cleaned }
//   }
// }

// export const notificationService = NotificationService.getInstance()
import type { QueueToken } from "./types"
import { SNSService } from "./sns-service"

export interface NotificationTemplate {
  id: string
  name: string
  type: "sms" | "email" | "push"
  subject?: string
  message: string
  variables: string[]
}

export interface NotificationLog {
  id: string
  tokenId: string
  type: "sms" | "email" | "push"
  recipient: string
  message: string
  status: "sent" | "failed" | "pending"
  timestamp: Date
  error?: string
}

export interface NotificationSettings {
  smsEnabled: boolean
  emailEnabled: boolean
  pushEnabled: boolean
  notifyWhenNear: number // positions away
  notifyOnServing: boolean
  notifyOnComplete: boolean
  notifyOnSkip: boolean
}

export class NotificationService {
  private static instance: NotificationService
  private logs: NotificationLog[] = []
  private templates: NotificationTemplate[] = []

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService()
    }
    return NotificationService.instance
  }

  constructor() {
    this.initializeDefaultTemplates()
    this.loadLogs()
  }

  private initializeDefaultTemplates() {
    this.templates = [
      {
        id: "token-generated",
        name: "Token Generated",
        type: "sms",
        message:
          "Welcome {{customerName}}! Your token #{{tokenNumber}} has been generated. Estimated wait: {{estimatedWaitTime}} minutes. Service: {{serviceType}}",
        variables: ["customerName", "tokenNumber", "estimatedWaitTime", "serviceType"],
      },
      {
        id: "token-near",
        name: "Token Near Serving",
        type: "sms",
        message: "Hello {{customerName}}! Your token #{{tokenNumber}} is {{position}} positions away. Please be ready.",
        variables: ["customerName", "tokenNumber", "position"],
      },
      {
        id: "token-ready",
        name: "Token Ready",
        type: "sms",
        message: "Your token #{{tokenNumber}} is now being served! Please proceed to the service counter.",
        variables: ["tokenNumber"],
      },
      {
        id: "token-completed",
        name: "Service Completed",
        type: "sms",
        message:
          "Thank you {{customerName}}! Your service for token #{{tokenNumber}} has been completed. We appreciate your visit!",
        variables: ["customerName", "tokenNumber"],
      },
      {
        id: "token-skipped",
        name: "Token Skipped",
        type: "sms",
        message: "Your token #{{tokenNumber}} was skipped. Please contact staff if you're still waiting for service.",
        variables: ["tokenNumber"],
      },
      {
        id: "token-cancelled",
        name: "Token Cancelled",
        type: "sms",
        message: "Your token #{{tokenNumber}} has been cancelled. Thank you for using our queue system.",
        variables: ["tokenNumber"],
      },
      // Email templates
      {
        id: "token-generated-email",
        name: "Token Generated (Email)",
        type: "email",
        subject: "Queue Token #{{tokenNumber}} - {{serviceType}}",
        message: `Dear {{customerName}},

Your queue token has been successfully generated:

Token Number: #{{tokenNumber}}
Service Type: {{serviceType}}
Estimated Wait Time: {{estimatedWaitTime}} minutes
Generated At: {{timestamp}}

You can check your status anytime using our queue management system.

Thank you for choosing our services!`,
        variables: ["customerName", "tokenNumber", "serviceType", "estimatedWaitTime", "timestamp"],
      },
    ]
  }

  private loadLogs() {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("notificationLogs")
      if (stored) {
        this.logs = JSON.parse(stored).map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp),
        }))
      }
    }
  }

  private saveLogs() {
    if (typeof window !== "undefined") {
      localStorage.setItem("notificationLogs", JSON.stringify(this.logs))
    }
  }

  private generateLogId(): string {
    return `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private replaceVariables(template: string, variables: Record<string, any>): string {
    let message = template
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, "g")
      message = message.replace(regex, String(value))
    })
    return message
  }

  async sendSMSNotification(phoneNumber: string, message: string, tokenId?: string): Promise<boolean> {
    const logId = this.generateLogId()

    // Create log entry
    const log: NotificationLog = {
      id: logId,
      tokenId: tokenId || "",
      type: "sms",
      recipient: phoneNumber,
      message,
      status: "pending",
      timestamp: new Date(),
    }

    this.logs.unshift(log)
    this.saveLogs()

    try {
      const validation = this.validatePhoneNumber(phoneNumber)
      if (!validation.isValid) {
        log.status = "failed"
        log.error = validation.error
        this.saveLogs()
        console.error(`[v0] Invalid phone number: ${validation.error}`)
        return false
      }

      console.log(`[v0] Sending SMS to ${phoneNumber}: ${message}`)

      const success = await SNSService.sendSMS(validation.formatted, message)

      if (success) {
        log.status = "sent"
        console.log(`[v0] SMS sent successfully to ${phoneNumber}`)
      } else {
        log.status = "failed"
        log.error = "SMS delivery failed"
        console.error(`[v0] Failed to send SMS to ${phoneNumber}`)
      }

      this.saveLogs()
      return success
    } catch (error) {
      log.status = "failed"
      log.error = error instanceof Error ? error.message : "Unknown error"
      this.saveLogs()
      console.error(`[v0] Error sending SMS:`, error)
      return false
    }
  }

  async sendEmailNotification(email: string, subject: string, message: string, tokenId?: string): Promise<boolean> {
    const logId = this.generateLogId()

    const log: NotificationLog = {
      id: logId,
      tokenId: tokenId || "",
      type: "email",
      recipient: email,
      message: `Subject: ${subject}\n\n${message}`,
      status: "pending",
      timestamp: new Date(),
    }

    this.logs.unshift(log)
    this.saveLogs()

    console.log(`[Email Simulator] Sending to ${email}`)
    console.log(`Subject: ${subject}`)
    console.log(`Message: ${message}`)

    try {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))

      // Simulate 98% success rate for emails
      const success = Math.random() > 0.02

      if (success) {
        log.status = "sent"
        console.log(`[Email Simulator] Email sent successfully to ${email}`)
      } else {
        log.status = "failed"
        log.error = "SMTP server error - recipient mailbox full"
        console.error(`[Email Simulator] Failed to send email to ${email}`)
      }

      this.saveLogs()
      return success
    } catch (error) {
      log.status = "failed"
      log.error = error instanceof Error ? error.message : "Unknown error"
      this.saveLogs()
      return false
    }
  }

  async sendPushNotification(title: string, message: string, tokenId?: string): Promise<boolean> {
    const logId = this.generateLogId()

    const log: NotificationLog = {
      id: logId,
      tokenId: tokenId || "",
      type: "push",
      recipient: "browser",
      message: `${title}: ${message}`,
      status: "pending",
      timestamp: new Date(),
    }

    this.logs.unshift(log)
    this.saveLogs()

    try {
      if (Notification.permission === "granted") {
        new Notification(title, {
          body: message,
          icon: "/favicon.ico",
          badge: "/favicon.ico",
          tag: tokenId || "queue-update",
        })

        log.status = "sent"
        console.log(`[Push Notification] Sent: ${title} - ${message}`)
      } else if (Notification.permission === "default") {
        const permission = await Notification.requestPermission()
        if (permission === "granted") {
          new Notification(title, {
            body: message,
            icon: "/favicon.ico",
            badge: "/favicon.ico",
            tag: tokenId || "queue-update",
          })
          log.status = "sent"
        } else {
          log.status = "failed"
          log.error = "Push notification permission denied"
        }
      } else {
        log.status = "failed"
        log.error = "Push notifications not supported or denied"
      }

      this.saveLogs()
      return log.status === "sent"
    } catch (error) {
      log.status = "failed"
      log.error = error instanceof Error ? error.message : "Unknown error"
      this.saveLogs()
      return false
    }
  }

  async sendTemplatedNotification(
    templateId: string,
    recipient: { phone?: string; email?: string },
    variables: Record<string, any>,
    tokenId?: string,
  ): Promise<boolean> {
    const template = this.templates.find((t) => t.id === templateId)
    if (!template) {
      console.error(`Template not found: ${templateId}`)
      return false
    }

    const message = this.replaceVariables(template.message, variables)

    switch (template.type) {
      case "sms":
        if (recipient.phone) {
          return await this.sendSMSNotification(recipient.phone, message, tokenId)
        }
        break
      case "email":
        if (recipient.email && template.subject) {
          const subject = this.replaceVariables(template.subject, variables)
          return await this.sendEmailNotification(recipient.email, subject, message, tokenId)
        }
        break
      case "push":
        const title = variables.title || "Queue Update"
        return await this.sendPushNotification(title, message, tokenId)
    }

    return false
  }

  async notifyTokenGenerated(token: QueueToken): Promise<void> {
    const variables = {
      customerName: token.customerName || "Customer",
      tokenNumber: token.tokenNumber.toString(),
      estimatedWaitTime: token.estimatedWaitTime?.toString() || "5",
      serviceType: token.serviceType || "General",
      timestamp: token.timestamp.toLocaleString(),
    }

    const recipient = {
      phone: token.phoneNumber,
      email: undefined, // Add email field to QueueToken if needed
    }

    // Send SMS if phone provided
    if (token.phoneNumber) {
      await this.sendTemplatedNotification("token-generated", recipient, variables, token.id)
    }

    // Send push notification
    await this.sendTemplatedNotification(
      "token-generated",
      {},
      {
        ...variables,
        title: "Token Generated",
      },
      token.id,
    )
  }

  async notifyTokenNearServing(token: QueueToken, position: number): Promise<void> {
    if (!token.phoneNumber && Notification.permission !== "granted") return

    const variables = {
      customerName: token.customerName || "Customer",
      tokenNumber: token.tokenNumber.toString(),
      position: position.toString(),
    }

    const recipient = {
      phone: token.phoneNumber,
    }

    // Send SMS if phone provided
    if (token.phoneNumber) {
      await this.sendTemplatedNotification("token-near", recipient, variables, token.id)
    }

    // Send push notification
    await this.sendTemplatedNotification(
      "token-near",
      {},
      {
        ...variables,
        title: "Almost Your Turn!",
      },
      token.id,
    )
  }

  async notifyTokenReady(token: QueueToken): Promise<void> {
    const variables = {
      customerName: token.customerName || "Customer",
      tokenNumber: token.tokenNumber.toString(),
    }

    const recipient = {
      phone: token.phoneNumber,
    }

    // Send SMS if phone provided
    if (token.phoneNumber) {
      await this.sendTemplatedNotification("token-ready", recipient, variables, token.id)
    }

    // Send push notification
    await this.sendTemplatedNotification(
      "token-ready",
      {},
      {
        ...variables,
        title: "Your Turn!",
      },
      token.id,
    )
  }

  async notifyTokenCompleted(token: QueueToken): Promise<void> {
    const variables = {
      customerName: token.customerName || "Customer",
      tokenNumber: token.tokenNumber.toString(),
    }

    const recipient = {
      phone: token.phoneNumber,
    }

    if (token.phoneNumber) {
      await this.sendTemplatedNotification("token-completed", recipient, variables, token.id)
    }
  }

  async notifyTokenSkipped(token: QueueToken): Promise<void> {
    const variables = {
      tokenNumber: token.tokenNumber.toString(),
    }

    const recipient = {
      phone: token.phoneNumber,
    }

    if (token.phoneNumber) {
      await this.sendTemplatedNotification("token-skipped", recipient, variables, token.id)
    }
  }

  // Admin methods
  getNotificationLogs(limit = 50): NotificationLog[] {
    return this.logs.slice(0, limit)
  }

  getNotificationStats() {
    const total = this.logs.length
    const sent = this.logs.filter((log) => log.status === "sent").length
    const failed = this.logs.filter((log) => log.status === "failed").length
    const pending = this.logs.filter((log) => log.status === "pending").length

    const successRate = total > 0 ? ((sent / total) * 100).toFixed(1) : "0"

    return {
      total,
      sent,
      failed,
      pending,
      successRate: Number.parseFloat(successRate),
    }
  }

  getTemplates(): NotificationTemplate[] {
    return [...this.templates]
  }

  addTemplate(template: Omit<NotificationTemplate, "id">): string {
    const id = `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    this.templates.push({ ...template, id })
    return id
  }

  updateTemplate(id: string, updates: Partial<NotificationTemplate>): boolean {
    const index = this.templates.findIndex((t) => t.id === id)
    if (index === -1) return false

    this.templates[index] = { ...this.templates[index], ...updates }
    return true
  }

  deleteTemplate(id: string): boolean {
    const index = this.templates.findIndex((t) => t.id === id)
    if (index === -1) return false

    this.templates.splice(index, 1)
    return true
  }

  clearLogs(): void {
    this.logs = []
    this.saveLogs()
  }

  // Test methods for admin
  async sendTestNotification(type: "sms" | "email" | "push", recipient: string): Promise<boolean> {
    const testMessages = {
      sms: "This is a test SMS notification from the queue management system.",
      email: "This is a test email notification from the queue management system.",
      push: "This is a test push notification from the queue management system.",
    }

    switch (type) {
      case "sms":
        return await this.sendSMSNotification(recipient, testMessages.sms)
      case "email":
        return await this.sendEmailNotification(recipient, "Test Notification", testMessages.email)
      case "push":
        return await this.sendPushNotification("Test Notification", testMessages.push)
      default:
        return false
    }
  }

  async sendBulkSMSNotifications(
    recipients: Array<{ phoneNumber: string; message: string; tokenId?: string }>,
  ): Promise<{ sent: number; failed: number; results: boolean[] }> {
    const results: boolean[] = []
    let sent = 0
    let failed = 0

    for (const recipient of recipients) {
      const success = await this.sendSMSNotification(recipient.phoneNumber, recipient.message, recipient.tokenId)

      results.push(success)
      if (success) {
        sent++
      } else {
        failed++
      }

      // Small delay between messages
      await new Promise((resolve) => setTimeout(resolve, 200))
    }

    return { sent, failed, results }
  }

  getSNSStatus(): {
    isConfigured: boolean
    region?: string
    topicArn?: string
    missingConfig: string[]
  } {
    const status = SNSService.getStatus()
    return {
      isConfigured: status.isConfigured,
      region: status.region,
      topicArn: status.topicArn,
      missingConfig: status.isConfigured ? [] : ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SNS_TOPIC_ARN"],
    }
  }

  validatePhoneNumber(phoneNumber: string): { isValid: boolean; formatted: string; error?: string } {
    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, "")

    // Check if it's empty
    if (!cleaned) {
      return { isValid: false, formatted: "", error: "Phone number is required" }
    }

    // Check if it starts with +
    if (!cleaned.startsWith("+91")) {
      return { isValid: false, formatted: cleaned, error: "Phone number must start with country code (+91)" }
    }

    // Check minimum length (country code + number)
    if (cleaned.length < 10) {
      return { isValid: false, formatted: cleaned, error: "Phone number is too short" }
    }

    // Check maximum length
    if (cleaned.length > 15) {
      return { isValid: false, formatted: cleaned, error: "Phone number is too long" }
    }

    return { isValid: true, formatted: cleaned }
  }
}

export const notificationService = NotificationService.getInstance()
