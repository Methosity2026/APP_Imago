"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Heart, Brain, Eye, Smile, User, Star, Flame } from "lucide-react"
import { Link } from "@inertiajs/react"
import MainLayout from "@/layouts/main-layout"

const categories = [
  { id: "needs", name: "Needs", icon: Heart, gradient: "from-red-400 to-pink-400" },
  { id: "complex", name: "Complex", icon: Brain, gradient: "from-purple-400 to-indigo-400" },
  { id: "beliefs", name: "Beliefs", icon: Eye, gradient: "from-blue-400 to-cyan-400" },
  { id: "pleasure", name: "Pleasure", icon: Smile, gradient: "from-yellow-400 to-orange-400" },
  { id: "attitude", name: "Attitude", icon: User, gradient: "from-green-400 to-emerald-400" },
  { id: "qualities", name: "Qualities", icon: Star, gradient: "from-indigo-400 to-purple-400" },
  { id: "sexuality", name: "Sexuality", icon: Flame, gradient: "from-pink-400 to-rose-400" },
]

const questions = {
  needs: [
    {
      id: 1,
      question: "What is your most important emotional need?",
      options: ["Security", "Love", "Recognition", "Freedom"],
    },
    {
      id: 2,
      question: "How do you prefer to receive support?",
      options: ["Words of affirmation", "Acts of service", "Quality time", "Physical touch"],
    },
    { id: 3, question: "What motivates you most?", options: ["Achievement", "Connection", "Growth", "Stability"] },
  ],
  complex: [
    {
      id: 1,
      question: "How do you handle conflicting emotions?",
      options: ["Analyze them", "Express them", "Suppress them", "Seek help"],
    },
    {
      id: 2,
      question: "What aspect of yourself is most complex?",
      options: ["Emotions", "Thoughts", "Relationships", "Goals"],
    },
    {
      id: 3,
      question: "How do you deal with uncertainty?",
      options: ["Plan ahead", "Go with the flow", "Seek control", "Accept it"],
    },
  ],
  beliefs: [
    {
      id: 1,
      question: "What shapes your worldview most?",
      options: ["Experience", "Education", "Family", "Spirituality"],
    },
    {
      id: 2,
      question: "How do you form new beliefs?",
      options: ["Research", "Intuition", "Discussion", "Trial and error"],
    },
    {
      id: 3,
      question: "What belief guides your decisions?",
      options: ["Fairness", "Efficiency", "Compassion", "Logic"],
    },
  ],
  pleasure: [
    {
      id: 1,
      question: "What type of pleasure do you value most?",
      options: ["Sensory", "Intellectual", "Emotional", "Social"],
    },
    {
      id: 2,
      question: "How do you prefer to relax?",
      options: ["Active pursuits", "Quiet activities", "Social gatherings", "Solo time"],
    },
    {
      id: 3,
      question: "What brings you the most satisfaction?",
      options: ["Accomplishment", "Connection", "Discovery", "Creation"],
    },
  ],
  attitude: [
    {
      id: 1,
      question: "How would you describe your general outlook?",
      options: ["Optimistic", "Realistic", "Cautious", "Adventurous"],
    },
    {
      id: 2,
      question: "How do you approach challenges?",
      options: ["Head-on", "Strategically", "Collaboratively", "Cautiously"],
    },
    {
      id: 3,
      question: "What's your attitude toward change?",
      options: ["Embrace it", "Adapt to it", "Resist it", "Plan for it"],
    },
  ],
  qualities: [
    {
      id: 1,
      question: "What quality do you value most in yourself?",
      options: ["Honesty", "Creativity", "Reliability", "Empathy"],
    },
    {
      id: 2,
      question: "Which quality would you like to develop?",
      options: ["Patience", "Confidence", "Leadership", "Flexibility"],
    },
    {
      id: 3,
      question: "What quality do others appreciate in you?",
      options: ["Humor", "Wisdom", "Kindness", "Strength"],
    },
  ],
  sexuality: [
    {
      id: 1,
      question: "How important is physical intimacy to you?",
      options: ["Very important", "Somewhat important", "Not very important", "It varies"],
    },
    {
      id: 2,
      question: "What aspect of sexuality matters most?",
      options: ["Emotional connection", "Physical pleasure", "Communication", "Trust"],
    },
    {
      id: 3,
      question: "How do you express your sexuality?",
      options: ["Openly", "Privately", "Creatively", "Traditionally"],
    },
  ],
}

