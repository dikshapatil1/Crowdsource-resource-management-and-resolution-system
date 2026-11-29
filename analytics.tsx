"use client"

import { Users, Clock, Target, Zap } from "lucide-react"
import { useState, useEffect } from "react"

export default function Analytics() {
  const [storedReports, setStoredReports] = useState<any[]>([])

  const [chartData, setChartData] = useState<any[]>([])
  const [maxIssues, setMaxIssues] = useState(0)

  const loadReports = () => {
    const reports = JSON.parse(localStorage.getItem("civicReports") || "[]")
    setStoredReports(reports)

    // Generate chart data for the last 6 months
    const now = new Date()
    const chartData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthReports = reports.filter((r: any) => {
        const reportDate = new Date(r.timestamp)
        return reportDate.getMonth() === date.getMonth() && reportDate.getFullYear() === date.getFullYear()
      })
      const resolved = monthReports.filter((r: any) => r.status === "successful").length
      chartData.push({
        month: date.toLocaleString('default', { month: 'short' }),
        issues: monthReports.length,
        resolved: resolved
      })
    }
    setChartData(chartData)
    setMaxIssues(Math.max(...chartData.map(d => d.issues), 1))
  }

  useEffect(() => {
    loadReports()

    const handleReportSubmitted = () => {
      loadReports()
    }

    window.addEventListener('reportSubmitted', handleReportSubmitted)

    return () => {
      window.removeEventListener('reportSubmitted', handleReportSubmitted)
    }
  }, [])

  const totalIssues = storedReports.length
  const resolvedIssues = storedReports.filter(r => r.status === "successful").length
  const resolutionRate = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0

  const metricsCards = [
    { label: "Resolution Rate", value: `${resolutionRate}%`, icon: Target, color: "from-green-500 to-green-600" },
    { label: "Avg Response Time", value: "4.2h", icon: Clock, color: "from-blue-500 to-blue-600" },
    { label: "Active Users", value: new Set(storedReports.map(r => r.userName || "Anonymous")).size.toString(), icon: Users, color: "from-purple-500 to-purple-600" },
    { label: "Issues This Month", value: totalIssues.toString(), icon: Zap, color: "from-orange-500 to-orange-600" },
  ]

  const categoryCounts = storedReports.reduce((acc: any, report: any) => {
    const category = report.category || "other"
    acc[category] = (acc[category] || 0) + 1
    return acc
  }, {})

  const totalCategoryCount = Object.values(categoryCounts).reduce((sum: number, count: any) => sum + count, 0) as number

  const topCategories = [
    { name: "Potholes", count: categoryCounts.pothole || 0, percentage: totalCategoryCount > 0 ? Math.round((categoryCounts.pothole || 0) / totalCategoryCount * 100) : 0 },
    { name: "Street Lights", count: categoryCounts.lighting || 0, percentage: totalCategoryCount > 0 ? Math.round((categoryCounts.lighting || 0) / totalCategoryCount * 100) : 0 },
    { name: "Water Issues", count: categoryCounts.water || 0, percentage: totalCategoryCount > 0 ? Math.round((categoryCounts.water || 0) / totalCategoryCount * 100) : 0 },
    { name: "Traffic Signs", count: categoryCounts.traffic || 0, percentage: totalCategoryCount > 0 ? Math.round((categoryCounts.traffic || 0) / totalCategoryCount * 100) : 0 },
    { name: "Others", count: categoryCounts.other || 0, percentage: totalCategoryCount > 0 ? Math.round((categoryCounts.other || 0) / totalCategoryCount * 100) : 0 },
  ]

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
        <p className="text-muted-foreground">Detailed analytics and performance metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {metricsCards.map((metric, index) => {
          const Icon = metric.icon
          return (
            <div key={index} className={`bg-gradient-to-br ${metric.color} rounded-xl p-6 shadow-lg text-white`}>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium opacity-90">{metric.label}</p>
                <Icon className="w-6 h-6 opacity-70" />
              </div>
              <p className="text-3xl font-bold">{metric.value}</p>
              <p className="text-xs opacity-75 mt-2">+5% from last month</p>
            </div>
          )
        })}
      </div>

      {/* Main Chart */}
      <div className="bg-card rounded-xl p-8 shadow-md border border-border mb-8">
        <h2 className="text-lg font-bold text-foreground mb-6">Issues vs Resolved Trend</h2>
        <div className="flex items-end justify-around gap-4 h-64 mb-6">
          {chartData.map((data, index) => (
            <div key={index} className="flex flex-col items-center gap-3 flex-1">
              <div className="relative w-full h-48 flex items-end justify-center gap-2">
                <div
                  className="w-5 bg-gradient-to-t from-primary to-primary/60 rounded-t-lg transition-all hover:opacity-80 shadow-sm"
                  style={{ height: `${(data.issues / maxIssues) * 100}%` }}
                  title={`${data.issues} issues`}
                ></div>
                <div
                  className="w-5 bg-gradient-to-t from-secondary to-secondary/60 rounded-t-lg transition-all hover:opacity-80 shadow-sm"
                  style={{ height: `${(data.resolved / maxIssues) * 100}%` }}
                  title={`${data.resolved} resolved`}
                ></div>
              </div>
              <p className="text-xs font-medium text-muted-foreground">{data.month}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-6 justify-center text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary rounded"></div>
            <span className="text-foreground">Total Issues</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-secondary rounded"></div>
            <span className="text-foreground">Resolved</span>
          </div>
        </div>
      </div>

      {/* Categories and Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Issue Categories */}
        <div className="bg-card rounded-xl p-8 shadow-md border border-border">
          <h3 className="text-lg font-bold text-foreground mb-6">Top Issue Categories</h3>
          <div className="space-y-4">
            {topCategories.map((category, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-foreground">{category.name}</p>
                  <span className="text-sm text-muted-foreground">{category.count} reports</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all"
                    style={{ width: `${category.percentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{category.percentage}% of total</p>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Stats */}
        <div className="bg-card rounded-xl p-8 shadow-md border border-border">
          <h3 className="text-lg font-bold text-foreground mb-6">Performance Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
              <div>
                <p className="font-medium text-green-900">Best Performing Day</p>
                <p className="text-sm text-green-700 mt-1">Tuesday with 156 resolutions</p>
              </div>
              <div className="text-3xl">📈</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div>
                <p className="font-medium text-blue-900">Average Resolution Time</p>
                <p className="text-sm text-blue-700 mt-1">4.2 hours from report</p>
              </div>
              <div className="text-3xl">⏱️</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg border border-purple-200">
              <div>
                <p className="font-medium text-purple-900">Community Engagement</p>
                <p className="text-sm text-purple-700 mt-1">3,456 active participants</p>
              </div>
              <div className="text-3xl">👥</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg border border-orange-200">
              <div>
                <p className="font-medium text-orange-900">High Priority Issues</p>
                <p className="text-sm text-orange-700 mt-1">42 active urgent cases</p>
              </div>
              <div className="text-3xl">🚨</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
