// import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
// import {
//   DynamoDBDocumentClient,
//   PutCommand,
//   ScanCommand,
//   UpdateCommand,
//   DeleteCommand,
//   QueryCommand,
// } from "@aws-sdk/lib-dynamodb"
// import { awsConfig } from "./aws-config"
// import type { QueueToken } from "./types"

// // Initialize DynamoDB client
// const client = new DynamoDBClient({
//   region: awsConfig.region,
//   credentials: {
//     accessKeyId: awsConfig.accessKeyId!,
//     secretAccessKey: awsConfig.secretAccessKey!,
//   },
// })

// const docClient = DynamoDBDocumentClient.from(client)

// export class DynamoDBService {
//   private static tableName = awsConfig.dynamodb.tableName

//   // Store token in DynamoDB
//   static async storeToken(token: QueueToken, userId?: string): Promise<void> {
//     const item = {
//       tokenNumber: token.tokenNumber.toString(),
//       timestamp: token.timestamp.getTime(),
//       id: token.id,
//       status: token.status,
//       customerName: token.customerName,
//       phoneNumber: token.phoneNumber,
//       serviceType: token.serviceType,
//       estimatedWaitTime: token.estimatedWaitTime,
//       userId: userId, // Link token to authenticated user
//       createdAt: new Date().toISOString(),
//     }

//     const command = new PutCommand({
//       TableName: this.tableName,
//       Item: item,
//     })

//     try {
//       await docClient.send(command)
//     } catch (error) {
//       console.error("Error storing token in DynamoDB:", error)
//       throw new Error("Failed to store token")
//     }
//   }

//   // Get all tokens
//   static async getTokens(): Promise<QueueToken[]> {
//     const command = new ScanCommand({
//       TableName: this.tableName,
//     })

//     try {
//       const response = await docClient.send(command)
//       return (response.Items || []).map(this.mapDynamoItemToToken).sort((a, b) => a.tokenNumber - b.tokenNumber)
//     } catch (error) {
//       console.error("Error getting tokens from DynamoDB:", error)
//       return []
//     }
//   }

//   // Get tokens by status
//   static async getTokensByStatus(status: QueueToken["status"]): Promise<QueueToken[]> {
//     const command = new QueryCommand({
//       TableName: this.tableName,
//       IndexName: "status-timestamp-index",
//       KeyConditionExpression: "#status = :status",
//       ExpressionAttributeNames: {
//         "#status": "status",
//       },
//       ExpressionAttributeValues: {
//         ":status": status,
//       },
//     })

//     try {
//       const response = await docClient.send(command)
//       return (response.Items || []).map(this.mapDynamoItemToToken).sort((a, b) => a.tokenNumber - b.tokenNumber)
//     } catch (error) {
//       console.error("Error getting tokens by status from DynamoDB:", error)
//       return []
//     }
//   }

//   // Get token by ID
//   static async getTokenById(tokenId: string): Promise<QueueToken | null> {
//     const command = new QueryCommand({
//       TableName: this.tableName,
//       IndexName: "id-index",
//       KeyConditionExpression: "id = :id",
//       ExpressionAttributeValues: {
//         ":id": tokenId,
//       },
//     })

//     try {
//       const response = await docClient.send(command)
//       const items = response.Items || []
//       return items.length > 0 ? this.mapDynamoItemToToken(items[0]) : null
//     } catch (error) {
//       console.error("Error getting token by ID from DynamoDB:", error)
//       return null
//     }
//   }

//   // Get tokens by user ID
//   static async getTokensByUserId(userId: string): Promise<QueueToken[]> {
//     const command = new ScanCommand({
//       TableName: this.tableName,
//       FilterExpression: "userId = :userId",
//       ExpressionAttributeValues: {
//         ":userId": userId,
//       },
//     })

//     try {
//       const response = await docClient.send(command)
//       return (response.Items || [])
//         .map(this.mapDynamoItemToToken)
//         .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
//     } catch (error) {
//       console.error("Error getting tokens by user ID from DynamoDB:", error)
//       return []
//     }
//   }

