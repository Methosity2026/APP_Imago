import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MapPin, ChevronRight, Star } from "lucide-react"
import { Link } from "@inertiajs/react"
import { cn } from "@/lib/utils"

export interface MatchCardProps {
    id: number
    alias: string | null
    avatar: string | null
    age: number | null
    homeTown: string | null
    intro: string | null
    isFavorite: boolean
    compatibilityScore: number | null
    distance?: { value: number | null; measure: string | null; color: string | null }
    talktoMbrId?: number | null
    onFavorite?: (id: number) => void
}

function RadialProgress({ value = 0 }: { value: number }) {
    const radius = 24
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (value / 100) * circumference
    return (
        <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0">
            <defs>
                <linearGradient id="grad" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
            </defs>
            <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
            <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="url(#grad)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                transform="rotate(-90 32 32)"
            />
            <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="fill-foreground text-xs font-semibold">
                {value}%
            </text>
        </svg>
    )
}

export default function MatchCard({
    id,
    alias,
    avatar,
    age,
    homeTown,
    intro,
    isFavorite,
    compatibilityScore,
    distance,
    talktoMbrId,
    onFavorite,
}: MatchCardProps) {
    const place = homeTown || "Earth"
    const dist = distance?.value != null && distance?.measure ? ` • ${distance.value} ${distance.measure}` : ""
    const img = avatar ?? "/placeholder-user.jpg"
    const talktoAlias = alias ?? ""
    const href = talktoMbrId
        ? `/matches/${id}?talktoMbrId=${encodeURIComponent(String(talktoMbrId))}&talktoAlias=${encodeURIComponent(talktoAlias)}`
        : `/matches/${id}`
    const displayName = alias ?? "User"
    const displayScore = compatibilityScore ?? 0

    // Store match data in sessionStorage for profile page to use as fallback
    const handleMatchClick = () => {
        sessionStorage.setItem('currentMatch', JSON.stringify({
            id,
            alias,
            avatar,
            age,
            homeTown,
            intro,
            compatibilityScore,
            distance
        }))
    }

    return (
        <Card className="overflow-hidden border-border/40 bg-card transition-all duration-200 hover:border-border/80 hover:shadow-lg">
            <div className="bg-gradient-to-r from-pink-500 to-purple-500 px-4 py-2.5" />

            <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link href={href} onClick={handleMatchClick} className="relative flex-shrink-0 self-center sm:self-start">
                        <div className="p-0.5 rounded-full bg-gradient-to-br from-pink-500 to-purple-500">
                            <div className="rounded-full bg-background p-1">
                                <Avatar className="h-24 w-24 ring-2 ring-background">
                                    <AvatarImage src={img} alt={displayName} className="h-full w-full object-cover" />
                                    <AvatarFallback className="text-2xl">
                                        {displayName[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </div>
                    </Link>

                    <div className="flex flex-1 min-w-0">
                        <Link href={href} onClick={handleMatchClick} className="flex-1 min-w-0 space-y-3">
                            <div>
                                <h3 className="text-lg font-semibold tracking-tight truncate">
                                    {alias}
                                    {age ? `, ${age}` : ""}
                                </h3>
                                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                                    <MapPin className="h-3.5 w-3.5" />
                                    <span className="truncate">{place}{dist}</span>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                {intro || "No bio available"}
                            </p>
                        </Link>

                        <div className="flex flex-col items-end justify-between gap-3 ml-4">
                            <RadialProgress value={displayScore} />
                            <Link href={href} onClick={handleMatchClick}>
                                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hidden sm:inline-flex">
                                    View profile
                                    <ChevronRight className="ml-1 h-4 w-4" />
                                </Button>
                            </Link>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onFavorite?.(id)}
                                className={cn(
                                    "gap-1.5 w-full sm:w-auto",
                                    isFavorite
                                        ? "border-pink-200 text-pink-600 hover:bg-pink-50 dark:border-pink-500/30 dark:text-pink-400 dark:hover:bg-pink-500/10"
                                        : "border-border hover:bg-muted"
                                )}
                            >
                                <Star className={cn("h-4 w-4", isFavorite && "fill-yellow-400 text-yellow-400")} />
                                {isFavorite ? "Favorited" : "Favorite"}
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
