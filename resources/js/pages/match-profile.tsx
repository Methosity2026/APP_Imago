import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { MessageCircle, Globe, Camera, User, Target, BarChart3, Sparkles, Briefcase } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { useEffect, useState } from "react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"

interface CriteriaDetailItem {
    MatchLabel: string
}

interface MatchProfileData {
    Avatar: string
    _Alias: string
    Age: number
    Match_Criteria: string
    Criteria_Title: string
    Bio: string
    Chat?: {
        IntroDetails?: string
    }
    Criteria_Details: {
        DISTANCE: CriteriaDetailItem
        WORK: CriteriaDetailItem
        DRINKING: CriteriaDetailItem
        HASKIDS: CriteriaDetailItem
        WANTKIDS: CriteriaDetailItem
        HEIGHT: CriteriaDetailItem
        WEIGHT: CriteriaDetailItem
        Imago: CriteriaDetailItem
        SMOKING: CriteriaDetailItem
    }
    Album: Array<{
        MediLink?: string | null
    }>
}

interface MatchProfilePageProps {
    matchId: number
}

export default function MatchProfile({ matchId }: MatchProfilePageProps) {
    const [profile, setProfile] = useState<MatchProfileData | null>(null);
    const [requestingChat, setRequestingChat] = useState(false);

    useEffect(()=>{
        console.log(matchId);
        getProfile();
    }, []);

    async function getProfile() {
        const response: any = await apiCall('get', `/match-profile?matchId=${matchId}`, {});
        console.log(response?.data);
        setProfile(response?.data ?? null);
    }

    const getQueryParam = (key: string) => {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get(key);
        } catch {
            return null;
        }
    };

    async function handleSendChatRequest() {
        const matchAlias = profile?._Alias ?? "Match";
        
        // Get current user's alias from cookie
        const getCookie = (name: string) => {
            const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
            return match ? match[2] : null;
        };
        const currentUsername = getCookie("aalias") || "User";

        setRequestingChat(true);
        try {
            // Create LOCAL room (100% reliable, no external API dependency)
            const res: any = await apiCall("post", "/chat/rooms", {
                room: `Chat with ${matchAlias}`,
                username: currentUsername,
                primary_color: "#005c4b",
                secondary_color: "#202c33"
            });

            const data = res?.data;
            console.log("Local room created:", data);

            if (data?.success && data?.join_hash) {
                // Success! Navigate directly to chat room
                window.location.href = `/chat/${data.join_hash}`;
            } else {
                console.error("Room creation failed:", data);
                alert("Failed to create chat room. Please try again.");
            }
        } catch (e) {
            console.error("Failed to create chat room", e);
            alert("Failed to create chat room. Please try again.");
        } finally {
            setRequestingChat(false);
        }
    }

    return (
        <MainLayout>
            {profile && (
                <div className="mx-auto min-h-screen bg-white">
                    {/* Header with main photo and basic info */}
                    <div className="relative">
                        <div className="bg-gray-100 dark:bg-gray-900">
                            <img src={profile.Avatar} alt="Main photo" className="h-56 w-full object-cover" />
                        </div>

                        {/* Overlay info */}
                        <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                            <div className="flex items-end justify-between">
                                <div>
                                    <h1 className="text-2xl font-bold">{profile._Alias}</h1>
                                    <p className="text-white/90">
                                        {profile.Age} • {profile.Criteria_Details.DISTANCE.MatchLabel}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-green-400">{profile.Match_Criteria}</div>
                                    <div className="text-xs text-white/90">MATCH</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Languages */}
                    {/* <div className="border-b bg-white p-4 dark:bg-gray-900">
                        <div className="mb-2 flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Languages</span>
                        </div>
                        <div className="flex gap-2">
                            {matchData.languages.map((lang, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                    {lang}
                                </Badge>
                            ))}
                        </div>
                    </div> */}

                    <div className="mb-2 flex items-center gap-2 p-4">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{profile.Criteria_Title}</span>
                    </div>

                    {/* Compact accordion sections */}
                    <Accordion type="multiple" defaultValue={['preferences']} className="bg-white px-4 dark:bg-gray-900">
                        <AccordionItem value="preferences">
                            <AccordionTrigger className="text-left">
                                <div className="flex items-center gap-2">
                                    <Target className="h-4 w-4" />
                                    Preferences
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                                        <h4 className="text-sm font-medium">{profile.Criteria_Details.WORK.MatchLabel}</h4>
                                    </div>
                                    <div>
                                        <div className="space-y-1 text-xs text-muted-foreground">
                                            <div>Drinking: {profile.Criteria_Details.DRINKING.MatchLabel}</div>
                                            <div>
                                                Kids: {profile.Criteria_Details.HASKIDS.MatchLabel}, {profile.Criteria_Details.WANTKIDS.MatchLabel}
                                            </div>
                                            <div>Height: {profile.Criteria_Details.HEIGHT.MatchLabel}</div>
                                            <div>Weight: {profile.Criteria_Details.WEIGHT.MatchLabel}</div>
                                            <div>Imago: {profile.Criteria_Details.Imago.MatchLabel}</div>
                                            <div>Smoking: {profile.Criteria_Details.SMOKING.MatchLabel}</div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="bio">
                            <AccordionTrigger className="text-left">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    About
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <p className="text-sm leading-relaxed text-muted-foreground">{profile.Bio}</p>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="photos">
                            <AccordionTrigger className="text-left">
                                <div className="flex items-center gap-2">
                                    <Camera className="h-4 w-4" />
                                    More Photos
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="grid grid-cols-3 gap-2">
                                    {profile.Album.map((photo, i) => (
                                        <div key={i} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                                            <img
                                                src={photo.MediLink || '/placeholder.svg'}
                                                alt={`Photo ${i + 2}`}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    {/* Fixed bottom button */}
                    <div className="sticky bottom-0 border-t bg-white p-4 dark:bg-gray-900">
                        <Button
                            size="lg"
                            className="w-full bg-gray-800 dark:bg-gray-950 dark:text-white"
                            onClick={handleSendChatRequest}
                            disabled={requestingChat}
                        >
                            <MessageCircle className="mr-2 h-5 w-5" />
                            {requestingChat ? <ClipLoader size={16} color="#fff" /> : "Send Chat Request"}
                        </Button>
                    </div>
                </div>
            )}
            {profile == null && (
                <div className="flex h-96 w-full items-center justify-center">
                    <ClipLoader size={50} />
                </div>
            )}
        </MainLayout>
    );
}
