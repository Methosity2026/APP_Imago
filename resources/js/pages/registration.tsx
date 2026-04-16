import React, { useEffect, useState, useMemo, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  MapPin,
  Heart,
  Calendar,
  MessageCircle,
  Ruler,
  Users,
  Wine,
  Briefcase,
  Check,
  FileText,
  Activity,
  Camera,
  User,
  CheckCircle,
  Loader2,
  Edit3,
  ChevronDown,
  X,
} from "lucide-react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"

// ===================== TYPE DEFINITIONS =====================
type RegistrationSchema = {
  Login: {
    Header: string
    Alias: string
    Courriel: string
    PWD: string
    Name: string
    FirstName: string
    Address1: string
    City: string
    State: string
    ZipCode: string
    Mobile: string
  }
  Geolocation: {
    Header: string
    InitialRange: number
    Range_Header: string
    Range: { Range: number; Range_Measure: string }[]
  }
  Sex: { Header: string }
  Age: {
    Header: string
    MyAge: string
    SubHeader: string
    Option: { desc: string; Min: number; Max: number }[]
  }
  Communication: { Header: string; LanguageCaption: string }
  Physical: {
    Weight: { Header: string }
    MyWeight: { Header: string; Option: { Desc: string }[] }
    SearchWeight: { Header: string; Option: { Desc: string }[] }
    Height: { Header: string }
    MyHeight: { Header: string; Option: { Desc: string }[] }
    SearchHeight: { Header: string; Option: { Desc: string }[] }
  }
  Family: { Header: string; Option: { Desc: string }[] }
  Social: {
    Smoking: { Header: string }
    MySmoking: { Header: string; IsDealBreaker?: boolean; Option: { Desc: string }[] }
    SearchSmoking: { Header: string; Option: { Desc: string }[] }
    Drinking: { Header: string }
    MyDrinking: { Header: string; IsDealBreaker?: boolean; Option: { Desc: string }[] }
    SearchDrinking: { Header: string; Option: { Desc: string }[] }
  }
  Work: {
    Header: string
    MyWork: { Header: string; Option: { Desc: string }[]; Shift: { Desc: string }[] }
    SearchWork: { Header: string; Option: { Desc: string }[]; Shift: { Desc: string }[] }
  }
  Intro: { Section: string; IntroCaption: string }
  Activity: { Section: string }
  Photo: { Section: string }
  Avatar: { Section: string }
  Confirmation: { ButtonLabel: string }
}

type SexData = {
  Sexe: {
    Language: string
    HeaderText: string
    MySex_Male: string
    MySex_Female: string
    MySex_Trans: string
    MySex_Bi: string
    SearchText: string
    MySearch_Male: string
    MySearch_Female: string
    MySearch_Trans: string
    MySearch_Bi: string
  }[]
}

type LanguageData = {
  language: { Language: string; InUnicode: string; ISO_Code: string }[]
}

type ActivityData = {
  Activity_ID: number
  Activity_Type: number
  Display_Sequence: number
  Activity_EN: string
  Activity_FR: string
  Activity_SP: string
  Activity_Icon: string
}[]

// Photo slot type for 5-slot system
type PhotoSlot = {
  slot: number
  caption: string
  category: "portrait" | "full-body" | "activity" | "lifestyle" | "other"
  file: File | null
  preview: string | null
}

// ===================== COUNTRIES =====================
const COUNTRIES = [
  { code: "CA", name: "Canada" },
  { code: "US", name: "United States" },
  { code: "FR", name: "France" },
  { code: "GB", name: "United Kingdom" },
  { code: "DE", name: "Germany" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "MX", name: "Mexico" },
  { code: "BR", name: "Brazil" },
  { code: "AU", name: "Australia" },
]

// ===================== CANADIAN PROVINCES =====================
const CANADIAN_PROVINCES = [
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "British Columbia" },
  { code: "MB", name: "Manitoba" },
  { code: "NB", name: "New Brunswick" },
  { code: "NL", name: "Newfoundland and Labrador" },
  { code: "NS", name: "Nova Scotia" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NU", name: "Nunavut" },
  { code: "ON", name: "Ontario" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "QC", name: "Quebec" },
  { code: "SK", name: "Saskatchewan" },
  { code: "YT", name: "Yukon" },
]

// ===================== FORM STATE =====================
type FormState = {
  // Login
  alias: string
  email: string
  password: string
  name: string
  firstName: string
  address: string
  city: string
  country: string
  province: string
  postalCode: string
  mobile: string
  // Geolocation
  searchRadius: number
  // Sex
  mySex: string
  searchSex: string[]
  // Age
  birthYear: string
  preferredAgeRanges: Array<{min: number, max: number}>
  // Communication
  languages: string[]
  // Physical
  myWeight: string
  searchWeight: string[]
  myHeight: string
  searchHeight: string[]
  // Family
  familyOptions: string[]
  // Social
  mySmoking: string
  smokingDealBreaker: boolean
  searchSmoking: string[]
  myDrinking: string
  drinkingDealBreaker: boolean
  searchDrinking: string[]
  // Work
  myWorkType: string
  myWorkShift: string
  searchWorkType: string[]
  searchWorkShift: string[]
  // Intro
  introText: string
  // Activities
  activities: number[]
  // Photo (5-slot system)
  photos: PhotoSlot[]
  // Avatar
  avatarSelected: boolean
}

const initialPhotoSlots: PhotoSlot[] = [
  { slot: 1, caption: "Profile Portrait", category: "portrait", file: null, preview: null },
  { slot: 2, caption: "Full Body", category: "full-body", file: null, preview: null },
  { slot: 3, caption: "Favorite Activity", category: "activity", file: null, preview: null },
  { slot: 4, caption: "Lifestyle", category: "lifestyle", file: null, preview: null },
  { slot: 5, caption: "Your Choice", category: "other", file: null, preview: null },
]

const initialFormState: FormState = {
  alias: "",
  email: "",
  password: "",
  name: "",
  firstName: "",
  address: "",
  city: "",
  country: "Canada",
  province: "QC",
  postalCode: "",
  mobile: "",
  searchRadius: 50,
  mySex: "",
  searchSex: [],
  birthYear: "",
  preferredAgeRanges: [],
  languages: [],
  myWeight: "",
  searchWeight: [],
  myHeight: "",
  searchHeight: [],
  familyOptions: [],
  mySmoking: "",
  smokingDealBreaker: false,
  searchSmoking: [],
  myDrinking: "",
  drinkingDealBreaker: false,
  searchDrinking: [],
  myWorkType: "",
  myWorkShift: "",
  searchWorkType: [],
  searchWorkShift: [],
  introText: "",
  activities: [],
  photos: initialPhotoSlots,
  avatarSelected: false,
}

