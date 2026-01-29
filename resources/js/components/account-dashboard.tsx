import { useState } from "react"
import type { ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import ProfileSection from "@/components/profile-section"
import NotificationSettings from "@/components/notification-settings"
import MembershipSection from "@/components/membership-section"
import AccountSettings from "@/components/account-settings"
import PreferencesSection from "@/components/preferences-section"
import QASection from "@/components/qa-section"
import { UserCircle, Bell, CreditCard, Settings, ListChecks, HelpCircle } from "lucide-react"

// Type for photo from Imago MemberMedia API
interface MemberPhoto {
  IDMedia: number
  Caption: string
  MediaLink: string
  Media_Link?: string
  StatusCode: number
}

interface AccountDashboardProps {
  initialPhotos?: MemberPhoto[]
}

// Navigation tabs configuration
const navTabs = [
  { id: "profile", label: "Profile", icon: UserCircle },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "membership", label: "Membership", icon: CreditCard },
  { id: "account", label: "Account", icon: Settings },
  { id: "preferences", label: "Preferences", icon: ListChecks },
  { id: "qa", label: "Q&A", icon: HelpCircle },
] as const

type TabId = (typeof navTabs)[number]["id"]

export default function AccountDashboard({ initialPhotos = [] }: AccountDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("profile")

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col bg-card border-r border-border">
        <div className="p-6 border-b border-border">
          <h2 className="text-2xl font-semibold text-foreground">My Account</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your profile and settings</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navTabs.map((tab) => (
            <SidebarItem
              key={tab.id}
              icon={<tab.icon className="h-5 w-5" />}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </nav>
      </div>

      {/* Mobile Header + Dropdown Menu */}
      <div className="md:hidden sticky top-0 z-20 bg-background border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-lg font-semibold text-foreground shrink-0">My Account</h1>

          {/* Dropdown Navigation */}
          <Select value={activeTab} onValueChange={(value) => setActiveTab(value as TabId)}>
            <SelectTrigger className="w-[160px] min-h-[44px]">
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              {navTabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <SelectItem key={tab.id} value={tab.id} className="min-h-[44px]">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-4 sm:p-6">
        <Card className="border-0 sm:border shadow-none sm:shadow-sm">
          <CardContent className="p-4 sm:p-6">
            {activeTab === "profile" && <ProfileSection initialPhotos={initialPhotos} />}
            {activeTab === "notifications" && <NotificationSettings />}
            {activeTab === "membership" && <MembershipSection />}
            {activeTab === "account" && <AccountSettings />}
            {activeTab === "preferences" && <PreferencesSection />}
            {activeTab === "qa" && <QASection />}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

interface SidebarItemProps {
  icon: ReactNode
  label: string
  active: boolean
  onClick: () => void
}

function SidebarItem({ icon, label, active, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-3 w-full px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