//   // Update token status
//   static async updateTokenStatus(
//     tokenNumber: string,
//     timestamp: number,
//     status: QueueToken["status"],
//   ): Promise<boolean> {
//     const command = new UpdateCommand({
//       TableName: this.tableName,
//       Key: {
//         tokenNumber,
//         timestamp,
//       },
//       UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
//       ExpressionAttributeNames: {
//         "#status": "status",
//       },
//       ExpressionAttributeValues: {
//         ":status": status,
//         ":updatedAt": new Date().toISOString(),
//       },
//     })

//     try {
//       await docClient.send(command)
//       return true
//     } catch (error) {
//       console.error("Error updating token status in DynamoDB:", error)
//       return false
//     }
//   }

//   // Delete token
//   static async deleteToken(tokenNumber: string, timestamp: number): Promise<boolean> {
//     const command = new DeleteCommand({
//       TableName: this.tableName,
//       Key: {
//         tokenNumber,
//         timestamp,
//       },
//     })

//     try {
//       await docClient.send(command)
//       return true
//     } catch (error) {
//       console.error("Error deleting token from DynamoDB:", error)
//       return false
//     }
//   }

//   // Clear all tokens
//   static async clearAllTokens(): Promise<void> {
//     try {
//       const tokens = await this.getTokens()
//       const deletePromises = tokens.map((token) =>
//         this.deleteToken(token.tokenNumber.toString(), token.timestamp.getTime()),
//       )
//       await Promise.all(deletePromises)
//     } catch (error) {
//       console.error("Error clearing all tokens from DynamoDB:", error)
//       throw new Error("Failed to clear tokens")
//     }
//   }

//   // Get current token number counter
//   static async getCurrentTokenNumber(): Promise<number> {
//     const tokens = await this.getTokens()
//     return tokens.length > 0 ? Math.max(...tokens.map((t) => t.tokenNumber)) + 1 : 1
//   }

//   // Helper method to map DynamoDB item to QueueToken
//   private static mapDynamoItemToToken(item: any): QueueToken {
//     return {
//       id: item.id,
//       tokenNumber: Number.parseInt(item.tokenNumber),
//       timestamp: new Date(item.timestamp),
//       status: item.status,
//       customerName: item.customerName,
//       phoneNumber: item.phoneNumber,
//       serviceType: item.serviceType,
//       estimatedWaitTime: item.estimatedWaitTime,
//     }
//   }
// }
import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb"
import { awsConfig, validateAWSConfig } from "./aws-config"
import type { QueueToken } from "./types"

// Initialize DynamoDB client
let client: DynamoDBClient | null = null
let docClient: DynamoDBDocumentClient | null = null
let isConfigured = false

function initializeDynamoDB() {
  const config = validateAWSConfig()
  console.log("Queue DynamoDB initialization attempt:", {
    canUseDynamoDB: config.canUseDynamoDB,
    missingVars: config.missingVars,
    tableName: awsConfig.dynamodb.tableName,
    region: awsConfig.region,
  })

  // if (config.canUseDynamoDB) {
  //   client = new DynamoDBClient({
  //     region: awsConfig.region,
  //     credentials: {
  //       accessKeyId: awsConfig.accessKeyId!,
  //       secretAccessKey: awsConfig.secretAccessKey!,
  //     },
  //   })
  //   docClient = DynamoDBDocumentClient.from(client)
  //   isConfigured = true
  //   console.log("Queue DynamoDB initialized successfully")
  // }
  if (config.canUseDynamoDB) {
    try {
      client = new DynamoDBClient({
        region: awsConfig.region,
        credentials: {
          accessKeyId: awsConfig.accessKeyId!,
          secretAccessKey: awsConfig.secretAccessKey!,
        },
      })
      docClient = DynamoDBDocumentClient.from(client)
      isConfigured = true
      console.log("Queue DynamoDB initialized successfully")
    } catch (error) {
      console.error("Queue Error initializing DynamoDB client:", error)
      isConfigured = false
    }
  } 
  else {
    console.log("Queue DynamoDB not configured - missing:", config.missingVars)
    isConfigured = false
  }
}

