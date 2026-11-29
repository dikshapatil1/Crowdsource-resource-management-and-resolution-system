"use client"

import { Users, Settings, Shield, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react"
import { useState, useEffect } from "react"

export default function Admin() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    const loadReports = () => {
      const storedReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
      setReports(storedReports)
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

  const uniqueUsers = Array.from(new Set(reports.map(r => r.userName || "Anonymous")))
  const users = uniqueUsers.map((userName, index) => ({
    id: index + 1,
    name: userName,
    email: `${userName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    role: userName === "Anonymous" ? "User" : "User",
    status: "Active",
  }))

  const changeReportStatus = (reportId: string, newStatus: string) => {
    const updatedReports = reports.map(report => {
      if (report.id === reportId) {
        if (newStatus === "successful") {
          // Ask for confirmation before marking as successful
          const confirmed = window.confirm(`Are you sure you want to mark issue "${report.title}" as successfully resolved? This will notify the user and consider the issue resolved.`)
          if (!confirmed) return report

          // Mark as resolved/successful
          alert(`Issue "${report.title}" has been marked as successfully resolved. The user will be notified.`)
          return { ...report, status: "successful" }
        }
        return { ...report, status: newStatus }
      }
      return report
    })
    setReports(updatedReports)
    localStorage.setItem("civicReports", JSON.stringify(updatedReports))
    window.dispatchEvent(new CustomEvent('reportStatusChanged', { detail: { reportId, newStatus } }))
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />
      case "successful":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "successful":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <div className="p-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h1>
      <p className="text-muted-foreground mb-8">Manage reports and system settings</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold text-foreground mt-2">{users.length}</p>
            </div>
            <Users className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Reports</p>
              <p className="text-3xl font-bold text-foreground mt-2">{reports.length}</p>
            </div>
            <Shield className="w-8 h-8 text-secondary" />
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Resolved Issues</p>
              <p className="text-3xl font-bold text-foreground mt-2">{reports.filter(r => r.status === "successful").length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Report Management</h2>
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm">
              <Settings className="w-4 h-4 inline mr-2" />
              Settings
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Ticket ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Title</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{report.id}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{report.title}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{report.userName}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{report.category}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(report.status)}`}>
                      {getStatusIcon(report.status)}
                      {report.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex gap-2">
                      {report.status === "pending" && (
                        <>
                          <button
                            onClick={() => changeReportStatus(report.id, "successful")}
                            className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                          >
                            Mark Successful
                          </button>
                          <button
                            onClick={async () => {
                              const confirmed = window.confirm(`Are you sure you want to delete this report? This action cannot be undone.`)
                              if (confirmed) {
                                try {
                                  const response = await fetch(`/api/reports?id=${report.id}`, {
                                    method: 'DELETE',
                                  })
                                  if (response.ok) {
                                    loadReports()
                                    window.dispatchEvent(new CustomEvent('reportDeleted', { detail: { reportId: report.id } }))
                                  } else {
                                    alert("Failed to delete report.")
                                  }
                                } catch (error) {
                                  console.error('Failed to delete report:', error)
                                  alert("Failed to delete report.")
                                }
                              }
                            }}
                            className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      {report.status === "successful" && (
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-green-600">Successfully Resolved</span>
                          <button
                            onClick={() => {
                              const confirmed = window.confirm(`Are you sure you want to delete this resolved report?`)
                              if (confirmed) {
                                const updatedReports = reports.filter(r => r.id !== report.id)
                                setReports(updatedReports)
                                localStorage.setItem("civicReports", JSON.stringify(updatedReports))
                                window.dispatchEvent(new CustomEvent('reportDeleted', { detail: { reportId: report.id } }))
                              }
                            }}
                            className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
