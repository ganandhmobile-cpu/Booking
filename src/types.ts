export interface RoomType {
  id: string;
  code: string;
  name: string;
  category: 'Executive' | 'Premium' | 'Premium Suite' | 'Royal Suite' | 'Suite' | 'Deluxe' | 'Family' | string;
  tagline: string;
  description: string;
  basePrice: number; // in INR
  discountedPrice?: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy?: number; // Total capacity (adults + children)
  bedType: string;
  roomSize: string; // e.g. "320 sq.ft / 30 sq.m"
  view: string;
  availableCount: number;
  images: string[];
  features: string[];
  amenities: string[];
  ratePlans: RatePlan[];
}

export interface RatePlan {
  id: string;
  code: string; // e.g. 'EP', 'CP', 'MAP'
  name: string;
  description: string;
  pricePerNight: number;
  inclusions: string[];
  cancellationPolicy: string;
  isPopular?: boolean;
}

export interface SearchParams {
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  children: number;
  rooms: number;
  promoCode?: string;
  categoryFilter?: string;
  selectedRoomTypeId?: string;
}

export interface AddOnOption {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: 'per_stay' | 'per_person' | 'per_night';
  icon: string;
}

export interface GuestDetails {
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  arrivalTime?: string;
  specialRequests?: string;
  isBusinessBooking?: boolean;
  gstin?: string;
  companyName?: string;
}

export interface GuestUser {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  idProofType?: string; // 'Aadhaar' | 'Passport' | 'Driving License' | 'Voter ID'
  idProofNumber?: string;
  membershipTier: 'Silver' | 'Gold' | 'Privilege' | 'VIP';
  memberDiscountPercent: number;
  registeredAt: string;
  totalStaysCount: number;
}

export interface PmsApiConfig {
  apiUrl: string;
  propertyCode: string;
  apiKey: string;
  channelCode: string;
  requestorId?: string; // e.g. 'admin'
  messagePassword?: string; // e.g. 'admin'
  idContext?: string; // e.g. 'WINCLOUD'
  autoSyncIntervalMin: number;
  syncStatus: 'CONNECTED' | 'SYNCING' | 'DISCONNECTED';
  lastSyncTime: string;
  latencyMs: number;
}

export interface CalendarRateDay {
  date: string;
  dayOfWeek: number;
  lowestRate: number;
  originalRate?: number;
  isAvailable: boolean;
  availableRooms: number;
  minStay: number;
  peakTag?: string;
  roomBreakdown?: {
    roomTypeId: string;
    roomName: string;
    price: number;
    availableCount: number;
  }[];
}

export interface PromoCodeItem {
  code: string;
  discountPercent: number;
  label: string;
  minNights?: number;
  isActive: boolean;
}

export interface AdminPropertySettings {
  contact: HotelContact;
  pmsConfig: PmsApiConfig;
  taxGstStandardPercent: number;
  taxGstLuxuryPercent: number;
  weekendPriceMultiplier: number;
  currency: string;
}

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  merchantName: string;
  isEnabled: boolean;
}

export interface GPayConfig {
  upiId: string;
  merchantName: string;
  transactionNote: string;
  isEnabled: boolean;
}

export interface PaymentGatewaySettings {
  razorpay: RazorpayConfig;
  gpay: GPayConfig;
}

export interface PaymentDetails {
  method: 'razorpay' | 'gpay' | 'card' | 'upi' | 'pay_at_hotel';
  cardNumber?: string;
  cardHolder?: string;
  expiry?: string;
  upiId?: string;
  bankName?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  gpayTxnRef?: string;
}

export interface BookingRecord {
  id: string;
  pnr: string; // Booking Reference PNR Code
  createdAt: string;
  status: 'CONFIRMED' | 'MODIFIED' | 'CANCELLED' | 'CHECKED_IN' | 'COMPLETED';
  roomTypeId: string;
  roomName: string;
  roomCode: string;
  ratePlan: RatePlan;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  adults: number;
  children: number;
  guestDetails: GuestDetails;
  selectedAddOns: {
    addon: AddOnOption;
    quantity: number;
    total: number;
  }[];
  pricing: {
    roomBaseTotal: number;
    ratePlanSurcharge: number;
    addOnsTotal: number;
    discountTotal: number;
    discountCode?: string;
    subtotal: number;
    taxesGst: number; // 12% or 18% based on rate
    grandTotal: number;
    currency: string;
  };
  payment: {
    method: string;
    status: 'PAID' | 'PAY_ON_ARRIVAL' | 'REFUNDED';
    transactionId: string;
    paidAmount: number;
  };
  pmsSync: {
    pmsReference: string;
    syncedAt: string;
    pmsChannel: string;
    status: 'SYNCED' | 'PENDING';
  };
  otaXmlDetails?: {
    reservationXml?: string;
    modifyXml?: string;
    cancelXml?: string;
    pmsEchoToken?: string;
    pmsResId?: string;
    channelResId?: string;
  };
}

export interface WinCloudOtaLog {
  id: string;
  timestamp: string;
  messageType: 'OTA_HotelInvCountNotifRQ' | 'OTA_HotelRateAmountNotifRQ' | 'OTA_HotelResNotifRQ' | 'OTA_HotelResModifyNotifRQ' | 'OTA_CancelRQ';
  direction: 'INBOUND' | 'OUTBOUND';
  status: 'SUCCESS' | 'ERROR';
  echoToken: string;
  hotelCode: string;
  summary: string;
  xmlPayload: string;
  responseXml?: string;
  pmsReservationId?: string;
  channelReservationId?: string;
}

export interface HotelContact {
  name: string;
  tagline: string;
  address: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phones: string[];
  whatsapp: string;
  emails: {
    primary: string;
    sales: string;
    reservations: string;
  };
  frontDeskHours: string;
  checkInTime: string;
  checkOutTime: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'concierge';
  text: string;
  timestamp: string;
  suggestions?: string[];
  quickActions?: string[];
  suggestedAction?: {
    type: 'SELECT_ROOM' | 'SET_DATES' | 'CONTACT';
    payload?: any;
    label: string;
  };
}
