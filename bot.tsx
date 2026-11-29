"use client"

import { useState } from "react"
import { Send, MessageCircle } from "lucide-react"

interface Message {
  id: number
  text: string
  sender: "user" | "bot"
  timestamp: string
}

export default function Bot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi! I'm JanMitra Bot. How can I help you report or track civic issues today?",
      sender: "bot",
      timestamp: "10:30 AM",
    },
  ])
  const [input, setInput] = useState("")

  const handleSendMessage = () => {
    if (!input.trim()) return

    const newId = Date.now()
    const userMessage: Message = {
      id: newId,
      text: input,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages([...messages, userMessage])
    setInput("")

    setTimeout(() => {
      const botResponses = [
        "That sounds important! Can you provide more details about the location?",
        "I've noted that. Would you like me to help you file a report?",
        "Thank you for reporting this. Our team will look into it.",
        "Is there anything else I can help you with?",
      ]
      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)]

      const botMessage: Message = {
        id: newId + 1,
        text: randomResponse,
        sender: "bot",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
      setMessages((prevMessages) => [...prevMessages, botMessage])
    }, 500)
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">JanMitra Bot</h1>
      <p className="text-muted-foreground mb-8">AI-powered civic issue assistant</p>

      <div className="bg-card rounded-xl shadow-md border border-border h-96 flex flex-col">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-xs rounded-xl px-4 py-3 ${
                  message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                <p className="text-sm">{message.text}</p>
                <p className="text-xs mt-1 opacity-70">{message.timestamp}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border p-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          />
          <button
            onClick={handleSendMessage}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <MessageCircle className="w-6 h-6 text-primary mb-2" />
          <h3 className="font-bold text-foreground mb-2">Quick Commands</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Report a civic issue</li>
            <li>• Track issue status</li>
            <li>• View nearby reports</li>
          </ul>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <MessageCircle className="w-6 h-6 text-secondary mb-2" />
          <h3 className="font-bold text-foreground mb-2">Available Features</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Issue categorization</li>
            <li>• Location detection</li>
            <li>• Status notifications</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
