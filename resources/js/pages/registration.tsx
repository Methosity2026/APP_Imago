"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

import {
    ArrowLeft,
    ArrowRight,
    Bike,
    Briefcase,
    Calendar,
    Camera,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Droplets,
    Edit3,
    Flame,
    Heart,
    Home,
    MapPin,
    MessageCircle,
    MessageSquare,
    Moon,
    Palette,
    Ruler,
    Search,
    Sun,
    Upload,
    User,
    Users,
    Wine,

} from "lucide-react"
import { Link } from "@inertiajs/react"
import { apiCall } from "@/api"

export default function Registration() {
    // Basic API data types (minimal, only fields we actually read)
    type SexLang = {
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
    }
    type LanguageItem = { ISO_Code?: string; Language: string; InUnicode: string }
    type Activity = {
        Activity_ID: number
        Activity_Type: number
        Activity_EN: string
        Activity_FR: string
        Activity_SP: string
    }
    const [currentStep, setCurrentStep] = useState(0)
    const [completedSteps, setCompletedSteps] = useState<number[]>([])
    const [errors, setErrors] = useState<Record<string, string>>({})


    // State for Basic Information
    const [alias, setAlias] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [name, setName] = useState("");
    const [firstName, setFirstName] = useState("");
    const [mobile, setMobile] = useState("");
    const [address1, setAddress1] = useState<string>('')
    const [address2, setAddress2] = useState<string>('')
    const [city, setCity] = useState<string>('')
    const [state, setState] = useState<string>('')
    const [country, setCountry] = useState<string>('')
    const [postalCode, setPostalCode] = useState<string>('')

    // State for Location

    const locationConfig = {
        InitialRange: 50,
        Range_Header: "Selected search radius:",
        Range: [
            { Range: 25, Range_Measure: "km" },
            { Range: 50, Range_Measure: "km" },
            { Range: 100, Range_Measure: "km" },
            { Range: 150, Range_Measure: "km" },
            { Range: 200, Range_Measure: "km" },
        ],
    };

    const [selectedRange, setSelectedRange] = useState(locationConfig.InitialRange);

    const ranges = locationConfig.Range.map((r) => r.Range).sort((a, b) => a - b);
    const min = ranges[0];
    const max = ranges[ranges.length - 1];
    const step = ranges.length > 1 ? ranges[1] - ranges[0] : 1;

    // State for Gender & Preferences
    const [sexData, setSexData] = useState<SexLang[]>([]);
    const [language, setLanguage] = useState<string>("English"); // Default language
    const [mySex, setMySex] = useState<string>("");
    const [searchSex, setSearchSex] = useState<string[]>([]);

    useEffect(() => {
        fetch("https://go-imago.dev.codebihar.com/api/sex")
            .then((res) => res.json())

            .then((data) => {
                setSexData(data.Sexe || []);
                console.log("Fetched sex data:", data.Sexe);
            })
            .catch((err) => console.error("Error fetching sex data:", err));
    }, []);

    // Pick translation set by language
    const currentLangData = sexData.find((d) => d.Language === language);


    // State for Age Preferences
    const [ageRanges, setAgeRanges] = useState<string[]>([])
    const [selectedAgeRanges, setSelectedAgeRanges] = useState<string[]>([]);
    const [minAge, setMinAge] = useState<number | null>(null);
    const [maxAge, setMaxAge] = useState<number | null>(null);


    const ageConfig = {
        BckColor: "HotPink",
        FrameColor: "AliceBlue",
        MyAge: "Year of birth?",
        SubHeader: "I would like to meet someone whose age is...",
        Option: [
            { desc: "Between 25 and 34", Min: 25, Max: 34 },
            { desc: "Between 35 and 44", Min: 35, Max: 44 },
            { desc: "Between 45 and 54", Min: 45, Max: 54 },
            { desc: "Between 55 and 64", Min: 55, Max: 64 },
            { desc: "65 and over", Min: 65, Max: 99 },
        ],
    };

    const [yearOfBirth, setYearOfBirth] = useState("");
    const [selectedAgeRange, setSelectedAgeRange] = useState(null);


    // State for Languages
    const [languages, setLanguages] = useState<string[]>([])
    const [languagesList, setLanguagesList] = useState<LanguageItem[]>([]);

    // Fetch languages from API
    useEffect(() => {
        fetch("https://go-imago.dev.codebihar.com/api/language")
            .then((res) => res.json())
            .then((data) => {
                console.log("Fetched languages:", data);
                setLanguagesList(data.language || []); // API returns { language: [...] }
            })
            .catch((err) => console.error("Error fetching languages:", err));
    }, []);

    const handleLanguageChange = (lang: string) => {
        setLanguages((prev) =>
            prev.includes(lang)
                ? prev.filter((l) => l !== lang)
                : [...prev, lang]
        );
    };


    // State for Physical Attributes
    const [myWeight, setMyWeight] = useState<string>("");
    const [searchWeight, setSearchWeight] = useState<string[]>([]);
    const [myHeight, setMyHeight] = useState<string>("");
    const [searchHeight, setSearchHeight] = useState<string[]>([]);

    const weightOptions = ["Slim", "Proportional", "Athletic", "Slight excess weight"];
    const heightOptions = [
        { value: "Small", label: "Small (165 cm or less)" },
        { value: "Average", label: "Average (165 to 182 cm)" },
        { value: "Tall", label: "Tall (over 182 cm)" },
    ];

    const toggleValue = <T,>(
        arr: T[],
        setArr: React.Dispatch<React.SetStateAction<T[]>>,
        value: T
    ) => {
        if (arr.includes(value)) {
            setArr(arr.filter((v: T) => v !== value));
        } else {
            setArr([...arr, value]);
        }
    };


    // State for Family Situation
    const [iWantKid, setIWantKid] = useState(false)
    const [theyWantKid, setTheyWantKid] = useState(false)
    const [iHaveKid, setIHaveKid] = useState(false)
    const [theyHaveKid, setTheyHaveKid] = useState(false)

    // State for Social Preferences
    const [mySmoking, setMySmoking] = useState<string>("");
    const [searchSmoking, setSearchSmoking] = useState<string[]>([]);
    const [smokingDealBreaker, setSmokingDealBreaker] = useState(false);

    const [myDrinking, setMyDrinking] = useState<string>("");
    const [searchDrinking, setSearchDrinking] = useState<string[]>([]);
    const [drinkingDealBreaker, setDrinkingDealBreaker] = useState(false);

    const socialData = {
        Social: {
            Smoking: {
                topHeader: "Let's talk about smoking",
                BckColor: "Brown",
                FrameColor: "AliceBlue",
            },
            MySmoking: {
                Header: "I consider myself a ...",
                IsDealBreaker: true,
                Option: [
                    { Desc: "A daily smoker" },
                    { Desc: "An occasional smoker" },
                    { Desc: "A Non-smoker" },
                ],
            },
            SearchSmoking: {
                Header: "I am open to meeting ...",
                Option: [
                    { Desc: "Who smoke daily" },
                    { Desc: "Who is an occasional smoker" },
                    { Desc: "A non-smoker" },
                ],
            },
            Drinking: {
                topHeader: "Let's talk about alcohol",
                BckColor: "DimGray",
                FrameColor: "AliceBlue",
            },
            MyDrinking: {
                Header: "I like to have a little drink....",
                IsDealBreaker: true,
                Option: [
                    { Desc: "I drink regularly" },
                    { Desc: "on occasions" },
                    { Desc: "Never" },
                ],
            },
            SearchDrinking: {
                Header: "I am open to meeting someone ...",
                Option: [
                    { Desc: "Who drinks regularly" },
                    { Desc: "on occasions" },
                    { Desc: "Never" },
                ],
            },
        },
    };

    // ≡ƒö╣ Single select handler
    const handleSingleSelect = (key: "MySmoking" | "MyDrinking", value: string) => {
        if (key === "MySmoking") setMySmoking(value);
        if (key === "MyDrinking") setMyDrinking(value);
    };

    // ≡ƒö╣ Multi select handler
    const handleMultiSelect = (key: "SearchSmoking" | "SearchDrinking", value: string) => {
        if (key === "SearchSmoking") {
            setSearchSmoking((prev) =>
                prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
            );
        }
        if (key === "SearchDrinking") {
            setSearchDrinking((prev) =>
                prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
            );
        }
    };
    // State for Work Information
    const [myWork, setMyWork] = useState("");
    const [workShift, setWorkShift] = useState<string[]>([]);
    const [searchWork, setSearchWork] = useState<string[]>([]);
    const [searchWorkShift, setSearchWorkShift] = useState<string[]>([]);
    const workData = {
        Header: "Work",
        BckColor: "Beige",
        FrameColor: "AliceBlue",
        MyWork: {
            Header: "My current type of job is...",
            Option: [
                { Desc: "Employee" },
                { Desc: "Entrepreneur" },
                { Desc: "Self-employed" },
                { Desc: "Military" },
                { Desc: "Retired" },
            ],
            Shift: [
                { Desc: "I work during the day" },
                { Desc: "I work in the evening" },
                { Desc: "I work at night" },
                { Desc: "I work on rotation" },
            ],
        },
        SearchWork: {
            Header: "I am open to meet...",
            Option: [
                { Desc: "Employee" },
                { Desc: "Entrepreneur" },
                { Desc: "Self-employed" },
                { Desc: "Military" },
                { Desc: "Retired" },
            ],
            Shift: [
                { Desc: "Who works during the day" },
                { Desc: "Who works in the evening" },
                { Desc: "Who works at night" },
                { Desc: "Who works on rotation" },
            ],
        },
    };
    // State for Activities
    const [activities, setActivities] = useState<Activity[]>([]);
    const [myActivity, setMyActivity] = useState<string[]>([]);
    const [searchActivity, setSearchActivity] = useState<string[]>([]);
    const [selectedLanguage, setSelectedLanguage] = useState<"EN" | "FR" | "SP">("EN");
    const getActivityLabel = (activity: Activity) => {
        switch (selectedLanguage) {
            case "FR":
                return activity.Activity_FR;
            case "SP":
                return activity.Activity_SP;
            default:
                return activity.Activity_EN;
        }
    };


    // Fetch activities from API
    useEffect(() => {
        fetch("https://go-imago.dev.codebihar.com/api/activities")
            .then((res) => res.json())
            .then((data) => {
                setActivities(data);
            })
            .catch((err) => console.error("Error fetching activities:", err));
    }, []);

    // Separate by type
    const myActivities = activities.filter((a) => a.Activity_Type === 1);
    const partnerActivities = activities.filter((a) => a.Activity_Type === 2);


    // State for Photos
    type Photo = {
        IDMedia: number;
        Caption: string;
        MediaLink: string;
        StatusCode: number;
        file?: File;
    };

    const [photos, setPhotos] = useState<Photo[]>([
        { IDMedia: 0, Caption: "Favorite hobby", MediaLink: "", StatusCode: 0 },
        { IDMedia: 0, Caption: "Work place", MediaLink: "", StatusCode: 0 },
        { IDMedia: 0, Caption: "Fav Tv Show", MediaLink: "", StatusCode: 0 },
        { IDMedia: 0, Caption: "Game time", MediaLink: "", StatusCode: 0 },
        { IDMedia: 0, Caption: "Home town", MediaLink: "", StatusCode: 0 },
    ]);

    const handleFileChange = (index: number, file: File | null) => {
        const newPhotos = [...photos];
        if (file) {
            newPhotos[index] = { ...newPhotos[index], file };
        } else {

            const { file: _, ...rest } = newPhotos[index];
            newPhotos[index] = { ...rest };
        }
        setPhotos(newPhotos);

        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[`photo-${index}`];

            if (Object.keys(newErrors).every(key => !key.startsWith('photo-'))) {
                delete newErrors.photos;
            }

            return newErrors;
        });
    };

    const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const file = e.dataTransfer.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                setErrors(prev => ({
                    ...prev,
                    [`photo-${index}`]: 'Please upload a valid image file',
                    photos: 'One or more photos are invalid'
                }));
                return;
            }

            handleFileChange(index, file);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleCheckboxChange = (value: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
        setter(prev =>
            prev.includes(value)
                ? prev.filter(item => item !== value)
                : [...prev, value]
        );
    };

    const handleAgeRangeChange = (value: string) => {
        setAgeRanges(prev =>
            prev.includes(value)
                ? prev.filter(item => item !== value)
                : [...prev, value]
        );
    };



    const steps = [
        { title: "Login and Password", icon: Upload, color: "bg-blue-500" },
        { title: "Geographically speaking...", icon: MapPin, color: "bg-green-500" },
        { title: "Your sexual orientation", icon: Heart, color: "bg-pink-500" },
        { title: "Let's talk about age", icon: Calendar, color: "bg-purple-500" },
        { title: "It's all about communication", icon: MessageCircle, color: "bg-orange-500" },
        { title: "Physically, I consider myself...", icon: Ruler, color: "bg-teal-500" },
        { title: "Let's talk about children", icon: Users, color: "bg-red-500" },
        { title: "Social", icon: Wine, color: "bg-yellow-500" },
        { title: "Work Information", icon: Briefcase, color: "bg-indigo-500" },
        { title: "Activities", icon: Bike, color: "bg-cyan-500" },
        { title: "Photos", icon: Camera, color: "bg-gray-500" }
    ]

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCompletedSteps((prev) => Array.from(new Set([...prev, currentStep])))
            setCurrentStep(currentStep + 1)
        }
    }

    const clearStepErrors = (step: number, base: Record<string, string>) => {
        const keysByStep: Record<number, string[]> = {
            0: ['alias', 'email', 'password', 'city', 'country'],
            1: ['location', 'selectedRange'],
            2: ['mySex', 'searchSex'],
            3: ['yearOfBirth', 'ageRange'],
            4: ['languages'],
            5: ['myWeight', 'searchWeight', 'myHeight', 'searchHeight'],
            6: ['family'],
            7: ['mySmoking', 'searchSmoking', 'myDrinking', 'searchDrinking'],
            8: ['myWork', 'workShift', 'searchWork', 'searchWorkShift'],
            9: ['myActivity', 'searchActivity'],
            10: ['photos']
        }
        const keys = keysByStep[step] || [];
        const cleaned = { ...base };
        keys.forEach(k => {
            if (k in cleaned) delete cleaned[k];

            if (k === 'photos') {
                Object.keys(cleaned).forEach(key => {
                    if (key.startsWith('photo-')) {
                        delete cleaned[key];
                    }
                });
            }
        });
        return cleaned;
    }

    const validateStep = (step: number) => {
        let newErrors: Record<string, string> = {}

        switch (step) {
            case 0: {
                // Account info
                if (!alias.trim()) newErrors.alias = 'Alias is required'
                const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/
                if (!email.trim()) newErrors.email = 'Email is required'
                else if (!emailRegex.test(email)) newErrors.email = 'Please enter a valid email'
                if (!password) newErrors.password = 'Password is required'
                else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters'
                if (!address1.trim()) newErrors.address1 = 'Address is required'
                if (!city.trim()) newErrors.city = 'City is required'
                if (!state.trim()) newErrors.state = 'State/Province is required'
                if (!country.trim()) newErrors.country = 'Country is required'
                if (!postalCode.trim()) newErrors.postalCode = 'Postal code is required'
                break
            }
            case 1: {
                // Location
                if (!selectedRange) {
                    newErrors.selectedRange = 'Please select a search radius'
                }
                break
            }
            case 2: {
                // Gender preferences
                if (!mySex) newErrors.mySex = 'Please select your gender'
                if (!Array.isArray(searchSex) || searchSex.length === 0) {
                    newErrors.searchSex = 'Please select who you are looking for'
                }
                break
            }
            case 3: {

                break
            }
            case 4: {
                // Languages
                if (!languages || languages.length === 0) newErrors.languages = 'Please select at least one language'
                break
            }
            case 5: {
                // Weight check

                break;
            }
            case 6: {
                // Family situation

                break
            }
            case 7: {
                // Social preferences
                const mySmokingVal = typeof mySmoking === 'string' ? mySmoking.trim() : mySmoking;
                const myDrinkingVal = typeof myDrinking === 'string' ? myDrinking.trim() : myDrinking;
                const searchSmokingVals = Array.isArray(searchSmoking)
                    ? searchSmoking.filter(v => (typeof v === 'string' ? v.trim() : v))
                    : [];
                const searchDrinkingVals = Array.isArray(searchDrinking)
                    ? searchDrinking.filter(v => (typeof v === 'string' ? v.trim() : v))
                    : [];

                if (!mySmokingVal) newErrors.mySmoking = 'Please select your smoking preference';
                if (!smokingDealBreaker && searchSmokingVals.length === 0)
                    newErrors.searchSmoking = 'Please select at least one smoking preference';

                if (!myDrinkingVal) newErrors.myDrinking = 'Please select your drinking preference';
                if (!drinkingDealBreaker && searchDrinkingVals.length === 0)
                    newErrors.searchDrinking = 'Please select at least one drinking preference';
                break;
            }

            case 8: {
                // Work information

                break
            }
            case 9: {
                // Activities

                break
            }
            case 10: {
                // Photos
                const photoErrors: Record<string, string> = {};
                let hasValidPhoto = false;
                let hasAnyPhoto = false;

                photos.forEach((photo, index) => {
                    if (!photo.file && !photo.MediaLink) {
                        photoErrors[`photo-${index}`] = 'Photo is required';
                    } else {
                        hasAnyPhoto = true;
                        if (photo.file) {
                            // Validate file type
                            if (!photo.file.type.startsWith('image/')) {
                                photoErrors[`photo-${index}`] = 'Invalid image format';
                                return;
                            }

                        }
                        hasValidPhoto = true;
                    }
                });

                if (!hasAnyPhoto) {
                    newErrors.photos = 'Please upload at least one photo';
                } else if (!hasValidPhoto) {
                    newErrors.photos = 'Please fix the errors in your photos';
                    Object.assign(newErrors, photoErrors);
                } else {
                    setErrors(prev => {
                        const newErrors = { ...prev };
                        Object.keys(newErrors).forEach(key => {
                            if (key.startsWith('photo-') || key === 'photos') {
                                delete newErrors[key];
                            }
                        });
                        return newErrors;
                    });
                }
                break
            }
            default:
                break
        }

        setErrors(prev => ({ ...clearStepErrors(step, prev), ...newErrors }))
        return Object.keys(newErrors).length === 0
    }

    const handleNext = () => {
        if (validateStep(currentStep)) {
            nextStep()
        }
    }

    const validate = () => {
        const newErrors: Record<string, string> = {}

        if (!alias.trim()) newErrors.alias = 'Alias is required'
        const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/
        if (!email.trim() || !emailRegex.test(email)) newErrors.email = 'Valid email is required'
        if (!password || password.length < 8) newErrors.password = 'Password must be at least 8 characters'

        // Range validations

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validate()) return
        const payload = {
            alias,
            email,
            password,
            address1,
            address2,
            city,
            state,
            country,
            postal_code: postalCode,

            search_radius: selectedRange,

            my_sex: mySex === '' ? null : mySex,
            search_sex: searchSex.length === 0 ? null : searchSex,

            year_of_birth: yearOfBirth === "" ? null : yearOfBirth,
            minAge: minAge,
            maxAge: maxAge,

            languages,

            my_weight: myWeight.length === 0 ? null : myWeight,
            search_weight: searchWeight.length === 0 ? null : searchWeight,
            my_height: myHeight.length === 0 ? null : myHeight,
            search_height: searchHeight.length === 0 ? null : searchHeight,

            i_want_kid: iWantKid,
            they_want_kid: theyWantKid,
            i_have_kid: iHaveKid,
            they_have_kid: theyHaveKid,

            my_smoking: mySmoking || null,
            search_smoking: searchSmoking,
            smoking_deal_breaker: smokingDealBreaker,

            my_drinking: myDrinking || null,
            search_drinking: searchDrinking,
            drinking_deal_breaker: drinkingDealBreaker,

            my_work: myWork === "" ? null : myWork,
            work_shift: workShift.length === 0 ? null : workShift,
            search_work: searchWork.length === 0 ? null : searchWork,
            search_work_shift: searchWorkShift.length === 0 ? null : searchWorkShift,


            my_activity: myActivity.length === 0 ? null : myActivity,
            search_activity: searchActivity.length === 0 ? null : searchActivity,

            photos: photos.map(p => p.MediaLink),
        }

        try {
            const res: any = await apiCall('post', '/register', payload)
            console.log('Registration response:', res?.data ?? res)
        } catch (e: any) {
            console.error('Registration error', e)
        }
    }

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1)
        }
    }

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <div
                        className="min-h-screen flex items-center justify-center p-6"
                    >
                        <div
                            className="w-full max-w-md rounded-2xl shadow-lg p-8 space-y-6"
                            style={{ backgroundColor: "white", border: "4px solid AliceBlue" }}
                        >

                            {/* Inputs */}
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="alias" className="text-sm font-medium text-gray-700">
                                        Alias Name
                                    </Label>
                                    <Input
                                        id="alias"
                                        placeholder="Enter your alias"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={alias}
                                        onChange={(e) => setAlias(e.target.value)}
                                    />
                                    {errors.alias && (
                                        <p className="mt-1 text-sm text-red-600">{errors.alias}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                                        Email Address
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Enter your email"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="password"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Password
                                    </Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Create a secure password"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                                        Name
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="Enter your name"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="firstName"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        First Name
                                    </Label>
                                    <Input
                                        id="firstName"
                                        placeholder="Enter your first name"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                    />
                                    {errors.firstName && (
                                        <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="mobile"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Mobile
                                    </Label>
                                    <Input
                                        id="mobile"
                                        placeholder="Enter your mobile number"
                                        className="mt-1 text-gray-900"
                                        style={{ backgroundColor: "AliceBlue" }}
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                    />
                                    {errors.mobile && (
                                        <p className="mt-1 text-sm text-red-600">{errors.mobile}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="address1"
                                        className="text-gray-800">Address 1</Label>
                                    <Input id="address1" style={{ backgroundColor: "AliceBlue" }} placeholder="1425 Rue Saint-Denis" className="bg-white text-gray-900" value={address1} onChange={(e) => setAddress1(e.target.value)} />
                                    {errors.address1 && <p className="mt-1 text-sm text-red-600">{errors.address1}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="address2"
                                        className="text-gray-800">Address 2</Label>
                                    <Input id="address2" style={{ backgroundColor: "AliceBlue" }} placeholder="Apartment, studio, or floor" className="bg-white text-gray-900" value={address2} onChange={(e) => setAddress2(e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="city"
                                            className="text-gray-800">City</Label>
                                        <Input id="city" style={{ backgroundColor: "AliceBlue" }} placeholder="Montr├⌐al" className="bg-white text-gray-900" value={city} onChange={(e) => setCity(e.target.value)} />
                                        {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="state"
                                            className="text-gray-800">State/Province</Label>
                                        <Input id="state" style={{ backgroundColor: "AliceBlue" }} placeholder="Quebec" className="bg-white text-gray-900" value={state} onChange={(e) => setState(e.target.value)} />
                                        {errors.state && <p className="mt-1 text-sm text-red-600">{errors.state}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="country"
                                            className="text-gray-800">Country</Label>
                                        <Input id="country" style={{ backgroundColor: "AliceBlue" }} placeholder="CANADA" className="bg-white text-gray-900" value={country} onChange={(e) => setCountry(e.target.value)} />
                                        {errors.country && <p className="mt-1 text-sm text-red-600">{errors.country}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="postalCode"
                                            className="text-gray-800">Postal Code</Label>
                                        <Input id="postalCode" style={{ backgroundColor: "AliceBlue" }} placeholder="H2X3K4" className="bg-white text-gray-900" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                                        {errors.postalCode && <p className="mt-1 text-sm text-red-600">{errors.postalCode}</p>}
                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                )
            case 1:
                return (
                    <div
                        className="p-6 rounded-2xl shadow-lg max-w-xl mx-auto"
                    >
                        {/* Card */}
                        <div className="bg-white rounded-xl p-4 shadow-sm">
                            <Label className="text-gray-700">{locationConfig.Range_Header}</Label>

                            {/* Slider row */}
                            <div className="mt-3 flex items-center gap-4">
                                <input
                                    type="range"
                                    min={min}
                                    max={max}
                                    step={step}
                                    name="selectedRange"
                                    value={selectedRange}
                                    onChange={(e) => setSelectedRange(Number(e.target.value))}
                                    aria-label="Search radius"
                                    className={`w-full h-2 rounded-lg accent-green-500 ${errors.selectedRange ? "border" : ""
                                        }`}

                                />
                                <div className="w-20 text-center font-medium text-gray-900">
                                    {selectedRange} km
                                </div>
                            </div>

                            {/* Tick labels */}
                            <div className="mt-2 flex justify-between text-xs text-gray-500">
                                <span>{min}km</span>
                                <span>{max}km</span>
                            </div>

                            {/* Quick-select buttons */}
                            <div className="flex flex-wrap gap-2 mt-4 justify-center">
                                {locationConfig.Range.map((r) => {
                                    const active = selectedRange === r.Range;
                                    return (
                                        <button
                                            key={r.Range}
                                            type="button"
                                            onClick={() => setSelectedRange(r.Range)}
                                            className={`px-3 py-1 rounded-full border transition text-sm ${active ? "font-semibold" : "bg-green-500"
                                                }`}
                                            style={
                                                active
                                                    ? {
                                                        backgroundColor: "",
                                                        color: "green",
                                                        borderColor: "green",
                                                    }
                                                    : {
                                                        backgroundColor: "white",
                                                        color: "#374151",
                                                        borderColor: "#D1D5DB",
                                                    }
                                            }
                                        >
                                            {r.Range} {r.Range_Measure}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Error message */}
                            {errors.selectedRange && (
                                <p className="mt-2 text-sm text-red-600 font-medium">
                                    {errors.selectedRange}
                                </p>
                            )}
                        </div>
                    </div>

                )
            case 2:
                return (
                    <div className="space-y-6 p-6 rounded-2xl shadow-md bg-white">

                        {/* Language selector */}
                        <div className="text-center mb-4">
                            <Label className="mr-2 font-medium text-gray-700">Language:</Label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="text-gray-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                style={{
                                    backgroundColor: "AliceBlue",
                                    border: "1px solid #ccc",
                                }}
                            >
                                {sexData.map((d) => (
                                    <option key={d.Language} value={d.Language}>
                                        {d.Language}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {currentLangData && (
                            <div className="space-y-6">

                                {/* My Sex */}
                                <div>
                                    <Label className="text-gray-800 font-semibold">{currentLangData.HeaderText}</Label>
                                    <div className="mt-3 grid grid-cols-2 gap-2">
                                        {[
                                            { id: "male", label: currentLangData.MySex_Male },
                                            { id: "female", label: currentLangData.MySex_Female },
                                            { id: "trans", label: currentLangData.MySex_Trans },
                                            { id: "bi", label: currentLangData.MySex_Bi },
                                        ].map((option, index) => {
                                            const isSelected = mySex === option.id;
                                            return (
                                                <div key={option.id} className="relative">
                                                    <input
                                                        type="radio"
                                                        id={`mysex-${option.id}`}
                                                        name="mysex"
                                                        value={option.id}
                                                        className="peer sr-only"
                                                        checked={isSelected}
                                                        onChange={(e) => setMySex(e.target.value)}
                                                    />
                                                    <label
                                                        htmlFor={`mysex-${option.id}`}
                                                        className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                             peer-checked:border-pink-500 peer-checked:bg-pink-100 peer-checked:text-black peer-checked:font-semibold"
                                                    >
                                                        {option.label}
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {errors.mySex && <p className="mt-1 text-sm text-red-600">{errors.mySex}</p>}
                                </div>

                                {/* Search Sex */}
                                {/* Search Sex */}
                                <div>
                                    <Label className="text-gray-800 font-semibold">{currentLangData.SearchText}</Label>
                                    <div className="mt-3 grid grid-cols-2 gap-2">
                                        {[
                                            { id: "male", label: currentLangData.MySearch_Male },
                                            { id: "female", label: currentLangData.MySearch_Female },
                                            { id: "trans", label: currentLangData.MySearch_Trans },
                                            { id: "bi", label: currentLangData.MySearch_Bi },
                                        ].map((option) => {
                                            const isSelected = searchSex.includes(option.id);
                                            return (
                                                <div key={option.id} className="relative">
                                                    <input
                                                        type="checkbox"
                                                        id={`searchsex-${option.id}`}
                                                        name="searchsex"
                                                        value={option.id}
                                                        className="peer sr-only"
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            setSearchSex((prev) =>
                                                                prev.includes(value)
                                                                    ? prev.filter((v) => v !== value)
                                                                    : [...prev, value]
                                                            );
                                                        }}
                                                    />
                                                    <label
                                                        htmlFor={`searchsex-${option.id}`}
                                                        className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                        peer-checked:border-pink-500 peer-checked:bg-pink-100 peer-checked:text-black peer-checked:font-semibold"
                                                    >
                                                        {option.label}
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {errors.searchSex && <p className="mt-1 text-sm text-red-600">{errors.searchSex}</p>}
                                </div>


                            </div>
                        )}
                    </div>
                )
            case 3:
                return (
                    <div className="space-y-6 rounded-xl p-6 shadow-md">
                        {/* My Age (Year of Birth) */}
                        <div className="space-y-2">
                            <Label htmlFor="yearOfBirth" className="text-gray-800">
                                {ageConfig.MyAge}
                            </Label>
                            <Input
                                type="number"
                                id="yearOfBirth"
                                value={yearOfBirth}
                                onChange={(e) => setYearOfBirth(e.target.value)}
                                placeholder="e.g. 1995"
                                className="bg-white text-black border-gray-300"
                            />
                            {errors?.yearOfBirth && (
                                <p className="mt-1 text-sm text-red-600">{errors.yearOfBirth}</p>
                            )}
                        </div>

                        {/* SubHeader */}
                        <div className="space-y-2">
                            <Label className="text-gray-800">{ageConfig.SubHeader}</Label>
                            {errors?.ageRange && (
                                <p className="mt-1 text-sm text-red-600">{errors.ageRange}</p>
                            )}

                            {/* Age Options as Checkboxes */}
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {ageConfig.Option.map((option, index) => {
                                    const value = `${option.Min}-${option.Max}`;
                                    const isSelected = selectedAgeRanges.includes(value);

                                    return (
                                        <div key={index} className="relative">
                                            <Input
                                                type="checkbox"
                                                id={`age-${index}`}
                                                value={value}
                                                className="peer sr-only"
                                                checked={isSelected}
                                                onChange={(e) => {
                                                    let updated: string[];

                                                    if (e.target.checked) {
                                                        updated = [...selectedAgeRanges, value];
                                                    } else {
                                                        updated = selectedAgeRanges.filter((v) => v !== value);
                                                    }

                                                    setSelectedAgeRanges(updated);

                                                    if (updated.length > 0) {
                                                        const allMins = updated.map((r) =>
                                                            parseInt(r.split("-")[0])
                                                        );
                                                        const allMaxs = updated.map((r) =>
                                                            parseInt(r.split("-")[1])
                                                        );

                                                        setMinAge(Math.min(...allMins));
                                                        setMaxAge(Math.max(...allMaxs));
                                                    } else {
                                                        setMinAge(null);
                                                        setMaxAge(null);
                                                    }
                                                }}
                                            />
                                            <Label
                                                htmlFor={`age-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                                                         peer-checked:border-pink-600 peer-checked:bg-pink-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                {option.desc}
                                            </Label>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                )
            case 4:
                return (
                    <div
                        className="space-y-6 rounded-xl p-6"
                    >

                        <div className="space-y-4">
                            <div>
                                <Label className="text-white font-semibold">Spoken languages</Label>
                                {errors.languages && (
                                    <p className="mt-1 text-sm text-yellow-100">{errors.languages}</p>
                                )}

                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {languagesList.map((lang: LanguageItem, index: number) => (
                                        <div
                                            key={`${lang.ISO_Code || lang.Language}-${index}`}
                                            className="relative"
                                        >
                                            <Input
                                                type="checkbox"
                                                id={`lang-${lang.ISO_Code || lang.Language}-${index}`}
                                                value={lang.Language}
                                                className="peer sr-only"
                                                checked={languages.includes(lang.Language)}
                                                onChange={() => handleLanguageChange(lang.Language)}
                                            />
                                            <Label
                                                htmlFor={`lang-${lang.ISO_Code || lang.Language}-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800 peer-checked:border-orange-600 peer-checked:bg-orange-100 peer-checked:text-orange-800 peer-checked:font-semibold"
                                            >
                                                {lang.InUnicode.trim() || lang.Language}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                )
            case 5:
                return (
                    <div className="space-y-8">
                        {/* Weight Section */}
                        <div className="space-y-4 rounded-lg shadow-md p-6 bg-white">
                            <div>
                                <Label className="text-gray-900 font-semibold">My Weight</Label>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {weightOptions.map((option, index) => {
                                        const isSelected = myWeight === option;
                                        return (
                                            <div key={index} className="relative">
                                                <input
                                                    type="radio"
                                                    id={`myWeight-${index}`}
                                                    name="myWeight"
                                                    value={option}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={() => setMyWeight(option)}
                                                />
                                                <Label
                                                    htmlFor={`myWeight-${index}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                        peer-checked:border-green-800 peer-checked:bg-green-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {option}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>


                            <div>
                                <Label className="text-gray-900 font-semibold">
                                    I'm looking for someone with a physique...
                                </Label>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {weightOptions.map((option, index) => {
                                        const isSelected = searchWeight.includes(option);
                                        return (
                                            <div key={index} className="relative">
                                                <Input
                                                    type="checkbox"
                                                    id={`searchWeight-${index}`}
                                                    value={option}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={() => toggleValue(searchWeight, setSearchWeight, option)}
                                                />
                                                <Label
                                                    htmlFor={`searchWeight-${index}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                           peer-checked:border-green-800 peer-checked:bg-green-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {option}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Height Section */}
                        <div className="space-y-4 rounded-lg shadow-md p-6 bg-white">
                            <div className="text-center">
                                <h2 className="text-xl font-semibold text-gray-900">Let's talk about height</h2>
                            </div>

                            <div>
                                <Label className="text-gray-900 font-semibold">Physically, I am considered...</Label>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {heightOptions.map((option, index) => {
                                        const isSelected = myHeight === option.value;
                                        return (
                                            <div key={index} className="relative">
                                                <input
                                                    type="radio"
                                                    id={`myHeight-${index}`}
                                                    name="myHeight"
                                                    value={option.value}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={() => setMyHeight(option.value)}
                                                />
                                                <Label
                                                    htmlFor={`myHeight-${index}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                        peer-checked:border-green-800 peer-checked:bg-green-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {option.label}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>


                            <div>
                                <Label className="text-gray-900 font-semibold">
                                    I'm looking for someone who is...
                                </Label>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {heightOptions.map((option, index) => {
                                        const isSelected = searchHeight.includes(option.value);
                                        return (
                                            <div key={index} className="relative">
                                                <Input
                                                    type="checkbox"
                                                    id={`searchHeight-${index}`}
                                                    value={option.value}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={() => toggleValue(searchHeight, setSearchHeight, option.value)}
                                                />
                                                <Label
                                                    htmlFor={`searchHeight-${index}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                           peer-checked:border-green-800 peer-checked:bg-green-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {option.label}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                )
            case 6:
                return (
                    <div className="space-y-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Users className="w-8 h-8 text-red-600" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            {/* Family Section */}
                            <div className="space-y-4 rounded-lg shadow-md p-6 bg-white">


                                <div>
                                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {/* I want children */}
                                        <div className="relative">
                                            <Input
                                                type="checkbox"
                                                id="iWantKid"
                                                className="peer sr-only"
                                                checked={iWantKid}
                                                onChange={() => setIWantKid(!iWantKid)}
                                            />
                                            <Label
                                                htmlFor="iWantKid"
                                                className="block cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                         peer-checked:border-orange-600 peer-checked:bg-orange-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                I want to have one or more new children
                                            </Label>
                                        </div>

                                        {/* They want children */}
                                        <div className="relative">
                                            <Input
                                                type="checkbox"
                                                id="theyWantKid"
                                                className="peer sr-only"
                                                checked={theyWantKid}
                                                onChange={() => setTheyWantKid(!theyWantKid)}
                                            />
                                            <Label
                                                htmlFor="theyWantKid"
                                                className="block cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                         peer-checked:border-orange-600 peer-checked:bg-orange-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                I would like to meet someone who wants children
                                            </Label>
                                        </div>

                                        {/* I have children */}
                                        <div className="relative">
                                            <Input
                                                type="checkbox"
                                                id="iHaveKid"
                                                className="peer sr-only"
                                                checked={iHaveKid}
                                                onChange={() => setIHaveKid(!iHaveKid)}
                                            />
                                            <Label
                                                htmlFor="iHaveKid"
                                                className="block cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                         peer-checked:border-orange-600 peer-checked:bg-orange-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                I have children (under 18)
                                            </Label>
                                        </div>

                                        {/* They have children */}
                                        <div className="relative">
                                            <Input
                                                type="checkbox"
                                                id="theyHaveKid"
                                                className="peer sr-only"
                                                checked={theyHaveKid}
                                                onChange={() => setTheyHaveKid(!theyHaveKid)}
                                            />
                                            <Label
                                                htmlFor="theyHaveKid"
                                                className="block cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                         peer-checked:border-orange-600 peer-checked:bg-orange-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                I am open to meeting someone who has children (under 18)
                                            </Label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            case 7:
                return (
                    <div className="space-y-6">
                        {/* Smoking Section */}
                        <div className="p-6 rounded-2xl shadow space-y-4 bg-white border border-gray-200">
                            <h2 className="text-xl font-bold text-black">
                                {socialData.Social.Smoking.topHeader}
                            </h2>

                            {/* MySmoking */}
                            <div>
                                <h3 className="text-md font-semibold text-black">
                                    {socialData.Social.MySmoking.Header}
                                </h3>
                                <select
                                    className="w-full border rounded-md p-2 text-black"
                                    value={mySmoking}
                                    onChange={(e) => handleSingleSelect("MySmoking", e.target.value)}
                                >
                                    <option value="" disabled>
                                        Select an option
                                    </option>
                                    {socialData.Social.MySmoking.Option.map((opt: any, i: number) => (
                                        <option key={i} value={opt.Desc}>
                                            {opt.Desc}
                                        </option>
                                    ))}
                                </select>
                                {errors.mySmoking && (
                                    <p className="text-red-500 text-sm mt-1">{errors.mySmoking}</p>
                                )}
                            </div>

                            {/* SearchSmoking */}
                            <div>
                                <h3 className="text-md font-semibold text-black">
                                    {socialData.Social.SearchSmoking.Header}
                                </h3>
                                <div className="space-y-2">
                                    {socialData.Social.SearchSmoking.Option.map((opt: any, i: number) => {
                                        const selected = searchSmoking.includes(opt.Desc)
                                        return (
                                            <label key={i} className="flex items-center space-x-2 text-black">
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={() => handleMultiSelect("SearchSmoking", opt.Desc)}
                                                />
                                                <span>{opt.Desc}</span>
                                            </label>
                                        )
                                    })}
                                </div>
                                {errors.searchSmoking && (
                                    <p className="text-red-500 text-sm mt-1">{errors.searchSmoking}</p>
                                )}
                            </div>
                        </div>

                        {/* Drinking Section */}
                        <div className="p-6 rounded-2xl shadow space-y-4 bg-white border border-gray-200">
                            <h2 className="text-xl font-bold text-black">
                                {socialData.Social.Drinking.topHeader}
                            </h2>

                            {/* MyDrinking */}
                            <div>
                                <h3 className="text-md font-semibold text-black">
                                    {socialData.Social.MyDrinking.Header}
                                </h3>
                                <select
                                    className="w-full border rounded-md p-2 text-black"
                                    value={myDrinking}
                                    onChange={(e) => handleSingleSelect("MyDrinking", e.target.value)}
                                >
                                    <option value="" disabled>
                                        Select an option
                                    </option>
                                    {socialData.Social.MyDrinking.Option.map((opt: any, i: number) => (
                                        <option key={i} value={opt.Desc}>
                                            {opt.Desc}
                                        </option>
                                    ))}
                                </select>
                                {errors.myDrinking && (
                                    <p className="text-red-500 text-sm mt-1">{errors.myDrinking}</p>
                                )}
                            </div>

                            {/* SearchDrinking */}
                            <div>
                                <h3 className="text-md font-semibold text-black">
                                    {socialData.Social.SearchDrinking.Header}
                                </h3>
                                <div className="space-y-2">
                                    {socialData.Social.SearchDrinking.Option.map((opt: any, i: number) => {
                                        const selected = searchDrinking.includes(opt.Desc)
                                        return (
                                            <label key={i} className="flex items-center space-x-2 text-black">
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={() => handleMultiSelect("SearchDrinking", opt.Desc)}
                                                />
                                                <span>{opt.Desc}</span>
                                            </label>
                                        )
                                    })}
                                </div>
                                {errors.searchDrinking && (
                                    <p className="text-red-500 text-sm mt-1">{errors.searchDrinking}</p>
                                )}
                            </div>
                        </div>
                    </div>


                )
            case 8:
                return (
                    <div className="space-y-8">

                        {/* My Work Section */}
                        <div className="space-y-4 rounded-lg border p-6 shadow-sm bg-white">
                            <Label className="font-semibold text-gray-900 text-lg">
                                {workData.MyWork.Header}
                            </Label>

                            {/* Work Type */}
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {workData.MyWork.Option.map((opt, index) => {
                                    const value = opt.Desc;
                                    const isSelected = myWork === value;
                                    return (
                                        <div key={index} className="relative">
                                            <input
                                                type="radio"
                                                id={`myWork-${index}`}
                                                name="myWork"
                                                value={value}
                                                className="peer sr-only"
                                                checked={isSelected}
                                                onChange={() => setMyWork(value)}
                                            />
                                            <label
                                                htmlFor={`myWork-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                        peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                {opt.Desc}
                                            </label>
                                        </div>
                                    );
                                })}
                                {errors.myWork && (
                                    <span className="text-sm text-red-600">{errors.myWork}</span>
                                )}
                            </div>


                            {/* Work Shift */}
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {workData.MyWork.Shift.map((shift, index) => {
                                    const value = shift.Desc;
                                    const isSelected = workShift.includes(value);
                                    return (
                                        <div key={index} className="relative">
                                            <input
                                                type="checkbox"
                                                id={`workShift-${index}`}
                                                value={value}
                                                className="peer sr-only"
                                                checked={isSelected}
                                                onChange={() => {
                                                    let updated;
                                                    if (isSelected) {
                                                        updated = workShift.filter((s) => s !== value);
                                                    } else {
                                                        updated = [...workShift, value];
                                                    }
                                                    setWorkShift(updated);
                                                }}
                                            />
                                            <label
                                                htmlFor={`workShift-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                         peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                {shift.Desc}
                                            </label>
                                        </div>
                                    );
                                })}
                                {errors.workShift && (
                                    <span className="text-sm text-red-600">{errors.workShift}</span>
                                )}
                            </div>
                        </div>

                        {/* Partner Work Section */}
                        <div className="space-y-4 rounded-lg border p-6 shadow-sm bg-white">
                            <Label className="font-semibold text-gray-900 text-lg">
                                {workData.SearchWork.Header}
                            </Label>

                            {/* Partner Work Type */}
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {workData.SearchWork.Option.map((opt, index) => {
                                    const value = opt.Desc;
                                    const isSelected = searchWork.includes(value);
                                    return (
                                        <div key={index} className="relative">
                                            <input
                                                type="checkbox"
                                                id={`searchWork-${index}`}
                                                value={value}
                                                className="peer sr-only"
                                                checked={isSelected}
                                                onChange={() => {
                                                    let updated;
                                                    if (isSelected) {
                                                        updated = searchWork.filter((w) => w !== value);
                                                    } else {
                                                        updated = [...searchWork, value];
                                                    }
                                                    setSearchWork(updated);
                                                }}
                                            />
                                            <label
                                                htmlFor={`searchWork-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                         peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                {opt.Desc}
                                            </label>
                                        </div>
                                    );
                                })}
                                {errors.searchWork && (
                                    <span className="text-sm text-red-600">{errors.searchWork}</span>
                                )}
                            </div>

                            {/* Partner Work Shift */}
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {workData.SearchWork.Shift.map((shift, index) => {
                                    const value = shift.Desc;
                                    const isSelected = searchWorkShift.includes(value);
                                    return (
                                        <div key={index} className="relative">
                                            <input
                                                type="checkbox"
                                                id={`searchWorkShift-${index}`}
                                                value={value}
                                                className="peer sr-only"
                                                checked={isSelected}
                                                onChange={() => {
                                                    let updated;
                                                    if (isSelected) {
                                                        updated = searchWorkShift.filter((s) => s !== value);
                                                    } else {
                                                        updated = [...searchWorkShift, value];
                                                    }
                                                    setSearchWorkShift(updated);
                                                }}
                                            />
                                            <label
                                                htmlFor={`searchWorkShift-${index}`}
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-2 text-center text-gray-800
                         peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                            >
                                                {shift.Desc}
                                            </label>
                                        </div>
                                    );
                                })}
                                {errors.searchWorkShift && (
                                    <span className="text-sm text-red-600">{errors.searchWorkShift}</span>
                                )}
                            </div>
                        </div>
                    </div>
                )
            case 9:
                return (
                    <div className="space-y-8">

                        {/* Language Selector */}
                        <div className="mb-6 flex gap-4 items-center">
                            <Label className="font-semibold text-gray-800">Choose Language:</Label>
                            <select
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value as "EN" | "FR" | "SP")}
                                className="rounded-md border-gray-300 text-gray-700"
                            >
                                <option value="EN">English</option>
                                <option value="FR">French</option>
                                <option value="SP">Spanish</option>
                            </select>
                        </div>

                        <div className="space-y-6">
                            {/* My Activities Section */}
                            <div className={`space-y-4 rounded-lg border bg-white p-4 ${errors.myActivity ? "border-red-300" : ""}`}>
                                <div className="flex justify-between items-center">
                                    <Label className="font-semibold text-gray-800">Your Activity</Label>
                                    {errors.myActivity && (
                                        <span className="text-sm text-red-600">{errors.myActivity}</span>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    {myActivities.map((activity) => {
                                        const label = getActivityLabel(activity);
                                        const isSelected = myActivity.includes(label);
                                        return (
                                            <div key={`my-${activity.Activity_ID}`} className="relative">
                                                <input
                                                    type="checkbox"
                                                    id={`my-activity-${activity.Activity_ID}`}
                                                    value={label}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        setMyActivity((prev) =>
                                                            prev.includes(value)
                                                                ? prev.filter((v) => v !== value)
                                                                : [...prev, value]
                                                        );
                                                    }}
                                                />
                                                <Label
                                                    htmlFor={`my-activity-${activity.Activity_ID}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                        peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {label}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>


                            {/* Partner's Activities Section */}
                            <div className={`space-y-4 rounded-lg border bg-white p-4 ${errors.searchActivity ? "border-red-300" : ""}`}>
                                <div className="flex justify-between items-center">
                                    <Label className="font-semibold text-gray-800">Partner&apos;s Activity</Label>
                                    {errors.searchActivity && (
                                        <span className="text-sm text-red-600">{errors.searchActivity}</span>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    {partnerActivities.map((activity) => {
                                        const label = getActivityLabel(activity);
                                        const isSelected = searchActivity.includes(label);
                                        return (
                                            <div key={`search-${activity.Activity_ID}`} className="relative">
                                                <input
                                                    type="checkbox"
                                                    id={`search-activity-${activity.Activity_ID}`}
                                                    value={label}
                                                    className="peer sr-only"
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        const value = e.target.value;
                                                        setSearchActivity((prev) =>
                                                            prev.includes(value)
                                                                ? prev.filter((v) => v !== value)
                                                                : [...prev, value]
                                                        );
                                                    }}
                                                />
                                                <Label
                                                    htmlFor={`search-activity-${activity.Activity_ID}`}
                                                    className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-3 text-center text-gray-800
                        peer-checked:border-blue-500 peer-checked:bg-blue-100 peer-checked:text-black peer-checked:font-semibold"
                                                >
                                                    {label}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                        </div>
                    </div>
                )
            case 10:
                return (
                    <div className="space-y-8">

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {photos.map((photo, index) => (
                                <div
                                    key={index}
                                    className={`relative space-y-3 p-4 border rounded-lg bg-white text-center shadow-sm transition-all ${errors[`photo-${index}`] ? 'border-red-300' : 'hover:shadow-md'}`}
                                >
                                    <Label className="font-semibold text-gray-800">{photo.Caption}</Label>
                                    <div
                                        className="group relative w-full h-40 bg-gray-50 rounded-md flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 transition-colors"
                                        onDrop={(e) => handleDrop(index, e)}
                                        onDragOver={handleDragOver}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`Drag and drop or click to ${photo.file || photo.MediaLink ? 'change' : 'upload'} ${photo.Caption.toLowerCase()}`}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                document.getElementById(`photo-upload-${index}`)?.click();
                                            }
                                        }}
                                    >
                                        {photo.file || photo.MediaLink ? (
                                            <>
                                                <img
                                                    src={photo.file ? URL.createObjectURL(photo.file) : photo.MediaLink}
                                                    alt={photo.Caption}
                                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                    aria-hidden="true"
                                                />
                                                <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-white bg-blue-500 hover:bg-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
                                                    >
                                                        <label
                                                            htmlFor={`photo-upload-${index}`}
                                                            className="cursor-pointer"
                                                            aria-label={`Change ${photo.Caption.toLowerCase()}`}
                                                        >
                                                            <Edit3 className="w-4 h-4 mr-1" aria-hidden="true" />
                                                            <span>Change</span>
                                                        </label>
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">

                                                <label
                                                    htmlFor={`photo-upload-${index}`}
                                                    className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer"
                                                >
                                                    Select File
                                                </label>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            id={`photo-upload-${index}`}
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    // Validate file type
                                                    const file = e.target.files[0];
                                                    if (!file.type.startsWith('image/')) {
                                                        setErrors(prev => ({
                                                            ...prev,
                                                            [`photo-${index}`]: 'Please upload a valid image file',
                                                            photos: 'One or more photos are invalid'
                                                        }));
                                                        return;
                                                    }
                                                    // Validate file size (max 5MB)
                                                    if (file.size > 5 * 1024 * 1024) {
                                                        setErrors(prev => ({
                                                            ...prev,
                                                            [`photo-${index}`]: 'Image must be less than 5MB',
                                                            photos: 'One or more photos are too large'
                                                        }));
                                                        return;
                                                    }
                                                    handleFileChange(index, file);
                                                }
                                            }}
                                        />
                                    </div>
                                    {errors[`photo-${index}`] && (
                                        <p className="text-xs text-red-600 mt-1">{errors[`photo-${index}`]}</p>
                                    )}
                                    <div className="flex space-x-2">
                                        <Button
                                            asChild
                                            variant={photo.file || photo.MediaLink ? 'outline' : 'default'}
                                            className="flex-1 cursor-pointer transition-colors"
                                            size="sm"
                                        >
                                            <label
                                                htmlFor={`photo-upload-${index}`}
                                                className="cursor-pointer flex items-center justify-center"
                                                aria-label={`${photo.file || photo.MediaLink ? 'Change' : 'Upload'} ${photo.Caption.toLowerCase()}`}
                                            >
                                                {photo.file || photo.MediaLink ? (
                                                    <>
                                                        <Edit3 className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                                        <span>Change</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Upload className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                                        <span>Upload</span>
                                                    </>
                                                )}
                                            </label>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            default:
                return <div>Step {currentStep + 1} content</div>
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
            <div className="mx-auto max-w-lg">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="mb-2 text-3xl font-bold text-gray-900">Join Our Community</h1>
                    <p className="text-gray-600">Let's create your perfect profile</p>
                </div>

                {/* Progress Steps */}
                <div className="mb-8 flex justify-center">
                    <div className="flex space-x-2">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = completedSteps.includes(index);
                            const isCurrent = index === currentStep;

                            return (
                                <div
                                    key={index}
                                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${isCompleted
                                        ? 'scale-110 bg-green-500 text-white'
                                        : isCurrent
                                            ? `${step.color} scale-125 text-white shadow-lg`
                                            : 'bg-gray-200 text-gray-400'
                                        }`}
                                >
                                    {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
                    <div className="mt-2 flex justify-between text-xs text-gray-500">
                        <span>Step {currentStep + 1}</span>
                        <span>{steps.length} Steps Total</span>
                    </div>
                </div>

                {/* Card Stack */}
                <div className="relative">
                    {/* Background Cards */}
                    <div className="absolute inset-0 translate-x-2 translate-y-2 transform opacity-20">
                        <Card className="h-full bg-gray-300" />
                    </div>
                    <div className="absolute inset-0 translate-x-1 translate-y-1 transform opacity-40">
                        <Card className="h-full bg-gray-200" />
                    </div>

                    {/* Main Card */}
                    <Card className="relative border-0 bg-white shadow-2xl">
                        <CardHeader className="pb-4 text-center">
                            <div className={`h-12 w-12 ${steps[currentStep].color} mx-auto mb-4 flex items-center justify-center rounded-full`}>
                                {React.createElement(steps[currentStep].icon, { className: 'w-6 h-6 text-white' })}
                            </div>
                            <CardTitle className="text-xl font-semibold text-gray-800">{steps[currentStep].title}</CardTitle>
                            <Badge variant="secondary" className="mx-auto w-fit">
                                {currentStep + 1} of {steps.length}
                            </Badge>
                        </CardHeader>
                        <CardContent className="px-8 pb-8">
                            {renderStepContent()}

                            {/* Navigation */}
                            <div className="mt-8 flex justify-between border-t pt-6">
                                <Button variant="outline" onClick={prevStep} disabled={currentStep === 0} className="flex items-center space-x-2">
                                    <ArrowLeft className="h-4 w-4" />
                                    <span>Previous</span>
                                </Button>

                                {currentStep === steps.length - 1 ? (
                                    <Button onClick={handleSubmit} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">Complete Registration</Button>
                                ) : (
                                    <Button
                                        onClick={handleNext}
                                        className={`flex items-center space-x-2 ${steps[currentStep].color} text-white hover:bg-gray-600`}
                                    >
                                        <span>Continue</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>

                                )}
                            </div>
                            <div className="mt-4">
                                <Link href="/">
                                    <button className="text-sm font-medium text-primary hover:underline">Already registered? Login here</button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
