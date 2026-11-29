"use client"

import { Navigation, AlertCircle, Users, MapPin } from "lucide-react"
import { useState, useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Custom icon for the markers
const customIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41]
});

export default function Map() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    const loadReports = () => {
      const storedReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
      const activeReports = storedReports.filter((report: any) => report.status === "pending" && report.lat && report.lng)
      setReports(activeReports)
    }

    loadReports()

    const handleReportSubmitted = () => loadReports()
    window.addEventListener('reportSubmitted', handleReportSubmitted)
    return () => window.removeEventListener('reportSubmitted', handleReportSubmitted)
  }, [])

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Navigation className="w-10 h-10 text-primary" />
        <div>
          <h1 className="text-4xl font-bold text-foreground">Live Issue Map</h1>
          <p className="text-muted-foreground">{reports.length} GPS-tracked issues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Map Preview / Static for compatibility */}
        <div className="lg:col-span-3 bg-gradient-to-br from-blue-50 to-emerald-50 rounded-2xl shadow-xl p-8 border flex flex-col items-center justify-center min-h-[500px]">
          {reports.length > 0 ? (
            <MapContainer center={[reports[0].lat, reports[0].lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {reports.map((report) => (
                <Marker key={report.id} position={[report.lat, report.lng]} icon={customIcon}>
                  <Popup>
                    <h4 className="font-semibold text-sm mb-1">{report.title}</h4>
                    <p className="text-xs text-muted-foreground mb-1 line-clamp-2">{report.description}</p>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <>
              <MapPin className="w-20 h-20 text-primary mb-6 opacity-70" />
              <h2 className="text-2xl font-bold mb-3 text-center">Interactive GPS Map</h2>
              <p className="text-muted-foreground text-center mb-8 max-w-md leading-relaxed">
                Submit a report with GPS location to see pins appear here!
              </p>
            </>
          )}
        </div>

        {/* Reports List */}
        <div className="bg-card rounded-2xl p-6 shadow-xl border space-y-6 h-fit lg:sticky lg:top-8">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-destructive" />
            <div>
              <h2 className="text-xl font-bold">GPS Reports ({reports.length})</h2>
              <p className="text-sm text-muted-foreground">Live locations from reports</p>
            </div>
          </div>
          
          {reports.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-muted rounded-xl">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-semibold text-muted-foreground">No GPS data</p>
              <p className="text-sm text-muted-foreground mt-2">Submit report → click GPS button → see pins!</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {reports.map((report) => (
                <div key={report.id} className="group p-4 hover:bg-muted rounded-xl cursor-pointer transition-all border border-border/50">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5">
                      <MapPin className="w-5 h-5 text-white drop-shadow-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm leading-tight">{report.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{report.description}</p>
                      <div className="text-xs font-mono mt-2 bg-muted px-2 py-1 rounded">
                        lat: <span className="font-bold">{report.lat?.toFixed(4)}</span>
                        <span className="mx-1">|</span>
                        lng: <span className="font-bold">{report.lng?.toFixed(4)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 p-8 bg-card rounded-3xl shadow-2xl">
        <div className="text-center">
          <div className="text-4xl font-black text-primary">{reports.length}</div>
          <p className="text-sm text-muted-foreground mt-2 font-medium">GPS Pins</p>
        </div>
        <div className="text-center">
          <div className="text-4xl font-black text-destructive">{reports.filter(r => r.category === 'pothole').length}</div>
          <p className="text-sm text-muted-foreground mt-2 font-medium">Potholes</p>
        </div>
        <div className="text-center">
          <div className="text-4xl font-black text-orange-500">{reports.filter(r => r.category === 'lighting').length}</div>
          <p className="text-sm text-muted-foreground mt-2 font-medium">Lighting</p>
        </div>
        <div className="text-center">
          <div className="text-4xl font-black text-blue-500">{reports.filter(r => r.category === 'water').length}</div>
          <p className="text-sm text-muted-foreground mt-2 font-medium">Water Leaks</p>
        </div>
      </div>
    </div>
  )
}
