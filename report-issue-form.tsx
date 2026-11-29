"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, Navigation } from "lucide-react"

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title must be less than 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500, "Description must be less than 500 characters"),
  location: z.string().min(3, "Location must be at least 3 characters"),
  category: z.enum(["pothole", "lighting", "water", "traffic", "other"], {
    required_error: "Please select a category",
  }),
  lat: z.number().optional(),
  lng: z.number().optional(),
  image: z.instanceof(File).optional(),
  userName: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
})

type FormData = z.infer<typeof formSchema>

interface ReportIssueFormProps {
  trigger?: React.ReactNode
  currentUser?: { email: string; name: string; role: string } | null
  onSuccess?: () => void
}

export function ReportIssueForm({ trigger, onSuccess }: ReportIssueFormProps & { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number, address: string} | null>(null)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      category: undefined,
      lat: undefined,
      lng: undefined,
    },
  })

  const onSubmit = async (data: FormData) => {
    let imageDataUrl = null
    if (data.image) {
      imageDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.readAsDataURL(data.image!)
      })
    }

    // Generate unique ticket ID
    const ticketId = "TICKET-" + Math.random().toString(36).substr(2, 9).toUpperCase()

    const report = {
      id: ticketId,
      title: data.title,
      description: data.description,
      location: data.location,
      category: data.category,
      lat: data.lat,
      lng: data.lng,
      image: imageDataUrl,
      userName: data.userName,
      timestamp: new Date().toISOString(),
      status: "pending",
    }

    // Store in localStorage
    const existingReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
    existingReports.push(report)
    localStorage.setItem("civicReports", JSON.stringify(existingReports))

    console.log("Issue reported and stored:", report)

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('reportSubmitted', { detail: report }))

    // Success
    if (onSuccess) {
      onSuccess()
    } else {
      alert(`Thank you! Ticket: ${ticketId}. View on Map.`)
    }

    setOpen(false)
    form.reset()
    setImagePreview(null)
    setCurrentLocation(null)
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported')
      return
    }

    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        
        // Reverse geocode for address (optional Nominatim)
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`)
          .then(res => res.json())
          .then(data => {
            const address = data.display_name || `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`
            form.setValue('location', address)
            form.setValue('lat', latitude)
            form.setValue('lng', longitude)
            setCurrentLocation({lat: latitude, lng: longitude, address})
          })
          .catch(() => {
            // Fallback no address
            form.setValue('location', `GPS Location`)
            form.setValue('lat', latitude)
            form.setValue('lng', longitude)
            setCurrentLocation({lat: latitude, lng: longitude, address: 'GPS Location'})
          })
          .finally(() => setLocationLoading(false))
      },
      (error) => {
        console.error('GPS error:', error)
        alert('Location access denied. Enter manually.')
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      form.setValue("image", file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Report Issue</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Report a Civic Issue</DialogTitle>
          <DialogDescription>
            Help improve your community by reporting issues like potholes, broken streetlights, or water leaks.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Brief description of the issue" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide more details about the issue..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="userName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleGetLocation}
                    disabled={locationLoading}
                    className="ml-2 h-7 w-7 p-0"
                  >
                    {locationLoading ? (
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                  </Button></FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Street address or landmark (GPS will auto-fill)" 
                      {...field}
                      readOnly={!!currentLocation}
                      className={currentLocation ? "bg-green-50 border-green-200" : ""}
                    />
                  </FormControl>
                  {currentLocation && (
                    <p className="text-xs text-green-600 mt-1">
                      📍 GPS: {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lat"
              render={() => <input type="hidden" />}
            />
            <FormField
              control={form.control}
              name="lng"
              render={() => <input type="hidden" />}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pothole">Pothole</SelectItem>
                      <SelectItem value="lighting">Street Lighting</SelectItem>
                      <SelectItem value="water">Water Infrastructure</SelectItem>
                      <SelectItem value="traffic">Traffic/Signs</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo (Optional)</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors"
                      >
                        {imagePreview ? (
                          <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <div className="text-center">
                            <Upload className="mx-auto h-8 w-8 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-500">Click to upload an image</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Report</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
