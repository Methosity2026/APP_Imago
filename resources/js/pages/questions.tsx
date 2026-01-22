'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import MainLayout from '@/layouts/main-layout';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Brain, Check, Eye, Flame, Heart, Lightbulb, Smile, Star, User } from 'lucide-react';

const STORAGE_KEY = 'questionnaire-progress-v3';
const API_ANSWERS_LOADED_KEY = 'questionnaire-api-loaded';

const categories = [
    { id: 'needs', name: 'Needs', icon: Heart, gradient: 'from-red-400 to-pink-400' },
    { id: 'complex', name: 'Complex', icon: Brain, gradient: 'from-purple-400 to-indigo-400' },
    { id: 'beliefs', name: 'Beliefs', icon: Eye, gradient: 'from-blue-400 to-cyan-400' },
    { id: 'pleasure', name: 'Pleasure', icon: Smile, gradient: 'from-yellow-400 to-orange-400' },
    { id: 'attitude', name: 'Attitude', icon: User, gradient: 'from-green-400 to-emerald-400' },
    { id: 'qualities', name: 'Qualities', icon: Star, gradient: 'from-indigo-400 to-purple-400' },
    { id: 'sexuality', name: 'Sexuality', icon: Flame, gradient: 'from-pink-400 to-rose-400' },
    { id: 'intelligence_type', name: 'Intelligence Type', icon: Lightbulb, gradient: 'from-amber-400 to-yellow-400' },
];

interface SavedProgress {
    answers: Record<string, Record<number, string>>;
    questionCounts?: Record<string, number>;
    lastUpdated: string;
}

function mapGroupToCategoryId(description: string) {
    const d = (description || '').toLowerCase().trim();
    const mapping: Record<string, string> = {
        pleasures: 'pleasure',
        pleasure: 'pleasure',
        needs: 'needs',
        complex: 'complex',
        beliefs: 'beliefs',
        attitude: 'attitude',
        qualities: 'qualities',
        sexuality: 'sexuality',
        'intelligence type': 'intelligence_type',
    };
    return mapping[d] || d.replace(/\s+/g, '_');
}

type ApiQuestion = {
    id: number;
    Question: string;
    Sub_Text?: string;
    Answer_1?: string;
    Answer_2?: string;
    Answer_3?: string;
};

type ApiGroup = {
    ID: number;
    Description: string;
    Explication?: string;
    ColorBackGrnd?: string;
    ColorFrame?: string;
    IconFilePath?: string;
    Question: ApiQuestion[];
};

type ApiResponse = {
    Page?: {
        Header?: string;
        SubHeader?: string;
    };
    Grouping: ApiGroup[];
};

interface QuestionsProps {
    category: string;
}

