"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Search, MessageCircle } from "lucide-react"

export default function QASection() {
  const [searchQuery, setSearchQuery] = useState("")

  // Sample Q&A data
  const qaData = [
    {
      id: "q1",
      question: "How do I change my profile picture?",
      answer:
        "You can change your profile picture by going to the Profile tab and clicking on the 'Change Picture' button next to your current profile image. Maximum file size is 1MB.",
      category: "Profile",
    },
    {
      id: "q2",
      question: "What membership plans are available?",
      answer:
        "We offer three membership plans: Basic ($9.99/month), Premium ($19.99/month), and Professional ($39.99/month). Each plan offers different features and benefits. You can view the details on the Membership tab.",
      category: "Membership",
    },
    {
      id: "q3",
      question: "How do chat tokens work?",
      answer:
        "Chat tokens allow you to initiate conversations with other members. Each new conversation requires one token. You receive a certain number of tokens based on your membership plan, and you can purchase additional tokens if needed.",
      category: "Membership",
    },
    {
      id: "q4",
      question: "Can I change my username?",
      answer:
        "No, your username (alias) cannot be changed once your account is created. This is to maintain consistency and prevent confusion among members.",
      category: "Account",
    },
    {
      id: "q5",
      question: "How do I update my activities and sports preferences?",
      answer:
        "You can update your activities and sports preferences in the Profile tab. Simply click on the activities you're interested in to toggle them on or off.",
      category: "Profile",
    },
  ]

  // Filter Q&A based on search query
  const filteredQA = qaData.filter(
    (qa) =>
      qa.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qa.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qa.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  // Group Q&A by category
  const groupedQA = filteredQA.reduce((acc, qa) => {
    if (!acc[qa.category]) {
      acc[qa.category] = []
    }
    acc[qa.category].push(qa)
    return acc
  }, {})

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Questions & Answers</h2>
        <p className="text-muted-foreground">Find answers to common questions about your account</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Separator />

      {/* Q&A Content */}
      <div className="space-y-6">
        {Object.keys(groupedQA).length > 0 ? (
          Object.entries(groupedQA).map(([category, questions]) => (
            <div key={category} className="space-y-4">
              <h3 className="text-lg font-medium">{category}</h3>
              <Accordion type="single" collapsible className="w-full">
                {questions.map((qa) => (
                  <AccordionItem key={qa.id} value={qa.id}>
                    <AccordionTrigger className="text-left">{qa.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{qa.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No questions found matching your search.</p>
          </div>
        )}
      </div>

      <Separator />

      {/* Ask a Question */}
      <div className="bg-muted p-6 rounded-lg text-center space-y-4">
        <h3 className="text-lg font-medium">Can't find what you're looking for?</h3>
        <p className="text-muted-foreground">Contact our support team for personalized assistance</p>
        <Button className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4" />
          Contact Support
        </Button>
      </div>
    </div>
  )
}
