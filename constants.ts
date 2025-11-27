
import { User, Game, Message, Court, Booking, Badge } from './types';

export const CURRENT_USER_ID = 'user_me';

export const BADGES: Badge[] = [
  { id: 'b_1', name: 'First Serve', description: 'Complete your first match', icon: 'Zap', xpReward: 50 },
  { id: 'b_2', name: 'Social Butterfly', description: 'Add 5 friends', icon: 'Users', xpReward: 100 },
  { id: 'b_3', name: 'Court Regular', description: 'Book 10 courts', icon: 'Calendar', xpReward: 150 },
  { id: 'b_4', name: 'Clay Specialist', description: 'Play 5 times on Clay', icon: 'Mountain', xpReward: 200 },
  { id: 'b_5', name: 'Winner', description: 'Win 3 matched games', icon: 'Trophy', xpReward: 300 },
  { id: 'b_6', name: 'Early Bird', description: 'Book a morning slot (before 8am)', icon: 'Sun', xpReward: 75 },
];

export const MOCK_ADS = [
  {
    id: 'ad_1',
    title: 'New Wilson Blade v9',
    subtitle: 'Feel the difference. Shop now.',
    image: 'https://images.unsplash.com/photo-1531315630201-bb15dbbe16d6?q=80&w=800&auto=format&fit=crop',
    link: '#'
  },
  {
    id: 'ad_2',
    title: 'Summer Tennis Camp',
    subtitle: 'Improve your game in 1 week.',
    image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=800&auto=format&fit=crop',
    link: '#'
  },
   {
    id: 'ad_3',
    title: '50% Off Apparel',
    subtitle: 'Look like a pro.',
    image: 'https://images.unsplash.com/photo-1560155016-bd4879ae8f21?q=80&w=800&auto=format&fit=crop',
    link: '#'
  }
];

export const USERS: Record<string, User> = {
  'user_me': {
    id: 'user_me',
    name: 'Alex T.',
    avatar: 'https://picsum.photos/id/1005/200/200',
    skillLevel: '4.0',
    bio: 'Love baseline rallies. Looking for competitive sets.',
    xp: 340,
    level: 3,
    unlockedBadgeIds: ['b_1', 'b_2', 'b_6'],
    lastDailyChestClaim: new Date(Date.now() - 86400000 * 2).toISOString(), // Set to 2 days ago so it's ready
    freeBookingTokens: 0
  },
  'user_1': {
    id: 'user_1',
    name: 'Sarah J.',
    avatar: 'https://picsum.photos/id/338/200/200',
    skillLevel: '3.5',
    bio: 'Weekend warrior. Forehand is my weapon.',
    xp: 120,
    level: 1,
    unlockedBadgeIds: ['b_1'],
    lastDailyChestClaim: null,
    freeBookingTokens: 0
  },
  'user_2': {
    id: 'user_2',
    name: 'Mike R.',
    avatar: 'https://picsum.photos/id/1012/200/200',
    skillLevel: '4.0',
    bio: 'Serve and volley player.',
    xp: 850,
    level: 8,
    unlockedBadgeIds: ['b_1', 'b_2', 'b_3', 'b_5'],
    lastDailyChestClaim: null,
    freeBookingTokens: 2
  },
  'user_3': {
    id: 'user_3',
    name: 'Jessica L.',
    avatar: 'https://picsum.photos/id/331/200/200',
    skillLevel: '4.5',
    bio: 'Former college player getting back into it.',
    xp: 400,
    level: 4,
    unlockedBadgeIds: ['b_1', 'b_4'],
    lastDailyChestClaim: null,
    freeBookingTokens: 1
  },
  'user_4': {
    id: 'user_4',
    name: 'David B.',
    avatar: 'https://picsum.photos/id/1025/200/200',
    skillLevel: '3.0',
    bio: 'Just looking for some fun rallies.',
    xp: 50,
    level: 1,
    unlockedBadgeIds: [],
    lastDailyChestClaim: null,
    freeBookingTokens: 0
  },
   'user_5': {
    id: 'user_5',
    name: 'Emily W.',
    avatar: 'https://picsum.photos/id/1027/200/200',
    skillLevel: '4.0',
    bio: 'Consistent hitter. Let’s play!',
    xp: 210,
    level: 2,
    unlockedBadgeIds: ['b_1', 'b_2'],
    lastDailyChestClaim: null,
    freeBookingTokens: 0
  }
};

