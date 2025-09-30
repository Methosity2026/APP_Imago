"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  MapPin,
  Heart,
  Calendar,
  MessageCircle,
  Ruler,
  Users,
  Wine,
  Briefcase,
  Check,
} from "lucide-react"
import { Link } from "@inertiajs/react"

export default function Registration() {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])

  const steps = [
    { title: "Member Information", icon: Upload, color: "bg-blue-500" },
    { title: "Location", icon: MapPin, color: "bg-green-500" },
    { title: "Sexual Orientation", icon: Heart, color: "bg-pink-500" },
    { title: "Age Preferences", icon: Calendar, color: "bg-purple-500" },
    { title: "Languages", icon: MessageCircle, color: "bg-orange-500" },
    { title: "Physical Attributes", icon: Ruler, color: "bg-teal-500" },
    { title: "Family Situation", icon: Users, color: "bg-red-500" },
    { title: "Social Preferences", icon: Wine, color: "bg-yellow-500" },
    { title: "Work Information", icon: Briefcase, color: "bg-indigo-500" },
  ]

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps([...completedSteps, currentStep])
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                  <Upload className="w-12 h-12 text-blue-600" />
                </div>
                <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full w-10 h-10 p-0">
                  <Upload className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="alias" className="text-sm font-medium text-gray-700">
                  Alias Name
                </Label>
                <Input id="alias" placeholder="Enter your alias" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address
                </Label>
                <Input id="email" type="email" placeholder="Enter your email" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <Input id="password" type="password" placeholder="Create a secure password" className="mt-1" />
              </div>
            </div>
          </div>
        )
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input id="latitude" placeholder="40.7128" />
                </div>
                <div>
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input id="longitude" placeholder="-74.0060" />
                </div>
              </div>
              <Button variant="outline" className="w-full">
                <MapPin className="w-4 h-4 mr-2" />
                Use Current Location
              </Button>
            </div>
          </div>
        )
      // Add other cases...
      default:
        return <div>Step {currentStep + 1} content</div>
    }
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
          <div className="mx-auto max-w-lg">
              {/* Header */}
              <div className="mb-8 text-center">
                  <h1 className="mb-2 text-3xl font-bold text-gray-900">Join Our Community</h1>
                  <p className="text-gray-600">Let's create your perfect profile</p>
              </div>

              {/* Progress Steps */}
              <div className="mb-8 flex justify-center">
                  <div className="flex space-x-2">
                      {steps.map((step, index) => {
                          const Icon = step.icon;
                          const isCompleted = completedSteps.includes(index);
                          const isCurrent = index === currentStep;

                          return (
                              <div
                                  key={index}
                                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${
                                      isCompleted
                                          ? 'scale-110 bg-green-500 text-white'
                                          : isCurrent
                                            ? `${step.color} scale-125 text-white shadow-lg`
                                            : 'bg-gray-200 text-gray-400'
                                  }`}
                              >
                                  {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                              </div>
                          );
                      })}
                  </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-8">
                  <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
                  <div className="mt-2 flex justify-between text-xs text-gray-500">
                      <span>Step {currentStep + 1}</span>
                      <span>{steps.length} Steps Total</span>
                  </div>
              </div>

              {/* Card Stack */}
              <div className="relative">
                  {/* Background Cards */}
                  <div className="absolute inset-0 translate-x-2 translate-y-2 transform opacity-20">
                      <Card className="h-full bg-gray-300" />
                  </div>
                  <div className="absolute inset-0 translate-x-1 translate-y-1 transform opacity-40">
                      <Card className="h-full bg-gray-200" />
                  </div>

                  {/* Main Card */}
                  <Card className="relative border-0 bg-white shadow-2xl">
                      <CardHeader className="pb-4 text-center">
                          <div className={`h-12 w-12 ${steps[currentStep].color} mx-auto mb-4 flex items-center justify-center rounded-full`}>
                              {React.createElement(steps[currentStep].icon, { className: 'w-6 h-6 text-white' })}
                          </div>
                          <CardTitle className="text-xl font-semibold text-gray-800">{steps[currentStep].title}</CardTitle>
                          <Badge variant="secondary" className="mx-auto w-fit">
                              {currentStep + 1} of {steps.length}
                          </Badge>
                      </CardHeader>
                      <CardContent className="px-8 pb-8">
                          {renderStepContent()}

                          {/* Navigation */}
                          <div className="mt-8 flex justify-between border-t pt-6">
                              <Button variant="outline" onClick={prevStep} disabled={currentStep === 0} className="flex items-center space-x-2">
                                  <ArrowLeft className="h-4 w-4" />
                                  <span>Previous</span>
                              </Button>

                              {currentStep === steps.length - 1 ? (
                                  <Link href="/matches">
                                      <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">Complete Registration</Button>
                                  </Link>
                              ) : (
                                  <Button onClick={nextStep} className={`flex items-center space-x-2 ${steps[currentStep].color} text-white`}>
                                      <span>Continue</span>
                                      <ArrowRight className="h-4 w-4" />
                                  </Button>
                              )}
                          </div>
                          <div className="mt-4">
                              <Link href="/">
                                  <button className="text-sm font-medium text-primary hover:underline">Already registered? Login here</button>
                              </Link>
                          </div>
                      </CardContent>
                  </Card>
              </div>
          </div>
      </div>
  );
}
