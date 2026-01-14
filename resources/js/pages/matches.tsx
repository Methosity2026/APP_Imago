import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, ChevronRight, Star } from "lucide-react"
import { EmptyState } from "@/components/empty-state"
import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import MainLayout from "@/layouts/main-layout"
import { apiCall } from "@/api"
import { ClipLoader } from 'react-spinners';
import MatchCard from "@/components/match-card"

// Normalized shape from backend MatchResource
interface MatchItem {
    id: number
    alias: string | null
    avatar: string | null
    age: number | null
    homeTown: string | null
    intro: string | null
    isFavorite: boolean
    compatibilityScore: number | null
    distance: { value: number | null; measure: string | null; color: string | null }
    talktoMbrId?: number | null
}

export default function ListMatches() {
    const [loading, setLoading] = useState(true)
    const [matches, setMatches] = useState<MatchItem[]>([])

    const getCookie = (name: string) => {
        return document.cookie
            .split("; ")
            .find((row) => row.startsWith(`${name}=`))
            ?.split("=")[1]
    }

    async function getMatches(onlyFavorites = false) {
        setMatches([])
        setLoading(true)
        try {
            const mbrIdRaw = getCookie("aid")
            const token = getCookie("atoken")
            const mbrId = mbrIdRaw ? Number(mbrIdRaw) : null

            if (!mbrId || !token) {
                // Not logged in (or cookies missing)
                setMatches([])
                return
            }

            const response: any = await apiCall('post', '/matches', {
                MBR_ID: mbrId,
                MBR_TOKEN: token,
                OnlyFavorite: onlyFavorites ? 1 : 0,
            })
            // Support both shapes: array at root OR { data: [...] }
            const raw = response?.data
            const list: MatchItem[] = Array.isArray(raw) ? raw : (raw?.data ?? [])
            setMatches(Array.isArray(list) ? list : [])
        } catch (err) {
            console.error('Failed to fetch matches', err)
            setMatches([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getMatches()
    }, [])

    const onToggleFavorite = (matchId: number) => {
        setMatches((prev) =>
            prev.map((m) => (m.id === matchId ? { ...m, isFavorite: !m.isFavorite } : m))
        )
    }

    return (
        <MainLayout>
            <div className="p-4">
                <Tabs defaultValue="matches" className="w-full">
                    <TabsList className="mb-6 grid grid-cols-2">
                        <TabsTrigger
                            onClick={() => {
                                getMatches(false);
                            }}
                            value="matches"
                        >
                            All Matches
                        </TabsTrigger>
                        <TabsTrigger
                            onClick={() => {
                                getMatches(true);
                            }}
                            value="favorites"
                        >
                            Favorites
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="matches" className="space-y-2">
                        {loading ? (
                            <div className="my-22 flex items-center justify-center">
                                <ClipLoader loading={loading} size={50} aria-label="Loading Spinner" data-testid="loader" />
                            </div>
                        ) : matches.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {matches.map((m) => (
                                    <MatchCard
                                        key={m.id}
                                        id={m.id}
                                        alias={m.alias}
                                        avatar={m.avatar}
                                        age={m.age}
                                        homeTown={m.homeTown}
                                        intro={m.intro}
                                        isFavorite={m.isFavorite}
                                        compatibilityScore={m.compatibilityScore}
                                        distance={m.distance}
                                        talktoMbrId={m.talktoMbrId ?? null}
                                        onFavorite={(id) => onToggleFavorite(id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState type="matches" />
                        )}
                    </TabsContent>

                    <TabsContent value="favorites" className="space-y-2">
                        {loading ? (
                            <div className="my-22 flex items-center justify-center">
                                <ClipLoader loading={loading} size={50} aria-label="Loading Spinner" data-testid="loader" />
                            </div>
                        ) : matches.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {matches.map((m) => (
                                    <MatchCard
                                        key={m.id}
                                        id={m.id}
                                        alias={m.alias}
                                        avatar={m.avatar}
                                        age={m.age}
                                        homeTown={m.homeTown}
                                        intro={m.intro}
                                        isFavorite={m.isFavorite}
                                        compatibilityScore={m.compatibilityScore}
                                        distance={m.distance}
                                        talktoMbrId={m.talktoMbrId ?? null}
                                        onFavorite={(id) => onToggleFavorite(id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState type="favorites" />
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </MainLayout>
    );
}

function MatchListItem({ match, onToggleFavorite }: { match: MatchItem; onToggleFavorite: (id: number) => void }) {
    const avatar = match.avatar ?? '/placeholder-user.jpg'
    const location = match.homeTown || 'Earth'
    const distanceText = match.distance?.value != null && match.distance?.measure
        ? ` (${match.distance.value} ${match.distance.measure})`
        : ''

    return (
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
            <Link href={`/matches/${match.id}`}>
                <div className="flex gap-4">
                    {/* Profile Image */}
                    <div className="relative flex-shrink-0">
                        <img src={avatar} alt={match.alias ?? 'Profile'} className="h-20 w-20 rounded-full object-cover" />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">{match.alias}{match.age ? `, ${match.age}` : ''}</h3>
                                <div className="flex items-center text-sm text-gray-500">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    {location}{distanceText}
                                </div>
                            </div>
                            <div className="text-right">
                                <Badge variant="outline" className="mb-1 text-xs">
                                    {match.compatibilityScore != null ? `${match.compatibilityScore}%` : '—'}
                                </Badge>
                                <p className="text-xs text-gray-500">Just now</p>
                            </div>
                        </div>

                        <p className="mb-3 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{match.intro}</p>

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); onToggleFavorite(match.id); }}>
                                {match.isFavorite ? (
                                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                                    ) : (
                                    <Star className="h-5 w-5 text-gray-400" />
                                    )}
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
