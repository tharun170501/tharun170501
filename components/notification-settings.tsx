"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { NotificationSettings } from "@/lib/notification-service"
import { Bell, MessageSquare, Mail, Settings } from "lucide-react"

interface NotificationSettingsProps {
  onSettingsChange?: (settings: NotificationSettings) => void
}

export function NotificationSettingsComponent({ onSettingsChange }: NotificationSettingsProps) {
  const [settings, setSettings] = useState<NotificationSettings>({
    smsEnabled: true,
    emailEnabled: false,
    pushEnabled: true,
    notifyWhenNear: 3,
    notifyOnServing: true,
    notifyOnComplete: true,
    notifyOnSkip: true,
  })

  const [pushPermission, setPushPermission] = useState<NotificationPermission>("default")

  useEffect(() => {
    // Load settings from localStorage
    const stored = localStorage.getItem("notificationSettings")
    if (stored) {
      setSettings(JSON.parse(stored))
    }

    // Check push notification permission
    if ("Notification" in window) {
      setPushPermission(Notification.permission)
    }
  }, [])

  const saveSettings = (newSettings: NotificationSettings) => {
    setSettings(newSettings)
    localStorage.setItem("notificationSettings", JSON.stringify(newSettings))
    onSettingsChange?.(newSettings)
  }

  const handleToggle = (key: keyof NotificationSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value }
    saveSettings(newSettings)
  }

  const handleSliderChange = (value: number[]) => {
    const newSettings = { ...settings, notifyWhenNear: value[0] }
    saveSettings(newSettings)
  }

  const requestPushPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      setPushPermission(permission)

      if (permission === "granted") {
        handleToggle("pushEnabled", true)
      }
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
          <CardDescription>Configure how and when you want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Notification Types */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Notification Methods</h3>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                <div>
                  <Label htmlFor="sms-enabled" className="text-base font-medium">
                    SMS Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive text messages on your phone</p>
                </div>
              </div>
              <Switch
                id="sms-enabled"
                checked={settings.smsEnabled}
                onCheckedChange={(checked) => handleToggle("smsEnabled", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-green-600" />
                <div>
                  <Label htmlFor="email-enabled" className="text-base font-medium">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                </div>
              </div>
              <Switch
                id="email-enabled"
                checked={settings.emailEnabled}
                onCheckedChange={(checked) => handleToggle("emailEnabled", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="h-5 w-5 text-purple-600" />
                <div>
                  <Label htmlFor="push-enabled" className="text-base font-medium">
                    Push Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive browser notifications</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {pushPermission !== "granted" && (
                  <Button variant="outline" size="sm" onClick={requestPushPermission}>
                    Enable
                  </Button>
                )}
                <Switch
                  id="push-enabled"
                  checked={settings.pushEnabled && pushPermission === "granted"}
                  onCheckedChange={(checked) => handleToggle("pushEnabled", checked)}
                  disabled={pushPermission !== "granted"}
                />
              </div>
            </div>
          </div>

          {/* Notification Timing */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Notification Timing</h3>

            <div className="space-y-3">
              <Label className="text-base font-medium">
                Notify when {settings.notifyWhenNear} position{settings.notifyWhenNear !== 1 ? "s" : ""} away
              </Label>
              <Slider
                value={[settings.notifyWhenNear]}
                onValueChange={handleSliderChange}
                max={10}
                min={1}
                step={1}
                className="w-full"
              />
              <p className="text-sm text-muted-foreground">
                You'll be notified when you're {settings.notifyWhenNear} position
                {settings.notifyWhenNear !== 1 ? "s" : ""} away from being served
              </p>
            </div>
          </div>

          {/* Event Notifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Event Notifications</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="notify-serving" className="text-base font-medium">
                  When it's your turn
                </Label>
                <Switch
                  id="notify-serving"
                  checked={settings.notifyOnServing}
                  onCheckedChange={(checked) => handleToggle("notifyOnServing", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="notify-complete" className="text-base font-medium">
                  When service is completed
                </Label>
                <Switch
                  id="notify-complete"
                  checked={settings.notifyOnComplete}
                  onCheckedChange={(checked) => handleToggle("notifyOnComplete", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="notify-skip" className="text-base font-medium">
                  If your token is skipped
                </Label>
                <Switch
                  id="notify-skip"
                  checked={settings.notifyOnSkip}
                  onCheckedChange={(checked) => handleToggle("notifyOnSkip", checked)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Permission Alerts */}
      {pushPermission === "denied" && (
        <Alert className="border-red-200 bg-red-50">
          <Bell className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">
            Push notifications are blocked. Please enable them in your browser settings to receive real-time updates.
          </AlertDescription>
        </Alert>
      )}

      {pushPermission === "default" && (
        <Alert className="border-blue-200 bg-blue-50">
          <Bell className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-700">
            Click "Enable" next to Push Notifications to receive real-time browser alerts about your queue status.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
