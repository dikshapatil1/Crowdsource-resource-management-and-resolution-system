"use client"

import { Download, Filter, Calendar, Users } from "lucide-react"
import { useState, useEffect } from "react"

export default function Reports() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    const loadReports = () => {
      const storedReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
      const totalIssues = storedReports.length
      const resolvedIssues = storedReports.filter((r: any) => r.status === "resolved").length
      const pendingIssues = storedReports.filter((r: any) => r.status === "pending").length

      const generatedReports = [
        {
          id: 1,
          title: "Weekly Summary",
          date: new Date().toLocaleDateString(),
          icon: "📊",
          issues: totalIssues,
          resolved: resolvedIssues,
          pending: pendingIssues,
          trend: "+12%",
          author: "Admin Team",
        },
        {
          id: 2,
          title: "Monthly Report",
          date: new Date().toLocaleDateString(),
          icon: "📈",
          issues: totalIssues,
          resolved: resolvedIssues,
          pending: pendingIssues,
          trend: "+8%",
          author: "Analytics",
        },
        {
          id: 3,
          title: "Quarterly Analysis",
          date: new Date().toLocaleDateString(),
          icon: "📉",
          issues: totalIssues,
          resolved: resolvedIssues,
          pending: pendingIssues,
          trend: "-3%",
          author: "Senior Analyst",
        },
      ]
      setReports(generatedReports)
    }

    loadReports()

    const handleReportSubmitted = () => {
      loadReports()
    }

    window.addEventListener('reportSubmitted', handleReportSubmitted)

    return () => {
      window.removeEventListener('reportSubmitted', handleReportSubmitted)
    }
  }, [])

  const resolutionRate = Math.round(
    (reports.reduce((sum, r) => sum + r.resolved, 0) / reports.reduce((sum, r) => sum + r.issues, 0)) * 100,
  )

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Reports</h1>
        <p className="text-muted-foreground mb-6">Comprehensive civic issue reports and analytics</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card rounded-xl p-6 shadow-md border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Issues</p>
              <p className="text-3xl font-bold text-foreground mt-2">
                {reports.reduce((sum, r) => sum + r.issues, 0).toLocaleString()}
              </p>
            </div>
            <div className="text-4xl">📊</div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-6 shadow-md border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Resolution Rate</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{resolutionRate}%</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-6 shadow-md border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Issues</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {reports.reduce((sum, r) => sum + r.pending, 0)}
              </p>
            </div>
            <div className="text-4xl">⏳</div>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors text-foreground font-medium">
          <Filter className="w-4 h-4" />
          Filter
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors text-foreground font-medium">
          <Calendar className="w-4 h-4" />
          Date Range
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors text-foreground font-medium">
          <Users className="w-4 h-4" />
          By Team
        </button>
      </div>

      {/* Reports Cards */}
      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-card rounded-xl p-6 shadow-md border border-border hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4">
                <div className="text-4xl">{report.icon}</div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{report.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" /> {report.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" /> {report.author}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <span
                  className={`px-3 py-1 text-xs font-medium rounded-full ${report.trend.includes("+") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                >
                  {report.trend}
                </span>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm font-medium">
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="px-4 py-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-700 font-medium">Total Issues</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{report.issues}</p>
              </div>
              <div className="px-4 py-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <p className="text-xs text-green-700 font-medium">Resolved</p>
                <p className="text-3xl font-bold text-green-900 mt-2">{report.resolved}</p>
              </div>
              <div className="px-4 py-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg border border-yellow-200">
                <p className="text-xs text-yellow-700 font-medium">Pending</p>
                <p className="text-3xl font-bold text-yellow-900 mt-2">{report.pending}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
