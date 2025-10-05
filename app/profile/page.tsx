"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import { AVAILABLE_INTERESTS } from "@/lib/types"
import { AuthGuard } from "@/components/auth-guard"
import { LogOut, UserIcon } from "lucide-react"

function ProfileContent() {
  const { user, updateProfile, logout } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [interests, setInterests] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
      setInterests(user.interests)
    }
  }, [user])

  const toggleInterest = (interest: string) => {
    setInterests((prev) => (prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (interests.length === 0) {
      toast({
        title: "Select at least one interest",
        description: "Please choose at least one activity you're interested in.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      updateProfile({ name, email, interests })
      toast({
        title: "Profile updated!",
        description: "Your changes have been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/login")
    toast({
      title: "Logged out",
      description: "You've been successfully logged out.",
    })
  }

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-foreground">Your Profile</h1>
            <p className="text-muted-foreground">Manage your account and activity preferences</p>
          </div>
          <Button variant="outline" onClick={() => router.push("/")} className="rounded-xl">
            Back to Home
          </Button>
        </div>

        <div className="rounded-2xl bg-card p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-4 rounded-xl bg-primary/10 p-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl text-primary-foreground">
              <UserIcon className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user?.name}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-3">
              <Label>Your Activity Interests</Label>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-background p-4">
                {AVAILABLE_INTERESTS.map((interest) => (
                  <div key={interest} className="flex items-center space-x-2">
                    <Checkbox
                      id={`profile-${interest}`}
                      checked={interests.includes(interest)}
                      onCheckedChange={() => toggleInterest(interest)}
                    />
                    <label
                      htmlFor={`profile-${interest}`}
                      className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {interest}
                    </label>
                  </div>
                ))}
              </div>
              {interests.length > 0 && (
                <p className="text-sm text-muted-foreground">{interests.length} interest(s) selected</p>
              )}
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={loading} className="h-12 flex-1 rounded-xl text-base font-semibold">
                {loading ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleLogout}
                className="h-12 rounded-xl px-6 text-base font-semibold bg-transparent"
              >
                <LogOut className="mr-2 h-5 w-5" />
                Log Out
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileContent />
    </AuthGuard>
  )
}
