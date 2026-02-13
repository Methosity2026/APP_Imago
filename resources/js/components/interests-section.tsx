import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Palette } from "lucide-react"

interface InterestsSectionProps {
    isDarkMode?: boolean
    interests?: string[]
}

export function InterestsSection({ isDarkMode = false, interests = [] }: InterestsSectionProps) {
    if (!interests || interests.length === 0) {
        return null
    }

    return (
        <Card
            className={`${isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-card border-border/40"
                } hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)] transition-all duration-300 border hover:border-purple-500/50`}
        >
            <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${isDarkMode ? "text-white" : "text-foreground"}`}>
                    <Palette className="h-5 w-5 text-purple-500" />
                    Interests & Hobbies
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {interests.map((interest, index) => (
                        <Badge
                            key={index}
                            variant="outline"
                            className={`
                                px-3 py-1.5 text-sm font-medium rounded-full cursor-pointer
                                transition-all duration-200 hover:scale-105
                                ${isDarkMode
                                    ? "border-zinc-700 text-gray-300 hover:border-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:via-purple-500 hover:to-blue-500 hover:text-white"
                                    : "border-border/50 text-foreground hover:border-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:via-purple-500 hover:to-blue-500 hover:text-white"
                                }
                            `}
                        >
                            {interest}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
