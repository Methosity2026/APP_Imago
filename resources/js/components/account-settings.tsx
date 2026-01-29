import { useState } from "react"
import type React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Save, Eye, EyeOff, Lock, Loader2, ShieldCheck } from "lucide-react"

export default function AccountSettings() {
  // Password verification state
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [unlockPassword, setUnlockPassword] = useState("")
  const [showUnlockPassword, setShowUnlockPassword] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState<string | null>(null)

  // Account settings state
  const [email, setEmail] = useState("john.doe@example.com")
  const [newEmail, setNewEmail] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleUnlock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsVerifying(true)
    setVerifyError(null)

    try {
      const response = await fetch('/api/account-unlock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password: unlockPassword,
        }),
      })

      const data = await response.json()

      if (response.ok && (data.AllowAccess === true || data.AllowAccess === 1)) {
        setIsUnlocked(true)
        setUnlockPassword("")
      } else {
        setVerifyError("Invalid password. Please try again.")
      }
    } catch (error) {
      console.error('Error verifying password:', error)
      setVerifyError("Network error. Please try again.")
    } finally {
      setIsVerifying(false)
    }
  }

  const handleEmailChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    alert("Verification email sent to " + newEmail)
    setNewEmail("")
  }

  const handlePasswordChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match")
      return
    }
    alert("Password updated successfully")
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
  }

  // Show password verification screen if not unlocked
  if (!isUnlocked) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-xl">Verify Your Identity</CardTitle>
            <CardDescription>
              For your security, please enter your password to access account settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="unlock-password">Password</Label>
                <div className="relative">
                  <Input
                    id="unlock-password"
                    type={showUnlockPassword ? "text" : "password"}
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoFocus
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowUnlockPassword(!showUnlockPassword)}
                  >
                    {showUnlockPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {verifyError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{verifyError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full min-h-[44px]"
                disabled={isVerifying || !unlockPassword}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Verify & Continue
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show account settings once unlocked
  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Account Settings</h2>
          <p className="text-sm sm:text-base text-muted-foreground">Manage your account credentials</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
          <ShieldCheck className="h-4 w-4" />
          <span className="hidden sm:inline">Verified</span>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Account Information */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Account Information</h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-sm sm:text-base">Username (Alias)</Label>
            <Input id="username" value="johndoe123" disabled className="text-sm sm:text-base" />
            <p className="text-xs text-muted-foreground">Your username cannot be changed</p>
          </div>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Email Change */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Change Email</h3>
        <form onSubmit={handleEmailChange} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-email" className="text-sm sm:text-base">Current Email</Label>
            <Input id="current-email" value={email} disabled className="text-sm sm:text-base" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-email" className="text-sm sm:text-base">New Email</Label>
            <Input
              id="new-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Enter new email address"
              required
              className="text-sm sm:text-base"
            />
          </div>
          <Alert className="bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-200 dark:border-yellow-800">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs sm:text-sm">Changing your email will require verification of the new address</AlertDescription>
          </Alert>
          <div className="flex justify-end">
            <Button type="submit" className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]">
              <Save className="h-4 w-4" />
              Update Email
            </Button>
          </div>
        </form>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Password Change */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password" className="text-sm sm:text-base">Current Password</Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                className="text-sm sm:text-base pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password" className="text-sm sm:text-base">New Password</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                className="text-sm sm:text-base pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password" className="text-sm sm:text-base">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                className="text-sm sm:text-base pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" className="w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]">
              <Save className="h-4 w-4" />
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
