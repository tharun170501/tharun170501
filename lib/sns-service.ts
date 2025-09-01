import { SNSClient, PublishCommand } from "@aws-sdk/client-sns"
import { awsConfig, validateAWSConfig } from "./aws-config"

export class SNSService {
  private static client: SNSClient | null = null
  private static isConfigured = false

  static initialize() {
    const config = validateAWSConfig()

    if (config.canUseSNS) {
      this.client = new SNSClient({
        region: awsConfig.region,
        credentials: {
          accessKeyId: awsConfig.accessKeyId!,
          secretAccessKey: awsConfig.secretAccessKey!,
        },
      })
      this.isConfigured = true
      console.log("Queue SNS Service initialized successfully")
    } else {
      console.log("Queue SNS Service not configured - missing:", config.missingVars)
      this.isConfigured = false
    }
  }

  static async sendSMS(phoneNumber: string, message: string): Promise<boolean> {
    if (!this.isConfigured || !this.client) {
      console.log("Queue SNS not configured, using simulator mode")
      return this.simulateSMS(phoneNumber, message)
    }

    try {
      console.log(`Queue Sending real SMS to ${phoneNumber}`)

      const command = new PublishCommand({
        PhoneNumber: phoneNumber,
        Message: message,
        MessageAttributes: {
          "AWS.SNS.SMS.SMSType": {
            DataType: "String",
            StringValue: "Transactional",
          },
        },
      })

      const response = await this.client.send(command)
      console.log(`Queue SMS sent successfully. MessageId: ${response.MessageId}`)
      return true
    } catch (error) {
      console.error("Queue Error sending SMS via SNS:", error)
      return false
    }
  }

  static async sendSMSToTopic(message: string): Promise<boolean> {
    if (!this.isConfigured || !this.client || !awsConfig.sns.topicArn) {
      console.log("Queue SNS topic not configured")
      return false
    }

    try {
      const command = new PublishCommand({
        TopicArn: awsConfig.sns.topicArn,
        Message: message,
      })

      const response = await this.client.send(command)
      console.log(`Queue Message sent to topic. MessageId: ${response.MessageId}`)
      return true
    } catch (error) {
      console.error("Queue Error sending message to SNS topic:", error)
      return false
    }
  }

  private static async simulateSMS(phoneNumber: string, message: string): Promise<boolean> {
    console.log(`Queue SMS Simulator - To: ${phoneNumber}, Message: ${message}`)
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000))
    // 95% success rate for simulation
    return Math.random() > 0.05
  }

  static getStatus() {
    return {
      isConfigured: this.isConfigured,
      hasClient: !!this.client,
      topicArn: awsConfig.sns.topicArn,
      region: awsConfig.region,
    }
  }
}

// Initialize on import
SNSService.initialize()