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
  AlertCircle
} from 'lucide-react';
import { SearchParams } from '../types';
import { PROMO_CODES, HOTEL_CONTACT } from '../data/hotelData';

interface HeroBookingBarProps {
  searchParams: SearchParams;
  onUpdateParams: (newParams: Partial<SearchParams>) => void;
  onSearchRooms: () => void;
  onOpenCalendarModal: () => void;
  appliedPromo: { code: string; discountPercent: number; label: string } | null;
  onApplyPromo: (code: string) => Promise<boolean>;
  loading: boolean;
}

export const HeroBookingBar: React.FC<HeroBookingBarProps> = ({
  searchParams,
  onUpdateParams,
  onSearchRooms,
  onOpenCalendarModal,
  appliedPromo,
  onApplyPromo,
  loading
}) => {
  const [promoInput, setPromoInput] = useState(searchParams.promoCode || '');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [guestDropdownOpen, setGuestDropdownOpen] = useState(false);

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
            <span>Official WinCloud PMS Real-Time Direct Booking Portal</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-[#FAF9F6] tracking-tight leading-tight max-w-4xl mx-auto">
            Experience Refined Heritage in the Heart of{' '}
            <span className="text-[#D4A373] italic">
              Thanjavur
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#E5E2D9] max-w-2xl mx-auto font-normal leading-relaxed">
            Minutes from the iconic Brihadeeswara Big Temple. Enjoy plush suites, multi-cuisine fine dining at Aura, 
            and guaranteed best rates with instant WinCloud PMS reservation confirmation.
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
                className="px-3 py-1 rounded-full bg-[#F5F2ED] hover:bg-[#E5E2D9] text-[#5A5A40] border border-[#E5E2D9] transition-colors font-semibold"
              >
                Weekend Getaway (2 Nights) + 10% Off
              </button>
              <button
                onClick={() => handleQuickPreset(3, 'TEMPLEVIP')}
                className="px-3 py-1 rounded-full bg-[#FAF9F6] hover:bg-[#F5F2ED] text-[#2D2D2A] border border-[#E5E2D9] transition-colors font-semibold"
              >
                Temple Heritage Tour (3 Nights) + 15% Off
              </button>
              <button
                onClick={() => handleQuickPreset(4, 'LONGSTAY')}
                className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#F5F2ED] hover:bg-[#E5E2D9] text-[#5A5A40] border border-[#E5E2D9] transition-colors font-semibold"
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
              className="sm:col-span-1 lg:col-span-4 bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-[#5A5A40] p-3 rounded-xl cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between text-xs text-[#7A7A72] mb-1">
                <span className="font-bold uppercase tracking-wider text-[11px] text-[#5A5A40]">Check-In / Check-Out</span>
                <span className="bg-[#F5F2ED] text-[#5A5A40] px-2 py-0.5 rounded-full font-bold text-[10px] border border-[#E5E2D9]">
                  {nights} {nights === 1 ? 'Night' : 'Nights'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#2D2D2A]">
                <CalendarIcon className="w-5 h-5 text-[#5A5A40] shrink-0 group-hover:scale-105 transition-transform" />
                <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm lg:text-base">
                  <span className="text-[#2D2D2A]">
                    {new Date(searchParams.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}
                  </span>
                  <span className="text-[#A3A398]">→</span>
                  <span className="text-[#2D2D2A]">
                    {new Date(searchParams.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Guests & Room Configuration Dropdown */}
            <div className="sm:col-span-1 lg:col-span-3 relative">
              <div 
                onClick={() => setGuestDropdownOpen(!guestDropdownOpen)}
                className="bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-[#5A5A40] p-3 rounded-xl cursor-pointer transition-all group"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[11px] text-[#5A5A40] mb-1">
                  Guests & Rooms
                </div>
                <div className="flex items-center gap-2 text-[#2D2D2A]">
                  <Users className="w-5 h-5 text-[#5A5A40] shrink-0 group-hover:scale-105 transition-transform" />
                  <span className="text-xs sm:text-sm font-semibold text-[#2D2D2A] truncate">
                    {searchParams.adults}A, {searchParams.children}C • {searchParams.rooms} Rm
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
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.adults}</span>
                      <button
                        onClick={() => onUpdateParams({ adults: Math.min(6, searchParams.adults + 1) })}
                        disabled={searchParams.adults >= 6}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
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
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.children}</span>
                      <button
                        onClick={() => onUpdateParams({ children: Math.min(4, searchParams.children + 1) })}
                        disabled={searchParams.children >= 4}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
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
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-[#2D2D2A]">{searchParams.rooms}</span>
                      <button
                        onClick={() => onUpdateParams({ rooms: Math.min(4, searchParams.rooms + 1) })}
                        disabled={searchParams.rooms >= 4}
                        className="w-8 h-8 rounded-full border border-[#E5E2D9] flex items-center justify-center font-bold text-[#2D2D2A] disabled:opacity-30 hover:bg-[#F5F2ED]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setGuestDropdownOpen(false)}
                    className="w-full mt-2 py-2 bg-[#5A5A40] text-white font-semibold text-xs rounded-lg hover:bg-[#4A4A35] transition-colors uppercase tracking-wider"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>

            {/* Promo Code Input */}
            <div className="sm:col-span-1 lg:col-span-3 bg-[#FAF9F6] border border-[#E5E2D9] p-2.5 rounded-xl">
              <div className="flex items-center justify-between text-xs text-[#7A7A72] mb-1">
                <span className="font-bold uppercase tracking-wider text-[11px] text-[#5A5A40]">Special Promo Code</span>
                {appliedPromo && (
                  <span className="text-[#5A5A40] font-bold text-[10px] bg-[#F5F2ED] px-1.5 py-0.2 rounded border border-[#E5E2D9]">
                    {appliedPromo.discountPercent}% Applied
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-[#5A5A40] absolute left-2 top-2.5" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={e => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="e.g. NATANYA10"
                    className="w-full pl-8 pr-2 py-1.5 bg-white border border-[#E5E2D9] rounded-lg text-xs font-semibold uppercase tracking-wider text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
                <button
                  onClick={() => handleApplyPromoCode()}
                  disabled={isApplyingPromo || !promoInput.trim()}
                  className="px-3 py-1.5 bg-[#5A5A40] hover:bg-[#4A4A35] text-white font-bold text-xs rounded-lg transition-colors disabled:opacity-40"
                >
                  {isApplyingPromo ? '...' : 'Apply'}
                </button>
              </div>
            </div>

            {/* Search Availability Button */}
            <div className="sm:col-span-1 lg:col-span-2">
              <button
                onClick={onSearchRooms}
                disabled={loading}
                className="w-full h-full min-h-[48px] sm:min-h-[56px] flex items-center justify-center gap-2 px-4 py-3 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Search className="w-5 h-5 text-white" />
                <span>{loading ? 'Checking...' : 'Check Rates'}</span>
              </button>
            </div>
          </div>

          {/* Promo Feedback Messages */}
          {promoError && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-rose-700 font-medium bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{promoError}</span>
            </div>
          )}
          {promoSuccess && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#5A5A40] font-medium bg-[#F5F2ED] border border-[#E5E2D9] px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5A5A40]" />
              <span>{promoSuccess} — Enjoy special discounted rates!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