// ===================== MAIN COMPONENT =====================
export default function Registration() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [formState, setFormState] = useState<FormState>(initialFormState)

  // API Data
  const [registrationData, setRegistrationData] = useState<RegistrationSchema | null>(null)
  const [sexData, setSexData] = useState<SexData | null>(null)
  const [languageData, setLanguageData] = useState<LanguageData | null>(null)
  const [activityData, setActivityData] = useState<ActivityData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Real-time validation states
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid">("idle")
  const [aliasStatus, setAliasStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid">("idle")
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // UI states for form controls
  const [otherLanguagesOpen, setOtherLanguagesOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  // Fetch all data on mount
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true)
        setError(null)

        const [regRes, sexRes, langRes, actRes] = await Promise.all([
          fetch("/api/registration"),
          fetch("/api/sex"),
          fetch("/api/language"),
          fetch("/api/activities"),
        ])

        if (!regRes.ok) throw new Error("Failed to load registration schema")
        if (!sexRes.ok) throw new Error("Failed to load sex options")
        if (!langRes.ok) throw new Error("Failed to load languages")
        if (!actRes.ok) throw new Error("Failed to load activities")

        const [reg, sex, lang, act] = await Promise.all([
          regRes.json(),
          sexRes.json(),
          langRes.json(),
          actRes.json(),
        ])

        setRegistrationData(reg)
        setSexData(sex)
        setLanguageData(lang)
        // Activities API returns { value: [...], Count: N } — extract the array
        setActivityData(act?.value || act)

        // Set default radius from API
        if (reg?.Geolocation?.InitialRange) {
          setFormState((prev) => ({ ...prev, searchRadius: reg.Geolocation.InitialRange }))
        }
      } catch (e: any) {
        setError(e?.message || "Failed to load registration data")
      } finally {
        setLoading(false)
      }
    }

    fetchAllData()
  }, [])

  // Debounced email validation
  useEffect(() => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    
    if (!formState.email.trim()) {
      setEmailStatus("idle")
      return
    }
    
    if (!emailRegex.test(formState.email)) {
      setEmailStatus("invalid")
      return
    }

    const timer = setTimeout(async () => {
      setEmailStatus("checking")
      try {
        const res = await fetch("/api/validate-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formState.email }),
        })
        const data = await res.json()
        if (data.available) {
          setEmailStatus("available")
        } else if (data.exists) {
          setEmailStatus("taken")
        } else {
          setEmailStatus("invalid")
        }
      } catch {
        setEmailStatus("idle")
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timer)
  }, [formState.email])

  // Debounced alias validation
  useEffect(() => {
    if (!formState.alias.trim() || formState.alias.length < 3) {
      setAliasStatus("idle")
      return
    }
    
    if (!/^[a-zA-Z0-9_-]+$/.test(formState.alias)) {
      setAliasStatus("invalid")
      return
    }

    const timer = setTimeout(async () => {
      setAliasStatus("checking")
      try {
        const res = await fetch("/api/validate-alias", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ alias: formState.alias }),
        })
        const data = await res.json()
        if (data.available) {
          setAliasStatus("available")
        } else if (data.taken) {
          setAliasStatus("taken")
        } else {
          setAliasStatus("invalid")
        }
      } catch {
        setAliasStatus("idle")
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timer)
  }, [formState.alias])

  // Get English sex labels
  const sexLabels = useMemo(() => {
    if (!sexData) return null
    return sexData.Sexe.find((s) => s.Language === "English") || sexData.Sexe[0]
  }, [sexData])

  // HTML Color Name to Hex Converter (from API JSON)
  const htmlColorToHex = (colorName: string): string => {
    const colorMap: Record<string, string> = {
      "HotPink": "#FF69B4",
      "AliceBlue": "#F0F8FF",
      "Chartreuse": "#7FFF00",
      "LemonChiffon": "#FFFACD",
      "IndianRed": "#CD5C5C",
      "CadetBlue": "#5F9EA0",
      "Brown": "#A52A2A",
      "DimGray": "#696969",
      "Beige": "#F5F5DC",
      "Chocolate": "#D2691E",
      "DarkCyan": "#008B8B",
    }
    return colorMap[colorName] || "#6C5CE7" // Fallback to Go-Imago brand purple
  }

  // Calculate relative luminance (WCAG formula)
  const getLuminance = (hex: string): number => {
    const rgb = parseInt(hex.slice(1), 16)
    const r = ((rgb >> 16) & 0xff) / 255
    const g = ((rgb >> 8) & 0xff) / 255
    const b = ((rgb >> 0) & 0xff) / 255

    const [rs, gs, bs] = [r, g, b].map(c =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    )

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
  }

  // Get contrasting text color (white or dark) based on background
  const getContrastText = (bgHex: string): string => {
    const luminance = getLuminance(bgHex)
    // If background is very light (luminance > 0.8), use dark text
    // Otherwise use white text (this keeps bright colors like Chartreuse with white text)
    return luminance > 0.8 ? "#1F2937" : "#FFFFFF"
  }

  // Design System Color Palette (from API JSON - BckColor values)
  const stepColors: Record<string, string> = {
    login: htmlColorToHex("HotPink"),        // #FF69B4
    geolocation: htmlColorToHex("Chartreuse"), // #7FFF00
    sex: htmlColorToHex("LemonChiffon"),     // #FFFACD
    age: htmlColorToHex("HotPink"),          // #FF69B4
    communication: htmlColorToHex("IndianRed"), // #CD5C5C
    physical: htmlColorToHex("HotPink"),     // #FF69B4 (Weight)
    physicalHeight: htmlColorToHex("IndianRed"), // #CD5C5C (Height - for future use)
    family: htmlColorToHex("CadetBlue"),     // #5F9EA0
    social: htmlColorToHex("Brown"),         // #A52A2A (Smoking)
    socialDrinking: htmlColorToHex("DimGray"), // #696969 (Drinking - for future use)
    work: htmlColorToHex("Beige"),           // #F5F5DC
    intro: htmlColorToHex("HotPink"),        // #FF69B4
    activity: htmlColorToHex("Brown"),       // #A52A2A
    photo: htmlColorToHex("CadetBlue"),      // #5F9EA0
    avatar: htmlColorToHex("HotPink"),       // #FF69B4 (default to HotPink)
    confirmation: "#22c55e",                 // green-500 (success color)
  }

  // Helper to safely get string value (avoid rendering objects)
  const safeString = (value: any, fallback: string): string => {
    if (typeof value === "string") return value
    if (typeof value === "object" && value?.Header) return safeString(value.Header, fallback)
    return fallback
  }

  // Auto-scroll icons when step changes
  useEffect(() => {
    const activeItem = document.getElementById(`step-icon-${currentStep}`)
    if (activeItem) {
      activeItem.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center"
      })
    }
  }, [currentStep])

  // Steps definition with design system colors
  const steps = useMemo(() => {
    const r = registrationData
    return [
      { title: safeString(r?.Login?.Header, "Login and Password"), icon: Upload, color: stepColors.login, key: "login" },
      { title: safeString(r?.Geolocation?.Header, "Geographically speaking..."), icon: MapPin, color: stepColors.geolocation, key: "geolocation" },
      { title: safeString(r?.Sex?.Header, "Sexual Orientation"), icon: Heart, color: stepColors.sex, key: "sex" },
      { title: safeString(r?.Age?.Header, "Age Preferences"), icon: Calendar, color: stepColors.age, key: "age" },
      { title: safeString(r?.Communication?.Header, "Languages"), icon: MessageCircle, color: stepColors.communication, key: "communication" },
      { title: safeString(r?.Physical?.Weight?.Header, "Physical Attributes"), icon: Ruler, color: stepColors.physical, key: "physical" },
      { title: safeString(r?.Family?.Header, "Family Situation"), icon: Users, color: stepColors.family, key: "family" },
      { title: safeString(r?.Social?.Smoking?.Header, "Social Preferences"), icon: Wine, color: stepColors.social, key: "social" },
      { title: safeString(r?.Work?.Header, "Work"), icon: Briefcase, color: stepColors.work, key: "work" },
      { title: safeString(r?.Intro?.Section, "Introduction"), icon: FileText, color: stepColors.intro, key: "intro" },
      { title: safeString(r?.Activity?.Section, "Activities"), icon: Activity, color: stepColors.activity, key: "activity" },
      { title: safeString(r?.Photo?.Section, "Photo"), icon: Camera, color: stepColors.photo, key: "photo" },
      { title: safeString(r?.Avatar?.Section, "Avatar"), icon: User, color: stepColors.avatar, key: "avatar" },
      { title: "Confirmation", icon: CheckCircle, color: stepColors.confirmation, key: "confirmation" },
    ]
  }, [registrationData])

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  // Strict email regex - requires valid domain with 2+ char TLD
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

  // Validation rules for each step
  const validateStep = (step: number): { valid: boolean; errors: string[] } => {
    const errors: string[] = []

    switch (step) {
      case 0: // Login
        // Alias validation
        if (!formState.alias.trim()) errors.push("Alias is required")
        else if (formState.alias.length < 3) errors.push("Alias must be at least 3 characters")
        else if (!/^[a-zA-Z0-9_-]+$/.test(formState.alias)) errors.push("Alias can only contain letters, numbers, underscore and dash")
        else if (aliasStatus === "taken") errors.push("This alias is already taken - please choose another")
        else if (aliasStatus === "checking") errors.push("Please wait while we verify alias availability")

        // Email validation (strict)
        if (!formState.email.trim()) errors.push("Email is required")
        else if (!emailRegex.test(formState.email)) errors.push("Please enter a valid email address (e.g. name@example.com)")
        else if (emailStatus === "taken") errors.push("This email is already registered - please use another or login")
        else if (emailStatus === "checking") errors.push("Please wait while we verify email availability")

        // Password validation (strong)
        if (!formState.password.trim()) {
          errors.push("Password is required")
        } else {
          if (formState.password.length < 8) errors.push("Password must be at least 8 characters")
          if (!/[A-Z]/.test(formState.password)) errors.push("Password needs at least one uppercase letter")
          if (!/[a-z]/.test(formState.password)) errors.push("Password needs at least one lowercase letter")
          if (!/[0-9]/.test(formState.password)) errors.push("Password needs at least one number")
        }

        // Name validation
        if (!formState.firstName.trim()) errors.push("First name is required")
        else if (formState.firstName.length < 2) errors.push("First name must be at least 2 characters")

        if (!formState.name.trim()) errors.push("Last name is required")
        else if (formState.name.length < 2) errors.push("Last name must be at least 2 characters")

        // Address validation
        if (!formState.address.trim()) errors.push("Street address is required")

        // Postal code validation
        if (!formState.postalCode.trim()) errors.push("Postal code is required")

        // Phone validation (optional but if provided must be valid)
        if (formState.mobile.trim()) {
          const cleanPhone = formState.mobile.replace(/[\s\-\(\)]/g, '')
          if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
            errors.push("Please enter a valid phone number (10-15 digits)")
          }
        }
        break

      case 1: // Geolocation
        // Has default value, always valid
        break

      case 2: // Sex
        if (!formState.mySex) errors.push("Please select your orientation")
        if (formState.searchSex.length === 0) errors.push("Please select who you want to meet")
        break

      case 3: // Age
        if (!formState.birthYear) errors.push("Birth year is required")
        else {
          const year = parseInt(formState.birthYear)
          const currentYear = new Date().getFullYear()
          if (year < 1920 || year > currentYear - 18) errors.push("Please enter a valid birth year (18+)")
        }
        if (formState.preferredAgeRanges.length === 0) errors.push("Please select at least one age range")
        break

      case 4: // Communication
        if (formState.languages.length === 0) errors.push("Please select at least one language")
        break

      case 5: // Physical
        if (!formState.myWeight) errors.push("Please select your physique")
        if (!formState.myHeight) errors.push("Please select your height")
        break

      case 6: // Family
        // Optional - can skip
        break

      case 7: // Social
        if (!formState.mySmoking) errors.push("Please select your smoking preference")
        if (!formState.myDrinking) errors.push("Please select your drinking preference")
        break

      case 8: // Work
        if (!formState.myWorkType) errors.push("Please select your work type")
        if (!formState.myWorkShift) errors.push("Please select your work schedule")
        break

      case 9: // Intro
        if (!formState.introText.trim()) errors.push("Please write a short introduction")
        else if (formState.introText.length < 20) errors.push("Introduction should be at least 20 characters")
        break

      case 10: // Activity
        if (formState.activities.length === 0) errors.push("Please select at least one activity")
        break

      case 11: // Photo
        // Optional but recommended
        break

      case 12: // Avatar
        // Optional
        break

      case 13: // Confirmation
        // Final step, no validation needed
        break
    }

    return { valid: errors.length === 0, errors }
  }

  // Check if current step is valid (for button state)
  const isCurrentStepValid = useMemo(() => {
    return validateStep(currentStep).valid
  }, [currentStep, formState, aliasStatus, emailStatus])

  const nextStep = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    const validation = validateStep(currentStep)

    // Block navigation if step is not complete
    if (!validation.valid) {
      setValidationErrors(validation.errors)
      return // Stop here - user must complete this step first
    }

    // Step is valid - clear errors and mark as completed
    setValidationErrors([])
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep])
    }

    // Move to next step
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    setValidationErrors([])
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setFormState((prev) => ({ ...prev, [key]: value }))
  }

  const toggleArrayValue = (key: keyof FormState, value: string | number) => {
    setFormState((prev) => {
      const arr = prev[key] as (string | number)[]
      if (arr.includes(value)) {
        return { ...prev, [key]: arr.filter((v) => v !== value) }
      }
      return { ...prev, [key]: [...arr, value] }
    })
  }

  // Photo upload handlers
  const handlePhotoChange = (slotIndex: number, file: File | null) => {
    setFormState((prev) => {
      const newPhotos = [...prev.photos]
      if (file) {
        newPhotos[slotIndex] = {
          ...newPhotos[slotIndex],
          file,
          preview: URL.createObjectURL(file),
        }
      } else {
        if (newPhotos[slotIndex].preview) {
          URL.revokeObjectURL(newPhotos[slotIndex].preview!)
        }
        newPhotos[slotIndex] = {
          ...newPhotos[slotIndex],
          file: null,
          preview: null,
        }
      }
      return { ...prev, photos: newPhotos }
    })
  }

  // Upload a single photo to ImgBB via our backend proxy
  const uploadPhotoToImgBB = async (photo: PhotoSlot): Promise<{ caption: string; medium_url: string; delete_url: string } | null> => {
    if (!photo.file) return null

    const formData = new FormData()
    formData.append("image", photo.file)
    formData.append("caption", photo.caption)

    const response = await fetch(`${window.location.origin}/api/upload-photo`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.message || `Failed to upload "${photo.caption}"`)
    }

    const data = await response.json()
    return {
      caption: photo.caption,
      medium_url: data.medium_url,
      delete_url: data.delete_url,
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Step 1: Upload photos to ImgBB (in parallel)
      const photosWithFiles = formState.photos.filter((p) => p.file !== null)
      let uploadedPhotos: { caption: string; medium_url: string; delete_url: string }[] = []

      if (photosWithFiles.length > 0) {
        console.log(`Uploading ${photosWithFiles.length} photos to ImgBB...`)
        const uploadResults = await Promise.all(
          photosWithFiles.map((photo) => uploadPhotoToImgBB(photo))
        )
        uploadedPhotos = uploadResults.filter((r): r is NonNullable<typeof r> => r !== null)
        console.log(`Successfully uploaded ${uploadedPhotos.length} photos`)
      }

      // Step 2: Build the registration payload with photo URLs
      const payload = {
        alias: formState.alias,
        email: formState.email,
        password: formState.password,
        name: formState.name,
        firstName: formState.firstName,
        address: formState.address,
        city: formState.city,
        country: formState.country,
        province: formState.province,
        postalCode: formState.postalCode,
        mobile: formState.mobile,
        searchRadius: formState.searchRadius,
        mySex: formState.mySex,
        searchSex: formState.searchSex,
        birthYear: parseInt(formState.birthYear),
        preferredAgeRanges: formState.preferredAgeRanges,
        languages: formState.languages,
        myWeight: formState.myWeight,
        searchWeight: formState.searchWeight,
        myHeight: formState.myHeight,
        searchHeight: formState.searchHeight,
        familyOptions: formState.familyOptions,
        mySmoking: formState.mySmoking,
        smokingDealBreaker: formState.smokingDealBreaker,
        searchSmoking: formState.searchSmoking,
        myDrinking: formState.myDrinking,
        drinkingDealBreaker: formState.drinkingDealBreaker,
        searchDrinking: formState.searchDrinking,
        myWorkType: formState.myWorkType,
        myWorkShift: formState.myWorkShift,
        searchWorkType: formState.searchWorkType,
        searchWorkShift: formState.searchWorkShift,
        introText: formState.introText,
        activities: formState.activities.map(id => ({
          id,
          label: (activityData as any[])?.find((a: any) => a.Activity_ID === id)?.Activity_EN || '',
        })),
        photos: uploadedPhotos,
      }

      console.log("Submitting registration:", payload)

      const data = await apiCall("post", "/register", payload)
      console.log("Registration response:", data)

      const responseData = (data as any).data;
      if (responseData?.MBR_ID && responseData?.MBR_TOKEN) {
        // Registration successful!
        setSubmitSuccess(true)

        // Wait a moment to show success message, then redirect to questionnaire
        // New users have status=1 (questionnaire incomplete) and must complete it first
        setTimeout(() => {
          window.location.href = "/questionnaire"
        }, 2000)
      } else {
        // Registration failed
        const errorMsg = responseData?.message || responseData?.errors?.alias?.[0] || responseData?.errors?.email?.[0] || "Registration failed. Please try again."
        setSubmitError(errorMsg)
      }
    } catch (e: any) {
      console.error("Registration failed:", e)
      setSubmitError(e?.message || "Registration failed. Please check your connection and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // ===================== STEP RENDERERS =====================
  const renderLoginStep = () => {
    const labels = registrationData?.Login
    
    // Status indicator component
    const StatusIndicator = ({ status, messages }: { status: string; messages: { checking: string; available: string; taken: string; invalid: string } }) => {
      if (status === "idle") return null
      
      const config = {
        checking: { icon: <Loader2 className="w-4 h-4 animate-spin" />, color: "text-gray-500", text: messages.checking },
        available: { icon: <Check className="w-4 h-4" />, color: "text-green-600", text: messages.available },
        taken: { icon: <span className="text-sm">✕</span>, color: "text-red-600", text: messages.taken },
        invalid: { icon: <span className="text-sm">⚠</span>, color: "text-amber-600", text: messages.invalid },
      }[status] || null
      
      if (!config) return null
      
      return (
        <div className={`flex items-center gap-1 mt-1 text-sm ${config.color}`}>
          {config.icon}
          <span>{config.text}</span>
        </div>
      )
    }
    
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="col-span-2">
            <Label className="text-sm font-medium text-gray-700">{labels?.Alias || "Your Alias"}</Label>
            <Input
              value={formState.alias}
              onChange={(e) => updateForm("alias", e.target.value)}
              placeholder="Enter your alias"
              className={`mt-1 ${
                aliasStatus === "available" ? "border-green-500 focus:border-green-500" :
                aliasStatus === "taken" || aliasStatus === "invalid" ? "border-red-500 focus:border-red-500" : ""
              }`}
            />
            <StatusIndicator 
              status={aliasStatus} 
              messages={{
                checking: "Checking availability...",
                available: "Alias is available!",
                taken: "This alias is already taken",
                invalid: "Invalid alias format"
              }} 
            />
          </div>
          <div className="col-span-2">
            <Label className="text-sm font-medium text-gray-700">{labels?.Courriel || "Email"}</Label>
            <Input
              type="email"
              value={formState.email}
              onChange={(e) => updateForm("email", e.target.value)}
              placeholder="your@email.com"
              className={`mt-1 ${
                emailStatus === "available" ? "border-green-500 focus:border-green-500" :
                emailStatus === "taken" || emailStatus === "invalid" ? "border-red-500 focus:border-red-500" : ""
              }`}
            />
            <StatusIndicator 
              status={emailStatus} 
              messages={{
                checking: "Verifying email...",
                available: "Email is available!",
                taken: "This email is already registered",
                invalid: "Please enter a valid email"
              }} 
            />
          </div>
          <div className="col-span-2">
            <Label className="text-sm font-medium text-gray-700">{labels?.PWD || "Password"}</Label>
            <Input
              type="password"
              value={formState.password}
              onChange={(e) => updateForm("password", e.target.value)}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              placeholder="Create a secure password"
              className="mt-1"
            />
            {/* Password Requirements Feedback - only show when focused or has content */}
            {(passwordFocused || formState.password.length > 0) && (
              <div className="mt-2 space-y-1 text-xs">
                <div className={`flex items-center gap-2 ${formState.password.length >= 8 ? 'text-green-600' : 'text-gray-400'}`}>
                  {formState.password.length >= 8 ? <Check className="w-3 h-3" /> : <span className="w-3 h-3 rounded-full border border-current inline-block" />}
                  <span>At least 8 characters</span>
                </div>
                <div className={`flex items-center gap-2 ${/[A-Z]/.test(formState.password) ? 'text-green-600' : 'text-gray-400'}`}>
                  {/[A-Z]/.test(formState.password) ? <Check className="w-3 h-3" /> : <span className="w-3 h-3 rounded-full border border-current inline-block" />}
                  <span>One uppercase letter</span>
                </div>
                <div className={`flex items-center gap-2 ${/[a-z]/.test(formState.password) ? 'text-green-600' : 'text-gray-400'}`}>
                  {/[a-z]/.test(formState.password) ? <Check className="w-3 h-3" /> : <span className="w-3 h-3 rounded-full border border-current inline-block" />}
                  <span>One lowercase letter</span>
                </div>
                <div className={`flex items-center gap-2 ${/[0-9]/.test(formState.password) ? 'text-green-600' : 'text-gray-400'}`}>
                  {/[0-9]/.test(formState.password) ? <Check className="w-3 h-3" /> : <span className="w-3 h-3 rounded-full border border-current inline-block" />}
                  <span>One number</span>
                </div>
              </div>
            )}
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700">{labels?.FirstName || "First name"}</Label>
            <Input
              value={formState.firstName}
              onChange={(e) => updateForm("firstName", e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700">{labels?.Name || "Name"}</Label>
            <Input
              value={formState.name}
              onChange={(e) => updateForm("name", e.target.value)}
              className="mt-1"
            />
          </div>
          {/* Street Address */}
          <div className="col-span-2">
            <Label className="text-sm font-medium text-gray-700">{labels?.Address1 || "Street Address"} <span className="text-red-500">*</span></Label>
            <Input
              value={formState.address}
              onChange={(e) => updateForm("address", e.target.value)}
              placeholder="123 Main St"
              className="mt-1 h-11 rounded-xl"
            />
          </div>
          {/* City */}
          <div className="col-span-2">
            <Label className="text-sm font-medium text-gray-700">{labels?.City || "City"}</Label>
            <Input
              value={formState.city}
              onChange={(e) => updateForm("city", e.target.value)}
              placeholder="Your city"
              className="mt-1 h-11 rounded-xl"
            />
          </div>
          {/* Country */}
          <div>
            <Label className="text-sm font-medium text-gray-700">Country</Label>
            <Select
              value={formState.country}
              onValueChange={(value) => {
                updateForm("country", value)
                if (value !== "Canada") {
                  updateForm("province", "")
                } else {
                  updateForm("province", "QC")
                }
              }}
            >
              <SelectTrigger className="mt-1 h-11 bg-white text-gray-900 border-gray-200">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent className="bg-white [&_[role=option]]:text-gray-900 [&_[role=option][data-highlighted]]:bg-gray-100 [&_[role=option][data-highlighted]]:text-gray-900">
                {COUNTRIES.map((country) => (
                  <SelectItem key={country.code} value={country.name}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Province (Only show for Canada) */}
          {formState.country === "Canada" ? (
            <div>
              <Label className="text-sm font-medium text-gray-700">Province</Label>
              <Select
                value={formState.province}
                onValueChange={(value) => updateForm("province", value)}
              >
                <SelectTrigger className="mt-1 h-11 bg-white text-gray-900 border-gray-200">
                  <SelectValue placeholder="Select province" />
                </SelectTrigger>
                <SelectContent className="bg-white [&_[role=option]]:text-gray-900 [&_[role=option][data-highlighted]]:bg-gray-100 [&_[role=option][data-highlighted]]:text-gray-900">
                  {CANADIAN_PROVINCES.map((prov) => (
                    <SelectItem key={prov.code} value={prov.code}>
                      {prov.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div>
              <Label className="text-sm font-medium text-gray-700">State / Region</Label>
              <Input
                value={formState.province}
                onChange={(e) => updateForm("province", e.target.value)}
                placeholder="Enter state or region"
                className="mt-1 h-11 rounded-xl border-gray-300 text-gray-800 focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
            </div>
          )}
          {/* Postal Code */}
          <div>
            <Label className="text-sm font-medium text-gray-700">Postal code <span className="text-red-500">*</span></Label>
            <Input
              value={formState.postalCode}
              onChange={(e) => updateForm("postalCode", e.target.value.toUpperCase())}
              placeholder="A1A 1A1"
              className="mt-1 h-11 rounded-xl"
            />
          </div>
          {/* Phone */}
          <div>
            <Label className="text-sm font-medium text-gray-700">Phone (optional)</Label>
            <Input
              value={formState.mobile}
              onChange={(e) => updateForm("mobile", e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="mt-1 h-11 rounded-xl"
            />
          </div>
        </div>
      </div>
    )
  }

  const renderGeolocationStep = () => {
    const geo = registrationData?.Geolocation
    const ranges = geo?.Range || []
    const rangeValues = ranges.map((r) => r.Range)
    const unit = ranges[0]?.Range_Measure || "km"
    const stepColor = steps[currentStep]?.color || "#6C5CE7"

    return (
      <div className="space-y-8">
        <div className="text-center">
          <p className="text-gray-500 text-sm mb-2">{geo?.Range_Header || "Selected search radius:"}</p>
          <p className="text-5xl sm:text-6xl font-bold text-gray-900">
            {formState.searchRadius} <span className="text-3xl sm:text-4xl">{unit}</span>
          </p>
        </div>
        <div className="px-2" style={{ '--slider-color': stepColor } as React.CSSProperties}>
          <Slider
            value={[formState.searchRadius]}
            min={rangeValues[0] || 25}
            max={rangeValues[rangeValues.length - 1] || 200}
            step={25}
            onValueChange={([val]) => updateForm("searchRadius", val)}
            className="py-4"
          />
          <div className="flex justify-between mt-2">
            {rangeValues.map((val) => (
              <button
                key={val}
                onClick={() => updateForm("searchRadius", val)}
                className={`text-sm transition-colors ${
                  formState.searchRadius === val ? "font-semibold" : "text-gray-400 hover:text-gray-600"
                }`}
                style={formState.searchRadius === val ? { color: steps[currentStep]?.color } : {}}
              >
                {val}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const renderSexStep = () => {
    if (!sexLabels) return <div>Loading...</div>
    const mySexOptions = [
      { key: "male", label: sexLabels.MySex_Male },
      { key: "female", label: sexLabels.MySex_Female },
      { key: "trans", label: sexLabels.MySex_Trans },
      { key: "bi", label: sexLabels.MySex_Bi },
    ]
    const searchSexOptions = [
      { key: "male", label: sexLabels.MySearch_Male },
      { key: "female", label: sexLabels.MySearch_Female },
      { key: "trans", label: sexLabels.MySearch_Trans },
      { key: "bi", label: sexLabels.MySearch_Bi },
    ]
    const stepColor = steps[currentStep]?.color || "#eab308"

    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800 text-sm">{sexLabels.HeaderText}</h3>
          <RadioGroup value={formState.mySex} onValueChange={(v) => updateForm("mySex", v)}>
            {mySexOptions.map((opt) => (
              <div
                key={opt.key}
                className={`flex items-center space-x-3 p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  formState.mySex === opt.key ? "" : "border-gray-100 hover:border-gray-200"
                }`}
                style={formState.mySex === opt.key ? { borderColor: stepColor, backgroundColor: `${stepColor}20` } : {}}
                onClick={() => updateForm("mySex", opt.key)}
              >
                <RadioGroupItem value={opt.key} id={`mySex-${opt.key}`} className="border-gray-500 text-gray-800" />
                <Label htmlFor={`mySex-${opt.key}`} className="cursor-pointer flex-1 text-sm sm:text-base text-gray-900">{opt.label}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800 text-sm">{sexLabels.SearchText}</h3>
          {searchSexOptions.map((opt) => (
            <div
              key={opt.key}
              className={`flex items-center space-x-3 p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                formState.searchSex.includes(opt.key) ? "" : "border-gray-100 hover:border-gray-200"
              }`}
              style={formState.searchSex.includes(opt.key) ? { borderColor: stepColor, backgroundColor: `${stepColor}20` } : {}}
              onClick={() => toggleArrayValue("searchSex", opt.key)}
            >
              <Checkbox
                id={`searchSex-${opt.key}`}
                checked={formState.searchSex.includes(opt.key)}
                onCheckedChange={() => toggleArrayValue("searchSex", opt.key)}
              />
              <Label htmlFor={`searchSex-${opt.key}`} className="cursor-pointer flex-1 text-sm sm:text-base text-gray-900">{opt.label}</Label>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Generate years list (moved outside render function for performance)
  const birthYears = useMemo(() => {
    const currentYear = new Date().getFullYear()
    const minYear = 1926
    const maxYear = currentYear - 18
    const arr: string[] = []
    for (let y = maxYear; y >= minYear; y--) {
      arr.push(y.toString())
    }
    return arr
  }, [])

  const renderAgeStep = () => {
    const age = registrationData?.Age
    const options = age?.Option || []
    const stepColor = steps[currentStep]?.color || "#ec4899"

    return (
      <div className="space-y-6">
        <div className="space-y-3">
          {/* Clean single dropdown for birth year */}
          <div className="flex justify-center">
            <Select
              value={formState.birthYear}
              onValueChange={(value) => updateForm("birthYear", value)}
            >
              <SelectTrigger className="w-32 h-10 bg-white text-gray-900 border-gray-200">
                <SelectValue placeholder="Year..." />
              </SelectTrigger>
              <SelectContent className="max-h-64 bg-white [&_[role=option]]:text-gray-900 [&_[role=option][data-highlighted]]:bg-gray-100 [&_[role=option][data-highlighted]]:text-gray-900">
                {birthYears.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Label className="font-semibold text-gray-800 text-sm text-center block">{age?.MyAge || "Year of birth?"}</Label>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800 text-sm">{age?.SubHeader || "I would like to meet someone whose age is..."}</h3>
          <p className="text-xs text-gray-500">Select one or more age ranges</p>
          <div className="space-y-2">
            {options.map((opt) => {
              const isSelected = formState.preferredAgeRanges.some(
                range => range.min === opt.Min && range.max === opt.Max
              )
              return (
                <div
                  key={opt.desc}
                  className={`flex items-center space-x-3 p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}20` } : {}}
                  onClick={() => {
                    const newRanges = isSelected
                      ? formState.preferredAgeRanges.filter(r => !(r.min === opt.Min && r.max === opt.Max))
                      : [...formState.preferredAgeRanges, { min: opt.Min, max: opt.Max }]
                    updateForm("preferredAgeRanges", newRanges)
                  }}
                >
                  <Checkbox
                    id={`age-${opt.Min}-${opt.Max}`}
                    checked={isSelected}
                    onCheckedChange={() => {
                      const newRanges = isSelected
                        ? formState.preferredAgeRanges.filter(r => !(r.min === opt.Min && r.max === opt.Max))
                        : [...formState.preferredAgeRanges, { min: opt.Min, max: opt.Max }]
                      updateForm("preferredAgeRanges", newRanges)
                    }}
                  />
                  <Label htmlFor={`age-${opt.Min}-${opt.Max}`} className="cursor-pointer flex-1 text-sm sm:text-base text-gray-900">{opt.desc}</Label>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const renderCommunicationStep = () => {
    const allLanguages = languageData?.language || []
    const stepColor = steps[currentStep]?.color || "#EF4444"

    // Primary languages (English, French, Spanish) - displayed as prominent tabs
    const primaryLanguageCodes = ["EN", "FR", "ES", "ENG", "FRE", "SPA", "en", "fr", "es"]
    const primaryLanguages = allLanguages.filter(
      (lang) => 
        primaryLanguageCodes.includes(lang.ISO_Code) ||
        lang.Language?.toLowerCase().includes("english") ||
        lang.Language?.toLowerCase().includes("french") ||
        lang.Language?.toLowerCase().includes("français") ||
        lang.Language?.toLowerCase().includes("spanish") ||
        lang.Language?.toLowerCase().includes("español")
    )
    
    // Other languages - displayed in collapsible dropdown
    const otherLanguages = allLanguages.filter(
      (lang) => !primaryLanguages.some((p) => p.ISO_Code === lang.ISO_Code)
    )

    return (
      <div className="space-y-6 pb-16 sm:pb-0">
        <p className="text-gray-600 text-sm text-center">
          {registrationData?.Communication?.LanguageCaption || "Select languages you speak"}
        </p>

        {/* Primary Languages - Prominent Tabs */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">Main Languages</Label>
          <div className="flex gap-2 flex-wrap justify-center">
            {primaryLanguages.map((lang) => {
              const isSelected = formState.languages.includes(lang.ISO_Code)
              return (
                <button
                  key={lang.ISO_Code || lang.Language}
                  type="button"
                  onClick={() => toggleArrayValue("languages", lang.ISO_Code)}
                  className={`px-6 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                    isSelected
                      ? "text-white shadow-md scale-105"
                      : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                  style={isSelected ? {
                    borderColor: stepColor,
                    backgroundColor: stepColor,
                  } : {}}
                >
                  <span className="flex items-center gap-2">
                    {isSelected && <Check className="w-4 h-4" />}
                    {lang.InUnicode?.trim() || lang.Language}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Other Languages - Collapsible Dropdown */}
        {otherLanguages.length > 0 && (
          <Collapsible open={otherLanguagesOpen} onOpenChange={setOtherLanguagesOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between h-12 rounded-xl border-2 border-gray-200 hover:border-gray-300"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Other Languages
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${otherLanguagesOpen ? "rotate-180" : ""}`} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-3 bg-white border-2 border-gray-200 rounded-xl">
                {otherLanguages.map((lang) => {
                  const isSelected = formState.languages.includes(lang.ISO_Code)
                  return (
                    <div
                      key={lang.ISO_Code || lang.Language}
                      className={`flex items-center space-x-2 p-2 rounded-lg border cursor-pointer transition-all text-sm ${
                        isSelected ? "border-2" : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                      style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}10` } : {}}
                      onClick={() => toggleArrayValue("languages", lang.ISO_Code)}
                    >
                      <Checkbox 
                        checked={isSelected} 
                        onCheckedChange={() => toggleArrayValue("languages", lang.ISO_Code)} 
                      />
                      <span className="text-gray-900 truncate">{lang.InUnicode?.trim() || lang.Language}</span>
                    </div>
                  )
                })}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Selected Languages Summary */}
        {formState.languages.length > 0 && (
          <div className="text-center text-sm text-gray-500">
            {formState.languages.length} language{formState.languages.length > 1 ? "s" : ""} selected
          </div>
        )}
      </div>
    )
  }

  const renderPhysicalStep = () => {
    const physical = registrationData?.Physical
    const weightOptions = physical?.MyWeight?.Option || []
    const heightOptions = physical?.MyHeight?.Option || []
    const stepColor = steps[currentStep]?.color || "#ec4899"

    return (
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">{physical?.MyWeight?.Header || "Physically, I consider myself..."}</h3>
          <RadioGroup value={formState.myWeight} onValueChange={(v) => updateForm("myWeight", v)}>
            <div className="grid grid-cols-2 gap-2">
              {weightOptions.map((opt, idx) => {
                const val = String(idx + 1)
                const isSelected = formState.myWeight === val
                return (
                  <div
                    key={val}
                    className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                    }`}
                    style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                    onClick={() => updateForm("myWeight", val)}
                  >
                    <RadioGroupItem value={val} id={`myWeight-${val}`} className="border-gray-500 text-gray-800" />
                    <Label htmlFor={`myWeight-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                  </div>
                )
              })}
            </div>
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{physical?.SearchWeight?.Header || "I'm looking for someone with a physique..."}</h3>
          <div className="grid grid-cols-2 gap-2">
            {(physical?.SearchWeight?.Option || weightOptions).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchWeight.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => toggleArrayValue("searchWeight", val)}
                >
                  <Checkbox
                    id={`searchWeight-${val}`}
                    checked={isSelected}
                    onCheckedChange={() => toggleArrayValue("searchWeight", val)}
                  />
                  <Label htmlFor={`searchWeight-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </div>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{physical?.MyHeight?.Header || "Physically, I am considered..."}</h3>
          <RadioGroup value={formState.myHeight} onValueChange={(v) => updateForm("myHeight", v)}>
            <div className="space-y-2">
              {heightOptions.map((opt, idx) => {
                const val = String(idx + 1)
                const isSelected = formState.myHeight === val
                return (
                  <div
                    key={val}
                    className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                    }`}
                    style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                    onClick={() => updateForm("myHeight", val)}
                  >
                    <RadioGroupItem value={val} id={`myHeight-${val}`} className="border-gray-500 text-gray-800" />
                    <Label htmlFor={`myHeight-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                  </div>
                )
              })}
            </div>
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{physical?.SearchHeight?.Header || "I'm looking for someone who is..."}</h3>
          <div className="space-y-2">
            {(physical?.SearchHeight?.Option || heightOptions).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchHeight.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => toggleArrayValue("searchHeight", val)}
                >
                  <Checkbox
                    id={`searchHeight-${val}`}
                    checked={isSelected}
                    onCheckedChange={() => toggleArrayValue("searchHeight", val)}
                  />
                  <Label htmlFor={`searchHeight-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const renderFamilyStep = () => {
    const family = registrationData?.Family
    const options = family?.Option || []
    const stepColor = steps[currentStep]?.color || "#3B82F6"

    return (
      <div className="space-y-4">
        <p className="text-gray-600 text-sm text-center">Select all that apply</p>
        <div className="space-y-3">
          {options.map((opt, idx) => {
            const val = String(idx + 1)
            const isSelected = formState.familyOptions.includes(val)
            return (
              <div
                key={val}
                className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? "" : "border-gray-100 hover:border-gray-200"
                }`}
                style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}10` } : {}}
                onClick={() => toggleArrayValue("familyOptions", val)}
              >
                <Checkbox checked={isSelected} onCheckedChange={() => toggleArrayValue("familyOptions", val)} />
                <span className="text-sm text-gray-900">{opt.Desc}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderSocialStep = () => {
    const social = registrationData?.Social
    const stepColor = steps[currentStep]?.color || "#d97706"

    return (
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">{social?.MySmoking?.Header || "I consider myself a ..."}</h3>
          <RadioGroup value={formState.mySmoking} onValueChange={(v) => {
            updateForm("mySmoking", v)
          }}>
            {(social?.MySmoking?.Option || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.mySmoking === val
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => {
                    updateForm("mySmoking", val)
                  }}
                >
                  <RadioGroupItem value={val} id={`mySmoking-${val}`} className="border-gray-500 text-gray-800" />
                  <Label htmlFor={`mySmoking-${val}`} className="cursor-pointer text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{social?.SearchSmoking?.Header || "Open to meeting..."}</h3>
          {formState.smokingDealBreaker && (
            <p className="text-xs text-muted-foreground italic">Only matching your selection</p>
          )}
          <RadioGroup
            value={formState.searchSmoking[0] || ""}
            onValueChange={(v) => updateForm("searchSmoking", [v])}
          >
            {(social?.SearchSmoking?.Option || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchSmoking.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => updateForm("searchSmoking", [val])}
                >
                  <RadioGroupItem value={val} id={`searchSmoking-${val}`} className="border-gray-500 text-gray-800" />
                  <Label htmlFor={`searchSmoking-${val}`} className="flex-1 cursor-pointer text-gray-900">{opt.Desc}</Label>
                </div>
              )
            })}
          </RadioGroup>
          {social?.MySmoking?.IsDealBreaker && (
            <div
              className="flex items-center justify-between p-3 rounded-xl border-2 border-gray-200 bg-white mt-3 transition-all"
              style={formState.smokingDealBreaker ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
            >
              <Label htmlFor="smokingDealBreaker" className="cursor-pointer text-sm font-medium text-gray-800">
                This is a deal-breaker for me
              </Label>
              <Switch
                id="smokingDealBreaker"
                checked={formState.smokingDealBreaker}
                onCheckedChange={(v) => updateForm("smokingDealBreaker", v)}
              />
            </div>
          )}
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{social?.MyDrinking?.Header || "When it comes to drinking..."}</h3>
          <RadioGroup value={formState.myDrinking} onValueChange={(v) => {
            updateForm("myDrinking", v)
          }}>
            {(social?.MyDrinking?.Option || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.myDrinking === val
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => {
                    updateForm("myDrinking", val)
                  }}
                >
                  <RadioGroupItem value={val} id={`myDrinking-${val}`} className="border-gray-500 text-gray-800" />
                  <Label htmlFor={`myDrinking-${val}`} className="cursor-pointer text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{social?.SearchDrinking?.Header || "Open to meeting..."}</h3>
          {formState.drinkingDealBreaker && (
            <p className="text-xs text-muted-foreground italic">Only matching your selection</p>
          )}
          <RadioGroup
            value={formState.searchDrinking[0] || ""}
            onValueChange={(v) => updateForm("searchDrinking", [v])}
          >
            {(social?.SearchDrinking?.Option || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchDrinking.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => updateForm("searchDrinking", [val])}
                >
                  <RadioGroupItem value={val} id={`searchDrinking-${val}`} className="border-gray-500 text-gray-800" />
                  <Label htmlFor={`searchDrinking-${val}`} className="flex-1 cursor-pointer text-gray-900">{opt.Desc}</Label>
                </div>
              )
            })}
          </RadioGroup>
          {social?.MyDrinking?.IsDealBreaker && (
            <div
              className="flex items-center justify-between p-3 rounded-xl border-2 border-gray-200 bg-white mt-3 transition-all"
              style={formState.drinkingDealBreaker ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
            >
              <Label htmlFor="drinkingDealBreaker" className="cursor-pointer text-sm font-medium text-gray-800">
                This is a deal-breaker for me
              </Label>
              <Switch
                id="drinkingDealBreaker"
                checked={formState.drinkingDealBreaker}
                onCheckedChange={(v) => updateForm("drinkingDealBreaker", v)}
              />
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderWorkStep = () => {
    const work = registrationData?.Work
    const stepColor = steps[currentStep]?.color || "#eab308"

    return (
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">{work?.MyWork?.Header || "My job type"}</h3>
          <RadioGroup value={formState.myWorkType} onValueChange={(v) => updateForm("myWorkType", v)}>
            <div className="grid grid-cols-2 gap-2">
              {(work?.MyWork?.Option || []).map((opt, idx) => {
                const val = String(idx + 1)
                const isSelected = formState.myWorkType === val
                return (
                  <div
                    key={val}
                    className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                    }`}
                    style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                    onClick={() => updateForm("myWorkType", val)}
                  >
                    <RadioGroupItem value={val} id={`myWorkType-${val}`} className="border-gray-500 text-gray-800" />
                    <Label htmlFor={`myWorkType-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                  </div>
                )
              })}
            </div>
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">My work schedule</h3>
          <RadioGroup value={formState.myWorkShift} onValueChange={(v) => updateForm("myWorkShift", v)}>
            {(work?.MyWork?.Shift || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.myWorkShift === val
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => updateForm("myWorkShift", val)}
                >
                  <RadioGroupItem value={val} id={`myWorkShift-${val}`} className="border-gray-500 text-gray-800" />
                  <Label htmlFor={`myWorkShift-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </RadioGroup>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">{work?.SearchWork?.Header || "Open to meet..."}</h3>
          <div className="grid grid-cols-2 gap-2">
            {(work?.SearchWork?.Option || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchWorkType.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => toggleArrayValue("searchWorkType", val)}
                >
                  <Checkbox
                    id={`searchWorkType-${val}`}
                    checked={isSelected}
                    onCheckedChange={() => toggleArrayValue("searchWorkType", val)}
                  />
                  <Label htmlFor={`searchWorkType-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </div>
        </div>
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-gray-800">Acceptable schedules for a match</h3>
          <div className="grid grid-cols-2 gap-2">
            {(work?.SearchWork?.Shift || []).map((opt, idx) => {
              const val = String(idx + 1)
              const isSelected = formState.searchWorkShift.includes(val)
              return (
                <div
                  key={val}
                  className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected ? "" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                  style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}15` } : {}}
                  onClick={() => toggleArrayValue("searchWorkShift", val)}
                >
                  <Checkbox
                    id={`searchWorkShift-${val}`}
                    checked={isSelected}
                    onCheckedChange={() => toggleArrayValue("searchWorkShift", val)}
                  />
                  <Label htmlFor={`searchWorkShift-${val}`} className="cursor-pointer text-sm text-gray-900 flex-1">{opt.Desc}</Label>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const renderIntroStep = () => {
    const intro = registrationData?.Intro

    return (
      <div className="space-y-4">
        <p className="text-gray-600 text-sm text-center">{intro?.IntroCaption || "Write a short introduction about yourself"}</p>
        <Textarea
          value={formState.introText}
          onChange={(e) => updateForm("introText", e.target.value)}
          placeholder="Tell potential matches about yourself..."
          className="min-h-[150px] rounded-xl"
          maxLength={300}
        />
        <p className="text-xs text-gray-500 text-right">{formState.introText.length}/300 characters</p>
      </div>
    )
  }

  const renderActivityStep = () => {
    const activities = activityData || []
    const stepColor = steps[currentStep]?.color || "#14B8A6"

    return (
      <div className="space-y-4">
        <p className="text-gray-600 text-sm text-center">Select activities you enjoy</p>
        <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
          {activities.map((act) => {
            const isSelected = formState.activities.includes(act.Activity_ID)
            return (
              <div
                key={act.Activity_ID}
                className={`flex items-center space-x-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? "" : "border-gray-100 hover:border-gray-200"
                }`}
                style={isSelected ? { borderColor: stepColor, backgroundColor: `${stepColor}10` } : {}}
                onClick={() => toggleArrayValue("activities", act.Activity_ID)}
              >
                <Checkbox checked={isSelected} onCheckedChange={() => toggleArrayValue("activities", act.Activity_ID)} />
                <span className="text-sm text-gray-900">{act.Activity_EN}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderPhotoStep = () => {
    const stepColor = steps[currentStep]?.color || "#3b82f6"

    return (
      <div className="space-y-4">
        <p className="text-gray-600 text-sm text-center mb-4">
          Upload up to 5 photos to help others get to know you
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {formState.photos.map((photo, index) => (
            <div key={photo.slot} className="space-y-2">
              <Label className="text-xs text-gray-600 text-center block">{photo.caption}</Label>
              <div
                className={`relative aspect-square rounded-xl border-2 border-dashed transition-all overflow-hidden ${
                  photo.preview ? "border-solid" : "border-gray-200 hover:border-gray-300"
                }`}
                style={photo.preview ? { borderColor: stepColor } : {}}
              >
                {photo.preview ? (
                  <>
                    <img
                      src={photo.preview}
                      alt={photo.caption}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <label className="cursor-pointer">
                        <Edit3 className="w-6 h-6 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handlePhotoChange(index, file)
                          }}
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-2">
                    <Upload className="w-6 h-6 text-gray-400 mb-1" />
                    <span className="text-xs text-gray-400">Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handlePhotoChange(index, file)
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 text-center">
          First photo will be your main profile picture
        </p>
      </div>
    )
  }

  const renderAvatarStep = () => {
    const stepColor = steps[currentStep]?.color || "#FF69B4"
    const profilePic = formState.photos[0] // First photo is the profile picture

    return (
      <div className="space-y-6">
        <p className="text-gray-600 text-sm text-center mb-4">
          {profilePic?.preview ? "Your profile picture" : "Upload a profile picture to represent you"}
        </p>

        <div className="flex flex-col items-center gap-6">
          {/* Profile Picture Preview with Click-to-Upload */}
          <label className="cursor-pointer relative group">
            {profilePic?.preview ? (
              <div className="relative">
                <div className="w-40 h-40 rounded-full overflow-hidden border-4 shadow-lg" style={{ borderColor: stepColor }}>
                  <img
                    src={profilePic.preview}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
            ) : (
              <div
                className="w-40 h-40 rounded-full border-4 border-dashed flex items-center justify-center hover:border-solid transition-all"
                style={{ borderColor: stepColor + "40" }}
              >
                <div className="text-center">
                  <Camera className="w-12 h-12 mx-auto mb-2" style={{ color: stepColor }} />
                  <p className="text-xs font-medium" style={{ color: stepColor }}>Click to upload</p>
                </div>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  handlePhotoChange(0, file)
                  updateForm("avatarSelected", true)
                }
              }}
            />
          </label>

          {/* Upload/Change Button */}
          <label
            className="cursor-pointer px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:opacity-90 shadow-lg hover:shadow-xl flex items-center gap-3"
            style={{
              backgroundColor: stepColor,
              color: getContrastText(stepColor)
            }}
          >
            <Camera className="w-6 h-6" />
            <span>{profilePic?.preview ? "Change Photo" : "Upload Photo"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  handlePhotoChange(0, file)
                  updateForm("avatarSelected", true)
                }
              }}
            />
          </label>

          {profilePic?.preview && (
            <button
              onClick={() => {
                handlePhotoChange(0, null)
                updateForm("avatarSelected", false)
              }}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Remove photo
            </button>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          {profilePic?.preview
            ? "This is your main profile picture shown to other members"
            : "Click the circle or button above to select a photo from your device"
          }
        </p>
      </div>
    )
  }

  const renderConfirmationStep = () => {
    const stepColor = steps[currentStep]?.color || "#10B981"
    const uploadedPhotos = formState.photos.filter(p => p.file).length

    // Show success state
    if (submitSuccess) {
      return (
        <div className="text-center space-y-6 py-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Go-Imago!</h3>
            <p className="text-gray-600">Your account has been created successfully.</p>
          </div>
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting to questionnaire...</span>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <p className="text-gray-600 text-sm text-center">Review your information and complete registration</p>
        
        {/* Summary */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm text-gray-900">
          <p><strong>Alias:</strong> {formState.alias || "Not set"}</p>
          <p><strong>Email:</strong> {formState.email || "Not set"}</p>
          <p><strong>Birth year:</strong> {formState.birthYear || "Not set"}</p>
          <p><strong>I am:</strong> {formState.mySex || "Not set"}</p>
          <p><strong>Looking for:</strong> {formState.searchSex.length > 0 ? formState.searchSex.join(", ") : "Not set"}</p>
          <p><strong>Search radius:</strong> {formState.searchRadius} km</p>
          <p><strong>Languages:</strong> {formState.languages.length || 0} selected</p>
          <p><strong>Activities:</strong> {formState.activities.length || 0} selected</p>
          <p><strong>Smoking:</strong> {formState.mySmoking ? (registrationData?.Social?.MySmoking?.Option?.[parseInt(formState.mySmoking) - 1]?.Desc ?? `Option ${formState.mySmoking}`) : "Not set"}</p>
          <p><strong>Drinking:</strong> {formState.myDrinking ? (registrationData?.Social?.MyDrinking?.Option?.[parseInt(formState.myDrinking) - 1]?.Desc ?? `Option ${formState.myDrinking}`) : "Not set"}</p>
          <p><strong>Work type:</strong> {formState.myWorkType ? (registrationData?.Work?.MyWork?.Option?.[parseInt(formState.myWorkType) - 1]?.Desc ?? `Option ${formState.myWorkType}`) : "Not set"}</p>
          <p><strong>Photos:</strong> {uploadedPhotos} of 5 uploaded</p>
        </div>

        {/* Error message */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-600 text-sm font-medium">Registration failed</p>
            <p className="text-red-500 text-sm mt-1">{submitError}</p>
          </div>
        )}

        {/* Submit button */}
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full h-12 font-medium hover:opacity-90 rounded-xl disabled:opacity-60"
          style={{
            backgroundColor: stepColor,
            color: getContrastText(stepColor)
          }}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating your account...
            </span>
          ) : (
            registrationData?.Confirmation?.ButtonLabel || "Complete Registration"
          )}
        </Button>
        
        <div className="text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    )
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: return renderLoginStep()
      case 1: return renderGeolocationStep()
      case 2: return renderSexStep()
      case 3: return renderAgeStep()
      case 4: return renderCommunicationStep()
      case 5: return renderPhysicalStep()
      case 6: return renderFamilyStep()
      case 7: return renderSocialStep()
      case 8: return renderWorkStep()
      case 9: return renderIntroStep()
      case 10: return renderActivityStep()
      case 11: return renderPhotoStep()
      case 12: return renderAvatarStep()
      case 13: return renderConfirmationStep()
      default: return <div>Step {currentStep + 1}</div>
    }
  }

  // Calculate progress percentage
  const progressPercent = Math.round(((currentStep + 1) / steps.length) * 100)

  // ===================== LOADING / ERROR =====================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: "#ec4899" }} />
          <p className="text-gray-600">Loading registration form...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button
            onClick={() => window.location.reload()}
            style={{ backgroundColor: "#ec4899" }}
            className="text-white hover:opacity-90"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  // Get current step color safely
  const currentStepColor = steps[currentStep]?.color || "#ec4899"

  // ===================== MAIN RENDER =====================
  return (
    <div className="h-dvh bg-gray-50 flex flex-col overflow-hidden">
      {/* Fixed Header - Glass Effect */}
      <div className="flex-shrink-0 z-50 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-2xl mx-auto px-4 pt-4 pb-3">
          {/* Step Counter & Progress */}
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-gray-600">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {progressPercent}% Complete
            </span>
          </div>

          {/* Step Icons - Horizontal Carousel with LEFT PADDING for first icon */}
          <div className="flex overflow-x-auto no-scrollbar gap-5 py-4 pl-6 pr-4 scroll-smooth">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isCompleted = completedSteps.includes(index)
              const isCurrent = index === currentStep
              const hexColor = step.color

              return (
                <div id={`step-icon-${index}`} key={index} className="flex-shrink-0">
                  <div
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center
                      transition-all duration-300
                      ${isCompleted ? "scale-95" : ""}
                      ${isCurrent ? "scale-110" : ""}
                      ${!isCompleted && !isCurrent ? "bg-gray-100 text-gray-400" : ""}
                    `}
                    style={{
                      backgroundColor: isCompleted || isCurrent ? hexColor : undefined,
                      color: isCompleted || isCurrent ? getContrastText(hexColor) : undefined,
                      boxShadow: isCurrent
                        ? `0 0 0 4px white, 0 0 0 8px ${hexColor}`
                        : isCompleted
                          ? `0 0 0 2px white, 0 0 0 4px ${hexColor}`
                          : "none"
                    }}
                  >
                    {isCompleted ? <Check className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-2">
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 ease-out rounded-full"
                style={{ width: `${progressPercent}%`, backgroundColor: currentStepColor }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <Card className="shadow-lg border-0 bg-white rounded-2xl overflow-hidden">
            <CardContent className="p-6 sm:p-8">
              {/* Step Icon & Title */}
              <div className="text-center mb-6">
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                  style={{ backgroundColor: currentStepColor }}
                >
                  {React.createElement(steps[currentStep].icon, {
                    className: "w-8 h-8 sm:w-10 sm:h-10",
                    style: {
                      color: currentStep === 2 ? "white" : getContrastText(currentStepColor)
                    },
                    fill: currentStep === 2 ? "white" : "none",
                    strokeWidth: currentStep === 2 ? 0 : undefined
                  })}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">
                  {steps[currentStep].title}
                </h2>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-600 text-sm font-medium mb-1">Please fix the following:</p>
                  <ul className="list-disc list-inside text-red-500 text-sm space-y-1">
                    {validationErrors.map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Step Content */}
              <div className="mb-6">
                {renderStepContent()}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fixed Footer Navigation */}
      <div className="flex-shrink-0 bg-white border-t border-gray-100 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
          {/* Next/Continue button - hide on confirmation step */}
          {currentStep < steps.length - 1 && (
            <Button
              onClick={nextStep}
              className={`w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-xl shadow-md transition-all ${
                !isCurrentStepValid ? "opacity-60" : "hover:opacity-90"
              }`}
              style={{
                backgroundColor: steps[currentStep]?.color || "#22c55e",
                color: getContrastText(steps[currentStep]?.color || "#22c55e")
              }}
            >
              {isCurrentStepValid ? "Continue" : "Complete Required Fields"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}

          {/* Previous button - show on all steps except first */}
          {currentStep > 0 && (
            <button
              onClick={prevStep}
              disabled={isSubmitting}
              className="w-full text-center text-gray-500 hover:text-gray-700 text-sm py-2 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Previous
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
