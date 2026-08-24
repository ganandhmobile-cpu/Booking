import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Settings, 
  BedDouble, 
  Tag, 
  Server, 
  FileText, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  DollarSign, 
  Clock, 
  Phone, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  Zap, 
  ChevronRight,
  TrendingUp,
  Sliders,
  Check,
  X,
  Lock,
  ArrowUpRight,
  UserCheck,
  Search,
  Printer,
  LogOut,
  CreditCard,
  QrCode,
  Key,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Smartphone
} from 'lucide-react';
import QRCode from 'qrcode';
import { RoomType, BookingRecord, PromoCodeItem, AdminPropertySettings, PmsApiConfig, RazorpayConfig, GPayConfig } from '../types';
import { formatCurrency, CurrencyCode } from '../utils/currency';

interface AdminPortalProps {
  rooms: RoomType[];
  onUpdateRooms: (rooms: RoomType[]) => void;
  currency: CurrencyCode;
  onOpenEmailViewer: (emailData: any) => void;
  onLogout?: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  rooms,
  onUpdateRooms,
  currency,
  onOpenEmailViewer,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'property' | 'rooms' | 'api' | 'promos' | 'bookings' | 'inquiries' | 'razorpay' | 'gpay'>('dashboard');
  const [loading, setLoading] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Property Details State
  const [hotelContact, setHotelContact] = useState({
    name: 'Hotel Natanya',
    tagline: 'Luxury Heritage & Modern Comfort in Thanjavur',
    address: 'VNS Garden, Near Our Lady Hospital, 3rd Cross Road, Arulanandha Nagar Main Rd',
    city: 'Thanjavur',
    state: 'Tamil Nadu',
    pincode: '613007',
    country: 'India',
    phone: '+91 89258 07593',
    phoneSecondary: '+91 89258 07597',
    landline: '+91 4362 224222',
    emailReservations: 'reservations@hotelnatanya.com',
    emailPrm: 'prm@hotelnatanya.com',
    emailSales: 'sales@hotelnatanya.com',
    checkInTime: '14:00 (2:00 PM)',
    checkOutTime: '12:00 (12:00 PM Noon)',
    gstin: '33AAACH1234F1Z8',
    landmark: '2.5 km from Brihadeeswara Temple (Big Temple) & Junction'
  });

  // PMS API Config State
  const [pmsConfig, setPmsConfig] = useState<PmsApiConfig>({
    apiUrl: 'https://api.wincloudpms.com/v3/ari/Nat1234',
    propertyCode: 'Nat1234',
    apiKey: 'wc_live_ari_nat1234_prod_99x82',
    channelCode: 'WINCLOUD_DIRECT_ARI_V3',
    requestorId: 'admin',
    messagePassword: 'admin',
    idContext: 'WINCLOUD',
    autoSyncIntervalMin: 5,
    syncStatus: 'CONNECTED',
    lastSyncTime: new Date().toISOString(),
    latencyMs: 18
  });

