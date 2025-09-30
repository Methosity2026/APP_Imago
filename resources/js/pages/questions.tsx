"use client"

import { useState, useEffect } from "react"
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

export default function Questions(props) {
    const category = props.category as string;
    const [answers, setAnswers] = useState<Record<number, string>>({})
    const [apiData, setApiData] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Fetch questions from API
    const fetchQuestions = async () => {
        try {
            setLoading(true)
            setError(null)
            const response = await fetch('/api/questions')
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            const data = await response.json()
            setApiData(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch questions')
            console.error('Error fetching questions:', err)
        } finally {
            setLoading(false)
        }
    }

    // Fetch data on component mount
    useEffect(() => {
        fetchQuestions()
    }, [])

    const transformedCategories = apiData?.Grouping?.map((group: any) => {
        const descriptionMapping: Record<string, string> = {
            'pleasures': 'pleasure',
            'needs': 'needs',
            'complex': 'complex',
            'beliefs': 'beliefs',
            'attitude': 'attitude',
            'qualities': 'qualities',
            'sexuality': 'sexuality',
            'intelligence type': 'intelligence_type'
        }

        const apiDescription = group.Description.toLowerCase()
        const mappedId = descriptionMapping[apiDescription] || apiDescription

        const categoryInfo = categories.find(cat => cat.id === mappedId)
        return {
            id: mappedId,
            name: group.Description,
            icon: categoryInfo?.icon || Heart,
            gradient: categoryInfo?.gradient || "from-red-400 to-pink-400"
        }
    }) || []

    const transformedQuestions = apiData?.Grouping?.reduce((acc: any, group: any) => {
        const descriptionMapping: Record<string, string> = {
            'pleasures': 'pleasure',
            'needs': 'needs',
            'complex': 'complex',
            'beliefs': 'beliefs',
            'attitude': 'attitude',
            'qualities': 'qualities',
            'sexuality': 'sexuality',
            'intelligence type': 'intelligence_type'
        }

        const apiDescription = group.Description.toLowerCase()
        const categoryKey = descriptionMapping[apiDescription] || apiDescription

        acc[categoryKey] = group.Question.map((q: any) => ({
            id: q.id,
            question: q.Question,
            options: [q.Answer_1, q.Answer_2, q.Answer_3].filter(Boolean)
        }))
        return acc
    }, {}) || {}

    const currentQuestions = transformedQuestions[category as keyof typeof transformedQuestions] || []
    const categoryData = transformedCategories.find((cat: any) => cat.id === category) || categories.find((cat) => cat.id === category)
    const progress = currentQuestions.length > 0 ? (Object.keys(answers).length / currentQuestions.length) * 100 : 0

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
                    {loading ? (
                        <div className="flex min-h-[60vh] items-center justify-center">
                            <div className="text-center">
                                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-white"></div>
                                <p className="text-lg text-white">Loading questions...</p>
                            </div>
                        </div>
                    ) : error || currentQuestions.length === 0 ? (
                        <div className="flex min-h-[60vh] items-center justify-center">
                            <div className="text-center">
                                <p className="mb-4 text-lg text-red-400">{error || `No questions found for category: ${category}`}</p>
                                <Button onClick={fetchQuestions} className="bg-white text-gray-900 hover:bg-gray-100">
                                    Try Again
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <Link href="/questionnaire">
                                    <Button variant="ghost" className="mb-6 text-white bg-white-gray-500">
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
                                {currentQuestions.length > 0 ? (
                                    currentQuestions.map((question: any, index: number) => (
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
                                                    {question.options.map((option: any, optionIndex: number) => (
                                                        <div
                                                            key={optionIndex}
                                                            className="flex items-center space-x-3 rounded-lg border border-transparent p-4 transition-colors duration-200 hover:border-white/20 hover:bg-white/10"
                                                        >
                                                            <RadioGroupItem
                                                                value={option}
                                                                id={`q${question.id}-${optionIndex}`}
                                                                className="border-white/40"
                                                            />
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
                                    ))
                                ) : (
                                    <div className="py-12 text-center">
                                        <p className="text-lg text-gray-300">No questions available for this category.</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-12 flex justify-center gap-4">
                                <Link href="/questionnaire">
                                    <Button variant="outline" size="lg" className="border-white/30 text-white bg-gray-500">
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
                        </>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
