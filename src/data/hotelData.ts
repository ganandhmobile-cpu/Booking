import { HotelContact, RoomType, AddOnOption } from '../types';

export const HOTEL_CONTACT: HotelContact = {
  name: 'Hotel Natanya',
  tagline: 'Refined Heritage & Contemporary Luxury in Thanjavur',
  address: 'VNS Garden, Near Our Lady Hospital, 3rd Cross Road, Arulanandha Nagar Main Rd',
  landmark: 'Near DSP Office & Our Lady Hospital, Parisutham Nagar',
  city: 'Thanjavur',
  state: 'Tamil Nadu',
  pincode: '613007',
  country: 'India',
  phones: [
    '+91 89258 07593',
    '+91 89258 07597',
    '+91 4362 224222',
    '+91 4362 292901'
  ],
  whatsapp: '+91 89258 07593',
  emails: {
    primary: 'prm@hotelnatanya.com',
    sales: 'sales@hotelnatanya.com',
    reservations: 'reservations@hotelnatanya.com'
  },
  frontDeskHours: '24 Hours / 7 Days a Week',
  checkInTime: '02:00 PM',
  checkOutTime: '12:00 PM (Noon)',
  coordinates: {
    lat: 10.7765,
    lng: 79.1378
  }
};

export const PROMO_CODES: Record<string, { discountPercent: number; code: string; label: string; minNights?: number }> = {
  'NATANYA10': { code: 'NATANYA10', discountPercent: 10, label: '10% Direct Booking Special' },
  'TEMPLEVIP': { code: 'TEMPLEVIP', discountPercent: 15, label: '15% Thanjavur Heritage Explorer' },
  'EARLYBIRD': { code: 'EARLYBIRD', discountPercent: 12, label: '12% Early Booking Advance' },
  'LONGSTAY': { code: 'LONGSTAY', discountPercent: 20, label: '20% Extended Stay (3+ Nights)', minNights: 3 },
  'MEMBER15': { code: 'MEMBER15', discountPercent: 15, label: '15% Exclusive Member Rate' }
};

export const ADD_ONS: AddOnOption[] = [
  {
    id: 'addon-temple-tour',
    name: 'Brihadeeswara Temple Guided Tour & Heritage Walk',
    description: 'Private certified historian guide and skip-the-line VIP temple entry for the Great Living Chola Temple.',
    price: 1200,
    unit: 'per_stay',
    icon: 'Landmark'
  },
  {
    id: 'addon-airport-pickup',
    name: 'Tiruchirappalli (TRZ) Airport Chauffeur Transfer',
    description: 'Private luxury AC sedan pick-up from Tiruchirappalli Airport (approx. 55 mins drive) with meet & greet.',
    price: 2400,
    unit: 'per_stay',
    icon: 'Car'
  },
  {
    id: 'addon-station-pickup',
    name: 'Thanjavur Junction Railway Station Transfer',
    description: 'Complimentary on select suites / private chauffeur transfer from Thanjavur Junction station (2.5 km).',
    price: 450,
    unit: 'per_stay',
    icon: 'Train'
  },
  {
    id: 'addon-thali-dinner',
    name: 'Royal Thanjavur 7-Course Thali Dinner at Aura',
    description: 'Authentic royal Chola culinary banquet with organic regional delicacies served on brassware.',
    price: 850,
    unit: 'per_person',
    icon: 'Utensils'
  },
  {
    id: 'addon-late-checkout',
    name: 'Guaranteed Late Check-Out (up to 4:00 PM)',
    description: 'Extend your relaxation with guaranteed 4:00 PM check-out and luggage assistance.',
    price: 900,
    unit: 'per_stay',
    icon: 'Clock'
  },
  {
    id: 'addon-ayurveda-massage',
    name: 'Traditional Herbal Head & Foot Marma Therapy',
    description: '45-minute calming Ayurvedic wellness therapy by certified masseur in your suite.',
    price: 1600,
    unit: 'per_person',
    icon: 'Sparkles'
  }
];

