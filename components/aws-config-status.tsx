"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { useEffect, useState } from "react"

interface ConfigStatus {
  isValid: boolean
  missingVars: string[]
  canUseDynamoDB: boolean
  canUseSNS: boolean
}

export function AWSConfigStatus() {
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null)

  useEffect(() => {
    // Check AWS configuration status
    fetch("/api/aws-config-status")
      .then((res) => res.json())
      .then(setConfigStatus)
      .catch(console.error)
  }, [])

  if (!configStatus) return null

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {configStatus.canUseDynamoDB ? (
            <CheckCircle className="h-5 w-5 text-green-500" />
          ) : (
            <XCircle className="h-5 w-5 text-red-500" />
          )}
          AWS Configuration Status
        </CardTitle>
        <CardDescription>
          {configStatus.canUseDynamoDB
            ? "DynamoDB is properly configured and active"
            : "Using localStorage fallback - configure AWS to enable DynamoDB"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Storage Backend:</h4>
            <Badge variant={configStatus.canUseDynamoDB ? "default" : "secondary"}>
              {configStatus.canUseDynamoDB ? "DynamoDB" : "localStorage (fallback)"}
            </Badge>
          </div>

          {configStatus.missingVars.length > 0 && (
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Missing Environment Variables:
              </h4>
              <div className="flex flex-wrap gap-2">
                {configStatus.missingVars.map((varName) => (
                  <Badge key={varName} variant="outline" className="text-amber-600">
                    {varName}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="text-sm text-muted-foreground">
            <p>
              <strong>To enable DynamoDB:</strong>
            </p>
            <ol className="list-decimal list-inside mt-1 space-y-1">
              <li>Go to Vercel Project Settings → Environment Variables</li>
              <li>Add: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION</li>
              <li>Add: AWS_DYNAMODB_TABLE_NAME (or use default "QueueEntries")</li>
              <li>Redeploy your application</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
