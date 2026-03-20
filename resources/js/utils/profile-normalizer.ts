/**
 * Profile Normalizer
 *
 * Transforms raw API response from /match-profile endpoint
 * into a clean, UI-friendly structure for Design 1.1
 */

interface CriteriaDetailItem {
    MatchLabel: string
    MatchResult?: boolean
}

interface MatchProfileData {
    Avatar: string
    _Alias: string
    Age: number
    Match_Criteria: string // e.g. "90%"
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

export interface NormalizedProfile {
    alias: string
    avatar: string
    age: number
    matchCriteria: number
    matchImago: number

    criteriaDetails: Array<{
        key: string
        label: string
        result: boolean
        color?: string
    }>

    bio: string
    bioTitle: string

    album: Array<{
        url: string
        caption?: string
    }>
    albumTitle: string
    homeTown: string

    chat: {
        title: string
        active: boolean
        canRequest: boolean
        introTitle: string
        introDetails: string
    }

    languages: string[]
    interests: string[]
    isFavorite: boolean
    workShift: Array<{
        label: string
        result: boolean
        color?: string
    }>
    distance: {
        value: number
        measure: string
        label: string
    }
}

/**
 * Parse percentage string or number to number
 * "90%" -> 90
 * "Imago 0.00%" -> 0
 * 90 -> 90
 * undefined -> 0
 */
function parseScore(val: string | number | undefined): number {
    if (typeof val === "number") return Math.max(0, Math.min(100, val))
    if (!val) return 0

    // Remove "Imago" prefix if present, then % sign
    const cleaned = String(val)
        .replace(/imago/i, "")  // Remove "Imago" (case insensitive)
        .replace("%", "")
        .trim()

    // Handle "N/A", "—", empty strings
    if (!cleaned || cleaned === "N/A" || cleaned === "—") return 0

    const parsed = parseFloat(cleaned)

    // Return 0 if NaN or out of range
    if (isNaN(parsed)) return 0

    // Clamp to 0-100 range
    return Math.max(0, Math.min(100, parsed))
}

/**
 * Parse criteria percentage string to number — NO upper cap
 * Used for Match_Criteria which can legitimately exceed 100%
 * "110.00%" -> 110, "90%" -> 90
 */
function parseCriteriaScore(val: string | number | undefined): number {
    if (typeof val === "number") return Math.max(0, val)
    if (!val) return 0
    const cleaned = String(val).replace("%", "").trim()
    if (!cleaned || cleaned === "N/A" || cleaned === "—") return 0
    const parsed = parseFloat(cleaned)
    return isNaN(parsed) ? 0 : Math.max(0, parsed)
}

/**
 * Determine color code based on criteria result
 * You can customize this based on your API's color logic
 */
function getCriteriaColor(result: boolean | undefined, key: string): string {
    // Default: true = Green, false = Red
    // You can add specific logic per key if needed
    if (result === undefined) return "Yellow" // Unknown

    // Special cases for certain criteria
    if (key === "HEIGHT" || key === "WEIGHT") {
        return result ? "Lime" : "Yellow"
    }

    return result ? "Green" : "Red"
}

/**
 * Main normalizer function
 * Transforms API data -> UI-friendly structure
 * SAFE: Handles missing/null data gracefully
 */
export function normalizeMatchProfile(
    apiData: MatchProfileData,
    matchesData?: { homeTown?: string }
): NormalizedProfile {
    // Safe access with fallback
    const criteria = apiData?.Criteria_Details || {}

    // Parse Imago score
    const imagoParsed = parseScore(criteria?.Imago?.MatchLabel || "0")

    // Flatten criteria object into array for 2-column grid rendering
    const criteriaDetails = [
        {
            key: "DISTANCE",
            label: criteria.DISTANCE?.MatchLabel || "—",
            result: criteria.DISTANCE?.MatchResult ?? true,
            color: getCriteriaColor(criteria.DISTANCE?.MatchResult, "DISTANCE")
        },
        {
            key: "WORK",
            label: criteria.WORK?.MatchLabel || "—",
            result: criteria.WORK?.MatchResult ?? true,
            color: getCriteriaColor(criteria.WORK?.MatchResult, "WORK")
        },
        {
            key: "DRINKING",
            label: criteria.DRINKING?.MatchLabel || "—",
            result: criteria.DRINKING?.MatchResult ?? true,
            color: getCriteriaColor(criteria.DRINKING?.MatchResult, "DRINKING")
        },
        {
            key: "HASKIDS",
            label: criteria.HASKIDS?.MatchLabel || "—",
            result: criteria.HASKIDS?.MatchResult ?? true,
            color: getCriteriaColor(criteria.HASKIDS?.MatchResult, "HASKIDS")
        },
        {
            key: "WANTKIDS",
            label: criteria.WANTKIDS?.MatchLabel || "—",
            result: criteria.WANTKIDS?.MatchResult ?? true,
            color: getCriteriaColor(criteria.WANTKIDS?.MatchResult, "WANTKIDS")
        },
        {
            key: "HEIGHT",
            label: criteria.HEIGHT?.MatchLabel || "—",
            result: criteria.HEIGHT?.MatchResult ?? true,
            color: getCriteriaColor(criteria.HEIGHT?.MatchResult, "HEIGHT")
        },
        {
            key: "WEIGHT",
            label: criteria.WEIGHT?.MatchLabel || "—",
            result: criteria.WEIGHT?.MatchResult ?? true,
            color: getCriteriaColor(criteria.WEIGHT?.MatchResult, "WEIGHT")
        },
        {
            key: "SMOKING",
            label: criteria.SMOKING?.MatchLabel || "—",
            result: criteria.SMOKING?.MatchResult ?? false,
            color: getCriteriaColor(criteria.SMOKING?.MatchResult, "SMOKING")
        },
    ].filter(c => c.label !== "—") // Remove any criteria without labels

    return {
        alias: apiData?._Alias || "Unknown",
        avatar: apiData?.Avatar || "/placeholder.svg",
        age: apiData?.Age || 0,

        // Parse percentage strings to numbers (safe)
        matchCriteria: parseCriteriaScore(apiData?.Match_Criteria),
        matchImago: imagoParsed,

        criteriaDetails,

        bio: apiData?.Bio || "",
        bioTitle: apiData?.Criteria_Title || "About",

        // Transform album array (safe)
        album: (apiData?.Album || [])
            .filter(photo => photo?.MediLink && photo.MediLink.trim() !== "")
            .map(photo => ({
                url: photo.MediLink || '/placeholder.svg',
                caption: undefined // API doesn't provide captions yet
            })),

        albumTitle: "Photo Album",

        chat: {
            title: "Espace Rencontre",
            active: false, // TODO: Add if API provides chat status
            canRequest: true, // Always true for now
            introTitle: "Envie de discuter ?",
            introDetails: apiData?.Chat?.IntroDetails || "Pour préserver la qualité des échanges, les discussions sont ouvertes uniquement sur invitation mutuelle ou demande acceptée."
        },

        // These fields don't exist in current API yet
        // Add them when API provides the data
        languages: [], // TODO: Add when API provides language data
        interests: [], // TODO: Add when API provides interests
        isFavorite: false, // TODO: Add favorite logic
        workShift: [], // TODO: Add when API provides workshift data

        distance: {
            value: 0, // Extracted from DISTANCE label if needed
            measure: "km",
            label: criteria?.DISTANCE?.MatchLabel || "—"
        },

        // HomeTown from matches data (not in Match_Profile API)
        homeTown: matchesData?.homeTown || ""
    }
}
