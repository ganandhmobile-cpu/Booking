import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroBookingBar } from './components/HeroBookingBar';
import { RealTimeAvailabilityCalendar } from './components/RealTimeAvailabilityCalendar';
import { BookingCalendarModal } from './components/BookingCalendarModal';
import { RoomCatalog } from './components/RoomCatalog';
import { BookingModal } from './components/BookingModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { EmailViewerModal } from './components/EmailViewerModal';
import { UserStayDashboard } from './components/UserStayDashboard';
import { GuestSupportChat } from './components/GuestSupportChat';
import { AmenitiesSection } from './components/AmenitiesSection';
import { AdminPortal } from './components/AdminPortal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { GuestAuthModal } from './components/GuestAuthModal';
import { GuestProfileModal } from './components/GuestProfileModal';
import { Footer } from './components/Footer';

import { RoomType, RatePlan, SearchParams, BookingRecord, GuestUser } from './types';
import { CurrencyCode } from './utils/currency';
import { PROMO_CODES } from './data/hotelData';
import { ArrowLeft, Shield, Sparkles, Building2, User, LogOut } from 'lucide-react';

export default function App() {
  // Navigation & View States
  const [currentView, setCurrentView] = useState<'home' | 'admin'>('home');
  const [activeTab, setActiveTab] = useState('rooms');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  // Modals States
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [isEmailViewerOpen, setIsEmailViewerOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isGuestAuthOpen, setIsGuestAuthOpen] = useState(false);
  const [isGuestProfileOpen, setIsGuestProfileOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Authenticated Admin State with local storage persistence
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('natanya_admin_authenticated');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  // Authenticated Guest State with local storage persistence
  const [guestUser, setGuestUser] = useState<GuestUser | null>(() => {
    try {
      const saved = localStorage.getItem('natanya_guest_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Selected Booking Entity States
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [selectedRatePlan, setSelectedRatePlan] = useState<RatePlan | null>(null);
  const [latestBooking, setLatestBooking] = useState<BookingRecord | null>(null);
  const [latestEmailDispatch, setLatestEmailDispatch] = useState<any>(null);

  // Search Parameters State (Defaults to tomorrow + 2 nights)
  const getInitialDates = () => {
    const today = new Date();
    const d1 = new Date(today);
    d1.setDate(today.getDate() + 1);
    const d2 = new Date(d1);
    d2.setDate(d1.getDate() + 2);

    return {
      checkIn: d1.toISOString().split('T')[0],
      checkOut: d2.toISOString().split('T')[0]
    };
  };

  const initialDates = getInitialDates();
  const [searchParams, setSearchParams] = useState<SearchParams>({
    checkIn: initialDates.checkIn,
    checkOut: initialDates.checkOut,
    adults: 2,
    children: 0,
    rooms: 1,
    promoCode: ''
  });

  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    label: string;
  } | null>(null);

  // Room Inventory State - strictly fetched from WinCloud PMS ARI API
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [pmsMeta, setPmsMeta] = useState<{
    endpoint?: string;
    propertyCode?: string;
    syncedAt?: string;
    latencyMs?: number;
  } | null>(null);

  // Calculate nights
  const d1 = new Date(searchParams.checkIn);
  const d2 = new Date(searchParams.checkOut);
  const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

  // Fetch Rooms from WinCloud PMS API
  const fetchPmsRooms = async (params = searchParams) => {
    setLoadingRooms(true);
    try {
      const query = new URLSearchParams({
        checkIn: params.checkIn,
        checkOut: params.checkOut,
        adults: params.adults.toString(),
        children: params.children.toString(),
        rooms: params.rooms.toString()
      });
      if (params.promoCode) {
        query.append('promoCode', params.promoCode);
      }

      const res = await fetch(`/api/pms/rooms?${query.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.rooms)) {
        setRooms(data.rooms);
        setPmsMeta({
          endpoint: data.endpoint,
          propertyCode: data.propertyCode,
          syncedAt: data.syncedAt,
          latencyMs: data.latencyMs
        });
      }
    } catch (e) {
      console.error('Error fetching WinCloud PMS rooms', e);
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    fetchPmsRooms();
  }, []);

  // Update Search Params Handler
  const handleUpdateSearchParams = (newParams: Partial<SearchParams>) => {
    const updated = { ...searchParams, ...newParams };
    setSearchParams(updated);
    fetchPmsRooms(updated);
  };

  // Promo Code Handler
  const handleApplyPromo = async (code: string): Promise<boolean> => {
    const matched = PROMO_CODES[code.toUpperCase()];
    if (matched) {
      setAppliedPromo({
        code: code.toUpperCase(),
        discountPercent: matched.discountPercent,
        label: matched.label
      });
      handleUpdateSearchParams({ promoCode: code.toUpperCase() });
      return true;
    }
    return false;
  };

  // Admin Authentication Handlers
  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    localStorage.setItem('natanya_admin_authenticated', 'true');
    setIsAdminLoginOpen(false);
    setCurrentView('admin');
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem('natanya_admin_authenticated');
    setCurrentView('home');
  };

  // Guest Authentication Handlers
  const handleGuestLoginSuccess = (guest: GuestUser) => {
    setGuestUser(guest);
    localStorage.setItem('natanya_guest_user', JSON.stringify(guest));
    setIsGuestAuthOpen(false);
    setIsGuestProfileOpen(true); // Direct navigation to guest dashboard on validation
    
    // Auto apply member discount if no other promo is active
    if (!appliedPromo) {
      setAppliedPromo({
        code: 'NATANYA_MEMBER',
        discountPercent: 5,
        label: 'Natanya Direct Privilege (5% OFF)'
      });
    }
  };

  const handleGuestLogout = () => {
    setGuestUser(null);
    localStorage.removeItem('natanya_guest_user');
    setIsGuestProfileOpen(false);
  };

  // Trigger Booking Modal
  const handleSelectRoomAndPlan = (room: RoomType, plan: RatePlan) => {
    setSelectedRoom(room);
    setSelectedRatePlan(plan);
    setIsBookingModalOpen(true);
  };

  // Select dates and trigger from the Real-time Availability Calendar
  const handleSelectDatesAndBookFromCalendar = (checkIn: string, checkOut: string, roomTypeId?: string) => {
    handleUpdateSearchParams({ checkIn, checkOut });
    if (roomTypeId && roomTypeId !== 'all') {
      const targetRoom = rooms.find(r => r.id === roomTypeId);
      if (targetRoom && targetRoom.ratePlans.length > 0) {
        setSelectedRoom(targetRoom);
        setSelectedRatePlan(targetRoom.ratePlans[0]);
        setIsBookingModalOpen(true);
        return;
      }
    }
    const el = document.getElementById('rooms-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  // Booking Finished Handler
  const handleBookingComplete = (booking: BookingRecord, emailDispatch: any) => {
    setLatestBooking(booking);
    setLatestEmailDispatch(emailDispatch);
    setIsBookingModalOpen(false);
    setIsConfirmationOpen(true);
    // Refresh rooms inventory
    fetchPmsRooms();
  };

  // Select booking for voucher from dashboard
  const handleSelectBookingForVoucher = (booking: BookingRecord) => {
    setLatestBooking(booking);
    setIsDashboardOpen(false);
    setIsGuestProfileOpen(false);
    setIsConfirmationOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D2D2A] flex flex-col font-sans selection:bg-[#D4A373] selection:text-white">
      {/* Top Luxury Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentView={currentView}
        setCurrentView={setCurrentView}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        guestUser={guestUser}
        onOpenGuestAuth={() => setIsGuestAuthOpen(true)}
        onOpenGuestProfile={() => setIsGuestProfileOpen(true)}
        currency={currency}
        setCurrency={setCurrency}
        onCurrencyChange={setCurrency}
        onOpenMyStays={() => setIsDashboardOpen(true)}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onOpenPmsInspector={() => {
          const el = document.getElementById('availability-calendar-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenBookingCalendar={() => {
          const el = document.getElementById('booking-calendar-bar');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* View Switcher: Admin Portal or Guest Storefront */}
      {currentView === 'admin' ? (
        <div className="flex-1 bg-[#F5F2ED] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentView('home')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E5E2D9] text-[#5A5A40] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF9F6] transition-colors shadow-2xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Guest Storefront</span>
              </button>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-100/80 border border-amber-300 text-amber-900 text-xs font-semibold">
                <Shield className="w-3.5 h-3.5 text-amber-700" />
                <span>Hotel Administration Mode (Authenticated)</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">Hotel Natanya Backoffice</p>
                <p className="text-[11px] text-[#7A7A72]">Central Property Management • Live Master Store</p>
              </div>
              <button
                onClick={handleAdminLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit Admin</span>
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AdminPortal
              rooms={rooms}
              onUpdateRooms={(updated) => setRooms(updated)}
              currency={currency}
              onOpenEmailViewer={(emailData) => {
                setLatestBooking(emailData);
                setIsEmailViewerOpen(true);
              }}
              onLogout={handleAdminLogout}
            />
          </div>
        </div>
      ) : (
        <main className="flex-1">
          {/* Hero Section & Booking Bar */}
          <HeroBookingBar
            searchParams={searchParams}
            onUpdateParams={handleUpdateSearchParams}
            onSearchRooms={() => {
              fetchPmsRooms();
              const el = document.getElementById('rooms-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenCalendarModal={() => setIsCalendarOpen(true)}
            appliedPromo={appliedPromo}
            onApplyPromo={handleApplyPromo}
            loading={loadingRooms}
            rooms={rooms}
            currency={currency}
            onSelectRoomAndPlan={handleSelectRoomAndPlan}
          />

          {/* Rooms Availability Calendar Section */}
          <div id="availability-calendar-section" className="py-12 bg-[#F5F2ED] border-y border-[#E5E2D9]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#5A5A40] mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>Direct Property Connectivity</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2D2A]">
                  Rooms Availability & Rates
                </h2>
                <p className="text-xs sm:text-sm text-[#7A7A72] mt-1 max-w-3xl">
                  Inspect day-by-day availability and direct tariff pricing. Select any date range to dynamically update your reservation inquiry or book instantly.
                </p>
              </div>

              <RealTimeAvailabilityCalendar
                rooms={rooms}
                currency={currency}
                onSelectDatesAndBook={handleSelectDatesAndBookFromCalendar}
                onOpenBookingModal={(room) => {
                  if (room.ratePlans.length > 0) {
                    handleSelectRoomAndPlan(room, room.ratePlans[0]);
                  }
                }}
              />
            </div>
          </div>

          {/* Live Rooms Catalog */}
          <RoomCatalog
            rooms={rooms}
            searchParams={searchParams}
            onSelectRoomAndPlan={handleSelectRoomAndPlan}
            currency={currency}
            nights={nights}
            loading={loadingRooms}
            pmsMeta={pmsMeta || undefined}
          />

          {/* Hotel Amenities, Fine Dining & Nearby Attractions */}
          <AmenitiesSection
            onOpenBooking={() => {
              const el = document.getElementById('booking-calendar-bar');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenChat={() => setIsChatOpen(true)}
          />
        </main>
      )}

      {/* Footer with Hotel Contact Details */}
      <Footer
        onOpenBooking={() => {
          if (currentView === 'admin') setCurrentView('home');
          const el = document.getElementById('booking-calendar-bar');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Admin Executive Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Guest Authentication Modal (Sign In / Register) */}
      <GuestAuthModal
        isOpen={isGuestAuthOpen}
        onClose={() => setIsGuestAuthOpen(false)}
        onLoginSuccess={handleGuestLoginSuccess}
        initialMode="register"
      />

      {/* Guest Membership Profile & Past Bookings Modal */}
      {guestUser && (
        <GuestProfileModal
          isOpen={isGuestProfileOpen}
          onClose={() => setIsGuestProfileOpen(false)}
          guest={guestUser}
          onLogout={handleGuestLogout}
          currency={currency}
          onOpenEmailViewer={(booking) => {
            setLatestBooking(booking);
            setIsEmailViewerOpen(true);
          }}
          onBookRoomClick={() => {
            setIsGuestProfileOpen(false);
            const el = document.getElementById('rooms-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onModifyBooking={handleSelectBookingForVoucher}
        />
      )}

      {/* Interactive Booking Calendar Modal */}
      <BookingCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        checkIn={searchParams.checkIn}
        checkOut={searchParams.checkOut}
        onSelectDates={(checkIn, checkOut, selectedRoomId) => {
          handleUpdateSearchParams({ 
            checkIn, 
            checkOut,
            ...(selectedRoomId ? { selectedRoomTypeId: selectedRoomId } : {})
          });
        }}
        currency={currency}
        rooms={rooms}
        initialRoomId={searchParams.selectedRoomTypeId || 'all'}
      />

      {/* Complete Reservation & Payment Drawer */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        room={selectedRoom}
        ratePlan={selectedRatePlan}
        searchParams={searchParams}
        currency={currency}
        guestUser={guestUser}
        onBookingComplete={handleBookingComplete}
      />

      {/* Instant Confirmation & Voucher Modal */}
      <ConfirmationModal
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        booking={latestBooking}
        emailDispatch={latestEmailDispatch}
        onViewEmail={() => {
          setIsConfirmationOpen(false);
          setIsEmailViewerOpen(true);
        }}
        onGoToDashboard={() => {
          setIsConfirmationOpen(false);
          if (guestUser) {
            setIsGuestProfileOpen(true);
          } else {
            setIsDashboardOpen(true);
          }
        }}
        currency={currency}
      />

      {/* Instant Confirmation Email Simulator Modal */}
      <EmailViewerModal
        isOpen={isEmailViewerOpen}
        onClose={() => setIsEmailViewerOpen(false)}
        booking={latestBooking}
        currency={currency}
      />

      {/* Personalized My Stay Dashboard (PNR Lookup) */}
      <UserStayDashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        currency={currency}
        onSelectBookingForVoucher={handleSelectBookingForVoucher}
      />

      {/* 24/7 AI Guest Support Concierge Chat */}
      <GuestSupportChat
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        onOpenBooking={() => {
          setIsChatOpen(false);
          const el = document.getElementById('booking-calendar-bar');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
}

