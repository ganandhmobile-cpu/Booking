import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  Calendar, 
  User, 
  MapPin, 
  Phone, 
  QrCode, 
  Clock, 
  Edit3, 
  Trash2, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Printer, 
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
  Mail
} from 'lucide-react';
import { BookingRecord, RoomType } from '../types';
import { HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface UserStayDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onSelectBookingForVoucher: (booking: BookingRecord) => void;
}

export const UserStayDashboard: React.FC<UserStayDashboardProps> = ({
  isOpen,
  onClose,
  currency,
  onSelectBookingForVoucher
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);

  // Edit / Modify Modal State
  const [modifyingBooking, setModifyingBooking] = useState<BookingRecord | null>(null);
  const [newCheckIn, setNewCheckIn] = useState('');
  const [newCheckOut, setNewCheckOut] = useState('');
  const [newSpecialRequests, setNewSpecialRequests] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

  // Upgrade Modal State
  const [upgradingBooking, setUpgradingBooking] = useState<BookingRecord | null>(null);
  const [availableRooms, setAvailableRooms] = useState<RoomType[]>([]);

  // Cancel Modal State
  const [cancellingBooking, setCancellingBooking] = useState<BookingRecord | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchBookings();
      fetchRooms();
    }
  }, [isOpen]);

  const fetchBookings = async (query = '') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/pms/bookings/search?query=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings);
        if (data.bookings.length > 0 && !selectedBooking) {
          setSelectedBooking(data.bookings[0]);
        }
      }
    } catch (e) {
      console.error('Failed to search bookings', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/pms/rooms');
      const data = await res.json();
      if (data.success) {
        setAvailableRooms(data.rooms);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings(searchQuery);
  };

  // Modify Booking API Call
  const handleSaveModification = async () => {
    if (!modifyingBooking) return;
    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      const res = await fetch(`/api/pms/bookings/${modifyingBooking.id}/modify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn: newCheckIn || modifyingBooking.checkIn,
          checkOut: newCheckOut || modifyingBooking.checkOut,
          specialRequests: newSpecialRequests
        })
      });

      const data = await res.json();
      if (data.success) {
        setUpdateMessage('Reservation successfully updated in WinCloud PMS!');
        setSelectedBooking(data.booking);
        fetchBookings(searchQuery);
        setTimeout(() => {
          setModifyingBooking(null);
          setUpdateMessage(null);
        }, 1200);
      } else {
        setUpdateMessage(data.message || 'Failed to update reservation.');
      }
    } catch (err: any) {
      setUpdateMessage(err.message || 'Error updating reservation.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Upgrade Room API Call
  const handleConfirmUpgrade = async (targetRoomId: string) => {
    if (!upgradingBooking) return;
    setIsUpdating(true);

    try {
      const res = await fetch(`/api/pms/bookings/${upgradingBooking.id}/upgrade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newRoomTypeId: targetRoomId })
      });
      const data = await res.json();
      if (data.success) {
        setSelectedBooking(data.booking);
        setUpgradingBooking(null);
        fetchBookings(searchQuery);
      } else {
        alert(data.message || 'Room upgrade failed.');
      }
    } catch (e: any) {
      alert(e.message || 'Upgrade request error.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Cancel Booking API Call
  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    setIsCancelling(true);

    try {
      const res = await fetch(`/api/pms/bookings/${cancellingBooking.id}/cancel`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        setSelectedBooking(data.booking);
        setCancellingBooking(null);
        fetchBookings(searchQuery);
      } else {
        alert(data.message || 'Cancellation failed.');
      }
    } catch (e: any) {
      alert(e.message || 'Cancellation error.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2D2D22]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#38382A] text-[#FAF9F6] px-6 py-5 flex items-center justify-between border-b border-[#5A5A40]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#5A5A40] text-[#FAF9F6] border border-[#D4A373]/40">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#FAF9F6]">
                My Stay Portal & Reservation Manager
              </h3>
              <p className="text-xs text-[#E5E2D9]/80">
                Manage upcoming stays, request upgrades, modify dates, and download official vouchers.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-[#2D2D22] px-6 py-3 border-b border-[#3D3D30]">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#A3A398] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by WinCloud PNR (e.g. WN-NTN-2026-8942) or Guest Email..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#38382A] border border-[#5A5A40] rounded-xl text-xs text-[#FAF9F6] placeholder-[#A3A398] focus:outline-none focus:border-[#D4A373] font-medium"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs rounded-xl transition-colors shrink-0 shadow-sm"
            >
              Lookup Stay
            </button>
          </form>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#FAF9F6]">
          {loading ? (
            <div className="py-20 text-center text-[#7A7A72] text-sm">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#5A5A40] mb-2" />
              <span>Fetching synchronized reservations from WinCloud PMS...</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-16 text-center text-[#7A7A72]">
              <Calendar className="w-12 h-12 mx-auto text-[#E5E2D9] mb-3" />
              <h4 className="font-serif text-lg font-bold text-[#2D2D2A]">No Reservations Found</h4>
              <p className="text-xs text-[#7A7A72] mt-1 max-w-sm mx-auto">
                No matching stay records found for "{searchQuery}". Try searching with your booking confirmation reference or email.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Bookings List */}
              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A7A72] flex justify-between items-center">
                  <span>Your Stays ({bookings.length})</span>
                  <span className="text-[10px] text-[#5A5A40]">Click to view details</span>
                </div>

                {bookings.map(b => {
                  const isSelected = selectedBooking?.id === b.id;
                  const isCancelled = b.status === 'CANCELLED';

                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBooking(b)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#F5F2ED] border-[#5A5A40] shadow-sm ring-2 ring-[#5A5A40]/20'
                          : 'bg-white border-[#E5E2D9] hover:border-[#5A5A40]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono ${
                            isCancelled 
                              ? 'bg-rose-100 text-rose-800' 
                              : (b.status === 'MODIFIED' ? 'bg-[#5A5A40]/20 text-[#2D2D2A]' : 'bg-[#E5E2D9] text-[#2D2D2A]')
                          }`}>
                            {b.status}
                          </span>
                          <h5 className="font-serif font-bold text-[#2D2D2A] text-base mt-1">{b.roomName}</h5>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#5A5A40] bg-[#FAF9F6] px-2 py-0.5 rounded border border-[#E5E2D9]">
                          {b.pnr}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#7A7A72] mt-2">
                        <Calendar className="w-3.5 h-3.5 text-[#5A5A40]" />
                        <span>{b.checkIn} → {b.checkOut} ({b.nights} nights)</span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#7A7A72] mt-2 pt-2 border-t border-[#E5E2D9]">
                        <span>Guest: {b.guestDetails.firstName} {b.guestDetails.lastName}</span>
                        <span className="font-bold text-[#2D2D2A]">{formatPrice(b.pricing.grandTotal, currency)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Selected Booking Management Center */}
              {selectedBooking && (
                <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E2D9] shadow-sm p-6 space-y-6">
                  {/* Title & Status Bar */}
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E2D9]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif text-2xl font-bold text-[#2D2D2A]">{selectedBooking.roomName}</h4>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          selectedBooking.status === 'CANCELLED' 
                            ? 'bg-rose-100 text-rose-800' 
                            : 'bg-[#E5E2D9] text-[#2D2D2A]'
                        }`}>
                          {selectedBooking.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#7A7A72] mt-0.5">
                        PNR: <strong className="font-mono text-[#2D2D2A]">{selectedBooking.pnr}</strong> • WinCloud PMS Channel ID: {selectedBooking.pmsSync.pmsReference}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => onSelectBookingForVoucher(selectedBooking)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-[#FAF9F6] hover:bg-[#F5F2ED] text-[#5A5A40] border border-[#E5E2D9] rounded-lg text-xs font-semibold transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>View Voucher</span>
                      </button>
                    </div>
                  </div>

                  {/* Stay Itinerary Summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E5E2D9]">
                      <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Check-In</p>
                      <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">{selectedBooking.checkIn}</p>
                      <p className="text-[10px] text-[#5A5A40]">2:00 PM IST</p>
                    </div>
                    <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E5E2D9]">
                      <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Check-Out</p>
                      <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">{selectedBooking.checkOut}</p>
                      <p className="text-[10px] text-[#5A5A40]">12:00 PM Noon</p>
                    </div>
                    <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E5E2D9] col-span-2 sm:col-span-1">
                      <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Guests</p>
                      <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">{selectedBooking.adults} Adults, {selectedBooking.children} Kids</p>
                      <p className="text-[10px] text-[#7A7A72]">{selectedBooking.roomsCount} Room(s)</p>
                    </div>
                  </div>

                  {/* Rate Plan & Special Requests */}
                  <div className="space-y-2 text-xs">
                    <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl p-3.5">
                      <p className="font-bold text-[#2D2D2A]">Included Plan: {selectedBooking.ratePlan.name}</p>
                      <p className="text-[#7A7A72] mt-0.5">{selectedBooking.ratePlan.inclusions.join(' • ')}</p>
                    </div>

                    {selectedBooking.guestDetails.specialRequests && (
                      <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-xl p-3">
                        <p className="font-bold text-[#2D2D2A]">Special Guest Requests:</p>
                        <p className="text-[#7A7A72] mt-0.5">{selectedBooking.guestDetails.specialRequests}</p>
                      </div>
                    )}
                  </div>

                  {/* Stay Management Action Buttons */}
                  {selectedBooking.status !== 'CANCELLED' && (
                    <div className="pt-4 border-t border-[#E5E2D9] space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A]">
                        Stay Customization & Upgrades
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Modify Dates & Requests */}
                        <button
                          onClick={() => {
                            setModifyingBooking(selectedBooking);
                            setNewCheckIn(selectedBooking.checkIn);
                            setNewCheckOut(selectedBooking.checkOut);
                            setNewSpecialRequests(selectedBooking.guestDetails.specialRequests || '');
                          }}
                          className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#4E4E38] text-white text-xs font-semibold transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#D4A373]" />
                          <span>Modify Dates & Requests</span>
                        </button>

                        {/* Upgrade Room */}
                        <button
                          onClick={() => setUpgradingBooking(selectedBooking)}
                          className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-[#D4A373] hover:bg-[#C39262] text-white text-xs font-bold transition-all shadow-sm"
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Upgrade Room Category</span>
                        </button>

                        {/* Cancel Booking */}
                        <button
                          onClick={() => setCancellingBooking(selectedBooking)}
                          className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Cancel Reservation</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedBooking.status === 'CANCELLED' && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                      <strong>Reservation Cancelled:</strong> This booking has been cancelled and full refund was processed back to your original payment method.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#2D2D22] text-[#E5E2D9] px-6 py-3 border-t border-[#3D3D30] flex items-center justify-between text-xs">
          <span>Need direct help? Front desk available 24/7 at <strong>{HOTEL_CONTACT.phones[0]}</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#38382A] hover:bg-[#4E4E38] text-white rounded-lg font-semibold transition-colors"
          >
            Close Dashboard
          </button>
        </div>
      </div>

      {/* Modify Dates Sub-Modal */}
      {modifyingBooking && (
        <div className="fixed inset-0 z-50 bg-[#2D2D22]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-[#E5E2D9]">
            <h4 className="font-serif text-xl font-bold text-[#2D2D2A]">Modify Reservation Dates</h4>
            <p className="text-xs text-[#7A7A72]">
              Updating dates will automatically recalculate tariffs and synchronize with WinCloud PMS.
            </p>

            {updateMessage && (
              <div className="p-2.5 bg-[#F5F2ED] border border-[#E5E2D9] rounded-lg text-xs text-[#5A5A40] font-semibold">
                {updateMessage}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#2D2D2A] font-semibold mb-1">New Check-In Date</label>
                <input
                  type="date"
                  value={newCheckIn}
                  onChange={e => setNewCheckIn(e.target.value)}
                  className="w-full p-2 border border-[#E5E2D9] rounded-lg bg-[#FAF9F6] text-[#2D2D2A]"
                />
              </div>

              <div>
                <label className="block text-[#2D2D2A] font-semibold mb-1">New Check-Out Date</label>
                <input
                  type="date"
                  value={newCheckOut}
                  onChange={e => setNewCheckOut(e.target.value)}
                  className="w-full p-2 border border-[#E5E2D9] rounded-lg bg-[#FAF9F6] text-[#2D2D2A]"
                />
              </div>

              <div>
                <label className="block text-[#2D2D2A] font-semibold mb-1">Special Preferences / Requests</label>
                <textarea
                  rows={2}
                  value={newSpecialRequests}
                  onChange={e => setNewSpecialRequests(e.target.value)}
                  placeholder="e.g. Vegetarian breakfast, airport pickup..."
                  className="w-full p-2 border border-[#E5E2D9] rounded-lg bg-[#FAF9F6] text-[#2D2D2A]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setModifyingBooking(null)}
                className="px-4 py-2 border border-[#E5E2D9] rounded-lg text-xs font-semibold text-[#2D2D2A] hover:bg-[#F5F2ED]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveModification}
                disabled={isUpdating}
                className="px-4 py-2 bg-[#D4A373] hover:bg-[#C39262] text-white rounded-lg text-xs font-bold transition-colors"
              >
                {isUpdating ? 'Synchronizing...' : 'Save & Sync PMS'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Sub-Modal */}
      {upgradingBooking && (
        <div className="fixed inset-0 z-50 bg-[#2D2D22]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-[#E5E2D9] max-h-[85vh] overflow-y-auto">
            <h4 className="font-serif text-xl font-bold text-[#2D2D2A]">Upgrade Your Room Category</h4>
            <p className="text-xs text-[#7A7A72]">
              Upgrade from {upgradingBooking.roomName} to our executive rooms or luxury suites.
            </p>

            <div className="space-y-3">
              {availableRooms
                .filter(r => r.id !== upgradingBooking.roomTypeId)
                .map(r => (
                  <div
                    key={r.id}
                    className="p-3.5 border border-[#E5E2D9] rounded-xl flex items-center justify-between gap-3 hover:border-[#5A5A40] bg-[#FAF9F6] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={r.images[0]}
                        alt={r.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover border border-[#E5E2D9]"
                      />
                      <div>
                        <span className="text-[9px] bg-[#E5E2D9] text-[#2D2D2A] font-bold px-1.5 py-0.2 rounded uppercase">
                          {r.category}
                        </span>
                        <p className="text-xs font-bold text-[#2D2D2A] mt-0.5">{r.name}</p>
                        <p className="text-[11px] text-[#5A5A40] font-semibold">{formatPrice(r.basePrice, currency)} / night</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleConfirmUpgrade(r.id)}
                      disabled={isUpdating || r.availableCount <= 0}
                      className="px-3.5 py-1.5 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs rounded-lg shadow-sm shrink-0 disabled:opacity-40 transition-colors"
                    >
                      Upgrade
                    </button>
                  </div>
                ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setUpgradingBooking(null)}
                className="px-4 py-2 border border-[#E5E2D9] rounded-lg text-xs font-semibold text-[#2D2D2A] hover:bg-[#F5F2ED]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Sub-Modal */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 bg-[#2D2D22]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-rose-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-xl font-bold text-[#2D2D2A]">Cancel Reservation?</h4>
            <p className="text-xs text-[#7A7A72]">
              Are you sure you want to cancel booking <strong>{cancellingBooking.pnr}</strong>? 
              Under Hotel Natanya policy, your full payment of <strong>{formatPrice(cancellingBooking.pricing.grandTotal, currency)}</strong> will be refunded to your original payment source.
            </p>

            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setCancellingBooking(null)}
                className="px-4 py-2 border border-[#E5E2D9] rounded-lg text-xs font-semibold text-[#2D2D2A] hover:bg-[#F5F2ED]"
              >
                Keep Reservation
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors"
              >
                {isCancelling ? 'Processing Refund...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
