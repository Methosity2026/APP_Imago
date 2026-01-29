import { Button } from "@/components/ui/button"
import { ListFilter } from "lucide-react"
import { EmptyState } from "@/components/empty-state"
import { useEffect, useState } from "react"
import MainLayout from "@/layouts/main-layout"
import { apiCall } from "@/api"
import { ClipLoader } from 'react-spinners'
import MatchCard from "@/components/match-card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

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
    const [view, setView] = useState<"all" | "favorites">("all")

    const getCookie = (name: string) => {
        return document.cookie
            .split("; ")
            .find((row) => row.startsWith(`${name}=`))
            ?.split("=")[1]
    }

    // Get favorites from cookie (local storage for demo)
    const getFavoritesFromCookie = (): number[] => {
        const cookie = getCookie('favorites')
        if (!cookie) return []
        try {
            return JSON.parse(decodeURIComponent(cookie))
        } catch {
            return []
        }
    }

    // Save favorites to cookie
    const saveFavoritesToCookie = (favoriteIds: number[]) => {
        document.cookie = `favorites=${encodeURIComponent(JSON.stringify(favoriteIds))};path=/;max-age=31536000`
    }

    async function getMatches(onlyFavorites = false) {
        setMatches([])
        setLoading(true)
        try {
            const mbrIdRaw = getCookie("aid")
            const token = getCookie("atoken")
            const mbrId = mbrIdRaw ? Number(mbrIdRaw) : null

            if (!mbrId || !token) {
                setMatches([])
                return
            }

            // Always fetch ALL matches, we filter locally for favorites
            const response: any = await apiCall('post', '/matches', {
                MBR_ID: mbrId,
                MBR_TOKEN: token,
                OnlyFavorite: 0, // Always 0 - we filter locally using cookies
            })
            const raw = response?.data
            const list: MatchItem[] = Array.isArray(raw) ? raw : (raw?.data ?? [])

            // Merge with local cookie favorites
            const localFavorites = getFavoritesFromCookie()
            const mergedList = (Array.isArray(list) ? list : []).map(m => ({
                ...m,
                isFavorite: localFavorites.includes(m.id)
            }))

            // Filter locally if viewing favorites only
            if (onlyFavorites) {
                setMatches(mergedList.filter(m => m.isFavorite))
            } else {
                setMatches(mergedList)
            }
        } catch (err) {
            console.error('Failed to fetch matches', err)
            setMatches([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getMatches(view === "favorites")
    }, [view])

    const onToggleFavorite = async (matchId: number) => {
        const match = matches.find((m) => m.id === matchId)
        if (!match) return

        const newFavoriteState = !match.isFavorite

        // Save to cookie (local storage for demo)
        const currentFavorites = getFavoritesFromCookie()
        const updatedFavorites = newFavoriteState
            ? [...currentFavorites, matchId]
            : currentFavorites.filter(id => id !== matchId)
        saveFavoritesToCookie(updatedFavorites)

        // Update UI
        setMatches((prev) =>
            prev.map((m) => (m.id === matchId ? { ...m, isFavorite: newFavoriteState } : m))
        )

        // Try Imago API (will fail silently - that's OK for demo)
        try {
            await apiCall('put', '/favorite', {
                Match_ID: matchId,
                InFavorite: newFavoriteState ? 1 : 0
            })
        } catch (err) {
            console.log('Imago API not available, using local cookie storage')
        }
    }

    const handleViewChange = (newView: string) => {
        setView(newView as "all" | "favorites")
    }

    const viewLabel = view === "all" ? "All Matches" : "Favorites"

    return (
        <MainLayout>
            <div className="p-4 md:p-6">
                {/* Header with filter dropdown */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-foreground">{viewLabel}</h2>
                        <p className="text-sm text-muted-foreground">
                            {loading ? "Loading..." : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
                        </p>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                                <ListFilter className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>View</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuRadioGroup value={view} onValueChange={handleViewChange}>
                                <DropdownMenuRadioItem value="all">
                                    All Matches
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="favorites">
                                    Favorites
                                </DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* Match list */}
                {loading ? (
                    <div className="my-22 flex items-center justify-center">
                        <ClipLoader loading={loading} size={50} aria-label="Loading Spinner" data-testid="loader" />
                    </div>
                ) : matches.length > 0 ? (
                    <div className="space-y-6">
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
                    <EmptyState type={view === "favorites" ? "favorites" : "matches"} />
                )}
            </div>
        </MainLayout>
    )
}
