// "use client"

// import { useState, useEffect } from "react"
// import { useRouter } from "next/navigation"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { Alert, AlertDescription } from "@/components/ui/alert"
// import { queueStore } from "@/lib/queue-store"
// import { useAuth } from "@/contexts/auth-context"
// import type { QueueToken, QueueStats } from "@/lib/types"
// import { AdminQueueControls } from "@/components/admin-queue-controls"
// import { AdminTokenManager } from "@/components/admin-token-manager"
// import { AdminAnalytics } from "@/components/admin-analytics"
// import { IoTDeviceSimulator } from "@/components/iot-device-simulator"
// import { NotificationManager } from "@/components/notification-manager"
// import {
//   Shield,
//   Users,
//   Clock,
//   TrendingUp,
//   Hash,
//   Activity,
//   Settings,
//   BarChart3,
//   Bell,
//   AlertCircle,
//   LogOut,
// } from "lucide-react"

// export default function AdminDashboard() {
//   const [stats, setStats] = useState<QueueStats>({
//     totalTokens: 0,
//     currentlyServing: 0,
//     averageWaitTime: 0,
//     tokensServed: 0,
//     tokensWaiting: 0,
//   })
//   const [currentlyServing, setCurrentlyServing] = useState<QueueToken | null>(null)
//   const [allTokens, setAllTokens] = useState<QueueToken[]>([])
//   const [waitingTokens, setWaitingTokens] = useState<QueueToken[]>([])
//   const [isLoading, setIsLoading] = useState(true)
//   const [error, setError] = useState<string | null>(null)

//   const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth()
//   const router = useRouter()

//   useEffect(() => {
//     if (!authLoading && (!isAuthenticated || user?.role !== "admin")) {
//       router.push("/auth")
//     }
//   }, [isAuthenticated, user, authLoading, router])

//   useEffect(() => {
//     const updateData = async () => {
//       try {
//         setIsLoading(true)
//         setError(null)

//         const [statsData, servingData, allTokensData, waitingData] = await Promise.all([
//           queueStore.getStats(),
//           queueStore.getCurrentlyServing(),
//           queueStore.getTokens(),
//           queueStore.getWaitingTokens(),
//         ])

//         setStats(statsData)
//         setCurrentlyServing(servingData)
//         setAllTokens(allTokensData)
//         setWaitingTokens(waitingData)
//       } catch (err) {
//         console.error("Failed to load admin data:", err)
//         setError("Failed to load queue data. Please try again.")
//       } finally {
//         setIsLoading(false)
//       }
//     }

//     if (isAuthenticated && user?.role === "admin") {
//       updateData()
//       const unsubscribe = queueStore.subscribe(updateData)
//       return unsubscribe
//     }
//   }, [isAuthenticated, user])

//   const handleSignOut = async () => {
//     try {
//       await signOut()
//       router.push("/")
//     } catch (error) {
//       console.error("Sign out error:", error)
//     }
//   }

//   if (authLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading...</p>
//         </div>
//       </div>
//     )
//   }

//   if (!isAuthenticated || user?.role !== "admin") {
//     return null
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
//       <div className="container mx-auto px-4 py-8">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-8">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
//               <Shield className="h-8 w-8 text-blue-600" />
//               Admin Dashboard
//             </h1>
//             <p className="text-gray-600 dark:text-gray-300 mt-1">Queue management and analytics control center</p>
//             <p className="text-sm text-gray-500 mt-1">
//               Welcome, {user?.username} ({user?.email})
//             </p>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button variant="outline" onClick={() => (window.location.href = "/")}>
//               Back to Public View
//             </Button>
//             <Button variant="outline" onClick={handleSignOut}>
//               <LogOut className="h-4 w-4 mr-2" />
//               Sign Out
//             </Button>
//           </div>
//         </div>

//         {error && (
//           <Alert variant="destructive" className="mb-6">
//             <AlertCircle className="h-4 w-4" />
//             <AlertDescription>{error}</AlertDescription>
//           </Alert>
//         )}