// Initialize on import
initializeDynamoDB()

export class DynamoDBService {
  private static tableName = awsConfig.dynamodb.tableName

  private static checkConfiguration(): boolean {
    if (!isConfigured || !docClient) {
      console.log("Queue DynamoDB not configured, operation skipped")
      return false
    }
    return true
  }

  // Store token in DynamoDB
  static async storeToken(token: QueueToken, userId?: string): Promise<void> {
    if (!this.checkConfiguration()) {
      throw new Error("DynamoDB not configured")
    }

    const item = {
      tokenNumber: token.tokenNumber.toString(),
      timestamp: token.timestamp.getTime(),
      id: token.id,
      status: token.status,
      customerName: token.customerName,
      phoneNumber: token.phoneNumber,
      serviceType: token.serviceType,
      estimatedWaitTime: token.estimatedWaitTime,
      userId: userId, // Link token to authenticated user
      createdAt: new Date().toISOString(),
    }

    const command = new PutCommand({
      TableName: this.tableName,
      Item: item,
    })

    try {
      console.log("Queue Storing token in DynamoDB:", token.tokenNumber)
      await docClient!.send(command)
      console.log("Queue Token stored successfully")
    } catch (error) {
      console.error("Queue Error storing token in DynamoDB:", error)
      throw new Error("Failed to store token")
    }
  }

  // Get all tokens
  static async getTokens(): Promise<QueueToken[]> {
    if (!this.checkConfiguration()) {
      return []
    }

    const command = new ScanCommand({
      TableName: this.tableName,
    })

    try {
      console.log("Queue Fetching all tokens from DynamoDB")
      const response = await docClient!.send(command)
      const tokens = (response.Items || []).map(this.mapDynamoItemToToken).sort((a, b) => a.tokenNumber - b.tokenNumber)
      console.log(`Queue Retrieved ${tokens.length} tokens`)
      return tokens
    } catch (error) {
      console.error("Queue Error getting tokens from DynamoDB:", error)
      return []
    }
  }

  // Get tokens by status
  static async getTokensByStatus(status: QueueToken["status"]): Promise<QueueToken[]> {
    if (!this.checkConfiguration()) {
      return []
    }

    const command = new QueryCommand({
      TableName: this.tableName,
      IndexName: "status-timestamp-index",
      KeyConditionExpression: "#status = :status",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":status": status,
      },
    })

