export interface Person {
    id: string;
    name: string;
    age: number;
    location: string;
    bio: string;
    interests: string[];
    profileImages: string[];
    compatibilityScore: number;
    isFavorite: boolean;
    hasMessaged: boolean;
    isOnline: boolean;
    lastSeen?: string;
}

export interface Match {
    id: string;
    timestamp: string;
    person: Person;
    matchReason: string;
}

export const matchesData: Match[] = [
    {
        id: 'match1',
        timestamp: 'Just now',
        person: {
            id: 'person1',
            name: 'Sarah',
            age: 26,
            location: 'Brooklyn, NY',
            bio: 'Art director by day, foodie by night. Love exploring new restaurants and hiking trails on weekends. Looking for someone to share adventures with!',
            interests: ['Art', 'Food', 'Hiking', 'Museums', 'Photography'],
            profileImages: ['https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public'],
            compatibilityScore: 92,
            isFavorite: true,
            hasMessaged: false,
            isOnline: true,
        },
        matchReason: 'You both love hiking and photography',
    },
    {
        id: 'match2',
        timestamp: '2 hours ago',
        person: {
            id: 'person2',
            name: 'Taylor',
            age: 29,
            location: 'Manhattan, NY',
            bio: 'Software engineer who loves live music, trying new coffee shops, and weekend getaways. Always up for spontaneous adventures!',
            interests: ['Coding', 'Music', 'Coffee', 'Travel', 'Books'],
            profileImages: ['https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public'],
            compatibilityScore: 85,
            isFavorite: true,
            hasMessaged: true,
            isOnline: false,
            lastSeen: '2 hours ago',
        },
        matchReason: 'You both enjoy coffee and traveling',
    },
    {
        id: 'match3',
        timestamp: '1 day ago',
        person: {
            id: 'person3',
            name: 'Morgan',
            age: 27,
            location: 'Queens, NY',
            bio: 'Photographer and nature lover. Always planning my next adventure or art project. Love dogs and weekend farmers markets.',
            interests: ['Photography', 'Art', 'Nature', 'Cooking', 'Dogs'],
            profileImages: ['https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public'],
            compatibilityScore: 78,
            isFavorite: true,
            hasMessaged: false,
            isOnline: true,
        },
        matchReason: "You're both passionate about photography",
    },
    {
        id: 'match4',
        timestamp: '3 days ago',
        person: {
            id: 'person4',
            name: 'Riley',
            age: 30,
            location: 'Jersey City, NJ',
            bio: 'Travel addict, foodie, and fitness enthusiast. Looking for someone to explore the world with. Currently planning a trip to Japan!',
            interests: ['Travel', 'Food', 'Fitness', 'Languages', 'Yoga'],
            profileImages: ['https://avatar.iran.liara.run/public'],
            compatibilityScore: 72,
            isFavorite: false,
            hasMessaged: true,
            isOnline: false,
            lastSeen: '1 day ago',
        },
        matchReason: 'You both love traveling',
    },
    {
        id: 'match5',
        timestamp: '1 week ago',
        person: {
            id: 'person5',
            name: 'Casey',
            age: 25,
            location: 'Hoboken, NJ',
            bio: 'Barista and coffee connoisseur. Love trying new cafes, hiking, and spontaneous road trips. Always down for good conversation!',
            interests: ['Coffee', 'Hiking', 'Road Trips', 'Music', 'Books'],
            profileImages: ['https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public'],
            compatibilityScore: 68,
            isFavorite: false,
            hasMessaged: false,
            isOnline: false,
            lastSeen: '3 days ago',
        },
        matchReason: 'You both are coffee enthusiasts and enjoy hiking',
    },
    {
        id: 'match6',
        timestamp: '2 weeks ago',
        person: {
            id: 'person6',
            name: 'Jordan',
            age: 28,
            location: 'Lower East Side, NY',
            bio: 'Musician and creative soul. Love live shows, vinyl records, and late-night conversations about life and art.',
            interests: ['Music', 'Vinyl', 'Art', 'Philosophy', 'Concerts'],
            profileImages: ['https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public', 'https://avatar.iran.liara.run/public'],
            compatibilityScore: 81,
            isFavorite: true,
            hasMessaged: false,
            isOnline: true,
        },
        matchReason: 'You both appreciate music and art',
    },
];