export default function Questions(props) {
  const category = props.category as string;

  const [answers, setAnswers] = useState<Record<number, string>>({})

  const currentQuestions = questions[category as keyof typeof questions] || []
  const categoryData = categories.find((cat) => cat.id === category)
  const progress = (Object.keys(answers).length / currentQuestions.length) * 100

  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
  }

  const handleSave = () => {
    console.log("Saved answers:", answers)
    alert("Answers saved successfully!")
  }

  return (
      <MainLayout>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
              <div className="mx-auto max-w-4xl px-6 py-8">
                  <div className="mb-8">
                      <Link href="/questionnaire">
                          <Button variant="ghost" className="mb-6 text-white hover:bg-white/10">
                              <ArrowLeft className="mr-2 h-4 w-4" />
                              Back to Categories
                          </Button>
                      </Link>

                      <div className="mb-6 flex items-center">
                          {categoryData && (
                              <div className={`rounded-full bg-gradient-to-br p-3 ${categoryData.gradient} mr-4`}>
                                  <categoryData.icon className="h-6 w-6 text-white" />
                              </div>
                          )}
                          <div>
                              <h1 className="mb-2 text-3xl font-bold text-white">{categoryData?.name} Assessment</h1>
                              <p className="text-gray-300">Complete all questions to finish this section</p>
                          </div>
                      </div>

                      <div className="mb-8">
                          <div className="mb-2 flex justify-between text-sm text-gray-300">
                              <span>Progress</span>
                              <span>
                                  {Object.keys(answers).length} of {currentQuestions.length} completed
                              </span>
                          </div>
                          <Progress value={progress} className="h-2" />
                      </div>
                  </div>

                  <div className="space-y-8">
                      {currentQuestions.map((question, index) => (
                          <Card key={question.id} className="border-white/20 bg-white/10 text-white backdrop-blur-sm">
                              <CardHeader>
                                  <CardTitle className="flex items-center text-lg">
                                      <span
                                          className={`bg-gradient-to-br ${categoryData?.gradient} mr-4 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white`}
                                      >
                                          {index + 1}
                                      </span>
                                      {question.question}
                                  </CardTitle>
                              </CardHeader>
                              <CardContent>
                                  <RadioGroup
                                      value={answers[question.id] || ''}
                                      onValueChange={(value) => handleAnswerChange(question.id, value)}
                                      className="space-y-4"
                                  >
                                      {question.options.map((option, optionIndex) => (
                                          <div
                                              key={optionIndex}
                                              className="flex items-center space-x-3 rounded-lg border border-transparent p-4 transition-colors duration-200 hover:border-white/20 hover:bg-white/10"
                                          >
                                              <RadioGroupItem value={option} id={`q${question.id}-${optionIndex}`} className="border-white/40" />
                                              <Label
                                                  htmlFor={`q${question.id}-${optionIndex}`}
                                                  className="flex-1 cursor-pointer text-base text-gray-100"
                                              >
                                                  {option}
                                              </Label>
                                          </div>
                                      ))}
                                  </RadioGroup>
                              </CardContent>
                          </Card>
                      ))}
                  </div>

                  <div className="mt-12 flex justify-center gap-4">
                      <Link href="/variation-3/categories">
                          <Button variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10">
                              Back to Categories
                          </Button>
                      </Link>
                      <Button
                          onClick={handleSave}
                          size="lg"
                          className={`bg-gradient-to-r px-8 ${categoryData?.gradient} transition-opacity hover:opacity-90`}
                          disabled={Object.keys(answers).length !== currentQuestions.length}
                      >
                          Save Answers
                      </Button>
                  </div>
              </div>
          </div>
      </MainLayout>
  );
}