    try {
      console.log(`Queue Fetching tokens by status from DynamoDB: ${status}`)
      const response = await docClient!.send(command)
      const tokens = (response.Items || []).map(this.mapDynamoItemToToken).sort((a, b) => a.tokenNumber - b.tokenNumber)
      console.log(`Queue Retrieved ${tokens.length} tokens by status`)
      return tokens
    } catch (error) {
      console.error("Error getting tokens by status from DynamoDB:", error)
      return []
    }
  }

  // Get token by ID
  static async getTokenById(tokenId: string): Promise<QueueToken | null> {
    if (!this.checkConfiguration()) {
      return null
    }

    const command = new QueryCommand({
      TableName: this.tableName,
      IndexName: "id-index",
      KeyConditionExpression: "id = :id",
      ExpressionAttributeValues: {
        ":id": tokenId,
      },
    })

    try {
      console.log(`Queue Fetching token by ID from DynamoDB: ${tokenId}`)
      const response = await docClient!.send(command)
      const items = response.Items || []
      const token = items.length > 0 ? this.mapDynamoItemToToken(items[0]) : null
      console.log(`[Queue Retrieved token by ID: ${token ? token.tokenNumber : "null"}`)
      return token
    } catch (error) {
      console.error("Error getting token by ID from DynamoDB:", error)
      return null
    }
  }

  // Get tokens by user ID
  static async getTokensByUserId(userId: string): Promise<QueueToken[]> {
    if (!this.checkConfiguration()) {
      return []
    }

    const command = new ScanCommand({
      TableName: this.tableName,
      FilterExpression: "userId = :userId",
      ExpressionAttributeValues: {
        ":userId": userId,
      },
    })

    try {
      console.log(`Queue Fetching tokens by user ID from DynamoDB: ${userId}`)
      const response = await docClient!.send(command)
      const tokens = (response.Items || [])
        .map(this.mapDynamoItemToToken)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      console.log(`Queue Retrieved ${tokens.length} tokens by user ID`)
      return tokens
    } catch (error) {
      console.error("Error getting tokens by user ID from DynamoDB:", error)
      return []
    }
  }

  // Update token status
  static async updateTokenStatus(
    tokenNumber: string,
    timestamp: number,
    status: QueueToken["status"],
  ): Promise<boolean> {
    if (!this.checkConfiguration()) {
      return false
    }

    const command = new UpdateCommand({
      TableName: this.tableName,
      Key: {
        tokenNumber,
        timestamp,
      },
      UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":status": status,
        ":updatedAt": new Date().toISOString(),
      },
    })

    try {
      console.log(`Queue Updating token status in DynamoDB: ${tokenNumber}, ${status}`)
      await docClient!.send(command)
      console.log("Queue Token status updated successfully")
      return true
    } catch (error) {
      console.error("Error updating token status in DynamoDB:", error)
      return false
    }
  }

  // Delete token
  static async deleteToken(tokenNumber: string, timestamp: number): Promise<boolean> {
    if (!this.checkConfiguration()) {
      return false
    }

    const command = new DeleteCommand({
      TableName: this.tableName,
      Key: {
        tokenNumber,
        timestamp,
      },
    })

    try {
      console.log(`Queue Deleting token from DynamoDB: ${tokenNumber}`)
      await docClient!.send(command)
      console.log("Queue Token deleted successfully")
      return true
    } catch (error) {
      console.error("Error deleting token from DynamoDB:", error)
      return false
    }
  }

  // Clear all tokens
  static async clearAllTokens(): Promise<void> {
    if (!this.checkConfiguration()) {
      throw new Error("DynamoDB not configured")
    }

    try {
      console.log("Queue Clearing all tokens from DynamoDB")
      const tokens = await this.getTokens()
      const deletePromises = tokens.map((token) =>
        this.deleteToken(token.tokenNumber.toString(), token.timestamp.getTime()),
      )
      await Promise.all(deletePromises)
      console.log("Queue All tokens cleared successfully")
    } catch (error) {
      console.error("Error clearing all tokens from DynamoDB:", error)
      throw new Error("Failed to clear tokens")
    }
  }

  // Get current token number counter
  static async getCurrentTokenNumber(): Promise<number> {
    if (!this.checkConfiguration()) {
      return 1
    }

    const tokens = await this.getTokens()
    return tokens.length > 0 ? Math.max(...tokens.map((t) => t.tokenNumber)) + 1 : 1
  }

  // Helper method to map DynamoDB item to QueueToken
  private static mapDynamoItemToToken(item: any): QueueToken {
    return {
      id: item.id,
      tokenNumber: Number.parseInt(item.tokenNumber),
      timestamp: new Date(item.timestamp),
      status: item.status,
      customerName: item.customerName,
      phoneNumber: item.phoneNumber,
      serviceType: item.serviceType,
      estimatedWaitTime: item.estimatedWaitTime,
    }
  }

  static getConfigurationStatus() {
    return {
      isConfigured,
      tableName: this.tableName,
      region: awsConfig.region,
      hasCredentials: !!(awsConfig.accessKeyId && awsConfig.secretAccessKey),
    }
  }
}
