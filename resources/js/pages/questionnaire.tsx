'use client';

import { Button } from '@/components/ui/button';
import MainLayout from '@/layouts/main-layout';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Brain, Eye, Flame, Heart, Smile, Star, User } from 'lucide-react';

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
];

export default function Questionnaire() {
    return (
        <MainLayout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                <div className="mx-auto max-w-6xl px-6 py-12">
                    <div className="mb-8">
                        <Link href="/">
                            <Button variant="ghost" className="mb-6 text-white hover:bg-white/10">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Home
                            </Button>
                        </Link>
                    </div>

                    <div className="mb-16 text-center">
                        <h1 className="mb-6 text-5xl font-bold text-white">Discover Yourself</h1>
                        <p className="mx-auto max-w-2xl text-xl text-gray-300">
                            Embark on a journey of self-discovery through our comprehensive assessment categories
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {categories.map((category) => {
                            const IconComponent = category.icon;
                            return (
                                <Link key={category.id} href={`/questionnaire/${category.id}`}>
                                    <div className="group cursor-pointer">
                                        <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:bg-white/20 hover:shadow-2xl">
                                            <div
                                                className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-20`}
                                            />
                                            <div className="relative p-8 text-center">
                                                <div className={`inline-flex rounded-full bg-gradient-to-br p-4 ${category.gradient} mb-6 shadow-lg`}>
                                                    <IconComponent className="h-8 w-8 text-white" />
                                                </div>
                                                <h3 className="mb-3 text-xl font-bold text-white">{category.name}</h3>
                                                <p className="text-sm text-gray-300">{category.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