export const INITIAL_GAMES: Game[] = [
  {
    id: 'game_1',
    hostId: 'user_1',
    location: 'Central Park Courts',
    date: 'Today',
    time: '6:00 PM',
    skillLevel: '3.5',
    description: 'Looking for a hitting partner for an hour.',
    status: 'open',
    applicants: []
  },
  {
    id: 'game_2',
    hostId: 'user_3',
    location: 'McCarren Park',
    date: 'Tomorrow',
    time: '9:00 AM',
    skillLevel: '4.5',
    description: 'Competitive set play. Loser buys smoothies.',
    status: 'open',
    applicants: []
  },
  {
    id: 'game_my_1',
    hostId: 'user_me',
    location: 'Riverside Clay Courts',
    date: 'Sunday',
    time: '10:00 AM',
    skillLevel: '4.0',
    description: 'Doubles practice or singles sets.',
    status: 'open',
    applicants: ['user_2', 'user_4', 'user_5'] // People applied to MY game
  }
];

// Keyed by partner ID
export const MOCK_CHATS: Record<string, Message[]> = {
    'user_2': [
        { id: 'm1', senderId: 'user_2', text: 'Hey! Saw your game post for Sunday.', timestamp: '10:30 AM' },
        { id: 'm2', senderId: 'user_me', text: 'Hi Mike! Yeah, are you available?', timestamp: '10:32 AM' },
        { id: 'm3', senderId: 'user_2', text: 'Definitely. I bring the new balls.', timestamp: '10:33 AM' },
    ]
};

export const MOCK_COURTS: Court[] = [
  {
    id: 'court_1',
    name: 'Grand Central Tennis',
    image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=800&auto=format&fit=crop',
    location: 'Downtown • 0.8 mi',
    surface: 'Hard',
    pricePerHour: 45,
    rating: 4.8,
    availableSlots: ['07:00', '09:00', '13:00', '14:00', '20:00']
  },
  {
    id: 'court_2',
    name: 'Riverside Clay Club',
    image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=800&auto=format&fit=crop',
    location: 'West Side • 2.1 mi',
    surface: 'Clay',
    pricePerHour: 60,
    rating: 4.9,
    availableSlots: ['10:00', '11:00', '15:00']
  },
  {
    id: 'court_3',
    name: 'City Park Courts',
    image: 'https://images.unsplash.com/photo-1554068865-24131878f8ee?q=80&w=800&auto=format&fit=crop',
    location: 'East Village • 1.5 mi',
    surface: 'Hard',
    pricePerHour: 20,
    rating: 4.2,
    availableSlots: ['12:00', '13:00', '14:00', '16:00', '17:00']
  },
  {
    id: 'court_4',
    name: 'Wimbledon Hill',
    image: 'https://images.unsplash.com/photo-1627387661644-8c63462945d8?q=80&w=800&auto=format&fit=crop',
    location: 'Upstate • 15 mi',
    surface: 'Grass',
    pricePerHour: 85,
    rating: 5.0,
    availableSlots: ['10:00', '14:00']
  }
];

export const MOCK_BOOKINGS: Booking[] = [
    {
        id: 'bk_1',
        courtId: 'court_2',
        date: 'Sun, 24th',
        time: '15:00',
        duration: 1.5,
        price: 90,
        status: 'confirmed',
        paymentStatus: 'paid',
        splitWith: ['user_2']
    },
     {
        id: 'bk_2',
        courtId: 'court_1',
        date: 'Wed, 27th',
        time: '18:00',
        duration: 1,
        price: 45,
        status: 'cancelled',
        paymentStatus: 'paid',
        splitWith: []
    },
    // A pending split invite from someone else
    {
        id: 'bk_invite_1',
        courtId: 'court_3',
        date: 'Fri, 29th',
        time: '19:00',
        duration: 2,
        price: 40, // 20 * 2hr
        status: 'pending_invite',
        paymentStatus: 'pending',
        splitWith: [], // You are the split target in this context
        invitedBy: 'user_1'
    }
];