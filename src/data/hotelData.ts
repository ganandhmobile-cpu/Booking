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
  'WINCLOUD': { code: 'WINCLOUD', discountPercent: 15, label: '15% WinCloud Member Rate' }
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
    id: 'deluxe-double',
    code: 'DLX-DBL',
    name: 'Deluxe Double Room',
    category: 'Deluxe',
    tagline: 'Elegantly appointed room with plush King bed and city vistas',
    description: 'Crafted for couples and discerning travelers, our Deluxe Double Room blends timeless South Indian woodwork with crisp contemporary comfort. Features premium linen, soundproof glazing, rain shower, and ergonomic workstation.',
    basePrice: 3800,
    discountedPrice: 3420,
    maxAdults: 2,
    maxChildren: 1,
    bedType: '1 King Bed or 2 Twin Beds',
    roomSize: '320 sq.ft (30 sq.m)',
    view: 'Garden & City View',
    availableCount: 6,
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['High-speed Optical Wi-Fi 6', '43" 4K Smart Android TV', 'Central Dual Climate AC', 'Marble Bath with Rain Shower', 'Tea & French Press Maker', 'Electronic Laptop Safe'],
    amenities: ['Free Wi-Fi', 'Daily Mineral Water', 'Luxury Herbal Toiletries', '24/7 In-room Dining', 'Hairdryer', 'Daily Housekeeping', 'Iron & Board on request'],
    ratePlans: [
      {
        id: 'dlx-dbl-ep',
        code: 'EP',
        name: 'Room Only (Best Flexible Rate)',
        description: 'Accommodation only with full access to pool & fitness center.',
        pricePerNight: 3420,
        inclusions: ['Complimentary High-speed Wi-Fi', 'Valet Parking', 'Access to Swimming Pool & Gym', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in (2:00 PM IST). 1 night fee afterwards.'
      },
      {
        id: 'dlx-dbl-cp',
        code: 'CP',
        name: 'Bed & Breakfast (Continental Plan)',
        description: 'Includes extensive buffet breakfast at Aura restaurant.',
        pricePerNight: 3950,
        isPopular: true,
        inclusions: ['Gourmet Buffet Breakfast at Aura Restaurant', 'Complimentary High-speed Wi-Fi', 'Valet Parking', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      },
      {
        id: 'dlx-dbl-map',
        code: 'MAP',
        name: 'Half Board (Breakfast + Royal Dinner)',
        description: 'Breakfast buffet and chef curated 4-course dinner each evening.',
        pricePerNight: 4950,
        inclusions: ['Buffet Breakfast & Dinner at Aura', 'Welcome Drink on Arrival', 'Station Pick-up Assistance', 'High-speed Wi-Fi'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'deluxe-single',
    code: 'DLX-SGL',
    name: 'Deluxe Single Room',
    category: 'Deluxe',
    tagline: 'Cozy and quiet sanctuary designed for solo travelers & business professionals',
    description: 'A thoughtfully designed haven for the solo adventurer or corporate guest visiting Thanjavur. Features a plush Queen bed, dedicated high-speed workstation, blackout curtains, and designer bathroom.',
    basePrice: 3100,
    discountedPrice: 2790,
    maxAdults: 1,
    maxChildren: 0,
    bedType: '1 Queen Bed',
    roomSize: '260 sq.ft (24 sq.m)',
    view: 'Courtyard View',
    availableCount: 4,
    images: [
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['High-speed Wi-Fi', '40" Smart LED TV', 'Ergonomic Desk & Chair', 'Rain Shower', 'Complimentary Coffee & Tea Station', 'In-room Safe'],
    amenities: ['Free Wi-Fi', 'Bottled Water', 'Premium Toiletries', '24/7 Room Service', 'Daily Housekeeping'],
    ratePlans: [
      {
        id: 'dlx-sgl-ep',
        code: 'EP',
        name: 'Room Only',
        description: 'Single occupancy room rate with standard amenities.',
        pricePerNight: 2790,
        inclusions: ['High-speed Wi-Fi', 'Free Valet Parking', 'Free cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'dlx-sgl-cp',
        code: 'CP',
        name: 'Bed & Breakfast (Continental Plan)',
        description: 'Includes hot gourmet breakfast buffet each morning.',
        pricePerNight: 3200,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura Restaurant', 'High-speed Wi-Fi', 'Fitness Center Access'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'executive-double',
    code: 'EXE-DBL',
    name: 'Executive Double Room',
    category: 'Executive',
    tagline: 'Upgraded spaciousness with premium amenities and panoramic views',
    description: 'Elevate your stay in our Executive Double Room, featuring higher-floor panoramic views of Thanjavur city, a separate lounge corner with plush armchairs, expanded wardrobe space, and espresso machine.',
    basePrice: 4800,
    discountedPrice: 4320,
    maxAdults: 2,
    maxChildren: 1,
    bedType: '1 King Bed',
    roomSize: '400 sq.ft (37 sq.m)',
    view: 'Panoramic City & Green Canopy View',
    availableCount: 5,
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Espresso Coffee Machine', '50" 4K Smart TV with OTT', 'Executive Lounge Seating', 'Walk-in Glass Rain Shower', 'Bathrobes & Plush Slippers', 'Daily Evening Turn-down Service'],
    amenities: ['Free High-Speed Wi-Fi', 'Welcome Fruit Platter', 'Complimentary Bottled Water', '24/7 Concierge & Room Service', 'Pool Access'],
    ratePlans: [
      {
        id: 'exe-dbl-ep',
        code: 'EP',
        name: 'Executive Room Only',
        description: 'Room accommodation with executive floor privileges.',
        pricePerNight: 4320,
        inclusions: ['High-speed Wi-Fi', 'Complimentary Valet Parking', 'Evening Turn-down Service'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      },
      {
        id: 'exe-dbl-cp',
        code: 'CP',
        name: 'Executive Bed & Breakfast',
        description: 'Includes chef-curated buffet breakfast + welcome high tea.',
        pricePerNight: 4950,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura', 'Welcome Drink & Fruit Basket', 'High-Speed Wi-Fi', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'exe-dbl-map',
        code: 'MAP',
        name: 'Executive Gourmet Half Board',
        description: 'Includes gourmet breakfast and dinner buffet at Aura.',
        pricePerNight: 6100,
        inclusions: ['Breakfast & Dinner for 2', 'One-way Railway Station Transfer', 'Executive Lounge Access'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'executive-single',
    code: 'EXE-SGL',
    name: 'Executive Single Room',
    category: 'Executive',
    tagline: 'Premium workspace and supreme comfort for business leaders',
    description: 'Designed specifically for corporate guests and executives. Enjoy quiet acoustic isolation, premium leather workstation, high-speed wired/wireless connection, and bespoke bath amenities.',
    basePrice: 4200,
    discountedPrice: 3780,
    maxAdults: 1,
    maxChildren: 0,
    bedType: '1 King Bed',
    roomSize: '340 sq.ft (31 sq.m)',
    view: 'Skyline View',
    availableCount: 3,
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['High-speed Gigabit Wi-Fi', '50" 4K Smart TV', 'Executive Workstation with International Sockets', 'Nespresso Coffee Pods', 'Luxury Rain Shower'],
    amenities: ['Free Wi-Fi', 'Daily Newspaper & Magazine', 'Premium Toiletries', '24/7 Room Service', 'Laundry Express Discount'],
    ratePlans: [
      {
        id: 'exe-sgl-cp',
        code: 'CP',
        name: 'Executive Breakfast Plan',
        description: 'Single guest rate with buffet breakfast & laundry credit.',
        pricePerNight: 4100,
        isPopular: true,
        inclusions: ['Breakfast Buffet at Aura', 'Complimentary 2-piece Laundry per day', 'Early Check-in Subject to Availability'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      }
    ]
  },
  {
    id: 'luxury-suite',
    code: 'LUX-STE',
    name: 'Natanya Luxury Suite',
    category: 'Suite',
    tagline: 'Expansive 1-bedroom suite with master salon, deep soaking tub & butler service',
    description: 'The pinnacle of luxury in Thanjavur. Features a separate grand living room, dining area for 4, master bedroom with custom 4-poster king bed, Italian marble master bath with deep bathtub, dual vanities, and dedicated butler assistance on request.',
    basePrice: 8500,
    discountedPrice: 7650,
    maxAdults: 3,
    maxChildren: 2,
    bedType: '1 Ultra King Bed + 1 Rollaway Option',
    roomSize: '680 sq.ft (63 sq.m)',
    view: 'Prime Heritage Skyline & Temple Silhouette View',
    availableCount: 2,
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Separate Master Salon & Dining Area', 'Deep Soaking Marble Bathtub & Rain Shower', '2 x 55" 4K Smart TVs with Soundbar', 'Complimentary Railway Station Chauffeur Pick-up', 'Pillow Menu (6 Options)', 'Espresso Bar & Premium Snack Tray'],
    amenities: ['VIP Check-in & Escort', 'Gourmet Fruit & Wine Basket', 'Luxury Bathrobes & Herbal Spa Kits', 'Complimentary High-Speed Wi-Fi', '24/7 Dedicated Butler Service on Call'],
    ratePlans: [
      {
        id: 'lux-ste-cp',
        code: 'CP',
        name: 'Suite Experience with Gourmet Breakfast',
        description: 'Includes champagne breakfast in bed or Aura buffet, plus VIP transfers.',
        pricePerNight: 7650,
        isPopular: true,
        inclusions: ['Breakfast in Suite or Restaurant', 'Complimentary Thanjavur Junction Transfer', 'Late Check-out until 3:00 PM', 'Free Cancellation up to 48h prior'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'lux-ste-map',
        code: 'MAP',
        name: 'Royal Heritage Suite Package (Breakfast + Chef Dinner)',
        description: 'Includes full breakfast, candlelit dinner for 2 at Aura, and guided Big Temple tour.',
        pricePerNight: 9800,
        inclusions: ['Breakfast and 5-Course Dinner for 2', 'Brihadeeswara Temple Guided Tour with Private Guide', 'Roundtrip Station Transfers', 'Complimentary Spa Therapy for 2'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  {
    id: 'family-suite',
    code: 'FAM-STE',
    name: 'Royal Family Interconnected Suite',
    category: 'Family',
    tagline: 'Interconnected 2-bedroom sanctuary ideal for families and heritage groups',
    description: 'Designed for family comfort and harmony during your cultural pilgrimage to Thanjavur. Features two interconnected bedrooms (1 King + 2 Queen beds), two full en-suite bathrooms, generous play and seating area, and special kid-friendly amenities.',
    basePrice: 9200,
    discountedPrice: 8280,
    maxAdults: 4,
    maxChildren: 2,
    bedType: '1 King Bed + 2 Twin Beds',
    roomSize: '750 sq.ft (70 sq.m)',
    view: 'Landscaped Courtyard & Garden View',
    availableCount: 3,
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['Two Interconnected Bedrooms & 2 Bathrooms', 'Spacious Living Lounge with Dining Table', 'Child Safety Features & Kids Warm Milk on Request', '2 x 50" Smart TVs', 'Mini Refrigerator & Snack Pantry'],
    amenities: ['Complimentary High-speed Wi-Fi', 'Family Board Games & Reading Library', 'Free Valet Parking for 2 Vehicles', 'Daily Housekeeping', '24/7 Room Service'],
    ratePlans: [
      {
        id: 'fam-ste-cp',
        code: 'CP',
        name: 'Family Bed & Breakfast Plan',
        description: 'Buffet breakfast for up to 4 guests at Aura Restaurant.',
        pricePerNight: 8280,
        isPopular: true,
        inclusions: ['Buffet Breakfast for 4 Guests', 'Complimentary Kids Meals under 6', 'High-Speed Wi-Fi', 'Free Cancellation up to 48h prior'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'fam-ste-map',
        code: 'MAP',
        name: 'Family Heritage Half Board Feast',
        description: 'Breakfast and dinner buffet for the entire family.',
        pricePerNight: 11200,
        inclusions: ['Breakfast & Dinner for 4 Guests', 'Thanjavur Art & Doll Workshop Visit', 'Station Pick-up'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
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
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'attr-palace',
    name: 'Thanjavur Maratha Royal Palace & Art Gallery',
    distance: '3.2 km (10 mins)',
    description: 'Historic palace complex housing the famous Chola Bronze Gallery, Royal Museum, and Bell Tower.',
    timings: '09:00 AM – 06:00 PM Daily',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'attr-library',
    name: 'Saraswathi Mahal Library',
    distance: '3.3 km (10 mins)',
    description: 'One of the oldest medieval libraries in Asia containing over 60,000 rare palm-leaf manuscripts and ancient maps.',
    timings: '10:00 AM – 05:30 PM (Closed Wed)',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'attr-schwartz',
    name: 'Schwartz Church & Sivaganga Park',
    distance: '2.8 km (8 mins)',
    description: 'Historic 18th-century church built by Serfoji II and serene park surrounding the ancient Sivaganga tank.',
    timings: '09:00 AM – 07:00 PM Daily',
    image: 'https://images.unsplash.com/photo-1548625361-195972851b3a?auto=format&fit=crop&w=800&q=80'
  }
];

