"use client"

import { useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import ProfileSection from "@/components/profile-section"
import NotificationSettings from "@/components/notification-settings"
import MembershipSection from "@/components/membership-section"
import AccountSettings from "@/components/account-settings"
import PreferencesSection from "@/components/preferences-section"
import QASection from "@/components/qa-section"
import { UserCircle, Bell, CreditCard, Settings, ListChecks, HelpCircle } from "lucide-react"

export default function AccountDashboard() {
  const [activeTab, setActiveTab] = useState("profile")

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar for larger screens */}
      <div className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-800">My Account</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your profile and settings</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <SidebarItem
            icon={<UserCircle className="h-5 w-5" />}
            label="Profile"
            active={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
          />
          <SidebarItem
            icon={<Bell className="h-5 w-5" />}
            label="Notifications"
            active={activeTab === "notifications"}
            onClick={() => setActiveTab("notifications")}
          />
          <SidebarItem
            icon={<CreditCard className="h-5 w-5" />}
            label="Membership"
            active={activeTab === "membership"}
            onClick={() => setActiveTab("membership")}
          />
          <SidebarItem
            icon={<Settings className="h-5 w-5" />}
            label="Account"
            active={activeTab === "account"}
            onClick={() => setActiveTab("account")}
          />
          <SidebarItem
            icon={<ListChecks className="h-5 w-5" />}
            label="Preferences"
            active={activeTab === "preferences"}
            onClick={() => setActiveTab("preferences")}
          />
          <SidebarItem
            icon={<HelpCircle className="h-5 w-5" />}
            label="Q&A"
            active={activeTab === "qa"}
            onClick={() => setActiveTab("qa")}
          />
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 p-6">
        {/* Mobile tabs */}
        <div className="md:hidden mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="membership">Membership</TabsTrigger>
            </TabsList>
            <TabsList className="grid grid-cols-3">
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="preferences">Preferences</TabsTrigger>
              <TabsTrigger value="qa">Q&A</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Content sections */}
        <Card className="border-gray-200">
          <CardContent className="p-6">
            {activeTab === "profile" && <ProfileSection />}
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

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-3 w-full px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