  // Active provision tester tab state
  const [selectedProvisionTab, setSelectedProvisionTab] = useState<'avail' | 'rates' | 'booking' | 'modify' | 'cancel' | 'logs'>('avail');
  const [otaLogs, setOtaLogs] = useState<any[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [isSimulatingOta, setIsSimulatingOta] = useState(false);
  const [simOtaResult, setSimOtaResult] = useState<any>(null);

  const fetchOtaLogs = async () => {
    try {
      setIsLoadingLogs(true);
      const res = await fetch('/api/pms/ota/logs');
      const data = await res.json();
      if (data.success) {
        setOtaLogs(data.logs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleSimulateOtaPush = async (type: 'inventory' | 'rates') => {
    try {
      setIsSimulatingOta(true);
      setSimOtaResult(null);
      const res = await fetch('/api/pms/ota/simulate-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      const data = await res.json();
      setSimOtaResult(data);
      await fetchOtaLogs();
      const roomRes = await fetch('/api/pms/rooms');
      const roomData = await roomRes.json();
      if (roomData.success && roomData.rooms) {
        onUpdateRooms(roomData.rooms);
      }
    } catch (e: any) {
      alert('Simulated push failed: ' + e.message);
    } finally {
      setIsSimulatingOta(false);
    }
  };

  // Tax & Pricing Rules
  const [taxSettings, setTaxSettings] = useState({
    taxGstStandardPercent: 12,
    taxGstLuxuryPercent: 18,
    weekendPriceMultiplier: 1.15,
    currency: 'INR'
  });

  // Razorpay Gateway Config State
  const [razorpayConfig, setRazorpayConfig] = useState<RazorpayConfig>({
    keyId: 'rzp_live_HotelNatanya613',
    keySecret: 'sec_live_98240Natanya99285',
    merchantName: 'Hotel Natanya Thanjavur',
    isEnabled: true
  });
  const [showRazorpaySecret, setShowRazorpaySecret] = useState(false);
  const [isTestingRazorpay, setIsTestingRazorpay] = useState(false);
  const [razorpayTestStatus, setRazorpayTestStatus] = useState<string | null>(null);

  // Google Pay (UPI) Config State
  const [gpayConfig, setGpayConfig] = useState<GPayConfig>({
    upiId: 'hotelnatanya@okaxis',
    merchantName: 'Hotel Natanya',
    transactionNote: 'Natanya Booking',
    isEnabled: true
  });
  const [gpayAdminQrDataUrl, setGpayAdminQrDataUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Promos State
  const [promos, setPromos] = useState<PromoCodeItem[]>([]);
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoDiscount, setNewPromoDiscount] = useState<number>(10);
  const [newPromoLabel, setNewPromoLabel] = useState('');
  const [newPromoMinNights, setNewPromoMinNights] = useState<number>(1);

  // Bookings State
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingMetrics, setBookingMetrics] = useState<any>({
    totalBookings: 0,
    activeBookings: 0,
    checkedInGuests: 0,
    totalRevenue: 0,
    availableRoomsTotal: 0,
    occupancyRatePercent: 0
  });
  const [bookingSearchQuery, setBookingSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');

  // Inquiries State
  const [inquiries, setInquiries] = useState<any[]>([]);

  // Room Edit Modal State
  const [editingRoom, setEditingRoom] = useState<RoomType | null>(null);
  const [isAddingRoom, setIsAddingRoom] = useState<boolean>(false);

  // API Handshake Test State
  const [apiTestResponse, setApiTestResponse] = useState<any | null>(null);
  const [isTestingApi, setIsTestingApi] = useState<boolean>(false);

  // Generate Admin GPay QR preview whenever UPI parameters change
  useEffect(() => {
    const upiString = `upi://pay?pa=${encodeURIComponent(gpayConfig.upiId || 'hotelnatanya@okaxis')}&pn=${encodeURIComponent(gpayConfig.merchantName || 'Hotel Natanya')}&am=4500.00&cu=INR&tn=${encodeURIComponent(gpayConfig.transactionNote || 'Natanya Booking')}`;
    QRCode.toDataURL(upiString, {
      width: 240,
      margin: 2,
      color: {
        dark: '#2D2D22',
        light: '#FFFFFF'
      }
    }).then(url => {
      setGpayAdminQrDataUrl(url);
    }).catch(err => {
      console.error('Failed to generate admin QR preview:', err);
    });
  }, [gpayConfig.upiId, gpayConfig.merchantName, gpayConfig.transactionNote]);

  // Fetch initial Admin data
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch settings
      const settingsRes = await fetch('/api/pms/settings');
      const settingsData = await settingsRes.json();
      if (settingsData.success) {
        if (settingsData.contact) setHotelContact(settingsData.contact);
        if (settingsData.pmsConfig) setPmsConfig(settingsData.pmsConfig);
        if (settingsData.taxSettings) setTaxSettings(settingsData.taxSettings);
      }

      // Fetch payment gateway settings
      const paymentRes = await fetch('/api/payment/settings');
      const paymentData = await paymentRes.json();
      if (paymentData.success) {
        if (paymentData.razorpay) setRazorpayConfig(paymentData.razorpay);
        if (paymentData.gpay) setGpayConfig(paymentData.gpay);
      }

      // Fetch promos
      const promosRes = await fetch('/api/pms/promos');
      const promosData = await promosRes.json();
      if (promosData.success) setPromos(promosData.promos || []);

      // Fetch bookings & metrics
      const bookingsRes = await fetch('/api/pms/admin/bookings');
      const bookingsData = await bookingsRes.json();
      if (bookingsData.success) {
        setBookings(bookingsData.bookings || []);
        if (bookingsData.metrics) setBookingMetrics(bookingsData.metrics);
      }

      // Fetch inquiries
      const inqRes = await fetch('/api/contact/inquiries');
      const inqData = await inqRes.json();
      if (inqData.success) setInquiries(inqData.inquiries || []);

    } catch (err) {
      console.error('Failed to load admin settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Save Razorpay API Settings
  const handleSaveRazorpaySettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/payment/razorpay', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(razorpayConfig)
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg('Razorpay Key ID and Secret Key saved successfully! Live guest checkout updated.');
        setTimeout(() => setSaveSuccessMsg(null), 3500);
      }
    } catch (err: any) {
      console.error('Failed to save Razorpay settings:', err);
    } finally {
      setLoading(false);
    }
  };

  // Test Razorpay Connection
  const handleTestRazorpay = async () => {
    try {
      setIsTestingRazorpay(true);
      setRazorpayTestStatus(null);
      const res = await fetch('/api/payment/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: 100,
          currency: 'INR',
          receipt: 'test_rcpt_' + Date.now()
        })
      });
      const data = await res.json();
      if (data.success) {
        setRazorpayTestStatus(`Handshake successful! Key ID '${razorpayConfig.keyId}' is active and ready to process payments.`);
      } else {
        setRazorpayTestStatus('Handshake failed. Please verify your Razorpay Key ID and Secret.');
      }
    } catch (err: any) {
      setRazorpayTestStatus('Network error while testing Razorpay endpoint.');
    } finally {
      setIsTestingRazorpay(false);
    }
  };

  // Save Google Pay (UPI) Settings
  const handleSaveGPaySettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/payment/gpay', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gpayConfig)
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg(`Google Pay UPI ID '${gpayConfig.upiId}' saved successfully! Automatic QR code generation updated.`);
        setTimeout(() => setSaveSuccessMsg(null), 3500);
      }
    } catch (err: any) {
      console.error('Failed to save Google Pay settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Save Property & PMS Settings
  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pms/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: hotelContact,
          pmsConfig,
          taxSettings
        })
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg('Property details, taxes, and PMS configurations updated successfully!');
        setTimeout(() => setSaveSuccessMsg(null), 3000);
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setLoading(false);
    }
  };

  // Test API URL / PMS Endpoint Connection
  const handleTestApiEndpoint = async () => {
    try {
      setIsTestingApi(true);
      setApiTestResponse(null);
      const res = await fetch('/api/pms/test-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiUrl: pmsConfig.apiUrl,
          propertyCode: pmsConfig.propertyCode,
          apiKey: pmsConfig.apiKey
        })
      });
      const data = await res.json();
      setApiTestResponse(data);
      if (data.success) {
        setPmsConfig(prev => ({
          ...prev,
          syncStatus: 'CONNECTED',
          lastSyncTime: data.timestamp,
          latencyMs: data.latencyMs
        }));
      }
    } catch (err) {
      console.error('API Test failed:', err);
    } finally {
      setIsTestingApi(false);
    }
  };

  // Promo Handlers
  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode || !newPromoDiscount || !newPromoLabel) return;
    try {
      const res = await fetch('/api/pms/promos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newPromoCode,
          discountPercent: newPromoDiscount,
          label: newPromoLabel,
          minNights: newPromoMinNights
        })
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg(`Promo code ${newPromoCode.toUpperCase()} activated.`);
        setNewPromoCode('');
        setNewPromoLabel('');
        fetchAdminData();
        setTimeout(() => setSaveSuccessMsg(null), 2500);
      }
    } catch (err) {
      console.error('Add promo error:', err);
    }
  };

  const handleDeletePromo = async (code: string) => {
    try {
      const res = await fetch(`/api/pms/promos/${code}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg(`Promo code ${code} removed.`);
        fetchAdminData();
        setTimeout(() => setSaveSuccessMsg(null), 2000);
      }
    } catch (err) {
      console.error('Delete promo error:', err);
    }
  };

  // Check-in guest with room number
  const handleCheckInGuest = async (bookingId: string) => {
    const roomNumber = window.prompt('Enter assigned room number for check-in:', 'Room 204');
    if (!roomNumber) return;

    try {
      const res = await fetch(`/api/pms/admin/bookings/${bookingId}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomNumber })
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg(data.message);
        fetchAdminData();
        setTimeout(() => setSaveSuccessMsg(null), 3000);
      }
    } catch (err) {
      console.error('Check-in failed:', err);
    }
  };

  // Check-out / complete stay
  const handleCheckOutGuest = async (bookingId: string) => {
    if (window.confirm('Check out guest and mark stay completed?')) {
      try {
        const res = await fetch(`/api/pms/admin/bookings/${bookingId}/checkout`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          setSaveSuccessMsg(data.message);
          fetchAdminData();
          setTimeout(() => setSaveSuccessMsg(null), 3000);
        }
      } catch (err) {
        console.error('Check-out failed:', err);
      }
    }
  };

  // Cancel Booking
  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm('Cancel reservation and initiate automatic refund?')) {
      try {
        const res = await fetch(`/api/pms/bookings/${bookingId}/cancel`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          setSaveSuccessMsg(data.message);
          fetchAdminData();
          setTimeout(() => setSaveSuccessMsg(null), 3000);
        }
      } catch (err) {
        console.error('Cancel booking failed:', err);
      }
    }
  };

  // Room Save / Update
  const handleSaveRoom = async (roomData: RoomType) => {
    try {
      if (isAddingRoom) {
        const res = await fetch('/api/pms/admin/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(roomData)
        });
        const data = await res.json();
        if (data.success) {
          setSaveSuccessMsg(`Room category ${roomData.name} created.`);
          setIsAddingRoom(false);
          setEditingRoom(null);
          // Refresh rooms in parent
          const roomsRes = await fetch('/api/pms/admin/rooms');
          const rd = await roomsRes.json();
          if (rd.success) onUpdateRooms(rd.rooms);
          setTimeout(() => setSaveSuccessMsg(null), 3000);
        }
      } else {
        const res = await fetch(`/api/pms/admin/rooms/${roomData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(roomData)
        });
        const data = await res.json();
        if (data.success) {
          setSaveSuccessMsg(`Room category ${roomData.name} updated.`);
          setEditingRoom(null);
          const roomsRes = await fetch('/api/pms/admin/rooms');
          const rd = await roomsRes.json();
          if (rd.success) onUpdateRooms(rd.rooms);
          setTimeout(() => setSaveSuccessMsg(null), 3000);
        }
      }
    } catch (err) {
      console.error('Save room failed:', err);
    }
  };

  // Filtered Bookings list
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.pnr.toLowerCase().includes(bookingSearchQuery.toLowerCase()) ||
      b.guestDetails.firstName.toLowerCase().includes(bookingSearchQuery.toLowerCase()) ||
      b.guestDetails.lastName.toLowerCase().includes(bookingSearchQuery.toLowerCase()) ||
      b.guestDetails.email.toLowerCase().includes(bookingSearchQuery.toLowerCase()) ||
      b.roomName.toLowerCase().includes(bookingSearchQuery.toLowerCase());
    
    if (bookingStatusFilter === 'ALL') return matchesSearch;
    return matchesSearch && b.status === bookingStatusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Top Banner & Title Bar */}
      <div className="bg-white rounded-2xl border border-[#E5E2D9] shadow-sm overflow-hidden mb-8">
        <div className="bg-[#2D2D2A] text-[#FAF9F6] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#5A5A40] border border-white/20 flex items-center justify-center text-white shadow-inner">
              <Building2 className="w-8 h-8 text-[#D4A373]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[#D4A373] text-[#2D2D2A] text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1 font-sans">
                  <ShieldCheck className="w-3 h-3" /> Property Management Administration
                </span>
                <span className="text-xs text-[#A5A59E] font-mono">
                  {pmsConfig.propertyCode}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Hotel Natanya Executive Console
              </h1>
              <p className="text-xs text-[#A5A59E] mt-0.5 font-sans">
                Full-scope settings, room tariffs, promo engine, and Central ARI synchronization
              </p>
            </div>
          </div>

          {/* Live Sync Status Pill */}
          <div className="flex flex-wrap items-center gap-3 bg-[#1E1E1C] p-3.5 rounded-xl border border-[#3A3A35]">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-emerald-400 font-bold font-mono">PMS LIVE</span>
            </div>
            <div className="text-xs text-[#A5A59E] border-l border-[#3A3A35] pl-3 font-mono">
              Latency: <span className="text-white font-bold">{pmsConfig.latencyMs}ms</span>
            </div>
            <button
              onClick={handleTestApiEndpoint}
              disabled={isTestingApi}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#5A5A40] hover:bg-[#6E6E50] text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isTestingApi ? 'animate-spin' : ''}`} />
              <span>{isTestingApi ? 'Testing...' : 'Test API Sync'}</span>
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-900/40 hover:bg-red-800/60 text-red-200 border border-red-700/50 text-xs font-semibold transition-all cursor-pointer"
                title="Log out of Admin Executive Console"
              >
                <LogOut className="w-3 h-3" />
                <span>Admin Logout</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Success Notification */}
        {saveSuccessMsg && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 flex items-center gap-2 text-xs text-emerald-800 font-medium animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E5E2D9] bg-[#FAF9F6] overflow-x-auto no-scrollbar">
          {[
            { id: 'dashboard', label: 'Dashboard & Metrics', icon: TrendingUp },
            { id: 'property', label: 'Property & Contact', icon: Building2 },
            { id: 'rooms', label: 'Rooms & Tariffs', icon: BedDouble },
            { id: 'razorpay', label: 'Razorpay Keys', icon: CreditCard },
            { id: 'gpay', label: 'Google Pay (UPI)', icon: Smartphone },
            { id: 'api', label: 'API URL & PMS Sync', icon: Server },
            { id: 'promos', label: 'Promos & Rule Engine', icon: Tag },
            { id: 'bookings', label: `Reservations (${bookings.length})`, icon: FileText },
            { id: 'inquiries', label: `Guest Inquiries (${inquiries.length})`, icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-5 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                  activeTab === tab.id
                    ? 'text-[#5A5A40] border-[#5A5A40] bg-white'
                    : 'text-[#7A7A72] border-transparent hover:text-[#2D2D2A] hover:bg-[#F5F2ED]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DASHBOARD & METRICS */}
        {activeTab === 'dashboard' && (
          <div className="p-6 sm:p-8 space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9]">
                <div className="text-xs font-bold uppercase text-[#7A7A72] tracking-wider mb-1">
                  Active Bookings
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2D2A]">
                  {bookingMetrics.activeBookings || bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length}
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Synced with Central PMS
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9]">
                <div className="text-xs font-bold uppercase text-[#7A7A72] tracking-wider mb-1">
                  Total Gross Revenue
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-bold text-[#5A5A40]">
                  {formatCurrency(bookingMetrics.totalRevenue || bookings.reduce((acc, b) => b.status !== 'CANCELLED' ? acc + b.pricing.grandTotal : acc, 0), currency)}
                </div>
                <div className="text-[11px] text-[#7A7A72] mt-1">
                  Across direct & website channels
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9]">
                <div className="text-xs font-bold uppercase text-[#7A7A72] tracking-wider mb-1">
                  Available Inventory
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2D2A]">
                  {rooms.reduce((acc, r) => acc + r.availableCount, 0)} Units
                </div>
                <div className="text-[11px] text-[#D4A373] font-semibold mt-1">
                  Across 6 room categories
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9]">
                <div className="text-xs font-bold uppercase text-[#7A7A72] tracking-wider mb-1">
                  Checked-in Guests
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2D2A]">
                  {bookings.filter(b => b.status === 'CHECKED_IN').length}
                </div>
                <div className="text-[11px] text-[#7A7A72] mt-1">
                  In-house guests currently
                </div>
              </div>
            </div>

            {/* Room Categories Inventory Summary */}
            <div className="bg-white rounded-xl border border-[#E5E2D9] p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-serif font-bold text-[#2D2D2A]">
                    Live Room Category Inventory & Direct Tariffs
                  </h3>
                  <p className="text-xs text-[#7A7A72]">
                    Real-time available units pushing to PMS channel manager
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('rooms')}
                  className="text-xs font-bold text-[#5A5A40] hover:underline inline-flex items-center gap-1"
                >
                  Manage Categories <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.map(room => (
                  <div key={room.id} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#2D2D2A] block">{room.name}</span>
                      <span className="text-[11px] text-[#7A7A72]">{room.code} • {room.maxAdults} Adults</span>
                      <div className="text-xs font-bold text-[#5A5A40] mt-1">
                        {formatCurrency(room.discountedPrice || room.basePrice, currency)} / night
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        room.availableCount > 2 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {room.availableCount} Available
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                onClick={() => setActiveTab('property')}
                className="p-5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] hover:bg-white hover:border-[#5A5A40] cursor-pointer transition-all shadow-2xs group"
              >
                <Building2 className="w-6 h-6 text-[#5A5A40] mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-sm font-bold text-[#2D2D2A]">Update Property Profile</h4>
                <p className="text-xs text-[#7A7A72] mt-1">Change hotel contact, address, check-in policies, and GST numbers.</p>
              </div>

              <div 
                onClick={() => setActiveTab('api')}
                className="p-5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] hover:bg-white hover:border-[#5A5A40] cursor-pointer transition-all shadow-2xs group"
              >
                <Server className="w-6 h-6 text-[#5A5A40] mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-sm font-bold text-[#2D2D2A]">Configure API URL Endpoint</h4>
                <p className="text-xs text-[#7A7A72] mt-1">Update ARI endpoint URL code, test live handshake and inspect XML/JSON payloads.</p>
              </div>

              <div 
                onClick={() => setActiveTab('promos')}
                className="p-5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] hover:bg-white hover:border-[#5A5A40] cursor-pointer transition-all shadow-2xs group"
              >
                <Tag className="w-6 h-6 text-[#5A5A40] mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-sm font-bold text-[#2D2D2A]">Manage Promo Discounts</h4>
                <p className="text-xs text-[#7A7A72] mt-1">Add seasonal coupon codes, minimum stay rules, and weekend price multipliers.</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTY & HOTEL DETAILS */}
        {activeTab === 'property' && (
          <div className="p-6 sm:p-8">
            <div className="max-w-3xl space-y-6">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                  Property Identity & Guest Contact Configuration
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  These details appear on guest booking confirmations, printed folios, and email receipts.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Hotel Property Name</label>
                  <input
                    type="text"
                    value={hotelContact.name}
                    onChange={(e) => setHotelContact({ ...hotelContact, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Official Tagline</label>
                  <input
                    type="text"
                    value={hotelContact.tagline}
                    onChange={(e) => setHotelContact({ ...hotelContact, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Street Address</label>
                <input
                  type="text"
                  value={hotelContact.address}
                  onChange={(e) => setHotelContact({ ...hotelContact, address: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">City</label>
                  <input
                    type="text"
                    value={hotelContact.city}
                    onChange={(e) => setHotelContact({ ...hotelContact, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">State</label>
                  <input
                    type="text"
                    value={hotelContact.state}
                    onChange={(e) => setHotelContact({ ...hotelContact, state: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Pincode</label>
                  <input
                    type="text"
                    value={hotelContact.pincode}
                    onChange={(e) => setHotelContact({ ...hotelContact, pincode: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">GSTIN Number</label>
                  <input
                    type="text"
                    value={hotelContact.gstin}
                    onChange={(e) => setHotelContact({ ...hotelContact, gstin: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Primary Mobile</label>
                  <input
                    type="text"
                    value={hotelContact.phone}
                    onChange={(e) => setHotelContact({ ...hotelContact, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Secondary Mobile</label>
                  <input
                    type="text"
                    value={hotelContact.phoneSecondary}
                    onChange={(e) => setHotelContact({ ...hotelContact, phoneSecondary: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Front Desk Landline</label>
                  <input
                    type="text"
                    value={hotelContact.landline}
                    onChange={(e) => setHotelContact({ ...hotelContact, landline: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Reservations Email</label>
                  <input
                    type="email"
                    value={hotelContact.emailReservations}
                    onChange={(e) => setHotelContact({ ...hotelContact, emailReservations: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">PRM & GM Email</label>
                  <input
                    type="email"
                    value={hotelContact.emailPrm}
                    onChange={(e) => setHotelContact({ ...hotelContact, emailPrm: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Sales & Banquets Email</label>
                  <input
                    type="email"
                    value={hotelContact.emailSales}
                    onChange={(e) => setHotelContact({ ...hotelContact, emailSales: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Check-in Policy Time</label>
                  <input
                    type="text"
                    value={hotelContact.checkInTime}
                    onChange={(e) => setHotelContact({ ...hotelContact, checkInTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Check-out Policy Time</label>
                  <input
                    type="text"
                    value={hotelContact.checkOutTime}
                    onChange={(e) => setHotelContact({ ...hotelContact, checkOutTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Key Landmark Direction</label>
                <input
                  type="text"
                  value={hotelContact.landmark}
                  onChange={(e) => setHotelContact({ ...hotelContact, landmark: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                />
              </div>

              <div className="pt-4 border-t border-[#E5E2D9] flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? 'Saving Changes...' : 'Save Property Details'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ROOMS & INVENTORY MANAGER */}
        {activeTab === 'rooms' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                  Room Types & Dynamic Tariff Inventory
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  Configure base rates, max guest limits, bed types, and rate plan inclusions.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingRoom({
                    id: `rm-${Date.now()}`,
                    code: 'NEW-RM',
                    name: 'New Luxury Category',
                    tagline: 'Premium boutique accommodation',
                    description: 'Elegantly furnished room with contemporary amenities and heritage accents.',
                    basePrice: 4500,
                    discountedPrice: 3950,
                    sizeSqFt: 350,
                    maxAdults: 2,
                    maxChildren: 1,
                    bedType: 'King Bed',
                    images: ['https://hotelnatanya.com/wp-content/uploads/2026/06/HNRoom01.jpg'],
                    amenities: ['King Bed', 'Free High-Speed Wi-Fi', 'Air Conditioning', 'Tea/Coffee Maker', 'Smart TV'],
                    availableCount: 4,
                    features: ['City View', 'Rain Shower'],
                    ratePlans: [
                      {
                        id: `new-ep`,
                        code: 'EP',
                        name: 'Room Only (Best Flexible Rate)',
                        description: 'Stay only with complimentary Wi-Fi and parking.',
                        pricePerNight: 3950,
                        inclusions: ['Free Cancellation up to 24h', 'Valet Parking', 'Wi-Fi'],
                        cancellationPolicy: 'Free cancellation up to 24 hours prior to check-in.'
                      }
                    ]
                  });
                  setIsAddingRoom(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Room Category</span>
              </button>
            </div>

            {/* Rooms Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rooms.map(room => (
                <div key={room.id} className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] overflow-hidden flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="relative h-44 w-full bg-gray-200">
                      <img 
                        src={room.images[0]} 
                        alt={room.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-3 left-3 bg-[#2D2D2A]/80 backdrop-blur-xs text-white text-[11px] font-mono px-2.5 py-0.5 rounded">
                        {room.code}
                      </div>
                      <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-xs">
                        {room.availableCount} in Inventory
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-base font-serif font-bold text-[#2D2D2A]">{room.name}</h4>
                          <p className="text-xs text-[#7A7A72]">{room.tagline}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-[#5A5A40]">
                            {formatCurrency(room.discountedPrice || room.basePrice, currency)}
                          </div>
                          {room.discountedPrice && (
                            <span className="text-[11px] text-[#7A7A72] line-through block">
                              {formatCurrency(room.basePrice, currency)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-xs text-[#7A7A72] flex items-center gap-3">
                        <span>{room.sizeSqFt} sq ft</span>
                        <span>•</span>
                        <span>{room.bedType}</span>
                        <span>•</span>
                        <span>Max {room.maxAdults} Adults, {room.maxChildren} Kids</span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {room.amenities.slice(0, 4).map((a, i) => (
                          <span key={i} className="text-[10px] bg-white border border-[#E5E2D9] px-2 py-0.5 rounded text-[#2D2D2A]">
                            {a}
                          </span>
                        ))}
                        {room.amenities.length > 4 && (
                          <span className="text-[10px] bg-white border border-[#E5E2D9] px-2 py-0.5 rounded text-[#7A7A72]">
                            +{room.amenities.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-white border-t border-[#E5E2D9] flex items-center justify-between">
                    <span className="text-xs text-[#7A7A72]">
                      {room.ratePlans.length} Rate Plans Configured
                    </span>
                    <button
                      onClick={() => {
                        setEditingRoom(JSON.parse(JSON.stringify(room)));
                        setIsAddingRoom(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] text-xs font-bold text-[#5A5A40] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Tariff & Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Room Edit Drawer/Modal */}
            {editingRoom && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                <div className="relative bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#E5E2D9] space-y-4 max-h-[90vh] overflow-y-auto animate-scaleUp">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E2D9]">
                    <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                      {isAddingRoom ? 'Add New Room Category' : `Edit: ${editingRoom.name}`}
                    </h3>
                    <button onClick={() => setEditingRoom(null)} className="p-1 rounded-full hover:bg-gray-100 cursor-pointer">
                      <X className="w-5 h-5 text-[#7A7A72]" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Room Name</label>
                      <input
                        type="text"
                        value={editingRoom.name}
                        onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">PMS Room Code</label>
                      <input
                        type="text"
                        value={editingRoom.code}
                        onChange={(e) => setEditingRoom({ ...editingRoom, code: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Base Price (INR)</label>
                      <input
                        type="number"
                        value={editingRoom.basePrice}
                        onChange={(e) => setEditingRoom({ ...editingRoom, basePrice: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Direct Offer Price</label>
                      <input
                        type="number"
                        value={editingRoom.discountedPrice || ''}
                        onChange={(e) => setEditingRoom({ ...editingRoom, discountedPrice: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Available Units</label>
                      <input
                        type="number"
                        value={editingRoom.availableCount}
                        onChange={(e) => setEditingRoom({ ...editingRoom, availableCount: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Size (Sq Ft)</label>
                      <input
                        type="number"
                        value={editingRoom.sizeSqFt}
                        onChange={(e) => setEditingRoom({ ...editingRoom, sizeSqFt: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Max Adults</label>
                      <input
                        type="number"
                        value={editingRoom.maxAdults}
                        onChange={(e) => setEditingRoom({ ...editingRoom, maxAdults: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Bed Configuration</label>
                      <input
                        type="text"
                        value={editingRoom.bedType}
                        onChange={(e) => setEditingRoom({ ...editingRoom, bedType: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Primary Image URL</label>
                    <input
                      type="text"
                      value={editingRoom.images[0] || ''}
                      onChange={(e) => {
                        const imgs = [...editingRoom.images];
                        imgs[0] = e.target.value;
                        setEditingRoom({ ...editingRoom, images: imgs });
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E2D9]">
                    <button
                      type="button"
                      onClick={() => setEditingRoom(null)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold text-[#7A7A72] hover:bg-gray-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveRoom(editingRoom)}
                      className="px-5 py-2 rounded-xl bg-[#5A5A40] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#4A4A33] cursor-pointer"
                    >
                      Save Room Details
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: API URL & PMS SYNC SETTINGS */}
        {activeTab === 'api' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                  WinCloud PMS ARI & OpenTravel (OTA XML) Configuration
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  Manage WinCloud API credentials, Hotel Code, and test live XML provisions (Availability, Rates, Bookings, Amendments, Cancellations).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Hotel Code: {pmsConfig.propertyCode || 'Nat1234'}
                </span>
              </div>
            </div>

            {/* Credentials Card */}
            <div className="p-6 rounded-2xl bg-white border border-[#E5E2D9] shadow-xs space-y-5">
              <div className="border-b border-[#E5E2D9] pb-3">
                <h4 className="text-sm font-bold text-[#2D2D2A]">Core WinCloud PMS API Credentials</h4>
                <p className="text-xs text-[#7A7A72]">These credentials are transmitted in all OTA 2003/05 XML header envelopes and ARI sync requests.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    Requestor ID (User) *
                  </label>
                  <input
                    type="text"
                    value={pmsConfig.requestorId || 'admin'}
                    onChange={(e) => setPmsConfig({ ...pmsConfig, requestorId: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white text-[#2D2D2A]"
                    placeholder="admin"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    Message Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      value={pmsConfig.messagePassword || 'admin'}
                      onChange={(e) => setPmsConfig({ ...pmsConfig, messagePassword: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white text-[#2D2D2A]"
                      placeholder="admin"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    ID Context *
                  </label>
                  <input
                    type="text"
                    value={pmsConfig.idContext || 'WINCLOUD'}
                    onChange={(e) => setPmsConfig({ ...pmsConfig, idContext: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white text-[#2D2D2A]"
                    placeholder="WINCLOUD"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    Hotel Code *
                  </label>
                  <input
                    type="text"
                    value={pmsConfig.propertyCode || 'Nat1234'}
                    onChange={(e) => setPmsConfig({ ...pmsConfig, propertyCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white text-[#5A5A40]"
                    placeholder="Nat1234"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    PMS ARI API Endpoint URL Code *
                  </label>
                  <div className="relative">
                    <Server className="w-4 h-4 text-[#7A7A72] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={pmsConfig.apiUrl}
                      onChange={(e) => setPmsConfig({ ...pmsConfig, apiUrl: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                      placeholder="https://api.wincloudpms.com/v3/ari/Nat1234"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    ARI Channel Protocol Code
                  </label>
                  <input
                    type="text"
                    value={pmsConfig.channelCode}
                    onChange={(e) => setPmsConfig({ ...pmsConfig, channelCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                    placeholder="WINCLOUD_DIRECT_ARI_V3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    API Secret Authentication Key
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      value={pmsConfig.apiKey}
                      onChange={(e) => setPmsConfig({ ...pmsConfig, apiKey: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">
                    Auto-Sync Polling Interval
                  </label>
                  <select
                    value={pmsConfig.autoSyncIntervalMin}
                    onChange={(e) => setPmsConfig({ ...pmsConfig, autoSyncIntervalMin: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white"
                  >
                    <option value={1}>Every 1 Minute (Instant Real-Time)</option>
                    <option value={5}>Every 5 Minutes (Recommended)</option>
                    <option value={15}>Every 15 Minutes</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleTestApiEndpoint}
                  disabled={isTestingApi}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D2D2A] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1E1E1C] cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingApi ? 'animate-spin' : ''}`} />
                  <span>{isTestingApi ? 'Testing Handshake...' : 'Test WinCloud API Handshake'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A5A40] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#4A4A33] cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save WinCloud Configuration</span>
                </button>
              </div>

              {/* API Handshake Test Result Display */}
              {apiTestResponse && (
                <div className="mt-4 p-5 rounded-xl bg-[#2D2D2A] text-white border border-[#4A4A45] font-mono text-xs animate-fadeIn">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#4A4A45]">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>WinCloud API Handshake: 200 OK (Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                    </div>
                    <span className="text-[11px] text-[#A5A59E]">
                      Latency: {apiTestResponse.latencyMs} ms
                    </span>
                  </div>
                  <pre className="text-[11px] text-emerald-300 overflow-x-auto p-2 bg-[#1E1E1C] rounded border border-[#3A3A35]">
                    {JSON.stringify(apiTestResponse.ariResponse, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            {/* WinCloud API Provisions Inspector & Live Testing Console */}
            <div className="p-6 rounded-2xl bg-white border border-[#E5E2D9] shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E2D9] pb-4">
                <div>
                  <h4 className="text-base font-serif font-bold text-[#2D2D2A]">WinCloud API Provisions & OpenTravel XML Console</h4>
                  <p className="text-xs text-[#7A7A72]">Inspect and test live XML requests and responses for all 5 core WinCloud interface provisions.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulateOtaPush('inventory')}
                    disabled={isSimulatingOta}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isSimulatingOta ? 'animate-spin' : ''}`} />
                    Push Live Inventory
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateOtaPush('rates')}
                    disabled={isSimulatingOta}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isSimulatingOta ? 'animate-spin' : ''}`} />
                    Push Live Rates
                  </button>
                </div>
              </div>

              {/* Sub-Tabs for Provisions */}
              <div className="flex flex-wrap gap-2 border-b border-[#E5E2D9] pb-2">
                {[
                  { id: 'avail', label: '1. Room Availability', badge: 'OTA_HotelInvCountNotifRQ' },
                  { id: 'rates', label: '2. Room Rates', badge: 'OTA_HotelRateAmountNotifRQ' },
                  { id: 'booking', label: '3. Room Booking', badge: 'OTA_HotelResNotifRQ' },
                  { id: 'modify', label: '4. Booking Amendment', badge: 'OTA_HotelResModifyNotifRQ' },
                  { id: 'cancel', label: '5. Booking Cancellation', badge: 'OTA_CancelRQ' },
                  { id: 'logs', label: 'Live XML Logs Stream', badge: `${otaLogs.length || 'Active'}` }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedProvisionTab(tab.id as any);
                      if (tab.id === 'logs') fetchOtaLogs();
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
                      selectedProvisionTab === tab.id
                        ? 'bg-[#2D2D2A] text-white shadow-xs'
                        : 'bg-[#FAF9F6] text-[#7A7A72] hover:text-[#2D2D2A] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      selectedProvisionTab === tab.id ? 'bg-white/20 text-white' : 'bg-black/5 text-[#7A7A72]'
                    }`}>
                      {tab.badge}
                    </span>
                  </button>
                ))}
              </div>

              {/* Provision 1: Room Availability */}
              {selectedProvisionTab === 'avail' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Provision 1: Real-Time Room Inventory Update</h5>
                      <p className="text-xs text-[#7A7A72]">Transmits available inventory count for Hotel Code: <span className="font-mono font-bold text-[#5A5A40]">{pmsConfig.propertyCode || 'Nat1234'}</span> across all room types.</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
                      Endpoint: /api/pms/ota/inventory
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    {rooms.map(r => (
                      <div key={r.id} className="p-3 bg-white rounded-lg border border-[#E5E2D9]">
                        <div className="text-[10px] font-mono text-[#7A7A72]">{r.code}</div>
                        <div className="font-bold text-[#2D2D2A] truncate">{r.name}</div>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-[11px] text-[#7A7A72]">Available:</span>
                          <span className="font-bold text-emerald-600 font-mono text-sm">{r.availableCount} units</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-[#1E1E1C] text-emerald-300 font-mono text-xs overflow-x-auto border border-[#3A3A35]">
                    <div className="text-[10px] text-[#A5A59E] mb-2 pb-2 border-b border-[#3A3A35] flex items-center justify-between">
                      <span>XML Sample Payload (Requestor: {pmsConfig.requestorId || 'admin'} / Context: {pmsConfig.idContext || 'WINCLOUD'} / Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                      <span className="text-emerald-400">OTA_HotelInvCountNotifRQ</span>
                    </div>
                    <pre>{`<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelInvCountNotifRQ xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="INV-LIVE-${Date.now()}" TimeStamp="${new Date().toISOString()}" Target="Production" Version="1.000">
  <POS>
    <Source>
      <RequestorID ID="${pmsConfig.requestorId || 'admin'}" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" MessagePassword="${pmsConfig.messagePassword || 'admin'}"/>
    </Source>
  </POS>
  <Inventories HotelCode="${pmsConfig.propertyCode || 'Nat1234'}" HotelName="Hotel Natanya">
${rooms.map(r => `    <Inventory>
      <StatusApplicationControl InvTypeCode="${r.code}" Start="${new Date().toISOString().split('T')[0]}" End="${new Date(Date.now() + 86400000*30).toISOString().split('T')[0]}"/>
      <InvCounts>
        <InvCount Count="${r.availableCount}"/>
      </InvCounts>
    </Inventory>`).join('\n')}
  </Inventories>
</OTA_HotelInvCountNotifRQ>`}</pre>
                  </div>
                </div>
              )}

              {/* Provision 2: Room Rates */}
              {selectedProvisionTab === 'rates' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Provision 2: Dynamic Room Rates & Occupancy Pricing</h5>
                      <p className="text-xs text-[#7A7A72]">Pushes occupancy-specific base rates, extra guest surcharges, and meal plan codes (EP, CP, MAP) to WinCloud PMS.</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">
                      Endpoint: /api/pms/ota/rates
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      {rooms.slice(0, 3).map(r => (
                        <div key={r.id} className="p-3 bg-white rounded-lg border border-[#E5E2D9]">
                          <div className="text-[10px] font-mono text-[#7A7A72]">{r.code} • {r.category}</div>
                          <div className="font-bold text-[#2D2D2A]">{r.name}</div>
                          <div className="mt-2 text-xs space-y-1">
                            <div className="flex justify-between text-[#7A7A72]">
                              <span>Base (1-2 Guests):</span>
                              <span className="font-bold text-[#2D2D2A]">₹{r.basePrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-[#7A7A72]">
                              <span>Direct Member Rate:</span>
                              <span className="font-bold text-emerald-600">₹{(r.discountedPrice || r.basePrice).toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#1E1E1C] text-emerald-300 font-mono text-xs overflow-x-auto border border-[#3A3A35]">
                    <div className="text-[10px] text-[#A5A59E] mb-2 pb-2 border-b border-[#3A3A35] flex items-center justify-between">
                      <span>XML Sample Payload (Requestor: {pmsConfig.requestorId || 'admin'} / Context: {pmsConfig.idContext || 'WINCLOUD'} / Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                      <span className="text-amber-400">OTA_HotelRateAmountNotifRQ</span>
                    </div>
                    <pre>{`<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelRateAmountNotifRQ xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="RAT-LIVE-${Date.now()}" TimeStamp="${new Date().toISOString()}" Target="Production" Version="1.000">
  <POS>
    <Source>
      <RequestorID ID="${pmsConfig.requestorId || 'admin'}" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" MessagePassword="${pmsConfig.messagePassword || 'admin'}"/>
    </Source>
  </POS>
  <RateAmountMessages HotelCode="${pmsConfig.propertyCode || 'Nat1234'}" HotelName="Hotel Natanya">
    <RateAmountMessage>
      <StatusApplicationControl InvTypeCode="PRM-DBL" RatePlanCode="CP" Start="${new Date().toISOString().split('T')[0]}" End="${new Date(Date.now() + 86400000*30).toISOString().split('T')[0]}"/>
      <Rates>
        <Rate Mon="true" Tue="true" Weds="true" Thur="true" Fri="true" Sat="true" Sun="true" CurrencyCode="INR">
          <BaseByGuestAmts>
            <BaseByGuestAmt AmountBeforeTax="5040" NumberOfGuests="1"/>
            <BaseByGuestAmt AmountBeforeTax="5800" NumberOfGuests="2"/>
          </BaseByGuestAmts>
          <AdditionalGuestAmounts>
            <AdditionalGuestAmount AgeQualifyingCode="10" Amount="900"/>
            <AdditionalGuestAmount AgeQualifyingCode="8" Amount="450"/>
          </AdditionalGuestAmounts>
        </Rate>
      </Rates>
    </RateAmountMessage>
  </RateAmountMessages>
</OTA_HotelRateAmountNotifRQ>`}</pre>
                  </div>
                </div>
              )}

              {/* Provision 3: Room Booking */}
              {selectedProvisionTab === 'booking' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Provision 3: New Room Booking Notification</h5>
                      <p className="text-xs text-[#7A7A72]">Dispatches full guest itinerary, daily rate breakdown, payment guarantees, and room stay units to WinCloud.</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-md">
                      Endpoint: /api/pms/ota/reservation
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#1E1E1C] text-emerald-300 font-mono text-xs overflow-x-auto border border-[#3A3A35]">
                    <div className="text-[10px] text-[#A5A59E] mb-2 pb-2 border-b border-[#3A3A35] flex items-center justify-between">
                      <span>Outbound XML Payload (Requestor: {pmsConfig.requestorId || 'admin'} / Context: {pmsConfig.idContext || 'WINCLOUD'} / Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                      <span className="text-blue-400">OTA_HotelResNotifRQ</span>
                    </div>
                    <pre>{`<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResNotifRQ xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="RES-NAT-${Date.now()}" TimeStamp="${new Date().toISOString()}" Version="1.000" ResStatus="Commit">
  <POS>
    <Source>
      <RequestorID ID="${pmsConfig.requestorId || 'admin'}" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" MessagePassword="${pmsConfig.messagePassword || 'admin'}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Booking Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <HotelReservations>
    <HotelReservation CreateDateTime="${new Date().toISOString()}">
      <UniqueID ID="NAT-2026-8921" Type="14" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" />
      <RoomStays>
        <RoomStay MarketCode="DIRECT" SourceOfBusiness="WEB_ARI" IndexNumber="1">
          <BasicPropertyInfo HotelCode="${pmsConfig.propertyCode || 'Nat1234'}" HotelName="Hotel Natanya" />
          <RatePlans>
            <RatePlan RatePlanCode="CP" RatePlanName="Bed &amp; Breakfast (CP)"/>
          </RatePlans>
          <RoomTypes>
            <RoomType NumberOfUnits="1" RoomTypeCode="PRM-STE-DBL">
              <RoomDescription Name="Premium Suite Double"/>
            </RoomType>
          </RoomTypes>
          <GuestCounts>
            <GuestCount AgeQualifyingCode="10" Count="2"/>
          </GuestCounts>
          <TimeSpan Start="2026-08-24" End="2026-08-26" />
          <Total AmountBeforeTax="7200" AmountAfterTax="8064" CurrencyCode="INR"/>
        </RoomStay>
      </RoomStays>
      <ResGuests>
        <ResGuest ResGuestRPH="0">
          <Profiles>
            <ProfileInfo>
              <UniqueID ID="GST-NAT-8921" Type="1" ID_Context="Guest Profile ID" />
              <Profile ProfileType="1">
                <Customer>
                  <PersonName>
                    <GivenName>Ramesh</GivenName>
                    <Surname>Krishnan</Surname>
                  </PersonName>
                  <Telephone PhoneNumber="+91 98401 23456" PhoneTechType="5"/>
                  <Email>ramesh.krishnan@example.com</Email>
                </Customer>
              </Profile>
            </ProfileInfo>
          </Profiles>
        </ResGuest>
      </ResGuests>
    </HotelReservation>
  </HotelReservations>
</OTA_HotelResNotifRQ>`}</pre>
                  </div>
                </div>
              )}

              {/* Provision 4: Booking Amendment */}
              {selectedProvisionTab === 'modify' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Provision 4: Booking Amendment / Modify Notification</h5>
                      <p className="text-xs text-[#7A7A72]">Transmits date adjustments, guest headcount modifications, or meal plan upgrades directly into WinCloud PMS.</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-md">
                      Endpoint: /api/pms/ota/modify
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#1E1E1C] text-emerald-300 font-mono text-xs overflow-x-auto border border-[#3A3A35]">
                    <div className="text-[10px] text-[#A5A59E] mb-2 pb-2 border-b border-[#3A3A35] flex items-center justify-between">
                      <span>Outbound XML Payload (Requestor: {pmsConfig.requestorId || 'admin'} / Context: {pmsConfig.idContext || 'WINCLOUD'} / Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                      <span className="text-purple-400">OTA_HotelResModifyNotifRQ</span>
                    </div>
                    <pre>{`<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResModifyNotifRQ xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="MOD-NAT-${Date.now()}" TimeStamp="${new Date().toISOString()}" Version="1.000" ResStatus="Modify">
  <POS>
    <Source>
      <RequestorID ID="${pmsConfig.requestorId || 'admin'}" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" MessagePassword="${pmsConfig.messagePassword || 'admin'}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <HotelResModifies>
    <HotelResModify CreateDateTime="${new Date().toISOString()}">
      <UniqueID ID="NAT-2026-8921" Type="14" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" />
      <RoomStays>
        <RoomStay MarketCode="DIRECT" SourceOfBusiness="WEB_AMEND" IndexNumber="1">
          <BasicPropertyInfo HotelCode="${pmsConfig.propertyCode || 'Nat1234'}" HotelName="Hotel Natanya" />
          <RatePlans>
            <RatePlan RatePlanCode="MAP" RatePlanName="Half Board (Breakfast &amp; Dinner)"/>
          </RatePlans>
          <RoomTypes>
            <RoomType NumberOfUnits="1" RoomTypeCode="RRC-STE">
              <RoomDescription Name="Raja Raja Cholan Suite with Royal Salon"/>
            </RoomType>
          </RoomTypes>
        </RoomStay>
      </RoomStays>
    </HotelResModify>
  </HotelResModifies>
</OTA_HotelResModifyNotifRQ>`}</pre>
                  </div>
                </div>
              )}

              {/* Provision 5: Booking Cancellation */}
              {selectedProvisionTab === 'cancel' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Provision 5: Reservation Cancellation Protocol</h5>
                      <p className="text-xs text-[#7A7A72]">Executes instant booking cancellation in WinCloud PMS and releases inventory back into the active pool.</p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 bg-red-50 text-red-800 border border-red-200 rounded-md">
                      Endpoint: /api/pms/ota/cancel
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#1E1E1C] text-emerald-300 font-mono text-xs overflow-x-auto border border-[#3A3A35]">
                    <div className="text-[10px] text-[#A5A59E] mb-2 pb-2 border-b border-[#3A3A35] flex items-center justify-between">
                      <span>Outbound XML Payload (Requestor: {pmsConfig.requestorId || 'admin'} / Context: {pmsConfig.idContext || 'WINCLOUD'} / Hotel: {pmsConfig.propertyCode || 'Nat1234'})</span>
                      <span className="text-red-400">OTA_CancelRQ</span>
                    </div>
                    <pre>{`<?xml version="1.0" encoding="UTF-8"?>
<OTA_CancelRQ xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="CAN-NAT-${Date.now()}" TimeStamp="${new Date().toISOString()}" Version="1.000" CancelType="Cancel">
  <POS>
    <Source>
      <RequestorID ID="${pmsConfig.requestorId || 'admin'}" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" MessagePassword="${pmsConfig.messagePassword || 'admin'}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Booking Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <UniqueID ID="NAT-2026-8921" Type="14" ID_Context="${pmsConfig.idContext || 'WINCLOUD'}" />
  <Verification>
    <PersonName>
      <GivenName>Ramesh</GivenName>
      <Surname>Krishnan</Surname>
    </PersonName>
    <ReservationTimeSpan Start="2026-08-24" End="2026-08-26"/>
    <TPA_Extensions>
      <BasicPropertyInfo HotelCode="${pmsConfig.propertyCode || 'Nat1234'}" HotelName="Hotel Natanya" />
    </TPA_Extensions>
  </Verification>
</OTA_CancelRQ>`}</pre>
                  </div>
                </div>
              )}

              {/* Sub-Tab 6: Live XML Logs Stream */}
              {selectedProvisionTab === 'logs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">Real-Time WinCloud OTA XML Transaction Audit Stream</h5>
                      <p className="text-xs text-[#7A7A72]">Live trace of all OpenTravel Alliance XML webhooks and outbound booking events.</p>
                    </div>
                    <button
                      type="button"
                      onClick={fetchOtaLogs}
                      disabled={isLoadingLogs}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] hover:bg-white cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                      Refresh Logs
                    </button>
                  </div>

                  {otaLogs.length === 0 ? (
                    <div className="p-8 text-center bg-[#FAF9F6] rounded-xl border border-[#E5E2D9] text-xs text-[#7A7A72]">
                      No transaction logs recorded yet. Trigger a live push or book a room to generate XML trace events.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {otaLogs.map((log: any) => (
                        <div key={log.id} className="p-4 rounded-xl bg-white border border-[#E5E2D9] text-xs space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                log.direction === 'INBOUND' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-purple-50 text-purple-700 border border-purple-200'
                              }`}>
                                {log.direction}
                              </span>
                              <span className="font-mono font-bold text-[#2D2D2A]">{log.messageType}</span>
                              <span className="text-[11px] text-[#7A7A72]">Hotel: {log.hotelCode || 'Nat1234'}</span>
                            </div>
                            <span className="text-[11px] text-[#A5A59E] font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-[#4A4A45]">{log.summary}</p>
                          <details className="mt-2">
                            <summary className="text-[11px] font-mono text-[#5A5A40] cursor-pointer hover:underline">
                              Inspect Full XML Payload ({log.echoToken})
                            </summary>
                            <pre className="mt-2 p-3 rounded-lg bg-[#1E1E1C] text-emerald-300 font-mono text-[11px] overflow-x-auto">
                              {log.xmlPayload}
                            </pre>
                          </details>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: PROMO CODES & RULE ENGINE */}
        {activeTab === 'promos' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="max-w-4xl space-y-6">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                  Promotional Coupons & Rate Fluctuation Rules
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  Create direct booking discount codes and configure weekend/peak multiplier rates.
                </p>
              </div>

              {/* Tax & Weekend Multiplier Config */}
              <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Standard GST Rate (&lt; ₹7,500)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={taxSettings.taxGstStandardPercent}
                      onChange={(e) => setTaxSettings({ ...taxSettings, taxGstStandardPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-white"
                    />
                    <span className="text-xs font-bold text-[#7A7A72]">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Luxury GST Rate (&gt; ₹7,500)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={taxSettings.taxGstLuxuryPercent}
                      onChange={(e) => setTaxSettings({ ...taxSettings, taxGstLuxuryPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-white"
                    />
                    <span className="text-xs font-bold text-[#7A7A72]">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Weekend Multiplier (Fri-Sun)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      value={taxSettings.weekendPriceMultiplier}
                      onChange={(e) => setTaxSettings({ ...taxSettings, weekendPriceMultiplier: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-white"
                    />
                    <span className="text-xs font-bold text-[#7A7A72]">x</span>
                  </div>
                </div>
              </div>

              {/* Add New Promo Code Form */}
              <div className="bg-white rounded-xl border border-[#E5E2D9] p-5">
                <h4 className="text-sm font-serif font-bold text-[#2D2D2A] mb-3">Create New Promotional Code</h4>
                <form onSubmit={handleAddPromo} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="CODE e.g. FESTIVAL15"
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-[#E5E2D9]"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      required
                      min={1}
                      max={70}
                      placeholder="Discount % e.g. 15"
                      value={newPromoDiscount || ''}
                      onChange={(e) => setNewPromoDiscount(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Description Label"
                      value={newPromoLabel}
                      onChange={(e) => setNewPromoLabel(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9]"
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#5A5A40] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#4A4A33] transition-colors cursor-pointer"
                    >
                      + Add Promo
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Promo Codes List */}
              <div className="space-y-3">
                <h4 className="text-sm font-serif font-bold text-[#2D2D2A]">Active Promotional Codes</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {promos.map(promo => (
                    <div key={promo.code} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-[#E5E2D9] text-[#5A5A40]">
                            {promo.code}
                          </span>
                          <span className="text-xs font-bold text-emerald-700">
                            {promo.discountPercent}% OFF
                          </span>
                        </div>
                        <p className="text-xs text-[#7A7A72] mt-1">{promo.label}</p>
                        {promo.minNights && (
                          <span className="text-[10px] text-[#7A7A72]">Min {promo.minNights} nights</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePromo(promo.code)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Promo Code"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: RESERVATIONS MASTER & STAY OPERATIONS */}
        {activeTab === 'bookings' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                  Guest Reservations Master Folio
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  Live booking ledger synchronized with Central PMS. Perform check-ins and cancellations.
                </p>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={bookingSearchQuery}
                    onChange={(e) => setBookingSearchQuery(e.target.value)}
                    placeholder="Search PNR, Guest, Room..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white w-48 sm:w-60"
                  />
                </div>

                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CHECKED_IN">Checked-In</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="overflow-x-auto rounded-xl border border-[#E5E2D9]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E5E2D9] text-[#7A7A72] uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="p-3.5">PNR & Booking Date</th>
                    <th className="p-3.5">Guest Details</th>
                    <th className="p-3.5">Room & Rate Plan</th>
                    <th className="p-3.5">Stay Dates</th>
                    <th className="p-3.5">Amount & Payment</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Stay Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2D9] bg-white">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[#7A7A72]">
                        No matching reservations found.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF9F6]/60 transition-colors">
                        <td className="p-3.5">
                          <span className="font-mono font-bold text-[#2D2D2A] block">{b.pnr}</span>
                          <span className="text-[10px] text-[#7A7A72]">{new Date(b.createdAt).toLocaleDateString()}</span>
                        </td>
                        <td className="p-3.5">
                          <span className="font-bold text-[#2D2D2A] block">{b.guestDetails.title} {b.guestDetails.firstName} {b.guestDetails.lastName}</span>
                          <span className="text-[10px] text-[#7A7A72] block">{b.guestDetails.phone}</span>
                          <span className="text-[10px] text-[#7A7A72]">{b.guestDetails.email}</span>
                        </td>
                        <td className="p-3.5">
                          <span className="font-bold text-[#2D2D2A] block">{b.roomName}</span>
                          <span className="text-[10px] text-[#7A7A72]">{b.ratePlan.name} ({b.roomsCount} Unit)</span>
                        </td>
                        <td className="p-3.5">
                          <span className="font-bold text-[#2D2D2A] block">{b.checkIn} to {b.checkOut}</span>
                          <span className="text-[10px] text-[#7A7A72]">{b.nights} Nights • {b.adults}A, {b.children}C</span>
                        </td>
                        <td className="p-3.5">
                          <span className="font-bold text-[#5A5A40] text-sm block">
                            {formatCurrency(b.pricing.grandTotal, currency)}
                          </span>
                          <span className="text-[10px] text-emerald-700 font-semibold">{b.payment.status} ({b.payment.method})</span>
                        </td>
                        <td className="p-3.5">
                          {b.status === 'CONFIRMED' && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">CONFIRMED</span>
                          )}
                          {b.status === 'CHECKED_IN' && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">CHECKED-IN</span>
                          )}
                          {b.status === 'COMPLETED' && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-200">COMPLETED</span>
                          )}
                          {b.status === 'CANCELLED' && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">CANCELLED</span>
                          )}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Voucher / Invoice */}
                            <button
                              onClick={() => {
                                const emailPayload = {
                                  to: b.guestDetails.email,
                                  subject: `Reservation Voucher: ${b.pnr} - Hotel Natanya`,
                                  dispatchedAt: b.createdAt,
                                  bookingSummary: {
                                    pnr: b.pnr,
                                    guestName: `${b.guestDetails.title} ${b.guestDetails.firstName} ${b.guestDetails.lastName}`,
                                    room: b.roomName,
                                    checkIn: b.checkIn,
                                    checkOut: b.checkOut,
                                    nights: b.nights,
                                    guests: `${b.adults} Adults, ${b.children} Children`,
                                    ratePlan: b.ratePlan.name,
                                    totalAmount: formatCurrency(b.pricing.grandTotal, currency),
                                    paymentStatus: b.payment.status
                                  }
                                };
                                onOpenEmailViewer(emailPayload);
                              }}
                              className="p-1.5 rounded hover:bg-[#FAF9F6] text-[#5A5A40] border border-[#E5E2D9] cursor-pointer"
                              title="View Folio / Voucher"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>

                            {/* Check-In Action */}
                            {b.status === 'CONFIRMED' && (
                              <button
                                onClick={() => handleCheckInGuest(b.id)}
                                className="px-2.5 py-1 rounded bg-[#5A5A40] text-white text-[11px] font-bold hover:bg-[#4A4A33] transition-colors cursor-pointer"
                              >
                                Check In
                              </button>
                            )}

                            {/* Check-Out Action */}
                            {b.status === 'CHECKED_IN' && (
                              <button
                                onClick={() => handleCheckOutGuest(b.id)}
                                className="px-2.5 py-1 rounded bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition-colors cursor-pointer"
                              >
                                Check Out
                              </button>
                            )}

                            {/* Cancel Booking */}
                            {b.status === 'CONFIRMED' && (
                              <button
                                onClick={() => handleCancelBooking(b.id)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                title="Cancel & Refund"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: GUEST INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-lg font-serif font-bold text-[#2D2D2A]">
                Guest Banquet, Wedding & Event Inquiries
              </h3>
              <p className="text-xs text-[#7A7A72]">
                Inquiries received via the contact form and event organizer desk.
              </p>
            </div>

            {inquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#FAF9F6] rounded-xl border border-dashed border-[#E5E2D9] text-xs text-[#7A7A72]">
                No pending banquet inquiries at this time.
              </div>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2D2D2A]">{inq.name}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">{inq.eventType}</span>
                      </div>
                      <p className="text-xs text-[#7A7A72] mt-0.5">{inq.email} • {inq.phone} • {inq.guestsCount} Expected Guests</p>
                      <p className="text-xs text-[#2D2D2A] mt-2 italic bg-white p-2.5 rounded border border-[#E5E2D9]">
                        "{inq.message}"
                      </p>
                    </div>
                    <div className="text-right text-xs text-[#7A7A72] shrink-0">
                      <span>Received: {new Date(inq.receivedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 8: RAZORPAY GATEWAY CONFIGURATION */}
        {activeTab === 'razorpay' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E2D9] pb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider">
                    Payment Gateway
                  </span>
                  <span className="text-xs text-[#7A7A72]">Official Direct Payment Provider</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-[#2D2D2A]">
                  Razorpay API Keys & Integration Settings
                </h3>
                <p className="text-xs text-[#7A7A72] mt-1 max-w-2xl">
                  Configure your official Razorpay Key ID and Key Secret provided in the Razorpay Merchant Dashboard to accept Credit/Debit cards, Net Banking, and instant checkout.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveRazorpaySettings}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Razorpay Keys</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Key Inputs */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E5E2D9] pb-3">
                    <h4 className="font-serif text-base font-bold text-[#2D2D2A] flex items-center gap-2">
                      <Key className="w-4 h-4 text-[#5A5A40]" />
                      <span>API Credentials</span>
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#2D2D2A]">
                      <input
                        type="checkbox"
                        checked={razorpayConfig.isEnabled}
                        onChange={e => setRazorpayConfig({ ...razorpayConfig, isEnabled: e.target.checked })}
                        className="w-4 h-4 text-[#5A5A40] rounded border-gray-300 focus:ring-[#5A5A40]"
                      />
                      <span>Enable on Guest Checkout</span>
                    </label>
                  </div>

                  {/* Key ID */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5 flex items-center justify-between">
                      <span>Razorpay Key ID (Provided by Razorpay) *</span>
                      <span className="text-[11px] font-normal text-[#7A7A72]">Public client identifier (e.g. rzp_live_... / rzp_test_...)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={razorpayConfig.keyId}
                        onChange={e => setRazorpayConfig({ ...razorpayConfig, keyId: e.target.value })}
                        placeholder="rzp_live_xxxxxxxxxxxxxxxx"
                        className="w-full pl-3 pr-24 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs font-mono font-medium text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleCopy(razorpayConfig.keyId, 'keyId')}
                        className="absolute right-2 top-2 px-2.5 py-1 text-[11px] font-semibold text-[#5A5A40] bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg hover:bg-[#F5F2ED] transition-colors flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedKey === 'keyId' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Key Secret */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5 flex items-center justify-between">
                      <span>Razorpay Key Secret (Provided by Razorpay) *</span>
                      <span className="text-[11px] font-normal text-[#7A7A72]">Protected server secret (never exposed to browser)</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showRazorpaySecret ? 'text' : 'password'}
                        value={razorpayConfig.keySecret}
                        onChange={e => setRazorpayConfig({ ...razorpayConfig, keySecret: e.target.value })}
                        placeholder="sec_live_xxxxxxxxxxxxxxxxxxxx"
                        className="w-full pl-3 pr-32 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs font-mono font-medium text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                      />
                      <div className="absolute right-2 top-2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setShowRazorpaySecret(!showRazorpaySecret)}
                          className="px-2 py-1 text-[11px] font-semibold text-[#7A7A72] bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg hover:text-[#2D2D2A]"
                          title={showRazorpaySecret ? 'Hide Secret' : 'Show Secret'}
                        >
                          {showRazorpaySecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(razorpayConfig.keySecret, 'keySecret')}
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#5A5A40] bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg hover:bg-[#F5F2ED] transition-colors flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedKey === 'keySecret' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Merchant Display Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5">
                      Merchant Brand Display Name
                    </label>
                    <input
                      type="text"
                      value={razorpayConfig.merchantName}
                      onChange={e => setRazorpayConfig({ ...razorpayConfig, merchantName: e.target.value })}
                      placeholder="Hotel Natanya Thanjavur"
                      className="w-full px-3 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                    />
                    <p className="text-[11px] text-[#7A7A72] mt-1">
                      This label appears on the customer receipt and bank SMS transaction records.
                    </p>
                  </div>

                  {/* Live Handshake Test */}
                  <div className="pt-4 border-t border-[#E5E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#2D2D2A]">Test Gateway Connectivity</div>
                      <p className="text-[11px] text-[#7A7A72]">Simulate a test order initialization against current Key ID.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleTestRazorpay}
                      disabled={isTestingRazorpay}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#5A5A40] text-[#5A5A40] hover:bg-[#FAF9F6] text-xs font-bold transition-all disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isTestingRazorpay ? 'animate-spin' : ''}`} />
                      <span>{isTestingRazorpay ? 'Verifying...' : 'Test Razorpay Connection'}</span>
                    </button>
                  </div>

                  {razorpayTestStatus && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{razorpayTestStatus}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Guide & Help */}
              <div className="space-y-6">
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-2xl p-6 space-y-4">
                  <h4 className="font-serif text-base font-bold text-[#2D2D2A] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#5A5A40]" />
                    <span>How to get Razorpay Keys</span>
                  </h4>
                  <ol className="text-xs text-[#7A7A72] space-y-3 list-decimal list-inside leading-relaxed">
                    <li>Log in to your <strong>Razorpay Merchant Dashboard</strong>.</li>
                    <li>Navigate to <strong>Settings</strong> &gt; <strong>API Keys</strong> in the left sidebar.</li>
                    <li>Click <strong>Generate Key</strong> (or roll existing keys).</li>
                    <li>Copy the <strong>Key ID</strong> and <strong>Key Secret</strong> into the respective fields here.</li>
                    <li>Click <strong>Save Razorpay Keys</strong> above to make it live for room bookings.</li>
                  </ol>

                  <div className="pt-3 border-t border-[#E5E2D9]">
                    <a
                      href="https://dashboard.razorpay.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A5A40] hover:underline"
                    >
                      <span>Open Razorpay Dashboard</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 text-xs text-emerald-900 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-950">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Instant PMS Booking Sync</span>
                  </div>
                  <p className="text-emerald-800/90 leading-relaxed text-[11px]">
                    Once payment is authorized via Razorpay, the room reservation is instantly generated, locked into the central database, and a digital confirmation voucher is dispatched to the guest's email.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: GOOGLE PAY (UPI) CONFIGURATION */}
        {activeTab === 'gpay' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-row sm:items-center justify-between gap-4 border-b border-[#E5E2D9] pb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                    Instant UPI QR Gateway
                  </span>
                  <span className="text-xs text-[#7A7A72]">Google Pay • PhonePe • BHIM • Paytm</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-[#2D2D2A]">
                  Google Pay (GPay) UPI ID & Automatic QR Code Engine
                </h3>
                <p className="text-xs text-[#7A7A72] mt-1 max-w-2xl">
                  Store your business Google Pay UPI ID. During checkout, an automatic high-resolution QR code is dynamically rendered with the exact bill amount and the transaction note <strong>"Natanya Booking"</strong> for seamless scanning.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveGPaySettings}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Save GPay UPI Settings</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Form Inputs */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E5E2D9] pb-3">
                    <h4 className="font-serif text-base font-bold text-[#2D2D2A] flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#5A5A40]" />
                      <span>Google Pay UPI Configuration</span>
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#2D2D2A]">
                      <input
                        type="checkbox"
                        checked={gpayConfig.isEnabled}
                        onChange={e => setGpayConfig({ ...gpayConfig, isEnabled: e.target.checked })}
                        className="w-4 h-4 text-[#5A5A40] rounded border-gray-300 focus:ring-[#5A5A40]"
                      />
                      <span>Enable GPay on Guest Checkout</span>
                    </label>
                  </div>

                  {/* UPI ID */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5 flex items-center justify-between">
                      <span>Google Pay Merchant UPI ID (VPA) *</span>
                      <span className="text-[11px] font-normal text-[#7A7A72]">e.g. hotelnatanya@okaxis, hotelnatanya@icici</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={gpayConfig.upiId}
                        onChange={e => setGpayConfig({ ...gpayConfig, upiId: e.target.value })}
                        placeholder="hotelnatanya@okaxis"
                        className="w-full pl-3 pr-24 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs font-mono font-bold text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleCopy(gpayConfig.upiId, 'upiId')}
                        className="absolute right-2 top-2 px-2.5 py-1 text-[11px] font-semibold text-[#5A5A40] bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg hover:bg-[#F5F2ED] transition-colors flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedKey === 'upiId' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-[#7A7A72] mt-1">
                      Payments made to this UPI ID are credited directly into Hotel Natanya's current bank account.
                    </p>
                  </div>

                  {/* Payee / Business Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5">
                      Payee / Merchant Name (Registered in Bank)
                    </label>
                    <input
                      type="text"
                      value={gpayConfig.merchantName}
                      onChange={e => setGpayConfig({ ...gpayConfig, merchantName: e.target.value })}
                      placeholder="Hotel Natanya"
                      className="w-full px-3 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                    />
                  </div>

                  {/* Transaction Note */}
                  <div>
                    <label className="block text-xs font-bold text-[#2D2D2A] mb-1.5 flex items-center justify-between">
                      <span>UPI Transaction Note / Purpose *</span>
                      <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-semibold">Configured as Natanya Booking</span>
                    </label>
                    <input
                      type="text"
                      value={gpayConfig.transactionNote}
                      onChange={e => setGpayConfig({ ...gpayConfig, transactionNote: e.target.value })}
                      placeholder="Natanya Booking"
                      className="w-full px-3 py-2.5 bg-white border border-[#E5E2D9] rounded-xl text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] shadow-sm"
                    />
                    <p className="text-[11px] text-[#7A7A72] mt-1">
                      This label is automatically embedded into the QR code so guests see "Natanya Booking" on their GPay screen.
                    </p>
                  </div>

                  {/* Real-time Intent URI Preview */}
                  <div className="p-4 rounded-xl bg-white border border-[#E5E2D9] space-y-2">
                    <div className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
                      Generated Dynamic UPI Protocol String (Live Preview)
                    </div>
                    <div className="p-2.5 bg-[#FAF9F6] rounded-lg font-mono text-[11px] text-[#2D2D2A] break-all border border-[#E5E2D9]">
                      upi://pay?pa={gpayConfig.upiId || 'hotelnatanya@okaxis'}&pn={encodeURIComponent(gpayConfig.merchantName || 'Hotel Natanya')}&am=AMOUNT&cu=INR&tn={encodeURIComponent(gpayConfig.transactionNote || 'Natanya Booking')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live QR Code Preview */}
              <div className="space-y-6">
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-2xl p-6 text-center space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    <QrCode className="w-5 h-5 text-[#5A5A40]" />
                    <h4 className="font-serif text-base font-bold text-[#2D2D2A]">
                      Live QR Code Generation Preview
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#7A7A72]">
                    Simulated sample for ₹4,500.00 with current UPI ID
                  </p>

                  <div className="bg-white p-4 rounded-2xl border border-[#E5E2D9] shadow-inner inline-block mx-auto">
                    {gpayAdminQrDataUrl ? (
                      <img
                        src={gpayAdminQrDataUrl}
                        alt="Google Pay UPI QR Code"
                        className="w-48 h-48 mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="w-48 h-48 flex items-center justify-center text-xs text-[#7A7A72]">
                        Generating QR Code...
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#2D2D2A]">
                      UPI ID: <span className="font-mono text-[#5A5A40]">{gpayConfig.upiId}</span>
                    </div>
                    <div className="text-[11px] text-[#7A7A72]">
                      Note: <span className="font-semibold text-[#2D2D2A]">{gpayConfig.transactionNote}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E2D9] text-[11px] text-[#7A7A72] text-left space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-[#2D2D2A]">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Automatic Amount Locking</span>
                    </div>
                    <p>The QR code generated for the guest embeds their exact room total and tax. No manual amount typing is required by the customer.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
