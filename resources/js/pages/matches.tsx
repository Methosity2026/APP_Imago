import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Star, MapPin, Circle, ChevronRight } from "lucide-react"
import { matchesData } from "@/data/matches"
import { EmptyState } from "@/components/empty-state"
import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import MainLayout from "@/layouts/main-layout"
import { apiCall } from "@/api"
import { ClipLoader } from 'react-spinners';

export default function ListMatches() {
    const [loading, setLoading] = useState(true);
    const [matches, setMatches] = useState([]);
    const favoriteMatches = useState([]);

    async function getMatches(onlyFavorites) {
        setMatches([]);
        setLoading(true);
        const response: Object = await apiCall('get', `/matches?onlyFavorites=${onlyFavorites ? 1:0}`, {});
        console.log(response.data);
        setMatches(response.data ? response.data:[]);
        setLoading(false);
    }

    useEffect(() => {
        getMatches();
    }, []);

    const onToggleFavorite = (matchId: string) => {
        setMatches(
            matchesData.map((match) =>
            match.id === matchId
              ? {
                  ...match.person,
                  isFavorite: !match.person.isFavorite,
                  id: match.id,
                  timestamp: match.timestamp,
                  matchReason: match.matchReason,
                }
              : match,
          ),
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
                        {matches.length > 0 ? (
                            matches.map((match) => <MatchListItem key={match.id} match={match} onToggleFavorite={onToggleFavorite} />)
                        ) : loading ? (
                            <div className="my-22 flex items-center justify-center">
                                <ClipLoader loading={loading} size={50} aria-label="Loading Spinner" data-testid="loader" />
                            </div>
                        ) : (
                            <EmptyState type="matches" />
                        )}
                    </TabsContent>

                    <TabsContent value="favorites" className="space-y-2">
                        {matches.length > 0 ? (
                            matches.map((match) => <MatchListItem key={match.id} match={match} onToggleFavorite={onToggleFavorite} />)
                        ) : loading ? (
                            <div className="my-22 flex items-center justify-center">
                                <ClipLoader loading={loading} size={50} aria-label="Loading Spinner" data-testid="loader" />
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

function MatchListItem({ match, onToggleFavorite }: { match: any; onToggleFavorite: (id: string) => void }) {
    const { person, timestamp } = match


    return (
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-950">
            <Link href={`/matches/${match.Match_ID}`}>
                {' '}
                <div className="flex gap-3">
                    {/* Profile Image */}
                    <div className="relative flex-shrink-0">
                        <img src={`${match.Avatar_Link}`} alt={match.Alias} className="h-16 w-16 rounded-full object-cover" />
                        <div className="absolute -right-1 -bottom-1"></div>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">{match.Alias}</h3>
                                <div className="flex items-center text-sm text-gray-500">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    {match.HomeTown ? match.HomeTown : 'Earth'}
                                </div>
                            </div>
                            <div className="text-right">
                                <Badge variant="outline" className="mb-1 text-xs">
                                    {match.Match_Imago}
                                </Badge>
                                <p className="text-xs text-gray-500">{timestamp}</p>
                            </div>
                        </div>

                        <p className="mb-2 line-clamp-1 text-sm text-gray-600">{match.ATT_Intro}</p>

                        {/* Interests */}
                        {/* <div className="mb-3 flex flex-wrap gap-1">
                            {person.interests.slice(0, 3).map((interest, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                    {interest}
                                </Badge>
                            ))}
                        </div> */}

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                {/* <Button variant="ghost" size="sm" onClick={() => onToggleFavorite(match.id)} className="p-2">
                                    {person.isFavorite ? (
                                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                    ) : (
                                        <Star className="h-4 w-4 text-gray-400" />
                                    )}
                                </Button> */}

                                {/* <Button size="sm" className="px-3">
                                    <MessageCircle className="mr-1 h-4 w-4" />
                                    {person.hasMessaged ? 'Chat' : 'Message'}
                                </Button> */}
                            </div>

                            <Button variant="ghost" size="sm" className="p-2">
                                <ChevronRight className="h-4 w-4 text-gray-400" />
                            </Button>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
}
