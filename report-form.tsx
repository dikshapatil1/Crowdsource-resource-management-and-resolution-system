"use client"

import { useState } from "react"
import { ReportIssueForm } from "@/components/ui/report-issue-form"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation, Zap } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ReportFormPage() {
  const router = useRouter()
  const [success, setSuccess] = useState(false)

  const handleSuccess = () => {
    setSuccess(true)
    // Auto redirect to map after 2s
    setTimeout(() => router.push("/map"), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-6">
            <Zap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
            Report Civic Issue
          </h1>
          <p className="text-xl text-muted-foreground max-w-md mx-auto leading-relaxed">
            Use your current location or enter manually. Your report will appear on the map instantly.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-card rounded-3xl shadow-2xl border-0 overflow-hidden">
          <div className="p-8 lg:p-12">
            {success ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Navigation className="w-12 h-12 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-4">Report Submitted!</h2>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                  Redirecting to map to view your pin...
                </p>
                <Button 
                  onClick={() => router.push("/map")}
                  size="lg"
                  className="w-full max-w-sm mx-auto"
                >
                  View on Map
                </Button>
              </div>
            ) : (
              <ReportIssueForm 
                trigger={
                  <div className="text-center group cursor-pointer p-8 border-2 border-dashed border-border rounded-2xl hover:border-primary transition-colors">
                    <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4 group-hover:text-primary transition-colors" />
                    <h3 className="text-xl font-bold text-foreground mb-2">Start Reporting</h3>
                    <p className="text-muted-foreground mb-6">Click to open form with GPS support</p>
                    <Button size="lg" className="w-full max-w-sm">
                      Report Issue
                    </Button>
                  </div>
                }
                onSuccess={handleSuccess}
              />
            )}
          </div>
        </div>

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-6 text-center">
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-sm border hover:shadow-lg transition-all">
            <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Live GPS</h3>
            <p className="text-muted-foreground">Get your exact location automatically</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-sm border hover:shadow-lg transition-all">
            <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Instant Map</h3>
            <p className="text-muted-foreground">See your pin appear on the map immediately</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-sm border hover:shadow-lg transition-all">
            <Navigation className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Photo Upload</h3>
            <p className="text-muted-foreground">Attach images to your reports</p>
          </div>
        </div>
      </div>
    </div>
  )
}

