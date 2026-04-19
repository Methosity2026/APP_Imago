import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChatCard } from "@/components/chat-card.tsx"
import { InterestsSection } from "@/components/interests-section.tsx"
import { normalizeMatchProfile, type NormalizedProfile } from "@/utils/profile-normalizer"
import {
    ChevronLeft,
    Heart,
    Globe,
    Camera,
    MapPin,
    Sparkles,
    Cake,
    Scale,
    Ruler,
    Baby,
    Cigarette,
    Wine,
    Briefcase,
    Star,
    CheckCircle2,
} from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { useEffect, useState } from "react"
import { apiCall } from "@/api"
import { ClipLoader } from "react-spinners"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface CriteriaDetailItem {
    MatchLabel: string
    MatchResult?: boolean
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
    const [profile, setProfile] = useState<MatchProfileData | null>(null)
    const [normalizedProfile, setNormalizedProfile] = useState<NormalizedProfile | null>(null)
    const [requestingChat, setRequestingChat] = useState(false)
    const [isFavorite, setIsFavorite] = useState(false)
    const [hoveredPhoto, setHoveredPhoto] = useState<number | null>(null)
    const [animatedMatch, setAnimatedMatch] = useState(0)
    const [animatedImago, setAnimatedImago] = useState(0)
    const [currentImageIndex, setCurrentImageIndex] = useState(0)
    const [isDarkMode, setIsDarkMode] = useState(false)
    const [loadingError, setLoadingError] = useState(false)

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            const isDark = document.documentElement.classList.contains('dark')
            setIsDarkMode(isDark)
        }

        checkDarkMode()

        // Watch for theme changes
        const observer = new MutationObserver(checkDarkMode)
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        })

        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        console.log(matchId)
        getProfile()
    }, [])

    async function getProfile() {
        // Get stored match data from sessionStorage (set when clicking from matches page)
        const stored = sessionStorage.getItem('currentMatch')
        const matchData = stored ? JSON.parse(stored) : null

        try {
            const response: any = await apiCall('get', `/match-profile?matchId=${matchId}`, {})
            let apiData = response?.data ?? null

            // Check for API errors or incomplete data
            if (!apiData || apiData?.fault || apiData?.error) {
                // If API fails but we have matches data, use it as fallback
                if (matchData) {
                    apiData = {
                        _Alias: matchData.alias,
                        Age: matchData.age,
                        Avatar: matchData.avatar,
                        Bio: matchData.intro || "",
                        Match_Criteria: matchData.compatibilityScore ? `${matchData.compatibilityScore}%` : "0%",
                        Criteria_Details: { DISTANCE: { MatchLabel: matchData.distance?.value ? `${matchData.distance.value} ${matchData.distance.measure}` : "" } },
                        Album: []
                    }
                } else {
                    setLoadingError(true)
                    return
                }
            }

            // Merge API data with matches data (matches data as fallback for missing fields)
            const safeData = {
                _Alias: apiData?._Alias || matchData?.alias || "Unknown",
                Age: apiData?.Age || matchData?.age || 0,
                Avatar: apiData?.Avatar || matchData?.avatar || "/placeholder.svg",
                Bio: apiData?.Bio || matchData?.intro || "",
                ...apiData // Keep all other API fields
            }

            setProfile(safeData)

            // Transform API data for UI rendering
            try {
                const normalized = normalizeMatchProfile(safeData, {
                    homeTown: matchData?.homeTown || ''
                })
                setNormalizedProfile(normalized)
                setIsFavorite(normalized.isFavorite)

                // Animate match scores after data loads
                setTimeout(() => {
                    setAnimatedMatch(normalized.matchCriteria)
                    setAnimatedImago(normalized.matchImago)
                }, 500)
            } catch (normalizationError) {
                console.error("Profile normalization failed")
                setLoadingError(true)
            }
        } catch (error) {
            console.error("Failed to load profile")
            // If API completely fails but we have matches data, try to use it
            if (matchData) {
                try {
                    const fallbackData = {
                        _Alias: matchData.alias,
                        Age: matchData.age,
                        Avatar: matchData.avatar,
                        Bio: matchData.intro || "",
                        Match_Criteria: matchData.compatibilityScore ? `${matchData.compatibilityScore}%` : "0%",
                        Criteria_Details: {},
                        Album: []
                    }
                    const normalized = normalizeMatchProfile(fallbackData, {
                        homeTown: matchData.homeTown || ''
                    })
                    setNormalizedProfile(normalized)
                    setIsFavorite(false)
                    setTimeout(() => {
                        setAnimatedMatch(normalized.matchCriteria)
                        setAnimatedImago(normalized.matchImago)
                    }, 500)
                } catch {
                    setLoadingError(true)
                }
            } else {
                setLoadingError(true)
            }
        }
    }

    async function handleSendChatRequest() {
        const matchAlias = profile?._Alias ?? "Match"

        // Get current user's alias from cookie
        const getCookie = (name: string) => {
            const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
            return match ? match[2] : null
        }
        const currentUsername = getCookie("aalias") || "User"

        setRequestingChat(true)
        try {
            // Create LOCAL room (100% reliable, no external API dependency)
            const res: any = await apiCall("post", "/chat/rooms", {
                room: `Chat with ${matchAlias}`,
                username: currentUsername,
                primary_color: "#005c4b",
                secondary_color: "#202c33"
            })

            const data = res?.data
            console.log("Local room created:", data)

            if (data?.success && data?.join_hash) {
                // Success! Navigate directly to chat room
                window.location.href = `/chat/${data.join_hash}`
            } else {
                console.error("Room creation failed:", data)
                alert("Failed to create chat room. Please try again.")
            }
        } catch (e) {
            console.error("Failed to create chat room", e)
            alert("Failed to create chat room. Please try again.")
        } finally {
            setRequestingChat(false)
        }
    }

    if (loadingError) {
        return (
            <MainLayout>
                <div className="flex flex-col items-center justify-center h-96 w-full bg-background px-4">
                    <div className="text-center space-y-4">
                        <p className="text-lg font-medium text-foreground">Unable to load profile</p>
                        <p className="text-sm text-muted-foreground">This profile may have incomplete data</p>
                        <Button onClick={() => window.history.back()} variant="outline">
                            <ChevronLeft className="mr-2 h-4 w-4" />
                            Go Back
                        </Button>
                    </div>
                </div>
            </MainLayout>
        )
    }

    if (!normalizedProfile) {
        return (
            <MainLayout>
                <div className="flex h-96 w-full items-center justify-center bg-background">
                    <ClipLoader size={50} />
                </div>
            </MainLayout>
        )
    }

    // Combine avatar and album photos for gallery
    const galleryImages = [
        normalizedProfile.avatar,
        ...normalizedProfile.album.map(photo => photo.url)
    ].filter(url => url && url !== '/placeholder.svg')  // Remove invalid URLs

    // Only show segmented progress if more than 1 image
    const showProgress = galleryImages.length > 1

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length)
    }

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
    }

    const renderCriteriaItem = (key: string, value: string, colorCode?: string) => {
        const icons: { [key: string]: typeof Cake } = {
            AGE: Cake,
            WEIGHT: Scale,
            HEIGHT: Ruler,
            HASKIDS: Baby,
            WANTKIDS: Sparkles,
            SMOKING: Cigarette,
            DRINKING: Wine,
            WORK: Briefcase,
            IMAGO: Star,
            DISTANCE: MapPin,
        }
        const Icon = icons[key] || Sparkles

        const isMatch = colorCode === "Lime" || colorCode === "Green"
        const barColor =
            colorCode === "Green"
                ? "bg-green-500"
                : colorCode === "Lime"
                    ? "bg-lime-500"
                    : colorCode === "Red"
                        ? "bg-red-500"
                        : "bg-zinc-400"

        return (
            <div className="flex flex-col gap-1.5 py-4 group/item">
                {/* TITLE LINE: Icon + KEY on left, checkmark on right when aligned */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 stroke-[1.5] text-zinc-400 dark:text-zinc-500" />
                        <span className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-400 dark:text-zinc-500">
                            {key}
                        </span>
                    </div>
                    {isMatch && (
                        <CheckCircle2
                            className={cn(
                                "h-5 w-5 shrink-0",
                                colorCode === "Green" ? "text-green-500" : "text-lime-500"
                            )}
                        />
                    )}
                </div>

                {/* VALUE LINE */}
                <div className="text-[17px] font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
                    {value}
                </div>

                {/* SUBTITLE LINE */}
                <div className="text-[13px] font-medium leading-none text-zinc-400 dark:text-zinc-500">
                    {isMatch ? "Aligné avec vos préférences" : "Ne correspond pas"}
                </div>

                {/* PROGRESS BAR */}
                <div className="relative h-1.5 w-full rounded-full overflow-hidden mt-2 bg-zinc-100 dark:bg-zinc-800">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: isMatch ? "100%" : "15%" }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn("absolute h-full rounded-full", barColor)}
                    />
                </div>

                {/* SEPARATOR */}
                <div className="mt-6 h-[1px] w-full bg-zinc-200 dark:bg-zinc-800 opacity-50 group-hover/item:opacity-100 transition-opacity duration-300" />
            </div>
        )
    }

    // Separate WorkShift from other criteria
    const workShiftData = normalizedProfile.workShift || []
    const criteria = normalizedProfile.criteriaDetails

    // Split criteria into two columns
    const leftColumnCriteria = criteria.slice(0, Math.ceil(criteria.length / 2))
    const rightColumnCriteria = criteria.slice(Math.ceil(criteria.length / 2))

    const languages = normalizedProfile.languages || []

    return (
        <MainLayout>
            <div className="min-h-screen bg-background transition-colors duration-300 pb-32">
                <div className="w-full px-4 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between py-4 sticky top-0 z-10 backdrop-blur-lg max-w-6xl mx-auto bg-background/80 border-b border-border/60">
                        <button
                            onClick={() => window.history.back()}
                            className="flex items-center gap-2 text-foreground hover:scale-105 transition-transform"
                        >
                            <ChevronLeft className="h-5 w-5" />
                            <span className="font-medium">Back</span>
                        </button>
                        <h1 className="text-xl font-semibold text-foreground">
                            Match Profile
                        </h1>
                        <div className="w-16" /> {/* Spacer */}
                    </div>

                    {/* Hero Section - Profile Card with Overlay Info */}
                    <div className="relative w-full max-w-md mx-auto">
                        {/* Profile Image Card */}
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-3xl opacity-75 group-hover:opacity-100 blur transition duration-300"></div>
                            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-black">
                                {/* Segmented Progress Indicators - Only if multiple images */}
                                {showProgress && (
                                    <div className="absolute top-3 left-0 right-0 z-20 flex gap-1.5 px-3">
                                        {galleryImages.map((_, idx) => (
                                            <div
                                                key={idx}
                                                className="h-1 flex-1 rounded-full overflow-hidden bg-white/30 backdrop-blur-sm"
                                            >
                                                <div
                                                    className={`h-full transition-all duration-300 ${idx === currentImageIndex ? 'bg-white opacity-100' : 'bg-transparent'
                                                        }`}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={currentImageIndex}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 1 }}
                                        transition={{ duration: 0.3 }}
                                        className="absolute inset-0"
                                    >
                                        <motion.img
                                            src={galleryImages[currentImageIndex]}
                                            alt={`${normalizedProfile.alias} - ${currentImageIndex}`}
                                            className="w-full h-full object-cover select-none"
                                            drag="x"
                                            dragConstraints={{ left: 0, right: 0 }}
                                            onDragEnd={(_, info) => {
                                                const swipeThreshold = 50
                                                if (info.offset.x < -swipeThreshold) nextImage()
                                                else if (info.offset.x > swipeThreshold) prevImage()
                                            }}
                                        />
                                    </motion.div>
                                </AnimatePresence>

                                {/* Clickable regions for easier navigation */}
                                <div className="absolute inset-y-0 left-0 w-1/4 z-10 cursor-pointer" onClick={prevImage} />
                                <div className="absolute inset-y-0 right-0 w-1/4 z-10 cursor-pointer" onClick={nextImage} />

                                {/* Floating Metadata Pills - Top Right */}
                                <div className="absolute top-12 right-4 flex items-center gap-2 z-20">
                                    {/* Distance Badge */}
                                    <div className="bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-black flex items-center gap-1 shadow-lg border border-white/10 uppercase tracking-wider">
                                        <MapPin className="h-3 w-3" />
                                        {normalizedProfile.distance.label}
                                    </div>

                                    {/* Heart Button */}
                                    <button
                                        onClick={async () => {
                                            const newState = !isFavorite;
                                            setIsFavorite(newState);
                                            try {
                                                await apiCall('put', '/favorite', {
                                                    Match_ID: matchId,
                                                    InFavorite: newState ? 1 : 0,
                                                });
                                            } catch (err) {
                                                console.error('Failed to update favorite', err);
                                                setIsFavorite(!newState);
                                            }
                                        }}
                                        className="bg-white/20 backdrop-blur-md rounded-full p-2 shadow-lg hover:scale-110 transition-transform duration-200 border border-white/10"
                                    >
                                        <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-white"}`} />
                                    </button>
                                </div>

                                {/* Profile Info Overlay - Bottom Left */}
                                <div className="absolute bottom-12 left-5 right-5 z-20 pointer-events-none">
                                    <div className="space-y-0.5">
                                        <h1 className="text-2xl font-bold text-white drop-shadow-lg">
                                            {normalizedProfile.alias}, {normalizedProfile.age}
                                        </h1>
                                        {normalizedProfile.homeTown && (
                                            <div className="flex items-center gap-1.5 text-white/90 drop-shadow-md">
                                                <MapPin className="h-3.5 w-3.5" />
                                                <span className="text-sm font-medium">
                                                    {normalizedProfile.homeTown}
                                                </span>
                                            </div>
                                        )}
                                        {languages.length > 0 && (
                                            <div className="flex items-center gap-1.5 text-white/90 drop-shadow-md">
                                                <Globe className="h-3.5 w-3.5" />
                                                <span className="text-[11px] font-medium tracking-wide">
                                                    {languages.join(', ')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Subtle Bottom Gradient */}
                                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                            </div>

                            {/* Floating Overlap Match Circles - Strategic Positioning */}
                            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-6 z-30">
                                <svg width="0" height="0">
                                    <defs>
                                        <linearGradient id="matchGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#ec4899" />
                                            <stop offset="50%" stopColor="#a855f7" />
                                            <stop offset="100%" stopColor="#3b82f6" />
                                        </linearGradient>
                                        <linearGradient id="imagoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#f97316" />
                                            <stop offset="100%" stopColor="#ef4444" />
                                        </linearGradient>
                                    </defs>
                                </svg>

                                {/* Match Criteria Circle */}
                                <div className="relative group/circle cursor-pointer flex flex-col items-center">
                                    <div className="relative w-20 h-20 flex items-center justify-center bg-black/40 backdrop-blur-xl rounded-full shadow-xl">
                                        <svg className="transform -rotate-90" width="100%" height="100%" viewBox="0 0 40 40">
                                            <circle cx="20" cy="20" r="16" stroke="white" strokeWidth="3" fill="none" opacity="0.3" />
                                            <circle
                                                cx="20" cy="20" r="16" stroke="url(#matchGradient)" strokeWidth="3" fill="none"
                                                strokeDasharray={`${2 * Math.PI * 16}`}
                                                strokeDashoffset={`${2 * Math.PI * 16 * (1 - Math.min(animatedMatch, 100) / 100)}`}
                                                strokeLinecap="round"
                                                className="transition-all duration-1000 ease-out"
                                            />
                                            <circle
                                                cx="36"
                                                cy="20"
                                                r="2.5"
                                                fill="#ec4899"
                                                className="drop-shadow-md"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-sm font-bold text-white drop-shadow-md">{Math.round(normalizedProfile.matchCriteria)}%</span>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1.5 text-muted-foreground">Match</span>
                                </div>

                                {/* Imago Circle */}
                                <div className="relative group/circle cursor-pointer flex flex-col items-center">
                                    <div className="relative w-20 h-20 flex items-center justify-center bg-black/40 backdrop-blur-xl rounded-full shadow-xl">
                                        <svg className="transform -rotate-90" width="100%" height="100%" viewBox="0 0 40 40">
                                            <circle
                                                cx="20"
                                                cy="20"
                                                r="16"
                                                stroke="white"
                                                strokeWidth="3"
                                                fill="none"
                                                opacity="0.3"
                                            />
                                            {/* Gradient Progress */}
                                            <circle
                                                cx="20"
                                                cy="20"
                                                r="16"
                                                stroke="url(#imagoGradient)"
                                                strokeWidth="3"
                                                fill="none"
                                                strokeDasharray={`${2 * Math.PI * 16}`}
                                                strokeDashoffset={`${2 * Math.PI * 16 * (1 - animatedImago / 100)}`}
                                                strokeLinecap="round"
                                                className="transition-all duration-1000 ease-out"
                                            />
                                            {animatedImago === 0 && (
                                                <circle
                                                    cx="36"
                                                    cy="20"
                                                    r="2.5"
                                                    fill="#f97316"
                                                    className="drop-shadow-md"
                                                />
                                            )}
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-sm font-bold text-white drop-shadow-md">{Math.round(normalizedProfile.matchImago)}%</span>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider mt-1.5 text-muted-foreground">Imago</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Sections - Pushed down for breathing room */}
                    <div className="max-w-6xl mx-auto space-y-6 pt-12">
                        {/* Bio Section */}
                        <Card className="bg-card border-border/40 hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)] transition-all duration-300 border hover:border-purple-500/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-foreground">
                                    <Sparkles className="h-5 w-5 text-purple-500" />
                                    {normalizedProfile.bioTitle}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                                    {normalizedProfile.bio}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Main Content - Criteria & Workshift */}
                        <div className="flex flex-col lg:flex-row gap-6">
                            {/* Left Side - Criteria Card */}
                            <div className="flex-1">
                                <Card className="border-2 rounded-3xl overflow-hidden bg-card border-border/40 hover:border-pink-500/50 hover:shadow-[0_0_30px_-5px_rgba(236,72,153,0.3)] transition-all duration-300">
                                    <CardContent className="p-6">
                                        <h2 className="text-lg font-semibold mb-6 text-foreground">
                                            Preferences
                                        </h2>

                                        {/* Two Column Layout */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                            {/* Left Column */}
                                            <div className="space-y-6">
                                                {leftColumnCriteria.map((item) => (
                                                    <div key={item.key}>
                                                        {renderCriteriaItem(item.key, item.label, item.color)}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Right Column */}
                                            <div className="space-y-6">
                                                {rightColumnCriteria.map((item) => (
                                                    <div key={item.key}>
                                                        {renderCriteriaItem(item.key, item.label, item.color)}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right Side - Workshift */}
                            {workShiftData.length > 0 && (
                                <div className="lg:w-72">
                                    <Card className="bg-card border-border/40 hover:shadow-[0_0_30px_-5px_rgba(34,197,94,0.3)] transition-all duration-300 border hover:border-green-500/50 sticky top-24">
                                        <CardContent className="p-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <h3 className="font-semibold text-foreground">
                                                    Workshift
                                                </h3>
                                                <div className="flex-1 h-1 bg-gradient-to-r from-lime-500 to-green-500 rounded-full" />
                                            </div>
                                            <div className="space-y-3">
                                                {workShiftData.map((shift, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="text-sm text-muted-foreground hover:text-lime-500 transition-colors cursor-pointer flex items-center gap-2"
                                                    >
                                                        <div className="w-1.5 h-1.5 rounded-full bg-lime-500" />
                                                        {shift.label}
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </div>

                        {/* Interests Section */}
                        {normalizedProfile.interests && normalizedProfile.interests.length > 0 && (
                            <InterestsSection interests={normalizedProfile.interests} />
                        )}

                        {/* Photo Album */}
                        <Card className="bg-card border-border/40 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] transition-all duration-300 border hover:border-blue-500/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-foreground">
                                    <Camera className="h-5 w-5 text-pink-500" />
                                    {normalizedProfile.albumTitle} ({normalizedProfile.album.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {normalizedProfile.album.length > 0 ? (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                        {normalizedProfile.album.map((photo, i) => (
                                            <div
                                                key={i}
                                                className="relative aspect-square rounded-xl overflow-hidden bg-muted group cursor-pointer transform hover:scale-105 transition-transform duration-300"
                                                onMouseEnter={() => setHoveredPhoto(i)}
                                                onMouseLeave={() => setHoveredPhoto(null)}
                                            >
                                                <img src={photo.url} alt={photo.caption || `Photo ${i + 1}`} className="w-full h-full object-cover" />
                                                {photo.caption && (
                                                    <div
                                                        className={`absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end p-3 transition-opacity duration-300 ${hoveredPhoto === i ? "opacity-100" : "opacity-0"
                                                            }`}
                                                    >
                                                        <p className="text-white text-sm font-medium">{photo.caption}</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <Camera className="h-12 w-12 mx-auto mb-2 opacity-20" />
                                        <p className="text-sm">No additional photos available</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Sticky Chat Card */}
                <ChatCard
                    isDarkMode={isDarkMode}
                    chatData={normalizedProfile.chat}
                    onRequestChat={handleSendChatRequest}
                    isRequesting={requestingChat}
                />
            </div>
        </MainLayout>
    )
}
