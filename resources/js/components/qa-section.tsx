import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Search, MessageCircle } from "lucide-react"

interface QAItem {
  id: string
  question: string
  answer: string
  category: string
}

export default function QASection() {
  const [searchQuery, setSearchQuery] = useState("")

  const qaData: QAItem[] = [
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

  const filteredQA = qaData.filter(
    (qa) =>
      qa.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qa.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qa.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const groupedQA = filteredQA.reduce<Record<string, QAItem[]>>((acc, qa) => {
    if (!acc[qa.category]) {
      acc[qa.category] = []
    }
    acc[qa.category].push(qa)
    return acc
  }, {})

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Questions & Answers</h2>
        <p className="text-sm sm:text-base text-muted-foreground">Find answers to common questions about your account</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 min-h-[44px] text-sm sm:text-base"
        />
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Q&A Content */}
      <div className="space-y-6">
        {Object.keys(groupedQA).length > 0 ? (
          Object.entries(groupedQA).map(([category, questions]) => (
            <div key={category} className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-bold">{category}</h3>
              <Accordion type="single" collapsible className="w-full">
                {questions.map((qa) => (
                  <AccordionItem key={qa.id} value={qa.id}>
                    <AccordionTrigger className="text-left text-sm sm:text-base py-3">{qa.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm">{qa.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm sm:text-base">No questions found matching your search.</p>
          </div>
        )}
      </div>

      <Separator className="bg-gradient-to-r from-pink-500 to-purple-500 h-[2px] opacity-80" />

      {/* Ask a Question */}
      <div className="bg-muted p-4 sm:p-6 rounded-lg text-center space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-bold">Can't find what you're looking for?</h3>
        <p className="text-muted-foreground text-sm sm:text-base">Contact our support team for personalized assistance</p>
        <Button className="flex items-center gap-2 min-h-[44px]">
          <MessageCircle className="h-4 w-4" />
          Contact Support
        </Button>
      </div>
    </div>
  )
}
