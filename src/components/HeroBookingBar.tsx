import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Users, 
  Tag, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Award, 
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  BedDouble,
  Maximize2,
  ArrowRight,
  ChevronDown,
  Check
} from 'lucide-react';
import { SearchParams, RoomType, RatePlan } from '../types';
import { PROMO_CODES, HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface HeroBookingBarProps {
  searchParams: SearchParams;
  onUpdateParams: (newParams: Partial<SearchParams>) => void;
  onSearchRooms: () => void;
  onOpenCalendarModal: () => void;
  appliedPromo: { code: string; discountPercent: number; label: string } | null;
  onApplyPromo: (code: string) => Promise<boolean>;
  loading: boolean;
  rooms?: RoomType[];
  currency?: CurrencyCode;
  onSelectRoomAndPlan?: (room: RoomType, plan: RatePlan) => void;
}

export const HeroBookingBar: React.FC<HeroBookingBarProps> = ({
  searchParams,
  onUpdateParams,
  onSearchRooms,
  onOpenCalendarModal,
  appliedPromo,
  onApplyPromo,
  loading,
  rooms = [],
  currency = 'INR' as CurrencyCode,
  onSelectRoomAndPlan
}) => {
  const [promoInput, setPromoInput] = useState(searchParams.promoCode || '');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [guestDropdownOpen, setGuestDropdownOpen] = useState(false);
  const [roomTypeDropdownOpen, setRoomTypeDropdownOpen] = useState(false);

  // Selected room type id from searchParams or local default
  const selectedRoomId = searchParams.selectedRoomTypeId || 'all';
  const selectedRoom = rooms.find(r => r.id === selectedRoomId);

  // Calculate nights
  const d1 = new Date(searchParams.checkIn);
  const d2 = new Date(searchParams.checkOut);
  const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

  const handleApplyPromoCode = async (codeToUse?: string) => {
    const code = (codeToUse || promoInput).trim().toUpperCase();
    if (!code) {
      setPromoError('Please enter a valid coupon code.');
      return;
    }
    setPromoError(null);
    setPromoSuccess(null);
    setIsApplyingPromo(true);

    try {
      const success = await onApplyPromo(code);
      if (success) {
        setPromoSuccess(`Promo code ${code} applied successfully!`);
        onUpdateParams({ promoCode: code });
      } else {
        setPromoError('Invalid promo code. Try NATANYA10 or TEMPLEVIP.');
      }
    } catch (e) {
      setPromoError('Failed to verify promo code.');
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleQuickPreset = (presetNights: number, promoPreset?: string) => {
    const today = new Date();
    const checkInDate = new Date(today);
    checkInDate.setDate(today.getDate() + 1);
    
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkInDate.getDate() + presetNights);

    const checkInStr = checkInDate.toISOString().split('T')[0];
    const checkOutStr = checkOutDate.toISOString().split('T')[0];

    onUpdateParams({
      checkIn: checkInStr,
      checkOut: checkOutStr
    });

    if (promoPreset) {
      setPromoInput(promoPreset);
      handleApplyPromoCode(promoPreset);
    }
  };

  const handleSelectRoomType = (roomId: string) => {
    onUpdateParams({ selectedRoomTypeId: roomId });
    setRoomTypeDropdownOpen(false);
  };

  // Selected room pricing calculations
  const discountMultiplier = appliedPromo ? (1 - appliedPromo.discountPercent / 100) : 1.0;
  const selectedRoomNightlyRate = selectedRoom 
    ? Math.round((selectedRoom.discountedPrice || selectedRoom.basePrice) * discountMultiplier) 
    : Math.round(2790 * discountMultiplier);
  const selectedRoomTotalStay = selectedRoomNightlyRate * nights * searchParams.rooms;

  // Capacity validation warning if guests exceed room capacity
  const totalGuests = searchParams.adults + searchParams.children;
  const roomMaxCapacity = selectedRoom ? ((selectedRoom.maxAdults || 2) + (selectedRoom.maxChildren || 0)) * searchParams.rooms : 4;
  const exceedsCapacity = selectedRoom && searchParams.adults > (selectedRoom.maxAdults * searchParams.rooms);

  return (
    <div className="relative">
      {/* Visual Background with Luxury Hospitality Ambiance */}
      <div className="relative min-h-[520px] flex items-center justify-center bg-[#3D3D30] overflow-hidden">
        {/* Rich background image with warm natural tones gradient overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 transform scale-105 transition-transform duration-1000"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2D2D22] via-[#38382A]/80 to-[#2D2D22]/90" />

        {/* Ambient Warm Glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D4A373]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-[#5A5A40]/25 rounded-full blur-3xl pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          {/* Subtle Heritage Crest */}
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#5A5A40]/40 border border-[#D4A373]/40 text-[#FAF9F6] text-xs font-semibold mb-6 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>Official Direct Booking Portal</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-[#FAF9F6] tracking-tight leading-tight max-w-4xl mx-auto">
            Experience Refined Heritage in the Heart of{' '}
            <span className="text-[#D4A373] italic">
              Thanjavur
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#E5E2D9] max-w-2xl mx-auto font-normal leading-relaxed">
            Minutes from the iconic Brihadeeswara Big Temple. Enjoy plush suites, multi-cuisine fine dining at Aura, 
            and guaranteed best rates with instant direct reservation confirmation.
          </p>

          {/* Quick Value Highlights */}
          <div className="mt-6 flex flex-wrap justify-center items-center gap-6 text-xs text-[#FAF9F6]/90">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
              <span>Instant Confirmation Email</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D4A373]" />
              <span>Best Direct Rate Guarantee</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#D4A373]" />
              <span>2.5 km from Big Temple</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D4A373]" />
              <span>24/7 Concierge Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Responsive Booking Calendar Bar */}
      <div 
        id="booking-calendar-bar" 
        className="relative z-20 max-w-6xl mx-auto px-4 -mt-20 sm:-mt-16 mb-12"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-[#E5E2D9] p-4 sm:p-6 backdrop-blur-xl">
          {/* Quick Presets Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E5E2D9] text-xs">
            <div className="flex items-center gap-2 text-[#7A7A72] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Quick Stay Packages:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleQuickPreset(2, 'NATANYA10')}
                className="px-3 py-1 rounded-full bg-[#F5F2ED] hover:bg-[#E5E2D9] text-[#5A5A40] border border-[#E5E2D9] transition-colors font-semibold cursor-pointer"
              >
                Weekend Getaway (2 Nights) + 10% Off
              </button>
              <button
                onClick={() => handleQuickPreset(3, 'TEMPLEVIP')}
                className="px-3 py-1 rounded-full bg-[#FAF9F6] hover:bg-[#F5F2ED] text-[#2D2D2A] border border-[#E5E2D9] transition-colors font-semibold cursor-pointer"
              >
                Temple Heritage Tour (3 Nights) + 15% Off
              </button>
              <button
                onClick={() => handleQuickPreset(4, 'LONGSTAY')}
                className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#F5F2ED] hover:bg-[#E5E2D9] text-[#5A5A40] border border-[#E5E2D9] transition-colors font-semibold cursor-pointer"
              >
                Extended Stay (4+ Nights) + 20% Off
              </button>
            </div>
          </div>

          {/* Core Booking Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            {/* Check-In & Check-Out Date Trigger */}
            <div 
              onClick={onOpenCalendarModal}
              className="sm:col-span-1 lg:col-span-3 bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-[#5A5A40] p-3 rounded-xl cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between text-xs text-[#7A7A72] mb-1">
                <span className="font-bold uppercase tracking-wider text-[11px] text-[#5A5A40]">Check-In / Out</span>
                <span className="bg-[#F5F2ED] text-[#5A5A40] px-2 py-0.5 rounded-full font-bold text-[10px] border border-[#E5E2D9]">
                  {nights} {nights === 1 ? 'Night' : 'Nights'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#2D2D2A]">
                <CalendarIcon className="w-5 h-5 text-[#5A5A40] shrink-0 group-hover:scale-105 transition-transform" />
                <div className="flex items-center gap-1.5 font-semibold text-xs sm:text-sm">
                  <span className="text-[#2D2D2A]">
                    {new Date(searchParams.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-[#A3A398]">→</span>
                  <span className="text-[#2D2D2A]">
                    {new Date(searchParams.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Guests & Room Configuration Dropdown */}
            <div className="sm:col-span-1 lg:col-span-3 relative">
              <div 
                onClick={() => {
                  setGuestDropdownOpen(!guestDropdownOpen);
                  setRoomTypeDropdownOpen(false);
                }}
                className="bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-[#5A5A40] p-3 rounded-xl cursor-pointer transition-all group"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[11px] text-[#5A5A40] mb-1">
                  Guests & Rooms
                </div>
                <div className="flex items-center gap-2 text-[#2D2D2A]">
                  <Users className="w-5 h-5 text-[#5A5A40] shrink-0 group-hover:scale-105 transition-transform" />
                  <span className="text-xs sm:text-sm font-semibold text-[#2D2D2A] truncate">
                    {searchParams.adults} Adults, {searchParams.children} Children • {searchParams.rooms} Rm
                  </span>
                </div>
              </div>

              {/* Guests Selector Popover */}
              {guestDropdownOpen && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-[#E5E2D9] p-4 z-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#2D2D2A]">Adults</p>
                      <p className="text-xs text-[#7A7A72]">Ages 12 and above</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateParams({ adults: Math.max(1, searchParams.adults - 1) })}
                        disabled={searchParams.adults <= 1}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.adults}</span>
                      <button
                        onClick={() => onUpdateParams({ adults: Math.min(8, searchParams.adults + 1) })}
                        disabled={searchParams.adults >= 8}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E2D9]">
                    <div>
                      <p className="text-sm font-bold text-[#2D2D2A]">Children</p>
                      <p className="text-xs text-[#7A7A72]">Ages 0 to 11</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateParams({ children: Math.max(0, searchParams.children - 1) })}
                        disabled={searchParams.children <= 0}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.children}</span>
                      <button
                        onClick={() => onUpdateParams({ children: Math.min(4, searchParams.children + 1) })}
                        disabled={searchParams.children >= 4}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E2D9]">
                    <div>
                      <p className="text-sm font-bold text-[#2D2D2A]">Rooms</p>
                      <p className="text-xs text-[#7A7A72]">Number of rooms</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateParams({ rooms: Math.max(1, searchParams.rooms - 1) })}
                        disabled={searchParams.rooms <= 1}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.rooms}</span>
                      <button
                        onClick={() => onUpdateParams({ rooms: Math.min(5, searchParams.rooms + 1) })}
                        disabled={searchParams.rooms >= 5}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setGuestDropdownOpen(false)}
                    className="w-full mt-2 py-2 bg-[#5A5A40] text-white font-semibold text-xs rounded-lg hover:bg-[#4A4A35] transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    Apply Guest Count
                  </button>
                </div>
              )}
            </div>

            {/* Room Types & Capacity Selection Dropdown */}
            <div className="sm:col-span-1 lg:col-span-4 relative">
              <div 
                onClick={() => {
                  setRoomTypeDropdownOpen(!roomTypeDropdownOpen);
                  setGuestDropdownOpen(false);
                }}
                className="bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-[#5A5A40] p-3 rounded-xl cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between text-xs text-[#7A7A72] mb-1">
                  <span className="font-bold uppercase tracking-wider text-[11px] text-[#5A5A40]">Room Type & Capacity</span>
                  <span className="text-[10px] text-[#D4A373] font-bold">
                    {selectedRoom ? `${selectedRoom.maxAdults}A Max` : '6 Types'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[#2D2D2A]">
                  <div className="flex items-center gap-2 truncate">
                    <BedDouble className="w-5 h-5 text-[#5A5A40] shrink-0 group-hover:scale-105 transition-transform" />
                    <span className="text-xs sm:text-sm font-semibold text-[#2D2D2A] truncate">
                      {selectedRoom ? selectedRoom.name : 'All Room Types (Compare Rates)'}
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-[#7A7A72] shrink-0 transition-transform ${roomTypeDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* Room Types & Capacity Popover Listing */}
              {roomTypeDropdownOpen && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-[#E5E2D9] p-3 z-50 max-h-80 overflow-y-auto space-y-2 animate-fadeIn">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A5A40] px-2 py-1 border-b border-[#E5E2D9]">
                    Select Room Category & Capacity:
                  </div>

                  {/* All Types option */}
                  <div
                    onClick={() => handleSelectRoomType('all')}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      selectedRoomId === 'all'
                        ? 'bg-[#FAF9F6] border-[#5A5A40] ring-1 ring-[#5A5A40]'
                        : 'bg-white border-[#E5E2D9] hover:bg-[#F5F2ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2D2D2A]">All Room Types (Browse & Compare)</span>
                      <span className="text-[10px] text-[#5A5A40] font-semibold">From {formatPrice(2790, currency)}/nt</span>
                    </div>
                    <p className="text-[10px] text-[#7A7A72] mt-0.5">Explore full catalog with all category options</p>
                  </div>

                  {/* Individual Room Types */}
                  {rooms.map(room => {
                    const isSelected = selectedRoomId === room.id;
                    const nightlyPrice = Math.round((room.discountedPrice || room.basePrice) * discountMultiplier);

                    return (
                      <div
                        key={room.id}
                        onClick={() => handleSelectRoomType(room.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#FAF9F6] border-[#5A5A40] ring-1 ring-[#5A5A40]'
                            : 'bg-white border-[#E5E2D9] hover:bg-[#F5F2ED]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-[#2D2D2A]">{room.name}</span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#E5E2D9] text-[#5A5A40] font-bold">
                                {room.category}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-[#7A7A72] mt-0.5">
                              <span className="font-semibold text-[#5A5A40]">Capacity: Max {room.maxAdults} Adults{room.maxChildren ? `, ${room.maxChildren} Child` : ''}</span>
                              <span>•</span>
                              <span>{room.bedType}</span>
                              <span>•</span>
                              <span>{room.roomSize}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-[#5A5A40] block">
                              {formatPrice(nightlyPrice, currency)}
                            </span>
                            <span className="text-[9px] text-[#7A7A72]">/ night</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Check Rates / Explore Button */}
            <div className="sm:col-span-1 lg:col-span-2">
              <button
                onClick={onSearchRooms}
                disabled={loading}
                className="w-full h-full min-h-[48px] sm:min-h-[52px] flex items-center justify-center gap-2 px-4 py-3 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Search className="w-4 h-4 text-white" />
                <span>{loading ? 'Checking...' : 'Check Rates'}</span>
              </button>
            </div>
          </div>

          {/* Selected Room Type & Live Calculated Rate Showcase Card */}
          {selectedRoom && (
            <div className="mt-4 p-3 sm:p-4 rounded-xl bg-[#FAF9F6] border border-[#5A5A40]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fadeIn">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 rounded-lg bg-[#5A5A40] text-[#D4A373] shrink-0">
                  <BedDouble className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm sm:text-base font-serif font-bold text-[#2D2D2A]">
                      {selectedRoom.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] text-[10px] font-bold uppercase">
                      {selectedRoom.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#7A7A72] mt-0.5">
                    <span className="font-semibold text-[#2D2D2A]">
                      Room Capacity: Max {selectedRoom.maxAdults} Adults{selectedRoom.maxChildren ? `, ${selectedRoom.maxChildren} Child` : ''}
                    </span>
                    <span>•</span>
                    <span>{selectedRoom.bedType}</span>
                    <span>•</span>
                    <span>{selectedRoom.roomSize}</span>
                    <span>•</span>
                    <span className="text-[#5A5A40] font-semibold">{selectedRoom.availableCount} Available</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-[#E5E2D9]">
                <div className="text-left md:text-right">
                  <div className="text-[11px] text-[#7A7A72]">
                    Rate for <strong className="text-[#2D2D2A]">{nights} {nights === 1 ? 'Night' : 'Nights'}</strong> ({searchParams.rooms} Room):
                  </div>
                  <div className="flex items-baseline gap-1.5 md:justify-end">
                    <span className="text-lg sm:text-xl font-serif font-bold text-[#5A5A40]">
                      {formatPrice(selectedRoomTotalStay, currency)}
                    </span>
                    <span className="text-[11px] text-[#7A7A72]">
                      ({formatPrice(selectedRoomNightlyRate, currency)}/nt)
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (onSelectRoomAndPlan && selectedRoom.ratePlans.length > 0) {
                      onSelectRoomAndPlan(selectedRoom, selectedRoom.ratePlans[0]);
                    } else {
                      onSearchRooms();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5A5A40] hover:bg-[#4A4A35] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-xs shrink-0 cursor-pointer"
                >
                  <span>Reserve Room</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Capacity Alert if Guest Count Exceeds Room Capacity */}
          {exceedsCapacity && (
            <div className="mt-3 flex items-center gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-300 p-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Capacity Notice:</strong> {searchParams.adults} Adults selected. {selectedRoom?.name} accommodates max {selectedRoom?.maxAdults} Adults. Consider selecting 2 rooms or upgrading to our <strong>Natanya Luxury Suite</strong> or <strong>Royal Family Suite</strong>.
              </span>
            </div>
          )}

          {/* Promo Code Input & Badges */}
          <div className="mt-3 pt-3 border-t border-[#E5E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Tag className="w-4 h-4 text-[#5A5A40] shrink-0" />
              <span className="font-bold text-[#5A5A40] uppercase tracking-wider text-[11px]">Promo Code:</span>
              <div className="flex items-center gap-1 flex-1 sm:flex-initial">
                <input
                  type="text"
                  value={promoInput}
                  onChange={e => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="e.g. NATANYA10"
                  className="px-2 py-1 bg-[#FAF9F6] border border-[#E5E2D9] rounded-md text-xs font-semibold uppercase tracking-wider text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] w-28"
                />
                <button
                  onClick={() => handleApplyPromoCode()}
                  disabled={isApplyingPromo || !promoInput.trim()}
                  className="px-2.5 py-1 bg-[#5A5A40] hover:bg-[#4A4A35] text-white font-bold text-[11px] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isApplyingPromo ? '...' : 'Apply'}
                </button>
              </div>
            </div>

            {appliedPromo && (
              <div className="flex items-center gap-1.5 text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{appliedPromo.label} applied ({appliedPromo.discountPercent}% OFF)</span>
              </div>
            )}
          </div>

          {/* Promo Feedback Messages */}
          {promoError && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-700 font-medium bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{promoError}</span>
            </div>
          )}
          {promoSuccess && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5A5A40] font-medium bg-[#F5F2ED] border border-[#E5E2D9] px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5A5A40]" />
              <span>{promoSuccess} — Enjoy special discounted rates!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