export default function Questions({ category }: QuestionsProps) {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [apiData, setApiData] = useState<ApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Get current category index and next category
    const currentIndex = categories.findIndex((c) => c.id === category);
    const nextCategory = currentIndex < categories.length - 1 ? categories[currentIndex + 1] : null;
    const isLastCategory = currentIndex === categories.length - 1;

    // Load saved answers from localStorage
    const loadSavedAnswers = useCallback(() => {
        if (typeof window === 'undefined') return {};
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const data: SavedProgress = JSON.parse(saved);
                return data.answers[category] || {};
            }
        } catch (e) {
            console.error('Failed to load saved answers:', e);
        }
        return {};
    }, [category]);

    // Save answers to localStorage
    const saveToLocalStorage = useCallback(
        (categoryAnswers: Record<number, string>) => {
            if (typeof window === 'undefined') return;
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                const data: SavedProgress = saved ? JSON.parse(saved) : { answers: {}, lastUpdated: '' };

                data.answers[category] = categoryAnswers;
                data.lastUpdated = new Date().toISOString();
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            } catch (e) {
                console.error('Failed to save answers:', e);
            }
        },
        [category],
    );

    // Load saved answers from Imago API and merge with localStorage
    const loadFromApi = useCallback(async () => {
        // Only load once per session
        if (typeof window === 'undefined') return;
        if (sessionStorage.getItem(API_ANSWERS_LOADED_KEY)) return;

        try {
            const res = await fetch('/api/questionnaire', { method: 'POST' });
            if (!res.ok) return;

            const data = await res.json();
            if (!data.QA || !Array.isArray(data.QA)) return;

            // Mark as loaded so we don't reload on every category change
            sessionStorage.setItem(API_ANSWERS_LOADED_KEY, 'true');

            // Convert QA array (indexed by question ID) to our category-based structure
            // We need the questions data to know which category each question belongs to
            const questionsRes = await fetch('/api/questions');
            if (!questionsRes.ok) return;

            const questionsData: ApiResponse = await questionsRes.json();
            const saved = localStorage.getItem(STORAGE_KEY);
            const localData: SavedProgress = saved ? JSON.parse(saved) : { answers: {}, lastUpdated: '' };

            // Map API answers to category structure
            for (const group of questionsData.Grouping || []) {
                const categoryId = mapGroupToCategoryId(group.Description);
                if (!localData.answers[categoryId]) {
                    localData.answers[categoryId] = {};
                }

                for (const q of group.Question || []) {
                    const apiAnswer = data.QA[q.id - 1]; // QA array is 0-indexed, question IDs are 1-indexed
                    if (apiAnswer && apiAnswer > 0) {
                        // Convert numeric answer (1,2,3) to the actual answer text
                        const answerKey = `Answer_${apiAnswer}` as keyof typeof q;
                        const answerText = q[answerKey];
                        if (answerText && !localData.answers[categoryId][q.id]) {
                            // Only set if not already in localStorage (localStorage takes priority)
                            localData.answers[categoryId][q.id] = answerText as string;
                        }
                    }
                }
            }

            localData.lastUpdated = new Date().toISOString();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(localData));

            // Reload current category answers
            if (localData.answers[category]) {
                setAnswers(localData.answers[category]);
            }
        } catch (e) {
            console.error('Failed to load answers from API:', e);
        }
    }, [category]);

    // Submit all answers to Imago API
    const submitToApi = useCallback(async (): Promise<{ success: boolean; newStatus?: number }> => {
        try {
            // Collect ALL answers from ALL categories in localStorage
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return { success: false };

            const data: SavedProgress = JSON.parse(saved);

            // Get questions to map answer texts back to numeric values
            const questionsRes = await fetch('/api/questions');
            if (!questionsRes.ok) return { success: false };

            const questionsData: ApiResponse = await questionsRes.json();

            // Build Question array indexed by question ID (1-99)
            const questionArray: number[] = new Array(99).fill(0);
            let answerCount = 0;

            for (const group of questionsData.Grouping || []) {
                const categoryId = mapGroupToCategoryId(group.Description);
                const categoryAnswers = data.answers[categoryId] || {};

                for (const q of group.Question || []) {
                    const answerText = categoryAnswers[q.id];
                    if (answerText) {
                        // Find which answer number (1, 2, or 3) matches the text
                        if (answerText === q.Answer_1) {
                            questionArray[q.id - 1] = 1;
                            answerCount++;
                        } else if (answerText === q.Answer_2) {
                            questionArray[q.id - 1] = 2;
                            answerCount++;
                        } else if (answerText === q.Answer_3) {
                            questionArray[q.id - 1] = 3;
                            answerCount++;
                        }
                    }
                }
            }

            // Submit to API
            const res = await fetch('/api/questionnaire', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    AnswerCount: answerCount,
                    Question: questionArray,
                }),
            });

            if (!res.ok) return { success: false };

            const result = await res.json();
            return {
                success: result.Confirmation === true || result.Confirmation === 1,
                newStatus: result.CurrentStatus
            };
        } catch (e) {
            console.error('Failed to submit answers to API:', e);
            return { success: false };
        }
    }, []);

    // Fetch questions from API
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await fetch('/api/questions');
                if (!res.ok) throw new Error(`Failed to load questions (${res.status})`);
                setApiData(await res.json());
            } catch (e: unknown) {
                const errorMessage = e instanceof Error ? e.message : 'Failed to load questions';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // Load saved answers when category changes
    useEffect(() => {
        const saved = loadSavedAnswers();
        setAnswers(saved);
    }, [category, loadSavedAnswers]);

    // Load answers from API on first mount (sync with Imago)
    useEffect(() => {
        loadFromApi();
    }, [loadFromApi]);

    const questionsByCategory = useMemo(() => {
        const out: Record<string, { id: number; question: string; options: string[] }[]> = {};
        for (const group of apiData?.Grouping || []) {
            const key = mapGroupToCategoryId(group.Description);
            out[key] = (group.Question || []).map((q) => ({
                id: q.id,
                question: q.Question,
                options: [q.Answer_1, q.Answer_2, q.Answer_3].filter(Boolean) as string[],
            }));
        }
        return out;
    }, [apiData]);

    const currentQuestions = questionsByCategory[category] || [];
    const categoryData = categories.find((cat) => cat.id === category);

    const progress = currentQuestions.length ? (Object.keys(answers).length / currentQuestions.length) * 100 : 0;

    const handleAnswerChange = (questionId: number, answer: string) => {
        setAnswers((prev) => {
            const updated = { ...prev, [questionId]: answer };
            // Auto-save on each answer change
            saveToLocalStorage(updated);
            return updated;
        });
    };

    const handleSave = () => {
        saveToLocalStorage(answers);
        setSaveMessage('Answers saved!');
        setTimeout(() => setSaveMessage(null), 2000);
    };

    const handleNextCategory = () => {
        // Save current answers before navigating
        saveToLocalStorage(answers);
        if (nextCategory) {
            router.visit(`/questionnaire/${nextCategory.id}`);
        } else {
            // Last category - go back to categories with completion
            router.visit('/questionnaire');
        }
    };

    if (loading) {
        return (
            <MainLayout>
                <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
                    <div className="text-center">
                        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white"></div>
                        <p className="text-lg text-white">Loading questions…</p>
                    </div>
                </div>
            </MainLayout>
        );
    }

    if (error) {
        return (
            <MainLayout>
                <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
                    <div className="text-center">
                        <p className="mb-4 text-lg text-red-400">Error: {error}</p>
                        <Button onClick={() => window.location.reload()} variant="outline" className="border-white/30 text-white">
                            Try Again
                        </Button>
                    </div>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                {/* STICKY HEADER - Glassmorphism */}
                <div className="sticky top-0 z-20 border-b border-white/10 bg-gray-900/70 shadow-lg shadow-black/20 backdrop-blur-xl">
                    <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 sm:py-5">
                        {/* Top row: Back button + Icon + Title */}
                        <div className="mb-3 flex items-center gap-4 sm:gap-5">
                            <Link
                                href="/questionnaire"
                                className="inline-flex h-8 items-center justify-center rounded-md px-2 text-white transition-colors hover:bg-white/10"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>

                            {categoryData && (
                                <div
                                    className={`flex-shrink-0 rounded-full bg-gradient-to-br p-2 shadow-md sm:p-2.5 ${categoryData.gradient}`}
                                >
                                    <categoryData.icon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <h1 className="text-lg font-bold text-white sm:text-xl md:text-2xl">
                                    {categoryData?.name ?? category} Assessment
                                </h1>
                                <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">Complete all questions to finish this section</p>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="flex items-center gap-3">
                            <Progress value={progress} className="h-2 flex-1 bg-white/10 sm:h-2.5" indicatorClassName="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
                            <span className="whitespace-nowrap text-xs font-medium text-gray-300 sm:text-sm">
                                {Object.keys(answers).length}/{currentQuestions.length}
                            </span>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 sm:py-6">
                    {/* Questions List */}
                    <div className="space-y-4 sm:space-y-6">
                        {currentQuestions.map((question, index) => {
                            const isSelected = answers[question.id] !== undefined;
                            return (
                                <Card
                                    key={question.id}
                                    className="overflow-hidden border-white/20 bg-white/10 text-white backdrop-blur-sm"
                                >
                                    <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-4">
                                        <CardTitle className="text-base leading-relaxed sm:text-lg">
                                            <div className="flex gap-3 sm:gap-4">
                                                {/* Question number badge */}
                                                <span
                                                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white sm:h-10 sm:w-10 sm:text-sm ${categoryData?.gradient}`}
                                                >
                                                    {index + 1}
                                                </span>
                                                {/* Question text */}
                                                <span className="pt-1 sm:pt-1.5">{question.question}</span>
                                            </div>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-2 sm:p-6 sm:pt-2">
                                        <RadioGroup
                                            value={answers[question.id] || ''}
                                            onValueChange={(value) => handleAnswerChange(question.id, value)}
                                            className="space-y-2 sm:space-y-3"
                                        >
                                            {question.options.map((option, optionIndex) => {
                                                const isOptionSelected = answers[question.id] === option;
                                                return (
                                                    <div
                                                        key={optionIndex}
                                                        className={`flex cursor-pointer items-center space-x-3 rounded-lg p-3 transition-all duration-300 sm:p-4 ${
                                                            isOptionSelected
                                                                ? 'shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                                                                : 'border border-transparent hover:scale-[1.02] hover:border-white/20 hover:bg-white/10 active:bg-white/15'
                                                        }`}
                                                        style={
                                                            isOptionSelected
                                                                ? {
                                                                      background:
                                                                          'linear-gradient(rgb(31,41,55), rgb(31,41,55)) padding-box, linear-gradient(to right, #ec4899, #a855f7, #6366f1) border-box',
                                                                      border: '2px solid transparent',
                                                                      borderRadius: '0.5rem',
                                                                  }
                                                                : undefined
                                                        }
                                                    >
                                                        <RadioGroupItem
                                                            value={option}
                                                            id={`q${question.id}-${optionIndex}`}
                                                            className="h-5 w-5 border-white/40 sm:h-4 sm:w-4"
                                                        />
                                                        <Label
                                                            htmlFor={`q${question.id}-${optionIndex}`}
                                                            className="flex-1 cursor-pointer text-sm text-gray-100 sm:text-base"
                                                        >
                                                            {option}
                                                        </Label>
                                                    </div>
                                                );
                                            })}
                                        </RadioGroup>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-8 flex flex-col gap-3 sm:mt-12">
                        {/* Save message toast */}
                        {saveMessage && (
                            <div className="flex items-center justify-center gap-2 rounded-lg border border-green-500/40 bg-green-500/20 px-4 py-2 text-sm text-green-400">
                                <Check className="h-4 w-4" />
                                {saveMessage}
                            </div>
                        )}

                        {/* Save + Next Category */}
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button
                                onClick={handleSave}
                                size="lg"
                                className="h-11 w-full rounded-lg border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:flex-1"
                            >
                                <Check className="mr-2 h-4 w-4" />
                                Save Answers ({Object.keys(answers).length}/{currentQuestions.length})
                            </Button>

                            <Button
                                onClick={handleNextCategory}
                                size="lg"
                                className="h-11 w-full rounded-lg bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white shadow-md transition-all hover:brightness-110 sm:flex-1"
                            >
                                {isLastCategory ? (
                                    <>
                                        Complete Questionnaire
                                        <Check className="ml-2 h-4 w-4" />
                                    </>
                                ) : (
                                    <>
                                        Next Category
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Bottom spacing for mobile */}
                    <div className="h-8 sm:h-4" />
                </div>
            </div>
        </MainLayout>
    );
}
