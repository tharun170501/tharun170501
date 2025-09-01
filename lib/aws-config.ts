// AWS Configuration for Cognito and DynamoDB
export const awsConfig = {
  region: process.env.AWS_REGION || "us-east-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  cognito: {
    userPoolId: process.env.AWS_COGNITO_USER_POOL_ID,
    clientId: process.env.AWS_COGNITO_CLIENT_ID,
    region: process.env.AWS_REGION || "us-east-1",
  },
  dynamodb: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    tableName: process.env.AWS_DYNAMODB_TABLE_NAME || "QueueEntries",
    region: process.env.AWS_REGION || "us-east-1",
  },
  sns: {
    topicArn: process.env.AWS_SNS_TOPIC_ARN,
    region: process.env.AWS_REGION || "us-east-1",
  },
}

// Client-side Cognito configuration
export const cognitoConfig = {
  region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
  userPoolId: process.env.NEXT_PUBLIC_AWS_COGNITO_USER_POOL_ID,
  clientId: process.env.NEXT_PUBLIC_AWS_COGNITO_CLIENT_ID,
}
console.log(awsConfig.dynamodb.tableName)
export const validateAWSConfig = () => {
  const missingVars: string[] = []

  if (!awsConfig.accessKeyId) missingVars.push("AWS_ACCESS_KEY_ID")
  if (!awsConfig.secretAccessKey) missingVars.push("AWS_SECRET_ACCESS_KEY")
  if (!awsConfig.dynamodb.tableName) {
    missingVars.push("AWS_DYNAMODB_TABLE_NAME")
  }
  if (!awsConfig.sns.topicArn) missingVars.push("AWS_SNS_TOPIC_ARN")

//   console.log("Queue AWS Config Status:", {
//     hasAccessKey: !!awsConfig.accessKeyId,
//     hasSecretKey: !!awsConfig.secretAccessKey,
//     tableName: awsConfig.dynamodb.tableName,
//     hasTopicArn: !!awsConfig.sns.topicArn,
//     region: awsConfig.region,
//     missingVars,
//   })

//   return {
//     isValid: missingVars.length === 0,
//     missingVars,
//     canUseDynamoDB: !!(
//       awsConfig.accessKeyId &&
//       awsConfig.secretAccessKey &&
//       awsConfig.dynamodb.tableName
//     ),
//     canUseSNS: !!(awsConfig.accessKeyId && awsConfig.secretAccessKey && awsConfig.sns.topicArn),
//   }
// }
const canUseDynamoDB = !!(awsConfig.accessKeyId && awsConfig.secretAccessKey && awsConfig.dynamodb.tableName)

  console.log("Queue AWS Config Status:", {
    hasAccessKey: !!awsConfig.accessKeyId,
    hasSecretKey: !!awsConfig.secretAccessKey,
    tableName: awsConfig.dynamodb.tableName,
    hasTopicArn: !!awsConfig.sns.topicArn,
    region: awsConfig.region,
    missingVars,
    canUseDynamoDB,
    rawAccessKey: awsConfig.accessKeyId ? `${awsConfig.accessKeyId.substring(0, 4)}...` : "undefined",
    rawSecretKey: awsConfig.secretAccessKey ? `${awsConfig.secretAccessKey.substring(0, 4)}...` : "undefined",
  })

  return {
    isValid: missingVars.length === 0,
    missingVars,
    canUseDynamoDB,
    canUseSNS: !!(awsConfig.accessKeyId && awsConfig.secretAccessKey && awsConfig.sns.topicArn),
  }
}