import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, ChevronRight, Star } from "lucide-react"
import { Link } from "@inertiajs/react"
import clsx from "clsx"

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

    return (
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
            <Link href={href} className="block">
                <div className="flex gap-4">
                    <div className="relative flex-shrink-0">
                        <img
                            src={img}
                            alt={alias ?? "Profile"}
                            className="h-20 w-20 rounded-full object-cover ring-2 ring-white dark:ring-gray-900"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">
                                    {alias}
                                    {age ? `, ${age}` : ""}
                                </h3>
                                <div className="mt-0.5 flex items-center text-sm text-gray-500">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    <span className="truncate">{place}{dist}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <Badge variant="outline" className="mb-1 text-xs">
                                    {compatibilityScore != null ? `${compatibilityScore}%` : "—"}
                                </Badge>
                                <p className="text-xs text-gray-500">Just now</p>
                            </div>
                        </div>

                        <p className="mb-3 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{intro}</p>

                        <div className="flex items-center justify-between">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={(e) => { e.preventDefault(); onFavorite?.(id) }}
                                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                            >
                                <Star className={clsx("h-5 w-5", isFavorite ? "fill-yellow-400 text-yellow-400" : "text-gray-400")} />
                            </Button>

                            <div className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                                View Profile
                                <ChevronRight className="ml-1 h-4 w-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    )
}