//         {isLoading ? (
//           <div className="text-center py-12">
//             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
//             <p className="text-gray-600">Loading admin dashboard...</p>
//           </div>
//         ) : (
//           <>
//             {/* Quick Stats */}
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//               <Card>
//                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                   <CardTitle className="text-sm font-medium">Now Serving</CardTitle>
//                   <Hash className="h-4 w-4 text-muted-foreground" />
//                 </CardHeader>
//                 <CardContent>
//                   <div className="text-2xl font-bold">
//                     {currentlyServing ? `#${currentlyServing.tokenNumber}` : "None"}
//                   </div>
//                   <p className="text-xs text-muted-foreground">
//                     {currentlyServing ? currentlyServing.customerName || "Walk-in Customer" : "No active service"}
//                   </p>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                   <CardTitle className="text-sm font-medium">Queue Length</CardTitle>
//                   <Users className="h-4 w-4 text-muted-foreground" />
//                 </CardHeader>
//                 <CardContent>
//                   <div className="text-2xl font-bold">{stats.tokensWaiting}</div>
//                   <p className="text-xs text-muted-foreground">Customers waiting</p>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                   <CardTitle className="text-sm font-medium">Avg Wait Time</CardTitle>
//                   <Clock className="h-4 w-4 text-muted-foreground" />
//                 </CardHeader>
//                 <CardContent>
//                   <div className="text-2xl font-bold">{stats.averageWaitTime}m</div>
//                   <p className="text-xs text-muted-foreground">Current average</p>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                   <CardTitle className="text-sm font-medium">Served Today</CardTitle>
//                   <TrendingUp className="h-4 w-4 text-muted-foreground" />
//                 </CardHeader>
//                 <CardContent>
//                   <div className="text-2xl font-bold">{stats.tokensServed}</div>
//                   <p className="text-xs text-muted-foreground">Completed services</p>
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Main Admin Interface */}
//             <Tabs defaultValue="controls" className="space-y-6">
//               <TabsList className="grid w-full grid-cols-5">
//                 <TabsTrigger value="controls" className="flex items-center gap-2">
//                   <Activity className="h-4 w-4" />
//                   Queue Controls
//                 </TabsTrigger>
//                 <TabsTrigger value="tokens" className="flex items-center gap-2">
//                   <Hash className="h-4 w-4" />
//                   Token Manager
//                 </TabsTrigger>
//                 <TabsTrigger value="analytics" className="flex items-center gap-2">
//                   <BarChart3 className="h-4 w-4" />
//                   Analytics
//                 </TabsTrigger>
//                 <TabsTrigger value="notifications" className="flex items-center gap-2">
//                   <Bell className="h-4 w-4" />
//                   Notifications
//                 </TabsTrigger>
//                 <TabsTrigger value="iot" className="flex items-center gap-2">
//                   <Settings className="h-4 w-4" />
//                   IoT Simulator
//                 </TabsTrigger>
//               </TabsList>

//               <TabsContent value="controls">
//                 <AdminQueueControls currentlyServing={currentlyServing} waitingTokens={waitingTokens} stats={stats} />
//               </TabsContent>

//               <TabsContent value="tokens">
//                 <AdminTokenManager tokens={allTokens} />
//               </TabsContent>

//               <TabsContent value="analytics">
//                 <AdminAnalytics tokens={allTokens} stats={stats} />
//               </TabsContent>

//               <TabsContent value="notifications">
//                 <NotificationManager />
//               </TabsContent>

