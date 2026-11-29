"use client"

import { Popup } from 'react-leaflet'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, MapPin, User } from 'lucide-react'
import Image from 'next/image'

interface MapMarkerProps {
  report: {
    id: string
    title: string
    description: string
    location: string
    category: string
    image?: string
    userName: string
    status: string
  }
}

export default function MapMarker({ report }: MapMarkerProps) {
  const severityClass = report.status === 'pending' ? 'border-yellow-200 bg-yellow-50 text-yellow-800' : 'border-green-200 bg-green-50 text-green-800'

  return (
    <Popup maxWidth={300}>
      <Card className={`w-80 ${severityClass}`}>
        <CardHeader className="pb-2">
          <div className="flex items-start gap-2 mb-2">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <CardTitle className="text-lg leading-tight">{report.title}</CardTitle>
              <CardDescription className="flex items-center gap-1 text-sm">
                <MapPin className="w-4 h-4" />
                {report.location}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-3 p-4">
          {report.image && (
            <div className="relative w-full h-32 rounded-lg overflow-hidden bg-muted/50">
              <Image 
                src={report.image.startsWith('data:') ? report.image : `/placeholder.jpg`} 
                alt={report.title}
                fill 
                className="object-cover"
                sizes="300px"
              />
            </div>
          )}
          <p className="text-sm leading-relaxed line-clamp-3">{report.description}</p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {report.userName}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
            }`}>
              {report.status.toUpperCase()}
            </span>
          </div>
        </CardContent>
      </Card>
    </Popup>
  )
}

