"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { notificationService } from "@/lib/notification-service"
import type { NotificationLog, NotificationTemplate } from "@/lib/notification-service"
import {
  MessageSquare,
  Mail,
  Bell,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  TestTube,
} from "lucide-react"

export function NotificationManager() {
  const [logs, setLogs] = useState<NotificationLog[]>([])
  const [templates, setTemplates] = useState<NotificationTemplate[]>([])
  const [stats, setStats] = useState({ total: 0, sent: 0, failed: 0, pending: 0, successRate: 0 })
  const [testRecipient, setTestRecipient] = useState("")
  const [testType, setTestType] = useState<"sms" | "email" | "push">("sms")
  const [isTestSending, setIsTestSending] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    refreshData()
  }, [])

  const refreshData = () => {
    setLogs(notificationService.getNotificationLogs())
    setTemplates(notificationService.getTemplates())
    setStats(notificationService.getNotificationStats())
  }

  const handleSendTest = async () => {
    if (!testRecipient.trim()) return

    setIsTestSending(true)
    setTestResult(null)

    try {
      const success = await notificationService.sendTestNotification(testType, testRecipient)
      setTestResult({
        success,
        message: success ? `Test ${testType} sent successfully!` : `Failed to send test ${testType}`,
      })
      refreshData()
    } catch (error) {
      setTestResult({
        success: false,
        message: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      })
    } finally {
      setIsTestSending(false)
    }
  }

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear all notification logs?")) {
      notificationService.clearLogs()
      refreshData()
    }
  }

  const getStatusIcon = (status: NotificationLog["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
    }
  }

  const getTypeIcon = (type: NotificationLog["type"]) => {
    switch (type) {
      case "sms":
        return <MessageSquare className="h-4 w-4 text-blue-600" />
      case "email":
        return <Mail className="h-4 w-4 text-green-600" />
      case "push":
        return <Bell className="h-4 w-4 text-purple-600" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">All notifications</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
            <p className="text-xs text-muted-foreground">Delivered successfully</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <p className="text-xs text-muted-foreground">Delivery failed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successRate}%</div>
            <p className="text-xs text-muted-foreground">Delivery success</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs">Notification Logs</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="test">Test Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notification Logs</CardTitle>
                  <CardDescription>Recent notification delivery history</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={refreshData}>
                    Refresh
                  </Button>
                  <Button variant="outline" onClick={handleClearLogs}>
                    Clear Logs
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {logs.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {logs.map((log) => (
                    <div key={log.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex items-start space-x-3">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(log.type)}
                          {getStatusIcon(log.status)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {log.type.toUpperCase()}
                            </Badge>
                            <span className="text-sm font-medium">{log.recipient}</span>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{log.message}</p>
                          {log.error && <p className="text-xs text-red-600">Error: {log.error}</p>}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">{log.timestamp.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No notifications sent yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notification Templates</CardTitle>
                  <CardDescription>Manage message templates for different events</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {templates.map((template) => (
                  <div key={template.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{template.type.toUpperCase()}</Badge>
                        <h3 className="font-semibold">{template.name}</h3>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {template.subject && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Subject:</Label>
                        <p className="text-sm">{template.subject}</p>
                      </div>
                    )}

                    <div>
                      <Label className="text-xs text-muted-foreground">Message:</Label>
                      <p className="text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">{template.message}</p>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Variables:</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {template.variables.map((variable) => (
                          <Badge key={variable} variant="secondary" className="text-xs">
                            {`{{${variable}}}`}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Test Notifications
              </CardTitle>
              <CardDescription>Send test notifications to verify delivery</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="testType">Notification Type</Label>
                  <Select value={testType} onValueChange={(value: any) => setTestType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="push">Push Notification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="testRecipient">
                    {testType === "sms" ? "Phone Number" : testType === "email" ? "Email Address" : "Browser"}
                  </Label>
                  <Input
                    id="testRecipient"
                    placeholder={
                      testType === "sms"
                        ? "+917286833559"
                        : testType === "email"
                          ? "test@example.com"
                          : "Browser notification"
                    }
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    disabled={testType === "push"}
                  />
                </div>
              </div>

              <Button
                onClick={handleSendTest}
                disabled={isTestSending || (testType !== "push" && !testRecipient.trim())}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {isTestSending ? "Sending..." : `Send Test ${testType.toUpperCase()}`}
              </Button>

              {testResult && (
                <Alert className={testResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                  {testResult.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription className={testResult.success ? "text-green-700" : "text-red-700"}>
                    {testResult.message}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
