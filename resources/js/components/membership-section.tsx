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
    { id: "small", name: "Small Pack", tokens: 20, price: "$4.99" },
    { id: "medium", name: "Medium Pack", tokens: 50, price: "$9.99" },
    { id: "large", name: "Large Pack", tokens: 100, price: "$14.99" },
  ]

  const handlePlanChange = (planId: string) => {
    setCurrentPlan(planId)
  }

  const purchaseTokens = (packageId: string) => {
    const tokenPackage = tokenPackages.find((pkg) => pkg.id === packageId)
    if (tokenPackage) {
      setChatTokens(chatTokens + tokenPackage.tokens)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Membership</h2>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your membership level and purchase chat tokens</p>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Current Status */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Current Status</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs sm:text-sm font-medium">Current Plan</p>
              <p className="text-xl sm:text-2xl font-bold capitalize">{currentPlan}</p>
            </div>
            <div className="text-right">
              <p className="text-xs sm:text-sm font-medium">Chat Tokens</p>
              <p className="text-xl sm:text-2xl font-bold">{chatTokens}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Membership Plans */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Membership Plans</h3>

        {/* Mobile: Horizontal scroll */}
        <div className="md:hidden -mx-4 px-4">
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`flex-shrink-0 w-[280px] snap-center ${plan.highlighted ? "border-primary border-2" : ""}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {plan.highlighted && <Badge className="text-xs">Popular</Badge>}
                  </div>
                  <CardDescription className="text-xs">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="pb-3">
                  <div className="mb-3">
                    <span className="text-2xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">/{plan.period}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-xs">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full min-h-[44px]"
                    variant={currentPlan === plan.id ? "outline" : "default"}
                    onClick={() => handlePlanChange(plan.id)}
                  >
                    {currentPlan === plan.id ? "Current Plan" : "Upgrade"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">Swipe to see more plans</p>
        </div>

        {/* Desktop: Grid layout */}
        <div className="hidden md:grid md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className={plan.highlighted ? "border-primary border-2" : ""}>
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

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Chat Tokens */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Purchase Chat Tokens</h3>

        {/* Mobile: Horizontal scroll */}
        <div className="md:hidden -mx-4 px-4">
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
            {tokenPackages.map((pkg) => (
              <Card key={pkg.id} className="flex-shrink-0 w-[200px] snap-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{pkg.name}</CardTitle>
                  <CardDescription className="text-xs">{pkg.tokens} Tokens</CardDescription>
                </CardHeader>
                <CardContent className="pb-3">
                  <div className="text-2xl font-bold">{pkg.price}</div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full flex items-center justify-center gap-2 min-h-[44px]"
                    onClick={() => purchaseTokens(pkg.id)}
                  >
                    <CreditCard className="h-4 w-4" />
                    Purchase
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>

        {/* Desktop: Grid layout */}
        <div className="hidden md:grid md:grid-cols-3 gap-4">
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
