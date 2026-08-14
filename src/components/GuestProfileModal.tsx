import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Crown, 
  Calendar, 
  BedDouble, 
  CreditCard, 
  FileText, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  LogOut, 
  Sparkles, 
  ExternalLink,
  Edit2,
  Save,
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { GuestUser, BookingRecord } from '../types';
import { formatCurrency, CurrencyCode } from '../utils/currency';

interface GuestProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  guest: GuestUser;
  onLogout: () => void;
  currency: CurrencyCode;
  onOpenEmailViewer: (emailData: any) => void;
  onBookRoomClick: () => void;
  onModifyBooking?: (booking: BookingRecord) => void;
  onCancelBooking?: (bookingId: string) => void;
}

export const GuestProfileModal: React.FC<GuestProfileModalProps> = ({
  isOpen,
  onClose,
  guest,
  onLogout,
  currency,
  onOpenEmailViewer,
  onBookRoomClick,
  onModifyBooking,
  onCancelBooking
}) => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'profile'>('bookings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Profile Edit State
  const [firstName, setFirstName] = useState(guest.firstName);
  const [lastName, setLastName] = useState(guest.lastName);
  const [phone, setPhone] = useState(guest.phone);
  const [city, setCity] = useState(guest.city || 'Thanjavur');
  const [idProofType, setIdProofType] = useState(guest.idProofType || 'Aadhaar');
  const [idProofNumber, setIdProofNumber] = useState(guest.idProofNumber || '');

  // Fetch guest reservations from API
  const fetchGuestData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/auth/guest-profile/${encodeURIComponent(guest.email)}`);
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Failed to fetch guest bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchGuestData();
    }
  }, [isOpen, guest.email]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/guest-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: guest.email,
          firstName,
          lastName,
          phone,
          city,
          idProofType,
          idProofNumber
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess('Profile updated successfully!');
        setIsEditingProfile(false);
        setTimeout(() => setActionSuccess(null), 2500);
      }
    } catch (err) {
      console.error('Failed to save profile:', err);
    }
  };

  const handleCancelClick = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this reservation? A full refund will be processed to the original payment method.')) {
      try {
        const res = await fetch(`/api/pms/bookings/${bookingId}/cancel`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          setActionSuccess('Reservation cancelled & refund initiated.');
          fetchGuestData();
          setTimeout(() => setActionSuccess(null), 3000);
        }
      } catch (err) {
        console.error('Cancel failed:', err);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Confirmed (WinCloud)</span>;
      case 'CHECKED_IN':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">Currently Checked In</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">Completed Stay</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">Cancelled / Refunded</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Member Tier Card */}
        <div className="bg-[#5A5A40] text-white p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white text-xl font-bold font-serif shadow-inner">
                {guest.firstName[0]}{guest.lastName ? guest.lastName[0] : ''}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                    {guest.title} {guest.firstName} {guest.lastName}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D4A373] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shadow-xs">
                    <Crown className="w-3 h-3" /> {guest.membershipTier} Tier
                  </span>
                </div>
                <p className="text-xs text-white/80 mt-0.5">
                  {guest.email} • {guest.phone}
                </p>
              </div>
            </div>

            <div className="bg-white/10 rounded-xl px-4 py-2.5 border border-white/15 text-left sm:text-right shrink-0">
              <div className="text-[10px] uppercase font-bold text-[#D4A373] tracking-wider">
                Member Privilege
              </div>
              <div className="text-sm font-bold text-white flex items-center sm:justify-end gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
                <span>{guest.memberDiscountPercent || 5}% Auto Direct Discount</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#E5E2D9] bg-[#FAF9F6] px-6 shrink-0 justify-between items-center">
          <div className="flex">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-3.5 px-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                activeTab === 'bookings'
                  ? 'text-[#5A5A40] border-[#5A5A40] bg-white'
                  : 'text-[#7A7A72] border-transparent hover:text-[#2D2D2A]'
              }`}
            >
              My Bookings & Stays ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3.5 px-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                activeTab === 'profile'
                  ? 'text-[#5A5A40] border-[#5A5A40] bg-white'
                  : 'text-[#7A7A72] border-transparent hover:text-[#2D2D2A]'
              }`}
            >
              Guest Profile & Preferences
            </button>
          </div>

          <button
            onClick={() => { onLogout(); onClose(); }}
            className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1.5 py-1 px-2.5 rounded hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          
          {actionSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {/* TAB 1: MY BOOKINGS */}
          {activeTab === 'bookings' && (
            <div>
              {loading ? (
                <div className="py-12 text-center text-xs text-[#7A7A72] flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#5A5A40]" />
                  <span>Loading your reservations from WinCloud PMS...</span>
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12 px-4 bg-[#FAF9F6] rounded-2xl border border-dashed border-[#E5E2D9]">
                  <BedDouble className="w-10 h-10 text-[#5A5A40] mx-auto mb-3 opacity-60" />
                  <h3 className="text-base font-serif font-bold text-[#2D2D2A]">No Past Reservations Found</h3>
                  <p className="text-xs text-[#7A7A72] max-w-sm mx-auto mt-1 mb-5">
                    You haven't made any bookings under {guest.email} yet. Reserve your stay with exclusive member pricing today!
                  </p>
                  <button
                    onClick={() => { onClose(); onBookRoomClick(); }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                  >
                    <span>Browse Rooms & Book Stay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div 
                      key={booking.id}
                      className="p-5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] hover:bg-white hover:border-[#5A5A40] transition-all shadow-2xs"
                    >
                      {/* Top Row: PNR & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#E5E2D9] gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#7A7A72] uppercase">PNR:</span>
                          <span className="text-sm font-mono font-bold text-[#2D2D2A] bg-white px-2 py-0.5 rounded border border-[#E5E2D9]">
                            {booking.pnr}
                          </span>
                          <span className="text-xs text-[#7A7A72] hidden sm:inline">• Booked on {new Date(booking.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                          {getStatusBadge(booking.status)}
                        </div>
                      </div>

                      {/* Room & Stay Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs">
                        <div>
                          <span className="text-[#7A7A72] block text-[11px] uppercase font-bold">Room Category:</span>
                          <span className="font-bold text-[#2D2D2A] text-sm font-serif">{booking.roomName}</span>
                          <span className="text-[11px] text-[#7A7A72] block">{booking.ratePlan.name}</span>
                        </div>

                        <div>
                          <span className="text-[#7A7A72] block text-[11px] uppercase font-bold">Dates & Duration:</span>
                          <span className="font-bold text-[#2D2D2A]">{booking.checkIn} to {booking.checkOut}</span>
                          <span className="text-[11px] text-[#7A7A72] block">{booking.nights} Nights • {booking.adults} Adults, {booking.children} Kids</span>
                        </div>

                        <div>
                          <span className="text-[#7A7A72] block text-[11px] uppercase font-bold">Grand Total:</span>
                          <span className="font-bold text-[#5A5A40] text-sm">
                            {formatCurrency(booking.pricing.grandTotal, currency)}
                          </span>
                          <span className="text-[10px] text-emerald-700 block font-semibold">
                            {booking.payment.status} ({booking.payment.method})
                          </span>
                        </div>
                      </div>

                      {/* Add-ons tag if any */}
                      {booking.addOns && booking.addOns.length > 0 && (
                        <div className="mb-3 p-2 bg-white rounded-lg border border-[#E5E2D9] text-[11px] text-[#7A7A72]">
                          <span className="font-semibold text-[#2D2D2A]">Included Experiences: </span>
                          {booking.addOns.map(a => a.name).join(', ')}
                        </div>
                      )}

                      {/* Action Buttons for Booking */}
                      <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#E5E2D9] gap-2">
                        <button
                          onClick={() => {
                            // Construct simulated email payload for instant viewer
                            const emailPayload = {
                              to: booking.guestDetails.email,
                              subject: `Reservation Voucher: ${booking.pnr} - Hotel Natanya`,
                              dispatchedAt: booking.createdAt,
                              bookingSummary: {
                                pnr: booking.pnr,
                                guestName: `${booking.guestDetails.title} ${booking.guestDetails.firstName} ${booking.guestDetails.lastName}`,
                                room: booking.roomName,
                                checkIn: booking.checkIn,
                                checkOut: booking.checkOut,
                                nights: booking.nights,
                                guests: `${booking.adults} Adults, ${booking.children} Children`,
                                ratePlan: booking.ratePlan.name,
                                totalAmount: formatCurrency(booking.pricing.grandTotal, currency),
                                paymentStatus: booking.payment.status
                              }
                            };
                            onOpenEmailViewer(emailPayload);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D2D2A] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#5A5A40]" />
                          <span>View Voucher / Receipt</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {booking.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleCancelClick(booking.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                            >
                              Cancel Stay
                            </button>
                          )}

                          <button
                            onClick={() => { onClose(); onBookRoomClick(); }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span>Book Another Stay</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GUEST PROFILE & PREFERENCES */}
          {activeTab === 'profile' && (
            <div className="max-w-xl">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E2D9]">
                  <div>
                    <h3 className="text-sm font-bold text-[#2D2D2A]">Personal Information & Fast-Track ID</h3>
                    <p className="text-xs text-[#7A7A72]">Saved details are used to auto-populate your future bookings</p>
                  </div>
                  {!isEditingProfile ? (
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#5A5A40] hover:underline cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#5A5A40] px-3 py-1 rounded-lg cursor-pointer"
                    >
                      <Save className="w-3 h-3" /> Save Changes
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">First Name</label>
                    <input
                      type="text"
                      disabled={!isEditingProfile}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Last Name</label>
                    <input
                      type="text"
                      disabled={!isEditingProfile}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Registered Email</label>
                    <input
                      type="email"
                      disabled
                      value={guest.email}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-gray-100 text-[#7A7A72] cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      disabled={!isEditingProfile}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">City of Residence</label>
                    <input
                      type="text"
                      disabled={!isEditingProfile}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#7A7A72] mb-1">ID Proof (Government ID)</label>
                    <div className="flex gap-2">
                      <select
                        disabled={!isEditingProfile}
                        value={idProofType}
                        onChange={(e) => setIdProofType(e.target.value)}
                        className="w-1/2 px-2 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75"
                      >
                        <option value="Aadhaar">Aadhaar</option>
                        <option value="Passport">Passport</option>
                        <option value="Driving License">DL</option>
                        <option value="Voter ID">Voter ID</option>
                      </select>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={idProofNumber}
                        onChange={(e) => setIdProofNumber(e.target.value)}
                        placeholder="ID No."
                        className="w-1/2 px-2 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] disabled:opacity-75"
                      />
                    </div>
                  </div>
                </div>
              </form>

              {/* Membership Tier Perks */}
              <div className="mt-6 p-4 rounded-xl bg-[#FAF9F6] border border-[#5A5A40]/20">
                <div className="flex items-center gap-2 mb-2 text-[#5A5A40] font-bold text-xs">
                  <Crown className="w-4 h-4 text-[#D4A373]" />
                  <span>Natanya Privilege Member Benefits:</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#7A7A72]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Guaranteed 5% discount on all room categories & rate plans.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Complimentary high-speed premium Wi-Fi throughout the hotel.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Priority early check-in (subject to availability upon arrival).</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