//               <TabsContent value="iot">
//                 <IoTDeviceSimulator />
//               </TabsContent>
//             </Tabs>
//           </>
//         )}
//       </div>
//     </div>
//   )
// }
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { queueStore } from "@/lib/queue-store"
import { useAuth } from "@/contexts/auth-context"
import type { QueueToken, QueueStats } from "@/lib/types"
import { AdminQueueControls } from "@/components/admin-queue-controls"
import { AdminTokenManager } from "@/components/admin-token-manager"
import { AdminAnalytics } from "@/components/admin-analytics"
import { IoTDeviceSimulator } from "@/components/iot-device-simulator"
import { NotificationManager } from "@/components/notification-manager"
import { AWSConfigStatus } from "@/components/aws-config-status"
import {
  Shield,
  Users,
  Clock,
  TrendingUp,
  Hash,
  Activity,
  Settings,
  BarChart3,
  Bell,
  AlertCircle,
  LogOut,
} from "lucide-react"

export default function AdminDashboard() {
  const [stats, setStats] = useState<QueueStats>({
    totalTokens: 0,
    currentlyServing: 0,
    averageWaitTime: 0,
    tokensServed: 0,
    tokensWaiting: 0,
  })
  const [currentlyServing, setCurrentlyServing] = useState<QueueToken | null>(null)
  const [allTokens, setAllTokens] = useState<QueueToken[]>([])
  const [waitingTokens, setWaitingTokens] = useState<QueueToken[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== "admin")) {
      router.push("/auth")
    }
  }, [isAuthenticated, user, authLoading, router])

  useEffect(() => {
    const updateData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const [statsData, servingData, allTokensData, waitingData] = await Promise.all([
          queueStore.getStats(),
          queueStore.getCurrentlyServing(),
          queueStore.getTokens(),
          queueStore.getWaitingTokens(),
        ])

        setStats(statsData)
        setCurrentlyServing(servingData)
        setAllTokens(allTokensData)
        setWaitingTokens(waitingData)
      } catch (err) {
        console.error("Failed to load admin data:", err)
        setError("Failed to load queue data. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    if (isAuthenticated && user?.role === "admin") {
      updateData()
      const unsubscribe = queueStore.subscribe(updateData)
      return unsubscribe
    }
  }, [isAuthenticated, user])

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push("/")
    } catch (error) {
      console.error("Sign out error:", error)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">Queue management and analytics control center</p>
            <p className="text-sm text-gray-500 mt-1">
              Welcome, {user?.username} ({user?.email})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => (window.location.href = "/")}>
              Back to Public View
            </Button>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* AWS Configuration Status */}
        <AWSConfigStatus />

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading admin dashboard...</p>
          </div>
        ) : (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Now Serving</CardTitle>
                  <Hash className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {currentlyServing ? `#${currentlyServing.tokenNumber}` : "None"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {currentlyServing ? currentlyServing.customerName || "Walk-in Customer" : "No active service"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Queue Length</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.tokensWaiting}</div>
                  <p className="text-xs text-muted-foreground">Customers waiting</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Wait Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageWaitTime}m</div>
                  <p className="text-xs text-muted-foreground">Current average</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Served Today</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.tokensServed}</div>
                  <p className="text-xs text-muted-foreground">Completed services</p>
                </CardContent>
              </Card>
            </div>

            {/* Main Admin Interface */}
            <Tabs defaultValue="controls" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="controls" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Queue Controls
                </TabsTrigger>
                <TabsTrigger value="tokens" className="flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Token Manager
                </TabsTrigger>
                <TabsTrigger value="analytics" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="iot" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  IoT Simulator
                </TabsTrigger>
              </TabsList>

              <TabsContent value="controls">
                <AdminQueueControls currentlyServing={currentlyServing} waitingTokens={waitingTokens} stats={stats} />
              </TabsContent>

              <TabsContent value="tokens">
                <AdminTokenManager tokens={allTokens} />
              </TabsContent>

              <TabsContent value="analytics">
                <AdminAnalytics tokens={allTokens} stats={stats} />
              </TabsContent>

              <TabsContent value="notifications">
                <NotificationManager />
              </TabsContent>

              <TabsContent value="iot">
                <IoTDeviceSimulator />
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  )
}