export const INITIAL_ROOMS: RoomType[] = [
  {
    id: 'executive-single',
    code: 'EXE-SGL',
    name: 'Executive - Single',
    category: 'Executive',
    tagline: 'Refined personal sanctuary with dedicated workstation and acoustic privacy',
    description: 'Designed specifically for corporate leaders and individual travelers visiting Thanjavur. Features a plush Queen bed, dedicated high-speed workstation, rainfall shower, soundproof glazing, and luxury herbal bath amenities.',
    basePrice: 3500,
    discountedPrice: 3150,
    maxAdults: 1,
    maxChildren: 0,
    bedType: '1 Queen Bed',
    roomSize: '300 sq.ft (28 sq.m)',
    view: 'Courtyard & City View',
    availableCount: 6,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom08.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom01.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom04.jpg'
    ],
    features: ['High-speed Optical Wi-Fi 6', '43" 4K Smart Android TV', 'Central Dual Climate AC', 'Ergonomic Desk & Chair', 'Walk-in Rain Shower', 'Electronic Laptop Safe'],
    amenities: ['Free Wi-Fi', 'Daily Mineral Water', 'Luxury Herbal Toiletries', '24/7 Room Service', 'Daily Housekeeping', 'Express Laundry Credit'],
    ratePlans: [
      {
        id: 'exe-sgl-ep',
        code: 'EP',
        name: 'Room Only (Best Flexible Rate)',
        description: 'Single guest accommodation with executive privileges.',
        pricePerNight: 3150,
        inclusions: ['High-speed Wi-Fi', 'Complimentary Valet Parking', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'exe-sgl-cp',
        code: 'CP',
        name: 'Bed & Breakfast (Continental Plan)',
        description: 'Includes hot gourmet breakfast buffet at Aura restaurant.',
        pricePerNight: 3600,
        isPopular: true,
        inclusions: ['Gourmet Buffet Breakfast at Aura', 'Complimentary High-speed Wi-Fi', 'Valet Parking', 'Early Check-in Subject to Availability'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'exe-sgl-map',
        code: 'MAP',
        name: 'Half Board (Breakfast + Chef Dinner)',
        description: 'Includes breakfast buffet and authentic 4-course dinner at Aura.',
        pricePerNight: 4500,
        inclusions: ['Buffet Breakfast & Dinner at Aura', 'Welcome Drink on Arrival', 'Station Pick-up Assistance', 'High-speed Wi-Fi'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'executive-double',
    code: 'EXE-DBL',
    name: 'Executive - Double',
    category: 'Executive',
    tagline: 'Upgraded spaciousness with premium amenities and panoramic views',
    description: 'Elevate your stay in our Executive Double room. Features generous room proportions, King bed with ultra-plush bedding, comfortable lounge seating, high-speed Wi-Fi, and sparkling marble bathroom with rainfall shower.',
    basePrice: 4200,
    discountedPrice: 3780,
    maxAdults: 2,
    maxChildren: 1,
    bedType: '1 King Bed or 2 Twin Beds',
    roomSize: '380 sq.ft (35 sq.m)',
    view: 'Panoramic City & Green Canopy View',
    availableCount: 8,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom06.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom07.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/08/IMG-20260813-WA0027.jpg'
    ],
    features: ['High-speed Optical Wi-Fi 6', '50" 4K Smart Android TV', 'Central Dual Climate AC', 'Executive Lounge Seating', 'Walk-in Glass Rain Shower', 'Tea & Coffee Maker'],
    amenities: ['Free High-Speed Wi-Fi', 'Welcome Fruit Platter', 'Complimentary Bottled Water', '24/7 Concierge & Room Service', 'Pool Access'],
    ratePlans: [
      {
        id: 'exe-dbl-ep',
        code: 'EP',
        name: 'Executive Room Only',
        description: 'Room accommodation with executive floor privileges.',
        pricePerNight: 3780,
        inclusions: ['High-speed Wi-Fi', 'Complimentary Valet Parking', 'Evening Turn-down Service'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      },
      {
        id: 'exe-dbl-cp',
        code: 'CP',
        name: 'Executive Bed & Breakfast',
        description: 'Includes chef-curated buffet breakfast + welcome high tea.',
        pricePerNight: 4400,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura', 'Welcome Drink & Fruit Basket', 'High-Speed Wi-Fi', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'exe-dbl-map',
        code: 'MAP',
        name: 'Executive Gourmet Half Board',
        description: 'Includes gourmet breakfast and dinner buffet at Aura.',
        pricePerNight: 5500,
        inclusions: ['Breakfast & Dinner for 2', 'One-way Railway Station Transfer', 'Executive Lounge Access'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'premium-single',
    code: 'PRM-SGL',
    name: 'Premium - Single',
    category: 'Premium',
    tagline: 'Luxurious bespoke comforts and elevated heritage design for solo travelers',
    description: 'A heightened level of elegance and comfort for individual guests. Boasts premium handcrafted teak accents, luxury pillow-top Queen mattress, smart mood lighting, Nespresso coffee pods, and designer bath fixtures.',
    basePrice: 4800,
    discountedPrice: 4320,
    maxAdults: 1,
    maxChildren: 0,
    bedType: '1 Premium Queen Bed',
    roomSize: '360 sq.ft (33 sq.m)',
    view: 'Skyline & Heritage View',
    availableCount: 5,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom04.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom05.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom02.jpg'
    ],
    features: ['Gigabit Wi-Fi 6', '50" 4K Smart TV with OTT', 'Nespresso Coffee Machine', 'Italian Marble Bathroom', 'Bathrobe & Slippers', 'Express Laundry Credit'],
    amenities: ['Free Wi-Fi', 'Welcome Fruit Basket', 'Bespoke Herbal Toiletries', '24/7 Concierge', 'Pool Access'],
    ratePlans: [
      {
        id: 'prm-sgl-ep',
        code: 'EP',
        name: 'Premium Room Only',
        description: 'Single guest premium accommodation with standard privileges.',
        pricePerNight: 4320,
        inclusions: ['High-speed Wi-Fi', 'Free Valet Parking', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-sgl-cp',
        code: 'CP',
        name: 'Premium Bed & Breakfast',
        description: 'Includes extensive hot buffet breakfast at Aura Restaurant.',
        pricePerNight: 4950,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura', 'Welcome High Tea', 'High-speed Wi-Fi', 'Early Check-in Priority'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-sgl-map',
        code: 'MAP',
        name: 'Premium Half Board Package',
        description: 'Breakfast and chef curated regional dinner experience.',
        pricePerNight: 6100,
        inclusions: ['Breakfast & 4-Course Dinner at Aura', 'Station Pick-up Transfer', 'High-Speed Wi-Fi'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'premium-double',
    code: 'PRM-DBL',
    name: 'Premium - Double',
    category: 'Premium',
    tagline: 'Grand architectural proportions, king bedding, and superior panoramic vistas',
    description: 'Sophisticated luxury for couples and discerning guests. Features an expansive open floor plan, custom King bed, cozy living nook with velvet sofa, minibar, luxury rain shower, and floor-to-ceiling windows.',
    basePrice: 5600,
    discountedPrice: 5040,
    maxAdults: 2,
    maxChildren: 1,
    bedType: '1 Grand King Bed',
    roomSize: '450 sq.ft (42 sq.m)',
    view: 'Panoramic City & Temple Skyline View',
    availableCount: 7,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom01.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom02.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom03.jpg'
    ],
    features: ['Gigabit Optical Wi-Fi', '55" 4K Ultra HD Smart TV', 'Espresso Machine & Gourmet Tea Bar', 'Spacious Seating Area', 'Luxury Marble Rain Shower', 'Evening Turn-down Service'],
    amenities: ['Free Wi-Fi', 'Welcome Drink on Arrival', 'Luxury Toiletries', '24/7 Room Service', 'Gym & Pool Access'],
    ratePlans: [
      {
        id: 'prm-dbl-ep',
        code: 'EP',
        name: 'Premium Room Only',
        description: 'Double occupancy room rate with premium floor perks.',
        pricePerNight: 5040,
        inclusions: ['Complimentary High-speed Wi-Fi', 'Valet Parking', 'Pool & Gym Access'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-dbl-cp',
        code: 'CP',
        name: 'Premium Bed & Breakfast',
        description: 'Includes gourmet breakfast buffet for 2 at Aura restaurant.',
        pricePerNight: 5800,
        isPopular: true,
        inclusions: ['Gourmet Buffet Breakfast for 2', 'Welcome Fruit Platter', 'High-Speed Wi-Fi', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-dbl-map',
        code: 'MAP',
        name: 'Premium Half Board Feast',
        description: 'Includes breakfast buffet and 4-course dinner for 2 guests.',
        pricePerNight: 7200,
        inclusions: ['Breakfast & Dinner for 2', 'Roundtrip Railway Station Transfer', 'Welcome Mocktail on Arrival'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'premium-suite-single',
    code: 'PRM-STE-SGL',
    name: 'Premium - Suite Single',
    category: 'Premium Suite',
    tagline: 'Exclusive private suite with separate salon and bespoke executive service',
    description: 'Unsurpassed suite sanctuary designed for single occupants desiring ultimate privacy and space. Includes a dedicated living lounge, private work study, bedroom with ultra-comfortable Queen bed, and deep soaking bathtub.',
    basePrice: 7200,
    discountedPrice: 6480,
    maxAdults: 1,
    maxChildren: 1,
    bedType: '1 Ultra Queen Bed',
    roomSize: '550 sq.ft (51 sq.m)',
    view: 'Temple Silhouette & Garden View',
    availableCount: 4,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom09.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/08/IMG-20260813-WA0028.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom05.jpg'
    ],
    features: ['Separate Salon Lounge & Study', 'Deep Soaking Marble Bathtub', '2 x 50" 4K Smart TVs', 'Espresso Bar & Snack Tray', 'Pillow Menu', 'Station Transfer Assistance'],
    amenities: ['VIP Check-in', 'Welcome Fruit Platter', 'Luxury Bathrobes & Spa Kits', 'High-Speed Wi-Fi', '24/7 Butler on Request'],
    ratePlans: [
      {
        id: 'prm-ste-sgl-ep',
        code: 'EP',
        name: 'Suite Room Only',
        description: 'Suite accommodation with master salon access.',
        pricePerNight: 6480,
        inclusions: ['High-speed Wi-Fi', 'Valet Parking', 'VIP Concierge'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-ste-sgl-cp',
        code: 'CP',
        name: 'Suite Bed & Breakfast',
        description: 'Includes breakfast in suite or Aura buffet, plus VIP perks.',
        pricePerNight: 7200,
        isPopular: true,
        inclusions: ['Breakfast in Suite or Restaurant', 'Railway Station Pick-up', 'Late Check-out until 2:00 PM', 'High-Speed Wi-Fi'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-ste-sgl-map',
        code: 'MAP',
        name: 'Suite Royal Half Board',
        description: 'Gourmet breakfast and 5-course evening dining package.',
        pricePerNight: 8600,
        inclusions: ['Breakfast & 5-Course Dinner', 'Roundtrip Station Transfers', 'Welcome Fruit Basket & Mocktails'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'premium-suite-double',
    code: 'PRM-STE-DBL',
    name: 'Premium - Suite Double',
    category: 'Premium Suite',
    tagline: 'Magnificent double-occupancy suite with expansive parlor, dining & soaking bath',
    description: 'Indulge in spacious grandeur featuring a private master bedroom with King bed, separate formal living parlor, 4-seater dining nook, walk-in dressing wardrobe, and spa-inspired master bathroom with deep soaking tub and dual rain shower.',
    basePrice: 8500,
    discountedPrice: 7650,
    maxAdults: 2,
    maxChildren: 2,
    bedType: '1 Ultra King Bed + Sofa Bed',
    roomSize: '650 sq.ft (60 sq.m)',
    view: 'Breathtaking City & Heritage View',
    availableCount: 4,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom09.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/08/IMG-20260813-WA0028.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom02.jpg'
    ],
    features: ['Separate Master Bedroom & Living Parlor', 'Dining Area for 4', 'Deep Soaking Bathtub & Dual Rain Shower', '2 x 55" 4K Smart TVs with Soundbar', 'Pillow Menu', 'Roundtrip Station Transfers'],
    amenities: ['VIP Escort & Welcome High Tea', 'Gourmet Fruit & Wine Basket', 'Luxury Herbal Toiletries', 'High-Speed Wi-Fi', 'Butler Service on Call'],
    ratePlans: [
      {
        id: 'prm-ste-dbl-ep',
        code: 'EP',
        name: 'Suite Room Only',
        description: 'Spacious suite accommodation with full living parlor.',
        pricePerNight: 7650,
        inclusions: ['High-speed Wi-Fi', 'Valet Parking for 2 Vehicles', 'Access to Pool & Gym'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'prm-ste-dbl-cp',
        code: 'CP',
        name: 'Suite Experience with Gourmet Breakfast',
        description: 'Includes breakfast in suite or Aura buffet, plus VIP transfers.',
        pricePerNight: 8500,
        isPopular: true,
        inclusions: ['Breakfast in Suite or Restaurant for 2', 'Complimentary Thanjavur Junction Transfer', 'Late Check-out until 3:00 PM', 'Free Cancellation up to 48h prior'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'prm-ste-dbl-map',
        code: 'MAP',
        name: 'Royal Heritage Suite Package (Breakfast + Chef Dinner)',
        description: 'Includes full breakfast, candlelit dinner for 2 at Aura, and station transfers.',
        pricePerNight: 10500,
        inclusions: ['Breakfast and 5-Course Dinner for 2', 'Brihadeeswara Temple Guided Walk Voucher', 'Roundtrip Station Transfers', 'Complimentary Spa Therapy Voucher'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'raja-raja-cholan-suite',
    code: 'RRC-STE',
    name: 'Raja Raja Cholan Suite',
    category: 'Royal Suite',
    tagline: 'The pinnacle of imperial Chola majesty — palatial master suite with royal salon & private terrace',
    description: 'Named in honor of the great Chola Emperor who built the Brihadeeswara Temple. Our premier Presidential suite represents the zenith of royal hospitality in Tamil Nadu. Features an imperial master bedroom with hand-carved four-poster King bed, lavish grand salon with authentic Tanjore art originals, royal dining hall for 6, private terrace overlooking Thanjavur, palatial gold-accented marble bathroom with Jacuzzi tub, and dedicated 24/7 royal butler service.',
    basePrice: 13500,
    discountedPrice: 12150,
    maxAdults: 4,
    maxChildren: 2,
    bedType: '1 Imperial Four-Poster King Bed + 1 Rollaway Option',
    roomSize: '950 sq.ft (88 sq.m)',
    view: 'Unobstructed Brihadeeswara Temple Skyline & Royal City View',
    availableCount: 2,
    images: [
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom09.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/08/IMG-20260813-WA0028.jpg',
      'https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom07.jpg'
    ],
    features: ['Grand Royal Salon with Authentic Tanjore Art', 'Private Open-Air Terrace with Skyline Vistas', 'Royal Dining Hall for 6', 'Master Jacuzzi & Dual Rain Shower', '2 x 65" 4K OLED Smart TVs with Dolby Atmos', 'Private Chauffeur & Temple VIP Escort Included'],
    amenities: ['Dedicated 24/7 Royal Butler Service', 'Imperial Welcome Ceremony & Garlanding', 'Custom Chef Degustation Dining in Suite', 'Complimentary Luxury Airport/Station Transfers', 'Unlimited Spa & Wellness Access'],
    ratePlans: [
      {
        id: 'rrc-ste-ep',
        code: 'EP',
        name: 'Imperial Presidential Room Only',
        description: 'Palatial suite accommodation with royal salon and private terrace.',
        pricePerNight: 12150,
        inclusions: ['High-speed Optical Wi-Fi', 'Complimentary Valet Parking', 'Dedicated Royal Butler'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'rrc-ste-cp',
        code: 'CP',
        name: 'Chola Imperial Bed & Breakfast',
        description: 'Includes champagne breakfast in bed or Aura buffet, plus VIP luxury transfers.',
        pricePerNight: 13500,
        isPopular: true,
        inclusions: ['Royal Breakfast in Suite for all occupants', 'Complimentary Roundtrip Luxury Chauffeur Transfer', 'Late Check-out until 4:00 PM', 'Private Temple VIP Entry Pass'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'rrc-ste-map',
        code: 'MAP',
        name: 'Raja Raja Cholan Royal Heritage Experience',
        description: 'Full imperial banquet breakfast, 7-course royal Thanjavur dinner, private historian temple tour, and spa treatments.',
        pricePerNight: 16800,
        inclusions: ['Royal Breakfast & 7-Course Chola Feast Dinner', 'Private Brihadeeswara Temple Historian Tour with VIP Darshan', 'Roundtrip Airport/Station Luxury Sedan Transfer', 'Ayurvedic Marma Therapy for 2 in Suite'],
        cancellationPolicy: 'Free cancellation up to 72 hours prior to check-in.'
      }
    ]
  }
];

export const ROOM_TYPES = INITIAL_ROOMS;

export const NEARBY_ATTRACTIONS = [
  {
    name: 'Brihadeeswara Temple (Peruvudaiyar Kovil)',
    type: 'UNESCO World Heritage Site / Chola Monument',
    distance: '2.5 km (7 mins drive)',
    description: 'Magnificent 1,000-year-old architectural marvel built by Raja Raja Chola I with 216-ft granite vimanam.',
    timing: '6:00 AM - 12:30 PM & 4:00 PM - 8:30 PM'
  },
  {
    name: 'Thanjavur Maratha Palace & Art Gallery',
    type: 'Royal Palace & Bronze Gallery',
    distance: '3.2 km (10 mins drive)',
    description: 'Historic palace complex housing rare Chola bronze sculptures, Royal Museum, and Bell Tower.',
    timing: '9:00 AM - 6:00 PM'
  },
  {
    name: 'Saraswathi Mahal Library',
    type: 'Ancient Manuscript Library',
    distance: '3.3 km (10 mins drive)',
    description: 'One of the oldest medieval libraries in Asia with over 60,000 rare palm-leaf manuscripts.',
    timing: '10:00 AM - 5:30 PM (Closed Wednesdays)'
  },
  {
    name: 'Thanjavur Junction Railway Station',
    type: 'Transit Hub',
    distance: '2.4 km (6 mins drive)',
    description: 'Major railway junction connecting Chennai, Madurai, Tiruchirappalli, and Bangalore.',
    timing: '24 Hours'
  },
  {
    name: 'Tiruchirappalli International Airport (TRZ)',
    type: 'Airport',
    distance: '56 km (55 mins highway drive)',
    description: 'Nearest domestic and international airport with flights to Singapore, Dubai, Colombo, Chennai, and Bengaluru.',
    timing: '24 Hours'
  }
];

export const HOTEL_FACILITIES = [
  {
    icon: 'Utensils',
    title: 'Aura Multi-Cuisine Restaurant',
    subtitle: 'Authentic South Indian & Global Flavours',
    description: 'Indulge in authentic Thanjavur Chola thalis, Chettinad specialties, North Indian delicacies, and continental breakfast buffet curated by our master chefs.'
  },
  {
    icon: 'Waves',
    title: 'Azure Outdoor Swimming Pool',
    subtitle: 'Refreshing Oasis',
    description: 'Crystal-clear temperature controlled pool with sun loungers, dedicated kids shallow splash pool, and refreshing tropical beverages.'
  },
  {
    icon: 'Dumbbell',
    title: 'Modern Fitness Center',
    subtitle: '24/7 Wellness',
    description: 'Fully equipped fitness suite with cardiovascular machines, free weights, resistance equipment, and yoga mats.'
  },
  {
    icon: 'Sparkles',
    title: 'Royal Banquet & Event Halls',
    subtitle: 'Weddings & Corporate Conclaves',
    description: 'Grand pillarless banquet halls accommodating up to 400 guests with high-tech audiovisual equipment and customized catering.'
  },
  {
    icon: 'ShieldCheck',
    title: '24/7 Security & Valet Parking',
    subtitle: 'Secure & Seamless',
    description: 'Complimentary private valet parking, round-the-clock CCTV surveillance, keycard elevator access, and on-demand doctor on call.'
  },
  {
    icon: 'Car',
    title: 'Travel & Concierge Desk',
    subtitle: 'Temple & Heritage Tours',
    description: 'Customized heritage temple itineraries across Thanjavur, Kumbakonam, Gangaikonda Cholapuram, and Darasuram with private chauffeurs.'
  }
];

export const AMENITIES = [
  {
    id: 'am-dining',
    name: 'Aura Multi-Cuisine Dining',
    description: 'Authentic Thanjavur vegetarian thalis, South & North Indian, Chettinad, and Continental delicacies.',
    icon: 'Utensils'
  },
  {
    id: 'am-wifi',
    name: 'High-Speed Fiber Wi-Fi',
    description: 'Complimentary high-speed seamless Wi-Fi connectivity throughout all guest rooms and public lounges.',
    icon: 'Wifi'
  },
  {
    id: 'am-parking',
    name: 'Complimentary Valet Parking',
    description: 'Spacious secure private on-site parking with 24/7 dedicated valet and security personnel.',
    icon: 'Car'
  },
  {
    id: 'am-desk',
    name: '24/7 Front Desk & Concierge',
    description: 'Round-the-clock reception, express check-in/out, temple pass assistance, and luggage storage.',
    icon: 'Clock'
  },
  {
    id: 'am-security',
    name: 'Round-the-Clock Security',
    description: 'Modern keycard room access, CCTV surveillance in public corridors, and doctor on call.',
    icon: 'ShieldCheck'
  },
  {
    id: 'am-tours',
    name: 'Temple & Chola Circuit Tours',
    description: 'Special customized heritage itineraries and chauffeur vehicles for Big Temple and Navagraha temples.',
    icon: 'Landmark'
  },
  {
    id: 'am-service',
    name: '24-Hour In-Room Dining',
    description: 'Hot freshly prepared gourmet food and authentic South Indian filter coffee delivered straight to your room.',
    icon: 'Coffee'
  },
  {
    id: 'am-entertainment',
    name: 'Smart 43" 4K Smart TVs',
    description: 'Smart flat-screen TVs with satellite HD channels, international news, and screencast capability.',
    icon: 'Tv'
  }
];

export const ATTRACTIONS = [
  {
    id: 'attr-big-temple',
    name: 'Brihadeeswara Temple (Big Temple)',
    distance: '2.5 km (7 mins)',
    description: 'UNESCO World Heritage Great Living Chola Temple built by Raja Raja Chola with a monumental 216-ft granite tower.',
    timings: '06:00 AM – 12:30 PM & 04:00 PM – 08:30 PM',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/1000_years_Old_Thanjavur_Brihadeeshwara_Temple_View_at_Sunrise.jpg/1280px-1000_years_Old_Thanjavur_Brihadeeshwara_Temple_View_at_Sunrise.jpg'
  },
  {
    id: 'attr-palace',
    name: 'Thanjavur Maratha Royal Palace & Art Gallery',
    distance: '3.2 km (10 mins)',
    description: 'Historic palace complex housing the famous Chola Bronze Gallery, Royal Museum, and Bell Tower.',
    timings: '09:00 AM – 06:00 PM Daily',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Thanjavur_Maratha_Palace_Interiors_Durbar_Hall_JEG1940.jpg/1280px-Thanjavur_Maratha_Palace_Interiors_Durbar_Hall_JEG1940.jpg'
  },
  {
    id: 'attr-library',
    name: 'Saraswathi Mahal Library',
    distance: '3.3 km (10 mins)',
    description: 'One of the oldest medieval libraries in Asia containing over 60,000 rare palm-leaf manuscripts and ancient maps.',
    timings: '10:00 AM – 05:30 PM (Closed Wed)',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/2013-Sarasvati-Mahal-Library-101.JPG/1280px-2013-Sarasvati-Mahal-Library-101.JPG'
  },
  {
    id: 'attr-schwartz',
    name: 'Schwartz Church & Sivaganga Park',
    distance: '2.8 km (8 mins)',
    description: 'Historic 18th-century church built by Serfoji II and serene park surrounding the ancient Sivaganga tank.',
    timings: '09:00 AM – 07:00 PM Daily',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Church_-_N-TN-C191_-_006.jpg/1280px-Church_-_N-TN-C191_-_006.jpg'
  }
];

