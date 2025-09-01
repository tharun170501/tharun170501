"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { queueStore } from "@/lib/queue-store"
import type { QueueToken } from "@/lib/types"
import { Search, Edit, Trash2, Phone, User, Clock } from "lucide-react"

interface AdminTokenManagerProps {
  tokens: QueueToken[]
}

export function AdminTokenManager({ tokens }: AdminTokenManagerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedToken, setSelectedToken] = useState<QueueToken | null>(null)

  const filteredTokens = tokens.filter((token) => {
    const matchesSearch =
      token.tokenNumber.toString().includes(searchTerm) ||
      (token.customerName && token.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (token.phoneNumber && token.phoneNumber.includes(searchTerm))

    const matchesStatus = statusFilter === "all" || token.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleStatusChange = (tokenId: string, newStatus: QueueToken["status"]) => {
    queueStore.updateTokenStatus(tokenId, newStatus)
  }

  const handleDeleteToken = (tokenId: string) => {
    if (confirm("Are you sure you want to delete this token?")) {
      // For now, we'll mark it as cancelled since we don't have a delete method
      queueStore.updateTokenStatus(tokenId, "cancelled")
    }
  }

  const getStatusColor = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "default"
      case "serving":
        return "default"
      case "served":
        return "secondary"
      case "cancelled":
        return "destructive"
      case "skipped":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusText = (status: QueueToken["status"]) => {
    switch (status) {
      case "waiting":
        return "Waiting"
      case "serving":
        return "Serving"
      case "served":
        return "Served"
      case "cancelled":
        return "Cancelled"
      case "skipped":
        return "Skipped"
      default:
        return status
    }
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Token Search & Filter</CardTitle>
          <CardDescription>Find and manage individual tokens</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by token number, name, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="waiting">Waiting</SelectItem>
                <SelectItem value="serving">Serving</SelectItem>
                <SelectItem value="served">Served</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="skipped">Skipped</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Token List */}
      <Card>
        <CardHeader>
          <CardTitle>Token Management</CardTitle>
          <CardDescription>
            {filteredTokens.length} of {tokens.length} tokens shown
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredTokens.length > 0 ? (
            <div className="space-y-3">
              {filteredTokens.map((token) => (
                <div
                  key={token.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">#{token.tokenNumber}</div>
                      <Badge variant={getStatusColor(token.status)} className="text-xs">
                        {getStatusText(token.status)}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{token.customerName || "Walk-in Customer"}</span>
                      </div>

                      {token.phoneNumber && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          <span>{token.phoneNumber}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{token.timestamp.toLocaleString()}</span>
                      </div>

                      <div className="text-sm text-muted-foreground">Service: {token.serviceType || "General"}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select
                      value={token.status}
                      onValueChange={(value) => handleStatusChange(token.id, value as QueueToken["status"])}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="waiting">Waiting</SelectItem>
                        <SelectItem value="serving">Serving</SelectItem>
                        <SelectItem value="served">Served</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="skipped">Skipped</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="outline" size="sm" onClick={() => setSelectedToken(token)}>
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => handleDeleteToken(token.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No tokens found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Token Details Modal */}
      {selectedToken && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Token Details</CardTitle>
              <CardDescription>Token #{selectedToken.tokenNumber}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p>
                  <strong>Customer:</strong> {selectedToken.customerName || "Walk-in"}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedToken.phoneNumber || "Not provided"}
                </p>
                <p>
                  <strong>Service:</strong> {selectedToken.serviceType || "General"}
                </p>
                <p>
                  <strong>Status:</strong> {getStatusText(selectedToken.status)}
                </p>
                <p>
                  <strong>Generated:</strong> {selectedToken.timestamp.toLocaleString()}
                </p>
                {selectedToken.estimatedWaitTime && (
                  <p>
                    <strong>Est. Wait:</strong> {selectedToken.estimatedWaitTime} minutes
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button onClick={() => setSelectedToken(null)} className="flex-1">
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
