"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Check, CreditCard } from "lucide-react"

export default function MembershipSection() {
  const [currentPlan, setCurrentPlan] = useState("basic")
  const [chatTokens, setChatTokens] = useState(50)

  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: "$9.99",
      period: "month",
      description: "Perfect for casual users",
      features: ["Access to basic features", "5 chat tokens per month", "Standard support"],
      highlighted: false,
    },
    {
      id: "premium",
      name: "Premium",
      price: "$19.99",
      period: "month",
      description: "Our most popular plan",
      features: ["Access to all features", "20 chat tokens per month", "Priority support", "Ad-free experience"],
      highlighted: true,
    },
    {
      id: "pro",
      name: "Professional",
      price: "$39.99",
      period: "month",
      description: "For power users",
      features: [
        "Access to all features",
        "Unlimited chat tokens",
        "24/7 premium support",
        "Ad-free experience",
        "Early access to new features",
      ],
      highlighted: false,
    },
  ]

  const tokenPackages = [
    {
      id: "small",
      name: "Small Pack",
      tokens: 20,
      price: "$4.99",
    },
    {
      id: "medium",
      name: "Medium Pack",
      tokens: 50,
      price: "$9.99",
    },
    {
      id: "large",
      name: "Large Pack",
      tokens: 100,
      price: "$14.99",
    },
  ]

  const handlePlanChange = (planId) => {
    setCurrentPlan(planId)
    // In a real app, this would trigger a payment flow
  }

  const purchaseTokens = (packageId) => {
    const tokenPackage = tokenPackages.find((pkg) => pkg.id === packageId)
    if (tokenPackage) {
      setChatTokens(chatTokens + tokenPackage.tokens)
      // In a real app, this would trigger a payment flow
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Membership</h2>
        <p className="text-muted-foreground">Manage your membership level and purchase chat tokens</p>
      </div>

      <Separator />

      {/* Current Status */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Current Status</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium">Current Plan</p>
              <p className="text-2xl font-bold capitalize">{currentPlan}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Chat Tokens</p>
              <p className="text-2xl font-bold">{chatTokens}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Membership Plans */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Membership Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className={plan.highlighted ? "border-primary" : ""}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.highlighted && <Badge>Popular</Badge>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.period}</span>
                </div>
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={currentPlan === plan.id ? "outline" : "default"}
                  onClick={() => handlePlanChange(plan.id)}
                >
                  {currentPlan === plan.id ? "Current Plan" : "Upgrade"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      <Separator />

      {/* Chat Tokens */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Purchase Chat Tokens</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tokenPackages.map((pkg) => (
            <Card key={pkg.id}>
              <CardHeader>
                <CardTitle>{pkg.name}</CardTitle>
                <CardDescription>{pkg.tokens} Tokens</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{pkg.price}</div>
              </CardContent>
              <CardFooter>
                <Button className="w-full flex items-center gap-2" onClick={() => purchaseTokens(pkg.id)}>
                  <CreditCard className="h-4 w-4" />
                  Purchase
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
