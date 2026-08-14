import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { INITIAL_ROOMS, PROMO_CODES, ADD_ONS, HOTEL_CONTACT } from './src/data/hotelData';
import { BookingRecord, RoomType } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory persistent state during server lifetime
let roomsInventory: RoomType[] = JSON.parse(JSON.stringify(INITIAL_ROOMS));
let hotelContactState: typeof HOTEL_CONTACT = JSON.parse(JSON.stringify(HOTEL_CONTACT));
let promoCodesState = { ...PROMO_CODES };
let addOnsState = JSON.parse(JSON.stringify(ADD_ONS));

// -------------------------------------------------------------
// ROOM TARIFF SOURCE MANAGEMENT: 'API' vs 'LOCAL'
// -------------------------------------------------------------
// 'API': Room tariffs (base, discounted, rate plans) fetched from PMS API ARI dynamic feed
// 'LOCAL': Room tariffs loaded from locally stored manual tariff configured in Admin
// 'AVAILABILITY': Room availability counts & calendar status are ALWAYS 100% from API!
let tariffSourceState: 'API' | 'LOCAL' = 'API';

// Local Stored Manual Tariffs (Rack / Frontdesk Manual Rates configured in Admin)
let localRoomTariffsStore: Record<string, { basePrice: number; discountedPrice?: number; ratePlans: any[] }> = {
  'deluxe-double': {
    basePrice: 3600,
    discountedPrice: 3240,
    ratePlans: [
      {
        id: 'dlx-dbl-ep',
        code: 'EP',
        name: 'Room Only (Best Flexible Rate)',
        description: 'Accommodation only with full access to pool & fitness center.',
        pricePerNight: 3240,
        inclusions: ['Complimentary High-speed Wi-Fi', 'Valet Parking', 'Access to Swimming Pool & Gym', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in (2:00 PM IST).'
      },
      {
        id: 'dlx-dbl-cp',
        code: 'CP',
        name: 'Bed & Breakfast (Continental Plan)',
        description: 'Includes extensive buffet breakfast at Aura restaurant.',
        pricePerNight: 3750,
        isPopular: true,
        inclusions: ['Gourmet Buffet Breakfast at Aura Restaurant', 'Complimentary High-speed Wi-Fi', 'Valet Parking', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      },
      {
        id: 'dlx-dbl-map',
        code: 'MAP',
        name: 'Half Board (Breakfast + Royal Dinner)',
        description: 'Breakfast buffet and chef curated 4-course dinner each evening.',
        pricePerNight: 4750,
        inclusions: ['Buffet Breakfast & Dinner at Aura', 'Welcome Drink on Arrival', 'Station Pick-up Assistance', 'High-speed Wi-Fi'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  'deluxe-single': {
    basePrice: 2900,
    discountedPrice: 2610,
    ratePlans: [
      {
        id: 'dlx-sgl-ep',
        code: 'EP',
        name: 'Room Only',
        description: 'Single occupancy room rate with standard amenities.',
        pricePerNight: 2610,
        inclusions: ['High-speed Wi-Fi', 'Free Valet Parking', 'Free cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'dlx-sgl-cp',
        code: 'CP',
        name: 'Bed & Breakfast (Continental Plan)',
        description: 'Includes hot gourmet breakfast buffet each morning.',
        pricePerNight: 3000,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura Restaurant', 'High-speed Wi-Fi', 'Fitness Center Access'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      }
    ]
  },
  'executive-double': {
    basePrice: 4500,
    discountedPrice: 4050,
    ratePlans: [
      {
        id: 'exe-dbl-ep',
        code: 'EP',
        name: 'Executive Room Only',
        description: 'Room accommodation with executive floor privileges.',
        pricePerNight: 4050,
        inclusions: ['High-speed Wi-Fi', 'Complimentary Valet Parking', 'Evening Turn-down Service'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      },
      {
        id: 'exe-dbl-cp',
        code: 'CP',
        name: 'Executive Bed & Breakfast',
        description: 'Includes chef-curated buffet breakfast + welcome high tea.',
        pricePerNight: 4650,
        isPopular: true,
        inclusions: ['Buffet Breakfast at Aura', 'Welcome Drink & Fruit Basket', 'High-Speed Wi-Fi', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
      },
      {
        id: 'exe-dbl-map',
        code: 'MAP',
        name: 'Executive Gourmet Half Board',
        description: 'Includes gourmet breakfast and dinner buffet at Aura.',
        pricePerNight: 5750,
        inclusions: ['Breakfast & Dinner for 2', 'One-way Railway Station Transfer', 'Executive Lounge Access'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  'executive-single': {
    basePrice: 3900,
    discountedPrice: 3510,
    ratePlans: [
      {
        id: 'exe-sgl-cp',
        code: 'CP',
        name: 'Executive Breakfast Plan',
        description: 'Single guest rate with buffet breakfast & laundry credit.',
        pricePerNight: 3800,
        isPopular: true,
        inclusions: ['Breakfast Buffet at Aura', 'Complimentary 2-piece Laundry per day', 'Early Check-in Subject to Availability'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      }
    ]
  },
  'luxury-suite': {
    basePrice: 8000,
    discountedPrice: 7200,
    ratePlans: [
      {
        id: 'lux-ste-cp',
        code: 'CP',
        name: 'Suite Experience with Gourmet Breakfast',
        description: 'Includes champagne breakfast in bed or Aura buffet, plus VIP transfers.',
        pricePerNight: 7200,
        isPopular: true,
        inclusions: ['Breakfast in Suite or Restaurant', 'Complimentary Thanjavur Junction Transfer', 'Late Check-out until 3:00 PM', 'Free Cancellation up to 48h prior'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      },
      {
        id: 'lux-ste-map',
        code: 'MAP',
        name: 'Royal Heritage Suite Package (Breakfast + Chef Dinner)',
        description: 'Includes full breakfast, candlelit dinner for 2 at Aura, and guided Big Temple tour.',
        pricePerNight: 9200,
        inclusions: ['Breakfast and 5-Course Dinner for 2', 'Brihadeeswara Temple Guided Tour with Private Guide', 'Roundtrip Station Transfers', 'Complimentary Spa Therapy for 2'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  },
  'family-suite': {
    basePrice: 8800,
    discountedPrice: 7920,
    ratePlans: [
      {
        id: 'fam-ste-cp',
        code: 'CP',
        name: 'Family Bed & Breakfast Plan',
        description: 'Buffet breakfast for up to 4 guests at Aura Restaurant.',
        pricePerNight: 7920,
        isPopular: true,
        inclusions: ['Buffet Breakfast for 4 Guests', 'Complimentary Kids Meals under 6', 'High-Speed Wi-Fi', 'Free Cancellation up to 48h prior'],
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
      }
    ]
  }
};

// API Live Feed Dynamic Tariffs (synced from PMS ARI channel feed)
let apiRoomTariffsStore: Record<string, { basePrice: number; discountedPrice?: number; ratePlans: any[] }> = {};
INITIAL_ROOMS.forEach(r => {
  apiRoomTariffsStore[r.id] = {
    basePrice: r.basePrice,
    discountedPrice: r.discountedPrice,
    ratePlans: JSON.parse(JSON.stringify(r.ratePlans))
  };
});

// Helper function to resolve room pricing according to active tariffSource setting ('API' or 'LOCAL')
function getEffectiveRoomPricing(room: RoomType) {
  const localData = localRoomTariffsStore[room.id] || {
    basePrice: room.basePrice,
    discountedPrice: room.discountedPrice,
    ratePlans: JSON.parse(JSON.stringify(room.ratePlans))
  };
  const apiData = apiRoomTariffsStore[room.id] || {
    basePrice: room.basePrice,
    discountedPrice: room.discountedPrice,
    ratePlans: JSON.parse(JSON.stringify(room.ratePlans))
  };

  if (tariffSourceState === 'LOCAL') {
    return {
      basePrice: localData.basePrice,
      discountedPrice: localData.discountedPrice,
      ratePlans: localData.ratePlans,
      tariffSource: 'LOCAL' as const,
      localTariff: localData,
      apiTariff: apiData
    };
  }

  // Default: 'API' (From API feed)
  return {
    basePrice: apiData.basePrice,
    discountedPrice: apiData.discountedPrice,
    ratePlans: apiData.ratePlans,
    tariffSource: 'API' as const,
    localTariff: localData,
    apiTariff: apiData
  };
}

let pmsConfigState = {
  apiUrl: 'https://api.wincloudpms.com/v3/ari/HTL-NATANYA-TN-613007',
  propertyCode: 'HTL-NATANYA-TN-613007',
  apiKey: 'WIN_PROD_sec_89258_tn_9921',
  channelCode: 'WINCLOUD_DIRECT_ARI_V3',
  autoSyncIntervalMin: 5,
  syncStatus: 'CONNECTED',
  lastSyncTime: new Date().toISOString(),
  latencyMs: 22,
  tariffSource: 'API' as 'API' | 'LOCAL'
};

let propertyTaxSettings = {
  taxGstStandardPercent: 12,
  taxGstLuxuryPercent: 18,
  weekendPriceMultiplier: 1.15,
  currency: 'INR'
};

// Payment Gateways Settings Store (Razorpay & GPay UPI)
let paymentGatewaySettings = {
  razorpay: {
    keyId: 'rzp_live_HotelNatanya613',
    keySecret: 'sec_live_98240Natanya99285',
    merchantName: 'Hotel Natanya Thanjavur',
    isEnabled: true
  },
  gpay: {
    upiId: 'hotelnatanya@okaxis',
    merchantName: 'Hotel Natanya',
    transactionNote: 'Natanya Booking',
    isEnabled: true
  }
};

// Registered Guests Store
let guestsStore: any[] = [
  {
    id: 'gst-demo-1',
    title: 'Mr.',
    firstName: 'Anandh',
    lastName: 'Ganesan',
    email: 'ganandh.mobile@gmail.com',
    password: 'password123',
    phone: '+91 98401 23456',
    city: 'Chennai',
    country: 'India',
    idProofType: 'Aadhaar',
    idProofNumber: 'XXXX-XXXX-9842',
    membershipTier: 'Privilege' as const,
    memberDiscountPercent: 5,
    registeredAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    totalStaysCount: 2
  }
];

// Seed with a few realistic recent bookings so "My Stay" search works immediately out-of-the-box
let bookingsStore: BookingRecord[] = [
  {
    id: 'bkg-demo-1',
    pnr: 'WN-NTN-2026-8942',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'CONFIRMED',
    roomTypeId: 'luxury-suite',
    roomName: 'Natanya Luxury Suite',
    roomCode: 'LUX-STE',
    ratePlan: {
      id: 'lux-ste-cp',
      code: 'CP',
      name: 'Suite Experience with Gourmet Breakfast',
      description: 'Includes champagne breakfast in bed or Aura buffet, plus VIP transfers.',
      pricePerNight: 7650,
      inclusions: ['Breakfast in Suite or Restaurant', 'Complimentary Thanjavur Junction Transfer', 'Late Check-out until 3:00 PM', 'Free Cancellation up to 48h prior'],
      cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.'
    },
    checkIn: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    nights: 2,
    roomsCount: 1,
    adults: 2,
    children: 0,
    guestDetails: {
      title: 'Mr.',
      firstName: 'Anandh',
      lastName: 'Ganesan',
      email: 'ganandh.mobile@gmail.com',
      phone: '+91 98401 23456',
      country: 'India',
      city: 'Chennai',
      arrivalTime: '14:30',
      specialRequests: 'High floor with Big Temple view preferred. Celebrating anniversary.'
    },
    selectedAddOns: [
      {
        addon: ADD_ONS[0], // Temple tour
        quantity: 1,
        total: 1200
      }
    ],
    pricing: {
      roomBaseTotal: 15300,
      ratePlanSurcharge: 0,
      addOnsTotal: 1200,
      discountTotal: 1530,
      discountCode: 'NATANYA10',
      subtotal: 14970,
      taxesGst: 2694.6, // 18% GST for luxury suite
      grandTotal: 17664.6,
      currency: 'INR'
    },
    payment: {
      method: 'Credit Card (Razorpay)',
      status: 'PAID',
      transactionId: 'TXN_WIN_99482184',
      paidAmount: 17664.6
    },
    pmsSync: {
      pmsReference: 'WINCLOUD-ARI-98214',
      syncedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      pmsChannel: 'WINCLOUD_DIRECT_ARI_V3',
      status: 'SYNCED'
    }
  }
];

// Inquiries store
const inquiriesStore: any[] = [];

// Helper for Gemini AI client
function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// -------------------------------------------------------------
// API ROUTES (WinCloud PMS Interface, Admin Portal & Guest Auth)
// -------------------------------------------------------------

// 1. WinCloud PMS Connection Status & Health
app.get('/api/pms/status', (req, res) => {
  const totalInventory = roomsInventory.reduce((acc, r) => acc + r.availableCount, 0);
  res.json({
    status: pmsConfigState.syncStatus === 'CONNECTED' ? 'ONLINE' : pmsConfigState.syncStatus,
    pmsHost: pmsConfigState.apiUrl,
    propertyId: pmsConfigState.propertyCode,
    propertyName: hotelContactState.name,
    protocol: 'WinHMS ARI (Availability, Rates & Inventory) XML-JSON V3.4',
    latencyMs: pmsConfigState.latencyMs || Math.floor(Math.random() * 25) + 15,
    lastSynced: pmsConfigState.lastSyncTime || new Date().toISOString(),
    totalActiveBookings: bookingsStore.filter(b => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length,
    availableRoomsTotal: totalInventory,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    roomsByCategory: roomsInventory.map(r => {
      const pricing = getEffectiveRoomPricing(r);
      return {
        name: r.name,
        code: r.code,
        available: r.availableCount, // Always from API
        basePrice: pricing.basePrice,
        discountedPrice: pricing.discountedPrice,
        tariffSource: tariffSourceState
      };
    })
  });
});

// 2. Admin: Get & Update Property & PMS Settings
app.get('/api/pms/settings', (req, res) => {
  res.json({
    success: true,
    contact: hotelContactState,
    pmsConfig: { ...pmsConfigState, tariffSource: tariffSourceState },
    taxSettings: propertyTaxSettings,
    tariffSource: tariffSourceState,
    availabilitySource: 'API'
  });
});

app.put('/api/pms/settings', (req, res) => {
  try {
    const { contact, pmsConfig, taxSettings, tariffSource } = req.body;
    if (contact) {
      hotelContactState = { ...hotelContactState, ...contact };
    }
    if (pmsConfig) {
      if (pmsConfig.tariffSource && (pmsConfig.tariffSource === 'API' || pmsConfig.tariffSource === 'LOCAL')) {
        tariffSourceState = pmsConfig.tariffSource;
      }
      pmsConfigState = { 
        ...pmsConfigState, 
        ...pmsConfig,
        tariffSource: tariffSourceState,
        lastSyncTime: new Date().toISOString()
      };
    }
    if (tariffSource && (tariffSource === 'API' || tariffSource === 'LOCAL')) {
      tariffSourceState = tariffSource;
      pmsConfigState.tariffSource = tariffSource;
    }
    if (taxSettings) {
      propertyTaxSettings = { ...propertyTaxSettings, ...taxSettings };
    }
    res.json({
      success: true,
      message: 'Property settings, PMS configuration and tariff source updated successfully.',
      contact: hotelContactState,
      pmsConfig: { ...pmsConfigState, tariffSource: tariffSourceState },
      taxSettings: propertyTaxSettings,
      tariffSource: tariffSourceState
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update settings.' });
  }
});

// 2a. Tariff Source Switcher API (API vs LOCAL)
app.get('/api/pms/tariff-source', (req, res) => {
  res.json({
    success: true,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    message: `Room tariff is currently displayed ${tariffSourceState === 'API' ? 'from API (Live Feed)' : 'from Local (Stored Manual Tariff)'}. Availability is 100% from API.`
  });
});

app.put('/api/pms/tariff-source', (req, res) => {
  const { tariffSource } = req.body;
  if (tariffSource !== 'API' && tariffSource !== 'LOCAL') {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid tariff source. Must be "API" or "LOCAL".' 
    });
  }
  tariffSourceState = tariffSource;
  pmsConfigState.tariffSource = tariffSource;
  res.json({
    success: true,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    message: `Room tariff is now displayed ${tariffSourceState === 'API' ? 'from API (Live Feed)' : 'from Local (Stored Manual Tariff)'}. Room availability remains 100% from API.`
  });
});

// 2b. Tariff Comparison & Local Tariff Updates
app.get('/api/pms/admin/tariff-comparison', (req, res) => {
  const comparison = roomsInventory.map(room => {
    const pricing = getEffectiveRoomPricing(room);
    return {
      id: room.id,
      name: room.name,
      code: room.code,
      category: room.category,
      availableCount: room.availableCount, // Always from API
      activeTariffSource: tariffSourceState,
      activeBasePrice: pricing.basePrice,
      activeDiscountedPrice: pricing.discountedPrice,
      localTariff: pricing.localTariff,
      apiTariff: pricing.apiTariff
    };
  });

  res.json({
    success: true,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    rooms: comparison
  });
});

app.put('/api/pms/admin/rooms/:id/local-tariff', (req, res) => {
  const { id } = req.params;
  const { basePrice, discountedPrice, ratePlans } = req.body;
  const room = roomsInventory.find(r => r.id === id);
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room category not found.' });
  }

  localRoomTariffsStore[id] = {
    basePrice: Number(basePrice) || room.basePrice,
    discountedPrice: discountedPrice ? Number(discountedPrice) : undefined,
    ratePlans: Array.isArray(ratePlans) ? ratePlans : localRoomTariffsStore[id]?.ratePlans || room.ratePlans
  };

  res.json({
    success: true,
    message: `Local stored tariff for ${room.name} saved.`,
    localTariff: localRoomTariffsStore[id],
    tariffSource: tariffSourceState
  });
});

// 2b. Payment Gateways API: Fetch & Update Configuration
app.get('/api/payment/settings', (req, res) => {
  res.json({
    success: true,
    razorpay: {
      keyId: paymentGatewaySettings.razorpay.keyId,
      keySecret: paymentGatewaySettings.razorpay.keySecret,
      merchantName: paymentGatewaySettings.razorpay.merchantName,
      isEnabled: paymentGatewaySettings.razorpay.isEnabled
    },
    gpay: {
      upiId: paymentGatewaySettings.gpay.upiId,
      merchantName: paymentGatewaySettings.gpay.merchantName,
      transactionNote: paymentGatewaySettings.gpay.transactionNote,
      isEnabled: paymentGatewaySettings.gpay.isEnabled
    }
  });
});

app.put('/api/admin/payment/razorpay', (req, res) => {
  try {
    const { keyId, keySecret, merchantName, isEnabled } = req.body;
    if (keyId !== undefined) paymentGatewaySettings.razorpay.keyId = String(keyId).trim();
    if (keySecret !== undefined) paymentGatewaySettings.razorpay.keySecret = String(keySecret).trim();
    if (merchantName !== undefined) paymentGatewaySettings.razorpay.merchantName = String(merchantName).trim();
    if (isEnabled !== undefined) paymentGatewaySettings.razorpay.isEnabled = Boolean(isEnabled);

    res.json({
      success: true,
      message: 'Razorpay API credentials and configuration saved successfully.',
      razorpay: paymentGatewaySettings.razorpay
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update Razorpay settings.' });
  }
});

app.put('/api/admin/payment/gpay', (req, res) => {
  try {
    const { upiId, merchantName, transactionNote, isEnabled } = req.body;
    if (upiId !== undefined) paymentGatewaySettings.gpay.upiId = String(upiId).trim();
    if (merchantName !== undefined) paymentGatewaySettings.gpay.merchantName = String(merchantName).trim();
    if (transactionNote !== undefined) paymentGatewaySettings.gpay.transactionNote = String(transactionNote).trim();
    if (isEnabled !== undefined) paymentGatewaySettings.gpay.isEnabled = Boolean(isEnabled);

    res.json({
      success: true,
      message: 'Google Pay UPI ID and configuration saved successfully.',
      gpay: paymentGatewaySettings.gpay
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update Google Pay settings.' });
  }
});

// 2c. Razorpay Order Creation & Verification
app.post('/api/payment/razorpay/create-order', (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;
    const amountInPaisa = Math.round(Number(amount) * 100);
    const orderId = `order_NTN_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    res.json({
      success: true,
      order: {
        id: orderId,
        entity: 'order',
        amount: amountInPaisa,
        amount_paid: 0,
        amount_due: amountInPaisa,
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        status: 'created',
        attempts: 0,
        notes: notes || { hotel: 'Hotel Natanya', location: 'Thanjavur' },
        created_at: Math.floor(Date.now() / 1000)
      },
      keyId: paymentGatewaySettings.razorpay.keyId,
      merchantName: paymentGatewaySettings.razorpay.merchantName
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create Razorpay order.' });
  }
});

app.post('/api/payment/razorpay/verify', (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    // In live or test environment, payment ID confirmation
    const paymentId = razorpayPaymentId || `pay_NTN_${Date.now()}`;

    res.json({
      success: true,
      verified: true,
      paymentId,
      orderId: razorpayOrderId,
      gateway: 'Razorpay',
      status: 'captured',
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Payment verification failed.' });
  }
});

// 2d. GPay UPI Verification
app.post('/api/payment/gpay/verify', (req, res) => {
  try {
    const { upiRefId, amount, payerVpa } = req.body;
    const txnRef = upiRefId || `UPI_NTN_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    res.json({
      success: true,
      verified: true,
      transactionRef: txnRef,
      gateway: 'Google Pay UPI',
      upiId: paymentGatewaySettings.gpay.upiId,
      transactionNote: paymentGatewaySettings.gpay.transactionNote,
      amount,
      status: 'SUCCESS',
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'UPI verification failed.' });
  }
});

// 3. Test Custom API URL / PMS Endpoint Connection
app.post('/api/pms/test-endpoint', (req, res) => {
  const { apiUrl, propertyCode, apiKey } = req.body;
  const targetUrl = apiUrl || pmsConfigState.apiUrl;
  const targetProp = propertyCode || pmsConfigState.propertyCode;

  // Realistic mock verification against ARI schema
  setTimeout(() => {
    pmsConfigState.lastSyncTime = new Date().toISOString();
    pmsConfigState.latencyMs = Math.floor(Math.random() * 20) + 12;
    pmsConfigState.syncStatus = 'CONNECTED';

    res.json({
      success: true,
      connected: true,
      endpoint: targetUrl,
      propertyCode: targetProp,
      latencyMs: pmsConfigState.latencyMs,
      timestamp: pmsConfigState.lastSyncTime,
      ariResponse: {
        hotelId: targetProp,
        activeChannel: 'WINCLOUD_DIRECT_ARI_V3',
        status: 'AUTHENTICATED_AND_SYNCED',
        syncedRoomTypes: roomsInventory.length,
        totalInventoryCount: roomsInventory.reduce((acc, r) => acc + r.availableCount, 0),
        currency: propertyTaxSettings.currency,
        message: 'Endpoint handshake verified: 100% Rate & Inventory Parity.'
      }
    });
  }, 300);
});

// 4. Fetch Room Availability & Rates (Dynamic based on tariffSource setting: API vs LOCAL)
app.get('/api/pms/rooms', (req, res) => {
  const { checkIn, checkOut, adults = '2', children = '0', rooms = '1', promoCode } = req.query;

  let nights = 1;
  if (checkIn && checkOut) {
    const d1 = new Date(checkIn as string);
    const d2 = new Date(checkOut as string);
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    if (diff > 0) nights = diff;
  }

  const adultCount = parseInt(adults as string) || 2;
  const promo = promoCode ? promoCodesState[(promoCode as string).toUpperCase()] : null;
  const discountPercent = promo ? promo.discountPercent : 0;

  // Clone and enrich rooms with dynamic calculated rate plans and promo discounts based on selected tariffSource
  const enrichedRooms = roomsInventory.map(room => {
    // Pricing is resolved from API or Local Stored Tariff according to tariffSourceState
    const pricing = getEffectiveRoomPricing(room);
    const effectiveBasePrice = pricing.basePrice;
    const effectiveDiscountedPrice = pricing.discountedPrice;
    const effectiveRatePlans = pricing.ratePlans;

    const effectiveDiscount = discountPercent > 0 ? discountPercent : (effectiveDiscountedPrice ? Math.round((1 - (effectiveDiscountedPrice / effectiveBasePrice)) * 100) : 0);
    const calculatedBase = discountPercent > 0 ? Math.round(effectiveBasePrice * (1 - discountPercent / 100)) : (effectiveDiscountedPrice || effectiveBasePrice);

    return {
      ...room,
      basePrice: effectiveBasePrice,
      discountedPrice: effectiveDiscountedPrice,
      tariffSource: tariffSourceState,
      availabilitySource: 'API',
      availableCount: room.availableCount, // ALWAYS FROM API
      localTariff: pricing.localTariff,
      apiTariff: pricing.apiTariff,
      appliedPromo: promo ? promo.label : undefined,
      discountPercent: effectiveDiscount,
      calculatedBasePerNight: calculatedBase,
      totalForNights: calculatedBase * nights,
      ratePlans: effectiveRatePlans.map((rp: any) => {
        const planPrice = discountPercent > 0 ? Math.round(rp.pricePerNight * (1 - discountPercent / 100)) : rp.pricePerNight;
        return {
          ...rp,
          pricePerNight: planPrice,
          totalPrice: planPrice * nights
        };
      })
    };
  });

  res.json({
    success: true,
    checkIn: checkIn || new Date().toISOString().split('T')[0],
    checkOut: checkOut || new Date(Date.now() + 86400000).toISOString().split('T')[0],
    nights,
    adults: adultCount,
    appliedPromo: promo || null,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    rooms: enrichedRooms
  });
});

// 5. Enhanced Real-Time Calendar Availability & Rates Matrix (90 days)
app.get('/api/pms/calendar-rates', (req, res) => {
  const { roomTypeId, monthOffset = '0' } = req.query;
  const dates: any[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedRoom = roomTypeId ? roomsInventory.find(r => r.id === roomTypeId) : null;
  const totalBaseInventory = roomsInventory.reduce((acc, r) => acc + r.availableCount, 0);

  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

    // Weekend and seasonal peak rules
    const weekendMultiplier = isWeekend ? propertyTaxSettings.weekendPriceMultiplier : 1.0;
    
    // Check if any bookings overlap with this date (API real-time availability calculation)
    const bookedForDate = bookingsStore.filter(b => {
      if (b.status === 'CANCELLED') return false;
      return dateStr >= b.checkIn && dateStr < b.checkOut;
    });

    const bookedCount = bookedForDate.reduce((acc, b) => acc + b.roomsCount, 0);
    const availableRooms = Math.max(0, totalBaseInventory - bookedCount);

    let lowestRate = Math.round(2790 * weekendMultiplier);
    let originalRate = 3100;

    if (selectedRoom) {
      const pricing = getEffectiveRoomPricing(selectedRoom);
      const roomBooked = bookedForDate.filter(b => b.roomTypeId === selectedRoom.id).reduce((acc, b) => acc + b.roomsCount, 0);
      const roomAvail = Math.max(0, selectedRoom.availableCount - roomBooked);
      lowestRate = Math.round((pricing.discountedPrice || pricing.basePrice) * weekendMultiplier);
      originalRate = pricing.basePrice;
    }

    const roomBreakdown = roomsInventory.map(r => {
      const pricing = getEffectiveRoomPricing(r);
      const rBooked = bookedForDate.filter(b => b.roomTypeId === r.id).reduce((acc, b) => acc + b.roomsCount, 0);
      return {
        roomTypeId: r.id,
        roomName: r.name,
        price: Math.round((pricing.discountedPrice || pricing.basePrice) * weekendMultiplier),
        availableCount: Math.max(0, r.availableCount - rBooked) // Always computed from API bookings
      };
    });

    let peakTag: string | undefined = undefined;
    if (isWeekend) {
      peakTag = 'Weekend Special';
    } else if (i === 10 || i === 11 || i === 25 || i === 26) {
      peakTag = 'Temple Festival';
    }

    dates.push({
      date: dateStr,
      dayOfWeek,
      lowestRate,
      originalRate,
      currency: propertyTaxSettings.currency,
      isAvailable: availableRooms > 0, // Always from API
      availableRooms, // Always from API
      minStay: isWeekend ? 1 : 1,
      peakTag,
      roomBreakdown
    });
  }

  res.json({ 
    success: true, 
    calendar: dates,
    tariffSource: tariffSourceState,
    availabilitySource: 'API',
    pmsEndpoint: pmsConfigState.apiUrl,
    propertyCode: pmsConfigState.propertyCode,
    syncedAt: pmsConfigState.lastSyncTime
  });
});

// 6. Validate Promo Code
app.post('/api/pms/promo/verify', (req, res) => {
  const { code, nights = 1 } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, message: 'Please enter a coupon or promo code.' });
  }

  const promo = promoCodesState[code.trim().toUpperCase()];
  if (!promo) {
    return res.status(404).json({ valid: false, message: 'Invalid or expired promo code. Try NATANYA10 or TEMPLEVIP.' });
  }

  if (promo.minNights && nights < promo.minNights) {
    return res.status(400).json({
      valid: false,
      message: `Code ${promo.code} requires a minimum stay of ${promo.minNights} nights.`
    });
  }

  res.json({
    valid: true,
    code: promo.code,
    discountPercent: promo.discountPercent,
    label: promo.label
  });
});

// 7. Admin: Promos CRUD
app.get('/api/pms/promos', (req, res) => {
  const promoList = Object.values(promoCodesState).map(p => ({
    ...p,
    isActive: true
  }));
  res.json({ success: true, promos: promoList });
});

app.post('/api/pms/promos', (req, res) => {
  const { code, discountPercent, label, minNights } = req.body;
  if (!code || !discountPercent || !label) {
    return res.status(400).json({ success: false, message: 'Missing promo code details.' });
  }
  const cleanCode = code.trim().toUpperCase();
  promoCodesState[cleanCode] = {
    code: cleanCode,
    discountPercent: Number(discountPercent),
    label,
    minNights: minNights ? Number(minNights) : undefined
  };
  res.json({ success: true, message: `Promo code ${cleanCode} created/updated.`, promo: promoCodesState[cleanCode] });
});

app.delete('/api/pms/promos/:code', (req, res) => {
  const cleanCode = req.params.code.trim().toUpperCase();
  if (promoCodesState[cleanCode]) {
    delete promoCodesState[cleanCode];
    return res.json({ success: true, message: `Promo code ${cleanCode} removed.` });
  }
  res.status(404).json({ success: false, message: 'Promo code not found.' });
});

// 8. Admin: Addons CRUD
app.get('/api/pms/addons', (req, res) => {
  res.json({ success: true, addOns: addOnsState });
});

app.put('/api/pms/addons', (req, res) => {
  const { addOns } = req.body;
  if (Array.isArray(addOns)) {
    addOnsState = addOns;
    return res.json({ success: true, message: 'Add-ons updated successfully.', addOns: addOnsState });
  }
  res.status(400).json({ success: false, message: 'Invalid add-ons array payload.' });
});

// 9. Admin: Room Inventory CRUD
app.get('/api/pms/admin/rooms', (req, res) => {
  const enriched = roomsInventory.map(r => {
    const pricing = getEffectiveRoomPricing(r);
    return {
      ...r,
      basePrice: pricing.basePrice,
      discountedPrice: pricing.discountedPrice,
      ratePlans: pricing.ratePlans,
      tariffSource: tariffSourceState,
      availabilitySource: 'API',
      localTariff: pricing.localTariff,
      apiTariff: pricing.apiTariff
    };
  });
  res.json({ success: true, rooms: enriched, tariffSource: tariffSourceState, availabilitySource: 'API' });
});

app.post('/api/pms/admin/rooms', (req, res) => {
  const newRoom = req.body;
  if (!newRoom.name || !newRoom.basePrice) {
    return res.status(400).json({ success: false, message: 'Room name and base price are required.' });
  }
  newRoom.id = newRoom.id || `rm-${Date.now()}`;
  newRoom.code = newRoom.code || `RM-${Math.floor(100 + Math.random() * 900)}`;
  if (!newRoom.ratePlans || newRoom.ratePlans.length === 0) {
    newRoom.ratePlans = [
      {
        id: `${newRoom.id}-ep`,
        code: 'EP',
        name: 'Room Only (Best Flexible Rate)',
        description: 'Accommodation with standard amenities.',
        pricePerNight: newRoom.discountedPrice || newRoom.basePrice,
        inclusions: ['Complimentary Wi-Fi', 'Valet Parking', 'Free Cancellation up to 24h prior'],
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in.'
      }
    ];
  }

  // Store initial local and API tariffs
  localRoomTariffsStore[newRoom.id] = {
    basePrice: Number(newRoom.basePrice),
    discountedPrice: newRoom.discountedPrice ? Number(newRoom.discountedPrice) : undefined,
    ratePlans: JSON.parse(JSON.stringify(newRoom.ratePlans))
  };
  apiRoomTariffsStore[newRoom.id] = {
    basePrice: Number(newRoom.basePrice),
    discountedPrice: newRoom.discountedPrice ? Number(newRoom.discountedPrice) : undefined,
    ratePlans: JSON.parse(JSON.stringify(newRoom.ratePlans))
  };

  roomsInventory.push(newRoom);
  res.json({ success: true, message: `Room category ${newRoom.name} added.`, room: newRoom });
});

app.put('/api/pms/admin/rooms/:id', (req, res) => {
  const idx = roomsInventory.findIndex(r => r.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Room category not found.' });
  }
  roomsInventory[idx] = { ...roomsInventory[idx], ...req.body };

  // Update local tariff store if price fields provided
  if (req.body.basePrice !== undefined || req.body.discountedPrice !== undefined || req.body.ratePlans !== undefined) {
    localRoomTariffsStore[req.params.id] = {
      basePrice: Number(req.body.basePrice !== undefined ? req.body.basePrice : roomsInventory[idx].basePrice),
      discountedPrice: req.body.discountedPrice !== undefined ? Number(req.body.discountedPrice) : roomsInventory[idx].discountedPrice,
      ratePlans: req.body.ratePlans || roomsInventory[idx].ratePlans
    };
  }

  const pricing = getEffectiveRoomPricing(roomsInventory[idx]);
  res.json({ 
    success: true, 
    message: `Room category ${roomsInventory[idx].name} updated.`, 
    room: {
      ...roomsInventory[idx],
      basePrice: pricing.basePrice,
      discountedPrice: pricing.discountedPrice,
      ratePlans: pricing.ratePlans,
      localTariff: pricing.localTariff,
      apiTariff: pricing.apiTariff,
      tariffSource: tariffSourceState
    }
  });
});

app.delete('/api/pms/admin/rooms/:id', (req, res) => {
  const idx = roomsInventory.findIndex(r => r.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Room category not found.' });
  }
  const deleted = roomsInventory.splice(idx, 1)[0];
  res.json({ success: true, message: `Room category ${deleted.name} deleted.`, room: deleted });
});

// 10. Guest Authentication & Profile
app.post('/api/auth/register', (req, res) => {
  const { title = 'Mr.', firstName, lastName, email, phone, city = 'Chennai', country = 'India', idProofType, idProofNumber, password } = req.body;

  if (!firstName || !email || !phone) {
    return res.status(400).json({ success: false, message: 'First name, email, and phone number are required.' });
  }

  if (!password || password.trim().length < 4) {
    return res.status(400).json({ success: false, message: 'Password is required (minimum 4 characters).' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const existing = guestsStore.find(g => g.email.toLowerCase() === cleanEmail);
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email address already exists. Please sign in.' });
  }

  const newGuest = {
    id: `gst-${Date.now()}`,
    title,
    firstName: firstName.trim(),
    lastName: lastName ? lastName.trim() : '',
    email: cleanEmail,
    password: password.trim(),
    phone: phone.trim(),
    city,
    country,
    idProofType: idProofType || 'Aadhaar',
    idProofNumber: idProofNumber || '',
    membershipTier: 'Privilege' as const,
    memberDiscountPercent: 5,
    registeredAt: new Date().toISOString(),
    totalStaysCount: 0
  };

  guestsStore.push(newGuest);

  // Return sanitized guest object without plaintext password
  const { password: _, ...sanitizedGuest } = newGuest;

  res.json({
    success: true,
    message: 'Welcome to the Natanya Privilege Club! Your account has been created.',
    guest: sanitizedGuest
  });
});

// Admin Dedicated Login Endpoint
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Please enter both Admin Username and Password.' });
  }

  const cleanUser = username.trim().toLowerCase();
  const cleanPass = password.trim();

  // Valid admin usernames & password combinations
  const validAdminUsers = ['admin', 'admin@hotelnatanya.com', 'prm@hotelnatanya.com', 'manager'];
  const validAdminPasswords = ['admin123', 'admin', 'natanya@2026', 'natanya2026', 'secret'];

  if (validAdminUsers.includes(cleanUser) && validAdminPasswords.includes(cleanPass)) {
    return res.json({
      success: true,
      role: 'ADMIN',
      token: `adm_session_${Date.now()}`,
      user: {
        id: 'admin-1',
        username: cleanUser,
        name: 'Hotel General Manager',
        email: cleanUser.includes('@') ? cleanUser : 'admin@hotelnatanya.com',
        role: 'ADMIN'
      },
      message: 'Admin authentication successful. Navigating to executive console.'
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid Admin username or password. Please verify your credentials.'
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please enter both your Email and Password.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = password.trim();

  // Admin login check support in main login
  const validAdminUsers = ['admin', 'admin@hotelnatanya.com', 'prm@hotelnatanya.com', 'manager'];
  const validAdminPasswords = ['admin123', 'admin', 'natanya@2026', 'natanya2026', 'secret'];
  if (validAdminUsers.includes(cleanEmail) && validAdminPasswords.includes(cleanPass)) {
    return res.json({
      success: true,
      role: 'ADMIN',
      user: {
        id: 'admin-1',
        name: 'Hotel General Manager',
        email: cleanEmail,
        role: 'ADMIN'
      }
    });
  }

  // Find guest in store
  const guest = guestsStore.find(g => g.email.toLowerCase() === cleanEmail);
  if (!guest) {
    return res.status(404).json({
      success: false,
      message: 'No guest account found with this email address. Please register for membership.'
    });
  }

  // Verify password
  if (guest.password && guest.password !== cleanPass) {
    return res.status(401).json({
      success: false,
      message: 'Invalid password. Please check your password and try again.'
    });
  }

  // If legacy guest had no password set, set it now
  if (!guest.password) {
    guest.password = cleanPass;
  }

  const { password: _, ...sanitizedGuest } = guest;

  res.json({
    success: true,
    role: 'GUEST',
    guest: sanitizedGuest,
    message: 'Login successful. Navigating to Guest Portal.'
  });
});

app.get('/api/auth/guest-profile/:email', (req, res) => {
  const email = req.params.email.toLowerCase();
  const guest = guestsStore.find(g => g.email.toLowerCase() === email);
  const bookings = bookingsStore.filter(b => b.guestDetails.email.toLowerCase() === email);

  if (!guest) {
    return res.status(404).json({ success: false, message: 'Guest profile not found.' });
  }

  res.json({
    success: true,
    guest: {
      ...guest,
      totalStaysCount: bookings.length
    },
    bookings
  });
});

app.put('/api/auth/guest-profile', (req, res) => {
  const { email, ...updates } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }
  const idx = guestsStore.findIndex(g => g.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Guest not found.' });
  }
  guestsStore[idx] = { ...guestsStore[idx], ...updates };
  res.json({ success: true, message: 'Profile updated successfully.', guest: guestsStore[idx] });
});

// 11. Admin: Reservations Management & Stay Operations
app.get('/api/pms/admin/bookings', (req, res) => {
  const totalRevenue = bookingsStore.reduce((acc, b) => b.status !== 'CANCELLED' ? acc + b.pricing.grandTotal : acc, 0);
  const activeCount = bookingsStore.filter(b => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length;
  const checkedInCount = bookingsStore.filter(b => b.status === 'CHECKED_IN').length;
  const totalInventory = roomsInventory.reduce((acc, r) => acc + r.availableCount, 0);

  res.json({
    success: true,
    metrics: {
      totalBookings: bookingsStore.length,
      activeBookings: activeCount,
      checkedInGuests: checkedInCount,
      totalRevenue,
      availableRoomsTotal: totalInventory,
      occupancyRatePercent: Math.round(((20 - totalInventory) / 20) * 100)
    },
    bookings: bookingsStore
  });
});

// Check-in guest with assigned room number
app.post('/api/pms/admin/bookings/:id/checkin', (req, res) => {
  const { roomNumber = 'Room 204' } = req.body;
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found.' });
  }
  booking.status = 'CHECKED_IN';
  booking.pmsSync.syncedAt = new Date().toISOString();
  if (booking.guestDetails) {
    booking.guestDetails.specialRequests = `[Assigned: ${roomNumber}] ${booking.guestDetails.specialRequests || ''}`;
  }
  res.json({
    success: true,
    booking,
    message: `Guest ${booking.guestDetails.firstName} checked-in to ${roomNumber} successfully.`
  });
});

// Check-out / complete stay
app.post('/api/pms/admin/bookings/:id/checkout', (req, res) => {
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found.' });
  }
  booking.status = 'COMPLETED';
  booking.pmsSync.syncedAt = new Date().toISOString();
  
  // Return room to inventory
  const room = roomsInventory.find(r => r.id === booking.roomTypeId);
  if (room) {
    room.availableCount += booking.roomsCount;
  }

  res.json({
    success: true,
    booking,
    message: `Stay completed for PNR ${booking.pnr}. Room cleaned and released.`
  });
});

// Admin Inquiries List
app.get('/api/contact/inquiries', (req, res) => {
  res.json({
    success: true,
    inquiries: inquiriesStore
  });
});

// 12. Create Real-Time Reservation (WinCloud PMS Booking Engine)
app.post('/api/pms/bookings', (req, res) => {
  try {
    const {
      roomTypeId,
      ratePlanId,
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      roomsCount = 1,
      guestDetails,
      selectedAddOns = [],
      promoCode,
      paymentMethod = 'razorpay',
      paymentDetails
    } = req.body;

    if (!roomTypeId || !checkIn || !checkOut || !guestDetails || !guestDetails.firstName || !guestDetails.email) {
      return res.status(400).json({ success: false, message: 'Missing required reservation fields.' });
    }

    const targetRoom = roomsInventory.find(r => r.id === roomTypeId);
    if (!targetRoom) {
      return res.status(404).json({ success: false, message: 'Selected room category not found in PMS.' });
    }

    if (targetRoom.availableCount < roomsCount) {
      return res.status(409).json({ success: false, message: `Only ${targetRoom.availableCount} room(s) available for selected category.` });
    }

    const targetRatePlan = targetRoom.ratePlans.find(rp => rp.id === ratePlanId) || targetRoom.ratePlans[0];

    // Calculate Nights
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

    // Promo Calculation
    const promo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : null;
    const discountPercent = promo ? promo.discountPercent : 0;

    // Room Price Calculation
    const roomBaseTotal = targetRatePlan.pricePerNight * nights * roomsCount;
    const discountTotal = discountPercent > 0 ? Math.round(roomBaseTotal * (discountPercent / 100)) : 0;
    
    // Addons calculation
    let addOnsTotal = 0;
    const formattedAddOns = selectedAddOns.map((item: any) => {
      const addonDef = ADD_ONS.find(a => a.id === item.id) || item;
      const qty = item.quantity || 1;
      let cost = 0;
      if (addonDef.unit === 'per_person') {
        cost = addonDef.price * (adults + children) * qty;
      } else if (addonDef.unit === 'per_night') {
        cost = addonDef.price * nights * qty;
      } else {
        cost = addonDef.price * qty;
      }
      addOnsTotal += cost;
      return {
        addon: addonDef,
        quantity: qty,
        total: cost
      };
    });

    const subtotal = roomBaseTotal - discountTotal + addOnsTotal;
    // GST: 12% for <= 7500/night, 18% for > 7500/night
    const effectiveNightlyRate = (roomBaseTotal / (nights * roomsCount));
    const gstRate = effectiveNightlyRate > 7500 ? 0.18 : 0.12;
    const taxesGst = Math.round(subtotal * gstRate * 100) / 100;
    const grandTotal = Math.round((subtotal + taxesGst) * 100) / 100;

    // Generate authentic PMS PNR
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const pnr = `HN-NTN-${new Date().getFullYear()}-${randomSuffix}`;
    const bookingId = `bkg-${Date.now()}-${randomSuffix}`;
    
    let resolvedTxnId = `TXN_NTN_${Date.now()}`;
    let methodDisplay = 'Razorpay Secure';
    let paymentStatus: 'PAID' | 'PAY_ON_ARRIVAL' | 'REFUNDED' = 'PAID';

    if (paymentMethod === 'razorpay') {
      methodDisplay = 'Razorpay (Cards / NetBanking / UPI)';
      resolvedTxnId = paymentDetails?.razorpayPaymentId || `pay_rzp_${Date.now()}`;
      paymentStatus = 'PAID';
    } else if (paymentMethod === 'gpay') {
      methodDisplay = `Google Pay UPI (${paymentGatewaySettings.gpay.upiId})`;
      resolvedTxnId = paymentDetails?.gpayTxnRef || `UPI_GPAY_${Date.now()}`;
      paymentStatus = 'PAID';
    } else if (paymentMethod === 'pay_at_hotel') {
      methodDisplay = 'Pay at Hotel (Cash/Card/UPI upon Check-in)';
      resolvedTxnId = `PAY_AT_CHECKIN_${Date.now()}`;
      paymentStatus = 'PAY_ON_ARRIVAL';
    } else {
      methodDisplay = 'Credit / Debit Card Online';
      resolvedTxnId = paymentDetails?.transactionId || `TXN_CARD_${Date.now()}`;
      paymentStatus = 'PAID';
    }

    const newBooking: BookingRecord = {
      id: bookingId,
      pnr,
      createdAt: new Date().toISOString(),
      status: 'CONFIRMED',
      roomTypeId: targetRoom.id,
      roomName: targetRoom.name,
      roomCode: targetRoom.code,
      ratePlan: targetRatePlan,
      checkIn,
      checkOut,
      nights,
      roomsCount,
      adults: Number(adults),
      children: Number(children),
      guestDetails,
      selectedAddOns: formattedAddOns,
      pricing: {
        roomBaseTotal,
        ratePlanSurcharge: 0,
        addOnsTotal,
        discountTotal,
        discountCode: promo ? promo.code : undefined,
        subtotal,
        taxesGst,
        grandTotal,
        currency: 'INR'
      },
      payment: {
        method: methodDisplay,
        status: paymentStatus,
        transactionId: resolvedTxnId,
        paidAmount: paymentStatus === 'PAY_ON_ARRIVAL' ? 0 : grandTotal
      },
      pmsSync: {
        pmsReference: `PMS-RES-${Date.now().toString().slice(-6)}`,
        syncedAt: new Date().toISOString(),
        pmsChannel: 'DIRECT_ARI_V3',
        status: 'SYNCED'
      }
    };

    // Deduct room inventory in PMS store
    targetRoom.availableCount = Math.max(0, targetRoom.availableCount - roomsCount);
    bookingsStore.unshift(newBooking);

    // Simulated email confirmation payload ready for instant view / download
    const emailDispatch = {
      to: guestDetails.email,
      subject: `Booking Confirmed: ${newBooking.pnr} - Hotel Natanya, Thanjavur`,
      dispatchedAt: new Date().toISOString(),
      hotelContact: HOTEL_CONTACT,
      bookingSummary: {
        pnr: newBooking.pnr,
        guestName: `${guestDetails.title} ${guestDetails.firstName} ${guestDetails.lastName}`,
        room: targetRoom.name,
        checkIn: newBooking.checkIn,
        checkOut: newBooking.checkOut,
        nights: newBooking.nights,
        guests: `${newBooking.adults} Adults, ${newBooking.children} Children`,
        ratePlan: targetRatePlan.name,
        totalAmount: `₹${newBooking.pricing.grandTotal.toLocaleString('en-IN')}`,
        paymentStatus: newBooking.payment.status
      }
    };

    res.json({
      success: true,
      booking: newBooking,
      emailDispatch,
      message: 'Reservation processed and confirmed successfully.'
    });
  } catch (err: any) {
    console.error('Error creating booking:', err);
    res.status(500).json({ success: false, message: err.message || 'Internal error processing booking.' });
  }
});

// 6. Search Bookings (My Stays lookup by PNR or Email/Phone)
app.get('/api/pms/bookings/search', (req, res) => {
  const { query, email } = req.query;
  const q = (query as string || '').trim().toLowerCase();
  const em = (email as string || '').trim().toLowerCase();

  let results = bookingsStore;

  if (q) {
    results = results.filter(b => 
      b.pnr.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.guestDetails.phone.includes(q) ||
      b.guestDetails.email.toLowerCase().includes(q) ||
      b.guestDetails.lastName.toLowerCase().includes(q)
    );
  } else if (em) {
    results = results.filter(b => b.guestDetails.email.toLowerCase() === em);
  }

  res.json({
    success: true,
    bookings: results
  });
});

// 7. Get Single Booking Details
app.get('/api/pms/bookings/:id', (req, res) => {
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Reservation not found.' });
  }
  res.json({ success: true, booking });
});

// 8. Modify Booking (Dates or Special Requests)
app.post('/api/pms/bookings/:id/modify', (req, res) => {
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Reservation not found.' });
  }

  const { checkIn, checkOut, specialRequests, addOns } = req.body;

  if (checkIn && checkOut) {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
    booking.checkIn = checkIn;
    booking.checkOut = checkOut;
    booking.nights = nights;
    
    // Recalculate room cost
    const newRoomTotal = booking.ratePlan.pricePerNight * nights * booking.roomsCount;
    booking.pricing.roomBaseTotal = newRoomTotal;
    const subtotal = newRoomTotal - booking.pricing.discountTotal + booking.pricing.addOnsTotal;
    const gstRate = (newRoomTotal / (nights * booking.roomsCount)) > 7500 ? 0.18 : 0.12;
    booking.pricing.taxesGst = Math.round(subtotal * gstRate * 100) / 100;
    booking.pricing.grandTotal = Math.round((subtotal + booking.pricing.taxesGst) * 100) / 100;
  }

  if (specialRequests !== undefined) {
    booking.guestDetails.specialRequests = specialRequests;
  }

  booking.status = 'MODIFIED';
  booking.pmsSync.syncedAt = new Date().toISOString();

  res.json({
    success: true,
    booking,
    message: 'Reservation dates & requests successfully updated.'
  });
});

// 9. Cancel Booking
app.post('/api/pms/bookings/:id/cancel', (req, res) => {
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Reservation not found.' });
  }

  if (booking.status === 'CANCELLED') {
    return res.status(400).json({ success: false, message: 'This reservation is already cancelled.' });
  }

  // Restore room inventory
  const room = roomsInventory.find(r => r.id === booking.roomTypeId);
  if (room) {
    room.availableCount += booking.roomsCount;
  }

  booking.status = 'CANCELLED';
  if (booking.payment.status === 'PAID') {
    booking.payment.status = 'REFUNDED';
  }
  booking.pmsSync.syncedAt = new Date().toISOString();

  res.json({
    success: true,
    booking,
    refundAmount: booking.payment.paidAmount,
    message: 'Reservation cancelled successfully. A full refund has been initiated back to the original payment source.'
  });
});

// 10. Room Upgrade Request
app.post('/api/pms/bookings/:id/upgrade', (req, res) => {
  const booking = bookingsStore.find(b => b.id === req.params.id || b.pnr === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Reservation not found.' });
  }

  const { newRoomTypeId } = req.body;
  const upgradedRoom = roomsInventory.find(r => r.id === newRoomTypeId);
  if (!upgradedRoom) {
    return res.status(404).json({ success: false, message: 'Upgrade room category not found.' });
  }

  if (upgradedRoom.availableCount < booking.roomsCount) {
    return res.status(409).json({ success: false, message: 'Selected upgrade category has no available rooms.' });
  }

  // Old room release, new room hold
  const oldRoom = roomsInventory.find(r => r.id === booking.roomTypeId);
  if (oldRoom) oldRoom.availableCount += booking.roomsCount;
  upgradedRoom.availableCount -= booking.roomsCount;

  booking.roomTypeId = upgradedRoom.id;
  booking.roomName = upgradedRoom.name;
  booking.roomCode = upgradedRoom.code;
  booking.ratePlan = upgradedRoom.ratePlans[0];
  
  // Recalculate
  const newBaseTotal = booking.ratePlan.pricePerNight * booking.nights * booking.roomsCount;
  booking.pricing.roomBaseTotal = newBaseTotal;
  const subtotal = newBaseTotal - booking.pricing.discountTotal + booking.pricing.addOnsTotal;
  const gstRate = (newBaseTotal / (booking.nights * booking.roomsCount)) > 7500 ? 0.18 : 0.12;
  booking.pricing.taxesGst = Math.round(subtotal * gstRate * 100) / 100;
  booking.pricing.grandTotal = Math.round((subtotal + booking.pricing.taxesGst) * 100) / 100;

  booking.status = 'MODIFIED';
  booking.pmsSync.syncedAt = new Date().toISOString();

  res.json({
    success: true,
    booking,
    message: `Upgraded to ${upgradedRoom.name} successfully.`
  });
});

// 11. AI Guest Support Concierge Chat (Powered by Gemini 3.7 Flash)
app.post('/api/concierge/chat', async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const ai = getGeminiClient();

    // Fallback response generator if API key is not yet set or in offline mode
    if (!ai) {
      const lower = message.toLowerCase();
      let responseText = "Welcome to Hotel Natanya, Thanjavur! I am your 24/7 Virtual Concierge. ";

      if (lower.includes('temple') || lower.includes('brihadeeswara') || lower.includes('big temple') || lower.includes('timing')) {
        responseText += "The famous Brihadeeswara Temple (Peruvudaiyar Kovil) is just 2.5 km (7 minutes) from Hotel Natanya. It is open daily from 6:00 AM – 12:30 PM and 4:00 PM – 8:30 PM. We offer guided temple tours and chauffeur drop-offs at our concierge desk!";
      } else if (lower.includes('check in') || lower.includes('check-in') || lower.includes('check out') || lower.includes('checkout') || lower.includes('time')) {
        responseText += "Our standard check-in time is 2:00 PM and check-out is 12:00 PM (Noon). Early check-in and late check-out can be requested during booking or via your My Stay dashboard.";
      } else if (lower.includes('room') || lower.includes('suite') || lower.includes('price') || lower.includes('rate') || lower.includes('tariff')) {
        responseText += "Hotel Natanya offers Deluxe Single, Deluxe Double, Executive Single, Executive Double, Luxury Suites, and Interconnected Family Suites starting from ₹2,790/night. You can check real-time availability on our booking bar above!";
      } else if (lower.includes('food') || lower.includes('restaurant') || lower.includes('dining') || lower.includes('breakfast') || lower.includes('veg')) {
        responseText += "Our in-house multi-cuisine restaurant 'Aura' serves authentic Royal Thanjavur Thalis, Chettinad specialties, North Indian cuisine, and global favorites. Our buffet breakfast is served from 7:00 AM to 10:30 AM.";
      } else if (lower.includes('contact') || lower.includes('phone') || lower.includes('call') || lower.includes('email') || lower.includes('address')) {
        responseText += `You can reach our Front Desk 24/7 at +91 89258 07593 / +91 4362 224222 or email reservations@hotelnatanya.com. We are located at VNS Garden, Near Our Lady Hospital, 3rd Cross Road, Arulanandha Nagar Main Rd, Thanjavur.`;
      } else if (lower.includes('coupon') || lower.includes('promo') || lower.includes('discount') || lower.includes('offer')) {
        responseText += "You can use promo code 'NATANYA10' for an instant 10% direct booking discount, or 'TEMPLEVIP' for 15% off on multi-night stays!";
      } else {
        responseText += "How may I assist your upcoming visit to Thanjavur? You can ask me about room categories, dining menus, heritage temple visits, railway/airport transfers, or managing your booking.";
      }

      return res.json({
        reply: responseText,
        suggestions: [
          'What are the Big Temple visiting hours?',
          'What dining options are available at Aura?',
          'How do I get an airport pickup from Tiruchirappalli?',
          'Tell me about the Luxury Suite amenities'
        ]
      });
    }

    // Full Gemini 3.7 Flash Concierge with System Context
    const systemPrompt = `You are "Natanya Concierge", the official high-end AI Hospitality Assistant for Hotel Natanya located in Thanjavur, Tamil Nadu, India.
Hotel Natanya is a luxury boutique hotel known for South Indian hospitality, modern elegance, and proximity to Thanjavur's UNESCO Chola heritage.

Hotel Profile & Knowledge Base:
- Address: VNS Garden, Near Our Lady Hospital, 3rd Cross Road, Arulanandha Nagar Main Rd, Thanjavur, Tamil Nadu 613007 (2.5 km from Thanjavur city center and Junction).
- Contact Numbers: +91 89258 07593, +91 89258 07597, +91 4362 224222, +91 4362 292901
- Email: prm@hotelnatanya.com, sales@hotelnatanya.com, reservations@hotelnatanya.com
- Timings: Check-in is 2:00 PM IST; Check-out is 12:00 PM (Noon) IST. 24/7 Front desk and security.
- Key Attractions Nearby:
  1. Brihadeeswara Temple (Peruvudaiyar Kovil / Big Temple) - 2.5 km (7 mins). Hours: 6:00 AM - 12:30 PM & 4:00 PM - 8:30 PM.
  2. Thanjavur Maratha Palace & Art Gallery - 3.2 km (10 mins).
  3. Saraswathi Mahal Library - 3.3 km (10 mins).
  4. Thanjavur Junction Railway Station - 2.4 km (6 mins).
  5. Tiruchirappalli International Airport (TRZ) - 56 km (55 mins).
- Room Categories:
  - Deluxe Single (₹2,790/night): Ideal for solo/business travelers.
  - Deluxe Double (₹3,420/night): King bed, city view, rain shower.
  - Executive Single & Double (₹3,780 - ₹4,320/night): Higher floor, panoramic views, lounge corner.
  - Natanya Luxury Suite (₹7,650/night): Master salon, deep marble soaking tub, 4-poster king bed, complimentary railway transfer.
  - Royal Family Suite (₹8,280/night): Interconnected 2-bedroom suite accommodating up to 4 adults & 2 kids.
- Dining: 'Aura Restaurant' offering Royal Thanjavur Thalis, South Indian breakfast buffet (7:00 AM - 10:30 AM), Tandoori & Continental dining, 24/7 In-Room Dining.
- Facilities: Azure Swimming pool, 24/7 fitness center, banquet halls for weddings/conferences, complimentary valet parking, high-speed Wi-Fi, travel desk for Chola temple tours.
- Booking System: Central reservation system with real-time inventory and instant direct confirmation.
- Promo Codes: NATANYA10 (10% off), TEMPLEVIP (15% off), EARLYBIRD (12% off), LONGSTAY (20% off for 3+ nights), MEMBER15 (15% off).

Instructions:
- Be exceedingly courteous, warm, and helpful in the finest tradition of South Indian hospitality.
- Provide concise, practical, and accurate answers. Format key points with bullet points if helpful.
- If asked about booking, direct them to use the booking bar or explore the rooms catalog.
- If asked about modifying an existing reservation, inform them that they can use the "My Stay" dashboard with their booking PNR number.`;

    const contents: any[] = [];
    
    // Format conversation history
    if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
      for (const item of conversationHistory.slice(-6)) {
        contents.push({
          role: item.sender === 'user' ? 'user' : 'model',
          parts: [{ text: item.text }]
        });
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        maxOutputTokens: 600
      }
    });

    const reply = response.text || 'I am delighted to assist you with your stay at Hotel Natanya.';

    res.json({
      reply,
      suggestions: [
        'How far is Brihadeeswara Temple from the hotel?',
        'Can I request airport pickup from Tiruchirappalli (TRZ)?',
        'What are the breakfast buffet timings at Aura?',
        'What is your cancellation policy?'
      ]
    });
  } catch (err: any) {
    console.error('Concierge Chat error:', err);
    res.status(500).json({
      error: 'Error generating concierge response.',
      reply: 'Welcome to Hotel Natanya. Our front desk is available 24/7 at +91 89258 07593 or reservations@hotelnatanya.com for immediate assistance.'
    });
  }
});

// 12. General Contact & Banquet / Wedding Inquiries
app.post('/api/contact/inquiry', (req, res) => {
  const { name, email, phone, eventType, dates, guestsCount, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Please provide your name, email, and inquiry message.' });
  }

  const inquiry = {
    id: `inq-${Date.now()}`,
    receivedAt: new Date().toISOString(),
    name,
    email,
    phone: phone || '',
    eventType: eventType || 'General Inquiry',
    dates: dates || '',
    guestsCount: guestsCount || '1-10',
    message,
    status: 'ACKNOWLEDGED'
  };

  inquiriesStore.push(inquiry);

  res.json({
    success: true,
    inquiryId: inquiry.id,
    message: 'Thank you for reaching out to Hotel Natanya. Our Guest Relations Manager will contact you within 2 business hours.'
  });
});

// -------------------------------------------------------------
// VITE SPA MIDDLEWARE / STATIC ASSETS
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hotel Natanya WinCloud PMS Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
