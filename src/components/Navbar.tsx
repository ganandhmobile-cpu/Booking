import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  User, 
  Activity, 
  Sparkles, 
  Menu, 
  X, 
  ShieldCheck,
  ChevronDown,
  Crown,
  Settings,
  UserCheck,
  Building2,
  CalendarDays,
  MessageCircle
} from 'lucide-react';
import { HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, CURRENCY_RATES } from '../utils/currency';
import { GuestUser } from '../types';

interface NavbarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  currentView?: 'home' | 'admin';
  setCurrentView?: (view: 'home' | 'admin') => void;
  isAdminAuthenticated?: boolean;
  onOpenAdminLogin?: () => void;
  guestUser?: GuestUser | null;
  onOpenGuestAuth?: () => void;
  onOpenGuestProfile?: () => void;
  onOpenMyStays?: () => void;
  onOpenDashboard?: () => void;
  onOpenPmsInspector?: () => void;
  onOpenChat?: () => void;
  onOpenBookingCalendar?: () => void;
  currency: CurrencyCode;
  setCurrency?: (curr: CurrencyCode) => void;
  onCurrencyChange?: (curr: CurrencyCode) => void;
  pmsOnline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab = 'rooms',
  setActiveTab,
  currentView = 'home',
  setCurrentView,
  isAdminAuthenticated = false,
  onOpenAdminLogin,
  guestUser,
  onOpenGuestAuth,
  onOpenGuestProfile,
  onOpenMyStays,
  onOpenDashboard,
  onOpenPmsInspector,
  onOpenChat,
  onOpenBookingCalendar,
  currency,
  setCurrency,
  onCurrencyChange,
  pmsOnline = true
}) => {
  const [internalTab, setInternalTab] = useState(activeTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const currentTab = activeTab || internalTab;

  const handleTabSelect = (tabId: string) => {
    if (tabId === 'admin') {
      if (isAdminAuthenticated) {
        if (setCurrentView) setCurrentView('admin');
      } else {
        if (typeof onOpenAdminLogin === 'function') {
          onOpenAdminLogin();
        } else if (setCurrentView) {
          setCurrentView('admin');
        }
      }
      return;
    } else {
      if (setCurrentView) setCurrentView('home');
    }

    setInternalTab(tabId);
    if (typeof setActiveTab === 'function') {
      setActiveTab(tabId);
    }
    
    // Smooth scroll to relevant target section
    if (tabId === 'calendar') {
      const el = document.getElementById('availability-calendar-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else if (tabId === 'rooms') {
      const el = document.getElementById('booking-calendar-bar') || document.getElementById('rooms-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else if (tabId === 'amenities') {
      const el = document.getElementById('amenities-section') || document.getElementById('dining-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else if (tabId === 'heritage') {
      const el = document.getElementById('heritage-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else if (tabId === 'contact') {
      const el = document.getElementById('contact-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenMyStay = () => {
    if (guestUser && typeof onOpenGuestProfile === 'function') {
      onOpenGuestProfile();
    } else if (typeof onOpenMyStays === 'function') {
      onOpenMyStays();
    } else if (typeof onOpenDashboard === 'function') {
      onOpenDashboard();
    }
  };

  const handleCurrencySelect = (curr: CurrencyCode) => {
    if (typeof setCurrency === 'function') {
      setCurrency(curr);
    } else if (typeof onCurrencyChange === 'function') {
      onCurrencyChange(curr);
    }
    setCurrencyDropdownOpen(false);
  };

  const handleOpenPms = () => {
    if (typeof onOpenPmsInspector === 'function') {
      onOpenPmsInspector();
    } else if (typeof onOpenDashboard === 'function') {
      onOpenDashboard();
    }
  };

  const navItems = [
    { id: 'rooms', label: 'Rooms & Suites' },
    { id: 'calendar', label: 'Availability Calendar' },
    { id: 'amenities', label: 'Dining & Facilities' },
    { id: 'heritage', label: 'Thanjavur Heritage' },
    { id: 'contact', label: 'Contact' },
    { id: 'admin', label: 'Admin Portal', isSpecial: true }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6] text-[#2D2D2A] border-b border-[#E5E2D9] shadow-sm backdrop-blur-md bg-opacity-95">
      {/* Top micro bar with real contact details & PMS status */}
      <div className="bg-[#F5F2ED] text-[#7A7A72] text-xs border-b border-[#E5E2D9] px-4 py-1.5">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <a 
              href={`tel:${HOTEL_CONTACT.phones[0].replace(/\s+/g, '')}`} 
              className="flex items-center gap-1.5 hover:text-[#5A5A40] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Direct Reservations: {HOTEL_CONTACT.phones[0]}</span>
            </a>

            {/* WhatsApp Direct Action Button */}
            <a
              href={`https://wa.me/${HOTEL_CONTACT.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello Hotel Natanya, I would like to inquire about room booking and availability.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] font-semibold text-[11px] border border-[#25D366]/30 transition-colors shadow-2xs"
              title="Chat on WhatsApp with Hotel Natanya Reservations"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366] fill-[#25D366]/20" />
              <span>WhatsApp</span>
            </a>

            <span className="hidden sm:inline text-[#E5E2D9]">|</span>
            <a 
              href={`mailto:${HOTEL_CONTACT.emails.primary}`} 
              className="hidden md:flex items-center gap-1.5 hover:text-[#5A5A40] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>{HOTEL_CONTACT.emails.primary}</span>
            </a>
            <span className="hidden lg:inline text-[#E5E2D9]">|</span>
            <span className="hidden lg:flex items-center gap-1 text-[#8A8A7E]">
              <MapPin className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Arulanandha Nagar, Thanjavur (Near Big Temple)</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Room Availability Status Chip */}
            <button
              onClick={handleOpenPms}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#E5E2D9] text-[#5A5A40] text-[11px] font-medium transition-all shadow-2xs cursor-pointer"
              title="Rooms Availability Status"
            >
              <span className={`w-2 h-2 rounded-full ${pmsOnline ? 'bg-[#5A5A40] animate-pulse' : 'bg-amber-500'}`}></span>
              <span className="text-[11px] font-medium">Rooms Availability</span>
              <Activity className="w-3 h-3 text-[#5A5A40] ml-0.5" />
            </button>

            {/* Currency Selector */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1 bg-white hover:bg-[#FAF9F6] px-2.5 py-0.5 rounded border border-[#E5E2D9] text-[#5A5A40] font-medium text-xs shadow-2xs cursor-pointer"
              >
                <span>{currency}</span>
                <ChevronDown className="w-3 h-3 text-[#7A7A72]" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-1 w-44 bg-white border border-[#E5E2D9] rounded-lg shadow-lg py-1 z-50">
                  {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map(code => (
                    <button
                      key={code}
                      onClick={() => handleCurrencySelect(code)}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#F5F2ED] transition-colors cursor-pointer ${
                        currency === code ? 'text-[#5A5A40] font-bold bg-[#F5F2ED]/70' : 'text-[#2D2D2A]'
                      }`}
                    >
                      <span>{CURRENCY_RATES[code].label}</span>
                      <span className="font-mono">{CURRENCY_RATES[code].symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Luxury Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo & Hotel Brand */}
          <div 
            onClick={() => handleTabSelect('rooms')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-lg bg-[#5A5A40] p-0.5 shadow-sm group-hover:bg-[#4A4A35] transition-all flex items-center justify-center">
              <span className="font-serif text-2xl font-bold text-[#FAF9F6]">
                N
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif tracking-widest text-xl font-bold uppercase text-[#5A5A40] group-hover:text-[#4A4A35] transition-colors">
                  Hotel Natanya
                </span>
                <span className="text-[10px] bg-[#F5F2ED] text-[#5A5A40] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold border border-[#E5E2D9]">
                  Thanjavur
                </span>
              </div>
              <p className="text-[11px] text-[#7A7A72] tracking-wider uppercase font-medium">
                Luxury Boutique & Heritage Stays
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            {navItems.map(item => {
              const isCurrent = currentView === 'admin' ? item.id === 'admin' : (currentTab === item.id && currentView === 'home');
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabSelect(item.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    item.isSpecial
                      ? isCurrent
                        ? 'bg-[#2D2D2A] text-white border border-[#2D2D2A]'
                        : 'text-[#2D2D2A] bg-amber-50 hover:bg-amber-100 border border-amber-200'
                      : isCurrent
                        ? 'text-[#5A5A40] bg-[#F5F2ED] border border-[#E5E2D9]'
                        : 'text-[#7A7A72] hover:text-[#5A5A40] hover:bg-[#F5F2ED]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action CTA Buttons */}
          <div className="hidden sm:flex items-center gap-2.5">
            
            {/* Guest Login / Privilege Status Pill */}
            {guestUser ? (
              <button
                onClick={onOpenGuestProfile}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAF9F6] hover:bg-[#F5F2ED] border border-[#5A5A40]/40 text-[#2D2D2A] text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                title="View Guest Membership & Previous Bookings"
              >
                <div className="w-5 h-5 rounded-full bg-[#5A5A40] text-white flex items-center justify-center text-[10px] font-bold">
                  {guestUser.firstName[0]}
                </div>
                <span className="font-serif font-bold text-[#5A5A40]">Hi, {guestUser.firstName}</span>
                <span className="px-1.5 py-0.2 rounded bg-[#D4A373] text-white text-[9px] font-bold uppercase">
                  5% OFF
                </span>
              </button>
            ) : (
              <button
                onClick={onOpenGuestAuth}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#E5E2D9] text-[#5A5A40] text-xs uppercase tracking-wider font-semibold transition-all shadow-2xs cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                <span>Guest Sign In / Register</span>
              </button>
            )}

            {/* My Stays Lookup Button */}
            <button
              onClick={handleOpenMyStay}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#5A5A40] hover:bg-[#4A4A35] text-white text-xs uppercase tracking-wider font-semibold transition-all shadow-sm cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-white" />
              <span>My Stay</span>
            </button>

            {/* Book Now Fast CTA */}
            <button
              onClick={() => handleTabSelect('rooms')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Book Direct</span>
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] text-[#2D2D2A]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E2D9] px-4 pt-2 pb-6 space-y-3 animate-fadeIn">
          <div className="space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  handleTabSelect(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                  item.isSpecial
                    ? 'bg-amber-50 text-amber-900 border border-amber-200'
                    : currentTab === item.id
                      ? 'bg-[#F5F2ED] text-[#5A5A40]'
                      : 'text-[#7A7A72]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E5E2D9] space-y-2">
            {guestUser ? (
              <button
                onClick={() => {
                  if (onOpenGuestProfile) onOpenGuestProfile();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FAF9F6] border border-[#5A5A40]/30 text-xs font-bold text-[#5A5A40] flex items-center justify-between"
              >
                <span>Guest Account ({guestUser.firstName})</span>
                <span className="bg-[#D4A373] text-white text-[10px] px-2 py-0.5 rounded-full">Privilege Member</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (onOpenGuestAuth) onOpenGuestAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#E5E2D9] text-xs font-bold text-[#5A5A40] flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" />
                <span>Guest Sign In / Register</span>
              </button>
            )}

            <button
              onClick={() => {
                handleOpenMyStay();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#5A5A40] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Lookup My Stay (PNR)</span>
            </button>

            <a
              href={`https://wa.me/${HOTEL_CONTACT.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello Hotel Natanya, I would like to inquire about room booking and availability.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#128C7E] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]/20" />
              <span>WhatsApp Direct ({HOTEL_CONTACT.phones[0]})</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

