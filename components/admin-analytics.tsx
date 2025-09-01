"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { QueueToken, QueueStats } from "@/lib/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Clock, CheckCircle, XCircle, SkipForward } from "lucide-react"

interface AdminAnalyticsProps {
  tokens: QueueToken[]
  stats: QueueStats
}

export function AdminAnalytics({ tokens, stats }: AdminAnalyticsProps) {
  // Calculate hourly distribution
  const hourlyData = Array.from({ length: 24 }, (_, hour) => {
    const count = tokens.filter((token) => {
      const tokenHour = token.timestamp.getHours()
      return tokenHour === hour
    }).length

    return {
      hour: `${hour}:00`,
      tokens: count,
    }
  }).filter((data) => data.tokens > 0)

  // Calculate service type distribution
  const serviceTypeData = tokens.reduce(
    (acc, token) => {
      const service = token.serviceType || "General"
      acc[service] = (acc[service] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const serviceChartData = Object.entries(serviceTypeData).map(([service, count]) => ({
    name: service,
    value: count,
  }))

  // Calculate status distribution
  const statusData = tokens.reduce(
    (acc, token) => {
      acc[token.status] = (acc[token.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const statusChartData = Object.entries(statusData).map(([status, count]) => ({
    name: status,
    value: count,
  }))

  // Colors for charts
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

  // Calculate performance metrics
  const servedTokens = tokens.filter((t) => t.status === "served")
  const cancelledTokens = tokens.filter((t) => t.status === "cancelled")
  const skippedTokens = tokens.filter((t) => t.status === "skipped")

  const completionRate = tokens.length > 0 ? ((servedTokens.length / tokens.length) * 100).toFixed(1) : "0"
  const cancellationRate = tokens.length > 0 ? ((cancelledTokens.length / tokens.length) * 100).toFixed(1) : "0"
  const skipRate = tokens.length > 0 ? ((skippedTokens.length / tokens.length) * 100).toFixed(1) : "0"

  // Calculate average service time
  const avgServiceTime =
    servedTokens.length > 0
      ? Math.round(
          servedTokens.reduce((sum, token) => {
            const serviceTime = new Date().getTime() - token.timestamp.getTime()
            return sum + serviceTime
          }, 0) /
            servedTokens.length /
            (1000 * 60),
        )
      : 0

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground">
              {servedTokens.length} of {tokens.length} served
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Service Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgServiceTime}m</div>
            <p className="text-xs text-muted-foreground">Per customer served</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cancellationRate}%</div>
            <p className="text-xs text-muted-foreground">{cancelledTokens.length} cancelled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Skip Rate</CardTitle>
            <SkipForward className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{skipRate}%</div>
            <p className="text-xs text-muted-foreground">{skippedTokens.length} skipped</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Hourly Token Distribution</CardTitle>
            <CardDescription>Number of tokens generated by hour</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="tokens" fill="#0088FE" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Service Type Distribution</CardTitle>
            <CardDescription>Breakdown by service category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {serviceChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Token Status Overview</CardTitle>
          <CardDescription>Current distribution of all tokens by status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(statusData).map(([status, count]) => (
              <div key={status} className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold">{count}</div>
                <Badge variant="outline" className="mt-2">
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Token Activity</CardTitle>
          <CardDescription>Latest 10 tokens and their current status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tokens
              .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
              .slice(0, 10)
              .map((token) => (
                <div
                  key={token.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold">#{token.tokenNumber}</span>
                    <div>
                      <p className="font-medium">{token.customerName || "Walk-in"}</p>
                      <p className="text-sm text-gray-500">{token.timestamp.toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant={token.status === "served" ? "secondary" : "default"}>
                    {token.status.charAt(0).toUpperCase() + token.status.slice(1)}
                  </Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
