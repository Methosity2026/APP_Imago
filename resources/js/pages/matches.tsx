import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Heart, ListFilter } from "lucide-react"
import { EmptyState } from "@/components/empty-state"
import { useEffect, useState } from "react"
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
    const [view, setView] = useState<"all" | "favorites">("all")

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

    const handleViewChange = (newView: string) => {
        setView(newView as "all" | "favorites")
        getMatches(newView === "favorites")
    }

    const onToggleFavorite = (matchId: number) => {
        setMatches((prev) =>
            prev.map((m) => (m.id === matchId ? { ...m, isFavorite: !m.isFavorite } : m))
        )
    }

    const viewLabel = view === "all" ? "All Matches" : "Favorites"

    return (
        <MainLayout>
            <div className="bg-background text-foreground min-h-screen">
                {/* Sticky header */}
                <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/60">
                    <div className="container mx-auto px-4">
                        <div className="flex items-center justify-between h-16">
                            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                                <Heart className="h-5 w-5 stroke-pink-500" />
                                Go-imago
                            </h1>
                            <div className="flex items-center gap-2">
                                {/* Filter dropdown menu */}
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
                        </div>
                    </div>
                </header>

                {/* Main content */}
                <main className="container mx-auto p-4 md:p-6">
                    {/* Current view indicator */}
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-foreground">{viewLabel}</h2>
                        <p className="text-sm text-muted-foreground">
                            {matches.length} {matches.length === 1 ? 'match' : 'matches'}
                        </p>
                    </div>

                    {/* Match list - single column */}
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
                </main>
            </div>
        </MainLayout>
    );
}
