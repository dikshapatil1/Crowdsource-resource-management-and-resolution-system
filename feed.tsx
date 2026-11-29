"use client"

import { Heart, MessageCircle, Share2, MapPin, Clock, Flag, Eye } from "lucide-react"
import { useState, useEffect } from "react"

export default function Feed() {
  const [posts, setPosts] = useState<any[]>([])

  const loadReports = () => {
    const storedReports = JSON.parse(localStorage.getItem("civicReports") || "[]")
    const transformedPosts = storedReports.map((report: any) => ({
      id: report.id,
      title: report.title,
      description: report.description,
      location: report.location,
      category: report.category,
      image: report.image,
      userName: report.userName || "Anonymous",
      timestamp: report.timestamp,
      status: report.status,
      likes: Math.floor(Math.random() * 50), // Mock likes for demo
      liked: false,
      comments: Math.floor(Math.random() * 10), // Mock comments for demo
    }))
    setPosts(transformedPosts)
  }

  const getRelativeTime = (timestamp: string) => {
    const now = new Date()
    const reportTime = new Date(timestamp)
    const diffMs = now.getTime() - reportTime.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins} minutes ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    return `${diffDays} days ago`
  }

  const toggleLike = (id: number) => {
    setPosts(
      posts.map((post) =>
        post.id === id ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } : post,
      ),
    )
  }

  useEffect(() => {
    loadReports()

    const handleReportSubmitted = () => {
      loadReports()
    }

    window.addEventListener('reportSubmitted', handleReportSubmitted as EventListener)

    return () => {
      window.removeEventListener('reportSubmitted', handleReportSubmitted as EventListener)
    }
  }, [])

  const getSeverityFromCategory = (category: string) => {
    switch (category) {
      case "pothole":
      case "water":
        return "High"
      case "lighting":
      case "traffic":
        return "Medium"
      case "other":
        return "Low"
      default:
        return "Low"
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "bg-red-100 text-red-700"
      case "Medium":
        return "bg-yellow-100 text-yellow-700"
      case "Low":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Community Feed</h1>
        <p className="text-muted-foreground">Latest civic issues reported by the community</p>
      </div>

      {/* Report Box */}
      <div className="bg-card rounded-xl p-6 shadow-md border border-border mb-8">
        <div className="flex gap-4">
          <div className="text-2xl">👤</div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="What civic issue did you notice?"
              className="w-full px-4 py-3 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary"
            />
            <div className="flex gap-2 mt-3 justify-end">
              <button className="px-4 py-2 text-foreground border border-border rounded-lg hover:bg-muted transition-colors">
                Cancel
              </button>
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="bg-card rounded-xl p-6 shadow-md border border-border text-center">
            <p className="text-muted-foreground">No posts available at the moment.</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-card rounded-xl p-6 shadow-md border border-border">
              <div className="flex items-start gap-4">
                <div className="text-2xl">👤</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-foreground">{post.userName}</h3>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{getRelativeTime(post.timestamp)}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(getSeverityFromCategory(post.category))}`}>
                      {getSeverityFromCategory(post.category)} Priority
                    </span>
                  </div>
                  <h4 className="font-medium text-foreground mb-2">{post.title}</h4>
                  <p className="text-muted-foreground mb-3">{post.description}</p>
                  {post.image && (
                    <img src={post.image} alt={post.title} className="w-full h-48 object-cover rounded-lg mb-3" />
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {post.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Flag className="w-4 h-4" />
                      {post.category}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {Math.floor(Math.random() * 100) + 10} views
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleLike(post.id)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                          post.liked ? 'bg-red-100 text-red-600' : 'hover:bg-muted'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${post.liked ? 'fill-current' : ''}`} />
                        {post.likes}
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-muted transition-colors">
                        <MessageCircle className="w-4 h-4" />
                        {post.comments}
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-muted transition-colors">
                        <Share2 className="w-4 h-4" />
                        Share
                      </button>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      post.status === 'successful' ? 'bg-green-100 text-green-700' :
                      post.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {post.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
