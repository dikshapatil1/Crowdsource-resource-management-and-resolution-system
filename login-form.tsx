"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { User, LogOut } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"


const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["user", "admin"], {
    required_error: "Please select a role",
  }),
})

type LoginData = z.infer<typeof loginSchema>

interface LoginFormProps {
  onLogin: (user: { email: string; name: string; role: string }) => void
  onLogout: () => void
  currentUser: { email: string; name: string; role: string } | null
}

export function LoginForm({ onLogin, onLogout, currentUser }: LoginFormProps) {
  const [open, setOpen] = useState(false)

  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: undefined,
    },
  })

  const onSubmit = async (data: LoginData) => {
    // Demo authentication - accepts any valid email format
    // In a real app, this would validate against a backend
    if (data.email.includes("@") && data.email.length > 5) {
      try {
        // Try to login first
        const loginResponse = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: data.email,
            password: data.password
          }),
        });

        if (loginResponse.ok) {
          // User exists and password is correct
          const userData = await loginResponse.json();
          localStorage.setItem("currentUser", JSON.stringify(userData));
          onLogin(userData);
          setOpen(false);
          form.reset();
          return;
        }

        // If login failed, check if user exists
        const existingUserResponse = await fetch(`/api/users?email=${encodeURIComponent(data.email)}`);
        const existingUser = existingUserResponse.ok ? await existingUserResponse.json() : null;

        if (existingUser) {
          // User exists but password is wrong
          form.setError("root", { message: "Invalid password" });
          return;
        }

        // User doesn't exist, create new user
        const name = data.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, l => l.toUpperCase());
        const newUserResponse = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: data.email,
            name: name,
            role: data.role,
            password: data.password
          }),
        });

        if (!newUserResponse.ok) {
          throw new Error('Failed to create user');
        }

        const newUser = await newUserResponse.json();
        const userData = {
          email: newUser.email,
          name: newUser.name,
          role: newUser.role
        };

        localStorage.setItem("currentUser", JSON.stringify(userData));
        onLogin(userData);
        setOpen(false);
        form.reset();
      } catch (error) {
        console.error('Error:', error);
        form.setError("root", { message: "Authentication failed" });
      }
    } else {
      form.setError("root", { message: "Please enter a valid email address" });
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    onLogout()
  }

  if (currentUser) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4" />
          <span>{currentUser.name}</span>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <User className="w-4 h-4 mr-2" />
          Login
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Login to JanMitra</DialogTitle>
          <DialogDescription>
            Sign in to report civic issues and track your submissions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your email" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your password" type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.formState.errors.root && (
              <p className="text-sm text-red-600">{form.formState.errors.root.message}</p>
            )}
            <div className="text-sm text-muted-foreground">
              <p>Demo: Enter any valid email and password (6+ chars)</p>
              <p>The name will be generated from your email.</p>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Login</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
