'use client';

import { useEffect, useMemo, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import MainLayout from '@/layouts/main-layout';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Brain, CheckCircle2, Eye, Flame, Heart, Lightbulb, Smile, Star, User } from 'lucide-react';

const STORAGE_KEY_PREFIX = 'questionnaire-progress-v3';

/** Get user-specific storage key using the `aid` cookie (MBR_ID) */
function getStorageKey(): string {
    if (typeof document === 'undefined') return STORAGE_KEY_PREFIX;
    const match = document.cookie.match(/(?:^|;\s*)aid=(\d+)/);
    const userId = match ? match[1] : 'unknown';
    return `${STORAGE_KEY_PREFIX}-${userId}`;
}

interface SavedProgress {
    answers: Record<string, Record<number, string>>;
    questionCounts?: Record<string, number>;
    lastUpdated: string;
}

interface ApiQuestion {
    id: number;
    Question: string;
}

interface ApiGroup {
    ID: number;
    Description: string;
    Question: ApiQuestion[];
}

interface ApiResponse {
    Grouping: ApiGroup[];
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

const categories = [
    { id: 'needs', name: 'Needs', description: 'Fundamental needs', icon: Heart, gradient: 'from-red-400 to-pink-400' },
    {
        id: 'complex',
        name: 'Complex',
        description: 'Psychological depth',
        icon: Brain,
        gradient: 'from-purple-400 to-indigo-400',
    },
    { id: 'beliefs', name: 'Beliefs', description: 'Core values', icon: Eye, gradient: 'from-blue-400 to-cyan-400' },
    {
        id: 'pleasure',
        name: 'Pleasure',
        description: 'Joy & satisfaction',
        icon: Smile,
        gradient: 'from-yellow-400 to-orange-400',
    },
    {
        id: 'attitude',
        name: 'Attitude',
        description: 'Life perspective',
        icon: User,
        gradient: 'from-green-400 to-emerald-400',
    },
    {
        id: 'qualities',
        name: 'Qualities',
        description: 'Personal traits',
        icon: Star,
        gradient: 'from-indigo-400 to-purple-400',
    },
    {
        id: 'sexuality',
        name: 'Sexuality',
        description: 'Sexual identity',
        icon: Flame,
        gradient: 'from-pink-400 to-rose-400',
    },
    {
        id: 'intelligence_type',
        name: 'Intelligence Type',
        description: 'Cognitive style',
        icon: Lightbulb,
        gradient: 'from-amber-400 to-yellow-400',
    },
];

export default function Questionnaire() {
    const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
    const [savedAnswers, setSavedAnswers] = useState<Record<string, Record<number, string>>>({});
    const [loading, setLoading] = useState(true);

    // Load questions count per category and saved progress
    useEffect(() => {
        // Load saved data from localStorage FIRST (instant)
        const storageKey = getStorageKey();
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const data: SavedProgress = JSON.parse(saved);
                setSavedAnswers(data.answers || {});
                // Load cached question counts for instant display
                if (data.questionCounts) {
                    setQuestionCounts(data.questionCounts);
                    setLoading(false); // Show cached data immediately
                }
            }
        } catch (e) {
            console.error('Failed to load saved data:', e);
        }

        // Fetch fresh questions in background and update cache
        (async () => {
            try {
                const res = await fetch('/api/questions');
                if (res.ok) {
                    const data: ApiResponse = await res.json();
                    const counts: Record<string, number> = {};
                    for (const group of data.Grouping || []) {
                        const categoryId = mapGroupToCategoryId(group.Description);
                        counts[categoryId] = (group.Question || []).length;
                    }
                    setQuestionCounts(counts);

                    // Cache question counts to localStorage for next visit
                    try {
                        const saved = localStorage.getItem(storageKey);
                        const existing: SavedProgress = saved ? JSON.parse(saved) : { answers: {}, lastUpdated: '' };
                        existing.questionCounts = counts;
                        existing.lastUpdated = new Date().toISOString();
                        localStorage.setItem(storageKey, JSON.stringify(existing));
                    } catch (e) {
                        console.error('Failed to cache question counts:', e);
                    }
                }
            } catch (e) {
                console.error('Failed to fetch questions:', e);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // Calculate progress for a category
    const getProgress = (categoryId: string) => {
        const total = questionCounts[categoryId] || 0;
        const answered = Object.keys(savedAnswers[categoryId] || {}).length;
        return { answered, total, percentage: total > 0 ? (answered / total) * 100 : 0 };
    };

    // Calculate overall progress
    const overallProgress = useMemo(() => {
        let totalQuestions = 0;
        let totalAnswered = 0;
        for (const cat of categories) {
            const { answered, total } = getProgress(cat.id);
            totalQuestions += total;
            totalAnswered += answered;
        }
        return {
            answered: totalAnswered,
            total: totalQuestions,
            percentage: totalQuestions > 0 ? (totalAnswered / totalQuestions) * 100 : 0,
        };
    }, [questionCounts, savedAnswers]);

    return (
        <MainLayout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                {/* Sticky Header Section */}
                <div className="sticky top-0 z-20 border-b border-white/10 bg-gray-900/80 shadow-lg shadow-black/20 backdrop-blur-xl">
                    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-6">
                        {/* Back Button */}
                        <div className="mb-3 sm:mb-4">
                            <Link
                                href="/"
                                className="inline-flex items-center rounded-md px-2 py-2 text-white transition-colors hover:bg-white/10 sm:px-4"
                            >
                                <ArrowLeft className="mr-1 h-4 w-4 sm:mr-2" />
                                <span className="text-sm sm:text-base">Back</span>
                            </Link>
                        </div>

                        {/* Title */}
                        <div className="px-2 text-center">
                            <h1 className="mb-2 text-2xl font-bold text-white sm:mb-3 sm:text-3xl lg:text-4xl">Discover Yourself</h1>
                            <p className="mx-auto max-w-xl text-sm text-gray-300 sm:text-base">
                                Embark on a journey of self-discovery through our comprehensive assessment categories
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                    {/* Overall Progress */}
                    {!loading && overallProgress.total > 0 && (
                        <div className="mx-auto mb-6 max-w-md rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-sm text-gray-300">Overall Progress</span>
                                <span className="text-sm font-medium text-white">
                                    {Math.round(overallProgress.percentage)}%
                                </span>
                            </div>
                            <Progress value={overallProgress.percentage} className="h-2 bg-white/10" indicatorClassName="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
                        </div>
                    )}

                    {/* Categories List - Single column layout */}
                    <div className="mx-auto flex max-w-md flex-col gap-4">
                        {categories.map((category) => {
                            const IconComponent = category.icon;
                            const progress = getProgress(category.id);
                            const isComplete = progress.total > 0 && progress.answered === progress.total;

                            return (
                                <Link key={category.id} href={`/questionnaire/${category.id}`}>
                                    <div className="group cursor-pointer">
                                        <div
                                            className={`relative overflow-hidden rounded-2xl border bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:bg-white/15 hover:shadow-2xl active:scale-[0.98] ${isComplete ? 'border-green-500/50 hover:bg-green-500/10' : 'border-white/20'}`}
                                        >
                                            <div
                                                className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-10`}
                                            />
                                            <div className="relative flex flex-col items-center px-4 py-6 text-center sm:py-8">
                                                {/* Completion badge */}
                                                {isComplete && (
                                                    <div className="absolute right-3 top-3">
                                                        <CheckCircle2 className="h-6 w-6 text-green-400" />
                                                    </div>
                                                )}

                                                <div
                                                    className={`mb-4 inline-flex rounded-full bg-gradient-to-br p-4 shadow-lg ${category.gradient}`}
                                                >
                                                    <IconComponent className="h-6 w-6 text-white sm:h-7 sm:w-7" />
                                                </div>
                                                <h3 className="mb-1 text-lg font-bold text-white sm:text-xl">{category.name}</h3>
                                                <p className="mb-3 text-sm text-gray-400">{category.description}</p>

                                                {/* Progress bar and count */}
                                                {!loading && progress.total > 0 && (
                                                    <div className="w-full max-w-[200px]">
                                                        <div className="mb-1.5 flex items-center justify-between">
                                                            <span className="text-xs text-gray-400">Progress</span>
                                                            <span
                                                                className={`text-xs font-medium ${isComplete ? 'text-green-400' : 'text-gray-300'}`}
                                                            >
                                                                {progress.answered}/{progress.total}
                                                            </span>
                                                        </div>
                                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                                            <div
                                                                className={`h-full rounded-full transition-all duration-500 ${
                                                                    isComplete
                                                                        ? 'bg-green-400'
                                                                        : progress.answered > 0
                                                                          ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500'
                                                                          : 'bg-transparent'
                                                                }`}
                                                                style={{ width: `${progress.percentage}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Bottom spacing for mobile */}
                    <div className="h-6 sm:h-4" />
                </div>
            </div>
        </MainLayout>
    );
}
