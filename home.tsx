"use client"

import { useState, useEffect } from "react"
import { Users, AlertCircle, MapPin, TrendingUp, Zap, CheckCircle, Clock, Trash2 } from "lucide-react"
import { ReportIssueForm } from "@/components/ui/report-issue-form"

interface HomeProps {
  setCurrentPage: (page: string) => void
  currentUser?: { email: string; name: string; role: string } | null
}

export default function Home({ setCurrentPage, currentUser }: HomeProps) {
  const [reports, setReports] = useState<any[]>([])

  const loadReports = () => {
    const storedReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
    setReports(storedReports)
  }

  const deleteReport = (reportId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this report? This will automatically mark it as resolved.")
    if (!confirmed) return

    const updatedReports = reports.map(report =>
      report.id === reportId
        ? { ...report, status: "successful" }
        : report
    )
    localStorage.setItem("civicReports", JSON.stringify(updatedReports))
    setReports(updatedReports)
    alert("Report deleted and marked as resolved.")
  }

  useEffect(() => {
    loadReports()

    // Listen for report submissions
    const handleReportSubmitted = () => {
      loadReports()
    }

    window.addEventListener('reportSubmitted', handleReportSubmitted)

    return () => {
      window.removeEventListener('reportSubmitted', handleReportSubmitted)
    }
  }, [])

  const totalIssues = reports.length
  const resolvedIssues = reports.filter(r => r.status === "successful").length
  const pendingIssues = reports.filter(r => r.status === "pending").length
  const activeUsers = new Set(reports.map(r => r.submittedBy || r.email)).size

  const stats = [
    { label: "Total Issues", value: totalIssues.toString(), icon: AlertCircle, color: "#2A7A32" },
    { label: "Active Users", value: activeUsers.toString(), icon: Users, color: "#2D99FF" },
    { label: "Resolved", value: resolvedIssues.toString(), icon: TrendingUp, color: "#10b981" },
    { label: "Pending", value: pendingIssues.toString(), icon: Clock, color: "#f59e0b" },
  ]

  const featuredIssues = [
    {
      id: 1,
      title: "Main Street Pothole",
      location: "Downtown",
      severity: "High",
      image: "/street-pothole.png",
      views: 1240,
      resolved: false,
    },
    {
      id: 2,
      title: "Park Lighting System",
      location: "Central Park",
      severity: "Medium",
      image: "/street-light-at-night.jpg",
      views: 856,
      resolved: true,
    },
    {
      id: 3,
      title: "Water Infrastructure",
      location: "Riverside",
      severity: "High",
      image: "/water-leak-pipe.jpg",
      views: 2134,
      resolved: false,
    },
  ]

  const recentActivities = [
    { user: "John Doe", action: "Reported a new issue", time: "5 min ago", avatar: "👨" },
    { user: "Jane Smith", action: "Resolved downtown lighting", time: "12 min ago", avatar: "👩" },
    { user: "Mike Johnson", action: "Added photos to pothole report", time: "23 min ago", avatar: "👨" },
    { user: "Sarah Wilson", action: "Commented on water leak", time: "1 hour ago", avatar: "👩" },
  ]

  return (
    <div className="p-8 max-w-7xl">
      {/* Hero Section */}
      <div className="mb-8 bg-gradient-to-r from-[#2A7A32] to-[#2D99FF] rounded-2xl overflow-hidden shadow-lg">
        <div className="relative p-8 md:p-12 flex items-center justify-between">
          <div className="z-10 max-w-lg">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">JanMitra Civic Dashboard</h1>
            <p className="text-lg text-white/90 mb-6">
              Empowering communities to report and resolve civic issues collaboratively
            </p>
            <div className="flex gap-3">
            {currentUser ? (
              <ReportIssueForm
                trigger={
                  <button className="px-6 py-2 bg-white text-green-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                    Report Issue
                  </button>
                }
                currentUser={currentUser}
              />
            ) : (
              <button
                onClick={() => alert("Please login to report an issue")}
                className="px-6 py-2 bg-white/50 text-green-700 rounded-lg font-semibold cursor-not-allowed"
              >
                Report Issue
              </button>
            )}
              <button
                onClick={() => alert("Learn more about JanMitra Civic Dashboard - a platform for community-driven civic issue reporting and resolution.")}
                className="px-6 py-2 bg-white/20 text-white border border-white/40 rounded-lg font-semibold hover:bg-white/30 transition-colors"
              >
                Learn More
              </button>
            </div>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 md:opacity-20">
            <img src="/civic-community.jpg" alt="community" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className="bg-card rounded-xl p-6 shadow-md border border-border hover:shadow-lg hover:border-primary/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">{stat.label}</h3>
                <div className="p-2 rounded-lg" style={{ backgroundColor: stat.color + "20" }}>
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-2">+12% from last month</p>
            </div>
          )
        })}
      </div>



      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Issues */}
        <div className="lg:col-span-2 bg-card rounded-xl p-6 shadow-md border border-border">
          <h2 className="text-lg font-bold text-foreground mb-4">Recent Issues</h2>
          <div className="space-y-3">
            {reports.length === 0 ? (
              <p className="text-muted-foreground">No issues reported yet.</p>
            ) : (
              reports.slice(0, 5).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{report.title}</h4>
                      <p className="text-sm text-muted-foreground">{report.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      report.status === 'successful' ? 'bg-green-100 text-green-700' :
                      report.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {report.status}
                    </span>
                    <button
                      onClick={() => deleteReport(report.id)}
                      className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                      title="Delete report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-xl p-6 shadow-md border border-border">
          <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {currentUser ? (
              <ReportIssueForm
                trigger={
                  <button className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Report New Issue
                  </button>
                }
                currentUser={currentUser}
              />
            ) : (
              <button
                onClick={() => alert("Please login to report an issue")}
                className="w-full px-4 py-3 bg-primary/50 text-primary-foreground rounded-lg font-medium flex items-center gap-2 cursor-not-allowed"
              >
                <Zap className="w-4 h-4" /> Report New Issue
              </button>
            )}
            <button
              onClick={() => setCurrentPage("map")}
              className="w-full px-4 py-3 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium"
            >
              View Map
            </button>
            <button
              onClick={() => setCurrentPage("analytics")}
              className="w-full px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
            >
              View Statistics
            </button>
            <button
              onClick={() => alert("Download Report feature coming soon!")}
              className="w-full px-4 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
            >
              Download Report
            </button>
          </div>
        </div>
      </div>


    </div>
  )
}
