/**
 * Profile Normalizer
 *
 * Transforms raw API response from /match-profile endpoint
 * into a clean, UI-friendly structure for Design 1.1
 */

interface CriteriaDetailItem {
    MatchLabel: string
    MatchResult?: boolean
    ColorCode?: string
}

interface MatchProfileData {
    Avatar: string
    _Alias: string
    Age: number
    Match_Criteria: string // e.g. "110.00%"
    Match_Imago?: string   // e.g. "71.00%" (top-level, preferred over Criteria_Details.Imago)
    Criteria_Title: string
    Bio_Title?: string
    Bio: string
    Languages?: string | null // "French;English" or null
    IN_Favorite?: boolean
    Activity_Title?: string
    Activity_Details?: Array<{ Activity?: string; Label?: string; Name?: string } | string> | null
    Album_Title?: string
    Album_PictureCount?: number
    Chat?: {
        Title?: string
        ActiveChat?: number
        RequestAvailable?: boolean
        IntroTitle?: string
        IntroDetails?: string
    }
    Criteria_Details: {
        AGE?: CriteriaDetailItem
        DISTANCE?: CriteriaDetailItem
        WORK?: CriteriaDetailItem
        DRINKING?: CriteriaDetailItem
        HASKIDS?: CriteriaDetailItem
        WANTKIDS?: CriteriaDetailItem
        HEIGHT?: CriteriaDetailItem
        WEIGHT?: CriteriaDetailItem
        Imago?: CriteriaDetailItem
        SMOKING?: CriteriaDetailItem
        WorkShift?: CriteriaDetailItem[]
    }
    Album?: Array<{
        MediLink?: string | null
        Caption?: string | null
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
 * Determine color code. Prefers API-provided ColorCode when present;
 * falls back to a result-based derivation for legacy payloads.
 */
function getCriteriaColor(
    result: boolean | undefined,
    key: string,
    apiColor?: string
): string {
    if (apiColor) return apiColor
    if (result === undefined) return "Yellow"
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

    // Flatten criteria object into array for 2-column grid rendering.
    // Include AGE and IMAGO (for the Imago progress-bar card). WorkShift is
    // handled separately below since it's an array, not a single item.
    const CRITERIA_KEYS: Array<"AGE" | "DISTANCE" | "WORK" | "DRINKING" | "HASKIDS" | "WANTKIDS" | "HEIGHT" | "WEIGHT" | "SMOKING" | "IMAGO"> = [
        "AGE", "DISTANCE", "WORK", "DRINKING", "HASKIDS",
        "WANTKIDS", "HEIGHT", "WEIGHT", "SMOKING", "IMAGO",
    ]

    const criteriaDetails = CRITERIA_KEYS
        .map(key => {
            // API uses "Imago" (PascalCase) for the Imago criterion
            const apiKey = key === "IMAGO" ? "Imago" : key
            const item = (criteria as Record<string, CriteriaDetailItem | undefined>)[apiKey]
            return {
                key,
                label: item?.MatchLabel || "—",
                result: item?.MatchResult ?? true,
                color: getCriteriaColor(item?.MatchResult, key, item?.ColorCode),
            }
        })
        .filter(c => c.label !== "—") // Remove any criteria without labels

    // WorkShift is an array of CriteriaDetailItem inside Criteria_Details
    const workShift = (criteria?.WorkShift || [])
        .map(ws => ({
            label: ws?.MatchLabel || "",
            result: ws?.MatchResult ?? true,
            color: getCriteriaColor(ws?.MatchResult, "WORKSHIFT", ws?.ColorCode),
        }))
        .filter(ws => ws.label !== "")

    // Languages: API returns "French;English" string, or null
    const languagesRaw = typeof apiData?.Languages === "string" ? apiData.Languages : ""
    const languages = languagesRaw
        .split(";")
        .map(l => l.trim())
        .filter(l => l.length > 0)

    // Interests: API's Activity_Details is an array or null. Items may be
    // strings, or objects with Activity/Label/Name keys. Defensive parsing.
    const activityRaw = apiData?.Activity_Details
    const interests: string[] = Array.isArray(activityRaw)
        ? activityRaw
            .map(a => {
                if (typeof a === "string") return a
                return a?.Label || a?.Activity || a?.Name || ""
            })
            .filter(s => s.length > 0)
        : []

    // Top-level Match_Imago (e.g. "71.00%") is the authoritative imago score.
    // Fallback to parsing the Criteria_Details.Imago.MatchLabel ("Imago 71,00%").
    const matchImagoParsed = apiData?.Match_Imago
        ? parseScore(apiData.Match_Imago)
        : imagoParsed

    return {
        alias: apiData?._Alias || "Unknown",
        avatar: apiData?.Avatar || "/placeholder.svg",
        age: apiData?.Age || 0,

        // Parse percentage strings to numbers (safe)
        matchCriteria: parseCriteriaScore(apiData?.Match_Criteria),
        matchImago: matchImagoParsed,

        criteriaDetails,

        bio: apiData?.Bio || "",
        // Bio section header. API provides Bio_Title ("Permettez moi de me présenter").
        // Criteria_Title ("Comparons nos préférences") belongs to the preferences
        // section, not the bio — kept as final fallback only.
        bioTitle: apiData?.Bio_Title || apiData?.Criteria_Title || "About",

        // Transform album array (safe). API provides Caption when available.
        album: (apiData?.Album || [])
            .filter(photo => photo?.MediLink && photo.MediLink.trim() !== "")
            .map(photo => ({
                url: photo.MediLink || '/placeholder.svg',
                caption: photo.Caption || undefined
            })),

        albumTitle: apiData?.Album_Title || "Photo Album",

        chat: {
            title: apiData?.Chat?.Title || "Espace Rencontre",
            active: (apiData?.Chat?.ActiveChat ?? 0) > 0,
            canRequest: apiData?.Chat?.RequestAvailable ?? true,
            introTitle: apiData?.Chat?.IntroTitle || "Envie de discuter ?",
            introDetails: apiData?.Chat?.IntroDetails || "Pour préserver la qualité des échanges, les discussions sont ouvertes uniquement sur invitation mutuelle ou demande acceptée."
        },

        languages,
        interests,
        isFavorite: apiData?.IN_Favorite ?? false,
        workShift,

        distance: {
            value: 0, // Extracted from DISTANCE label if needed
            measure: "km",
            label: criteria?.DISTANCE?.MatchLabel || "—"
        },

        // HomeTown from matches data (not in Match_Profile API)
        homeTown: matchesData?.homeTown || ""
    }
}
