import React, { useEffect } from 'react';
import { 
  CheckCircle2, 
  X, 
  Printer, 
  Mail, 
  Calendar, 
  MapPin, 
  Phone, 
  QrCode, 
  ShieldCheck, 
  Sparkles, 
  Download, 
  User,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BookingRecord } from '../types';
import { HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingRecord | null;
  emailDispatch: any;
  onViewEmail: () => void;
  onGoToDashboard: () => void;
  currency: CurrencyCode;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  booking,
  emailDispatch,
  onViewEmail,
  onGoToDashboard,
  currency
}) => {
  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#c59d5f', '#d4af37', '#0f172a', '#10b981']
        });
      } catch (e) {
        // Safe confetti fallback
      }
    }
  }, [isOpen]);

  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2D2D22]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[94vh]">
        {/* Confirmed Header */}
        <div className="bg-[#38382A] text-[#FAF9F6] px-6 py-6 border-b border-[#5A5A40] text-center relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#5A5A40]/30 rounded-full blur-2xl" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#5A5A40] text-[#D4A373] border border-[#D4A373]/40 mb-3 animate-bounce">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF9F6]">
            Reservation Confirmed!
          </h3>
          <p className="text-xs sm:text-sm text-[#E5E2D9]/90 mt-1 max-w-md mx-auto">
            Thank you, {booking.guestDetails.title} {booking.guestDetails.firstName} {booking.guestDetails.lastName}. 
            Your booking is locked in WinCloud PMS.
          </p>

          {/* Official PNR Box */}
          <div className="mt-4 inline-flex items-center gap-3 bg-[#2D2D22] border border-[#5A5A40] px-5 py-2 rounded-xl shadow-inner">
            <span className="text-xs text-[#D4A373] font-semibold uppercase tracking-wider">WinCloud PMS PNR:</span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#FAF9F6] tracking-widest">{booking.pnr}</span>
          </div>
        </div>

        {/* Voucher Body (Printable) */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Instant Email Notification Banner */}
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#2D2D2A] font-medium">
              <Mail className="w-4 h-4 text-[#5A5A40] shrink-0" />
              <span>
                Instant confirmation email sent to <strong className="font-semibold text-[#2D2D2A]">{booking.guestDetails.email}</strong>
              </span>
            </div>
            <button
              onClick={onViewEmail}
              className="px-3.5 py-1.5 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold rounded-lg shadow-sm text-xs shrink-0 transition-colors"
            >
              View Email
            </button>
          </div>

          {/* Stay Voucher Details Grid */}
          <div className="border border-[#E5E2D9] rounded-2xl p-5 bg-[#FAF9F6] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E2D9] pb-3">
              <div>
                <span className="text-[10px] bg-[#5A5A40] text-white font-bold px-2 py-0.5 rounded uppercase font-mono">
                  Official Guest Stay Voucher
                </span>
                <h4 className="font-serif text-xl font-bold text-[#2D2D2A] mt-1">{booking.roomName}</h4>
                <p className="text-xs text-[#7A7A72]">{booking.ratePlan.name}</p>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center">
                <div className="bg-white p-2 rounded-lg border border-[#E5E2D9] shadow-sm">
                  <QrCode className="w-14 h-14 text-[#2D2D2A]" />
                </div>
                <span className="text-[9px] text-[#7A7A72] font-mono mt-0.5">Scan at Reception</span>
              </div>
            </div>

            {/* Itinerary Dates */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-[#E5E2D9]">
                <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Check-In</p>
                <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">
                  {new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-[10px] text-[#5A5A40]">From 02:00 PM</p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E5E2D9]">
                <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Check-Out</p>
                <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">
                  {new Date(booking.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-[10px] text-[#5A5A40]">Until 12:00 PM</p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E5E2D9]">
                <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Duration</p>
                <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">
                  {booking.nights} {booking.nights === 1 ? 'Night' : 'Nights'}
                </p>
                <p className="text-[10px] text-[#7A7A72]">{booking.roomsCount} Room(s)</p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E5E2D9]">
                <p className="text-[10px] text-[#7A7A72] font-semibold uppercase">Occupancy</p>
                <p className="font-bold text-[#2D2D2A] text-sm mt-0.5">
                  {booking.adults} Adults
                </p>
                <p className="text-[10px] text-[#7A7A72]">{booking.children} Children</p>
              </div>
            </div>

            {/* Guest & Payment Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-[#E5E2D9]">
              <div>
                <p className="font-bold text-[#2D2D2A] uppercase text-[10px] tracking-wider mb-1">Guest Details</p>
                <p className="font-semibold text-[#2D2D2A]">{booking.guestDetails.title} {booking.guestDetails.firstName} {booking.guestDetails.lastName}</p>
                <p className="text-[#7A7A72]">{booking.guestDetails.email} • {booking.guestDetails.phone}</p>
                {booking.guestDetails.specialRequests && (
                  <p className="text-[#2D2D2A] text-[11px] mt-1 bg-[#F5F2ED] p-1.5 rounded border border-[#E5E2D9]">
                    <strong>Special Requests:</strong> {booking.guestDetails.specialRequests}
                  </p>
                )}
              </div>

              <div>
                <p className="font-bold text-[#2D2D2A] uppercase text-[10px] tracking-wider mb-1">Billing Summary</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-[#7A7A72]">
                    <span>Room Accommodation:</span>
                    <span className="text-[#2D2D2A]">{formatPrice(booking.pricing.roomBaseTotal, currency)}</span>
                  </div>
                  {booking.pricing.addOnsTotal > 0 && (
                    <div className="flex justify-between text-[#7A7A72]">
                      <span>Add-ons ({booking.selectedAddOns.length}):</span>
                      <span className="text-[#2D2D2A]">+{formatPrice(booking.pricing.addOnsTotal, currency)}</span>
                    </div>
                  )}
                  {booking.pricing.discountTotal > 0 && (
                    <div className="flex justify-between text-[#5A5A40]">
                      <span>Discount ({booking.pricing.discountCode}):</span>
                      <span>-{formatPrice(booking.pricing.discountTotal, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#7A7A72]">
                    <span>Taxes (GST):</span>
                    <span className="text-[#2D2D2A]">+{formatPrice(booking.pricing.taxesGst, currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#2D2D2A] border-t border-[#E5E2D9] pt-1 text-sm">
                    <span>Grand Total:</span>
                    <span className="font-serif text-[#5A5A40]">{formatPrice(booking.pricing.grandTotal, currency)}</span>
                  </div>
                  <div className="text-[11px] text-[#5A5A40] font-semibold">
                    Payment Status: {booking.payment.status} ({booking.payment.method})
                  </div>
                </div>
              </div>
            </div>

            {/* Hotel Natanya Contact & Location reminder */}
            <div className="bg-[#2D2D22] text-[#FAF9F6] rounded-xl p-3.5 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-[#3D3D30]">
              <div>
                <p className="font-bold text-[#D4A373] text-sm font-serif">Hotel Natanya, Thanjavur</p>
                <p className="text-[#E5E2D9] text-[11px] mt-0.5">{HOTEL_CONTACT.address}, {HOTEL_CONTACT.city}, {HOTEL_CONTACT.state} - {HOTEL_CONTACT.pincode}</p>
                <p className="text-[#A3A398] text-[10px]">24/7 Desk: {HOTEL_CONTACT.phones[0]} • Email: {HOTEL_CONTACT.emails.primary}</p>
              </div>
              <a
                href={`tel:${HOTEL_CONTACT.phones[0].replace(/\s+/g, '')}`}
                className="px-3.5 py-1.5 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold rounded-lg text-xs shrink-0 transition-colors"
              >
                Call Front Desk
              </a>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-[#FAF9F6] px-6 py-4 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[#2D2D2A] font-semibold text-xs rounded-lg transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Voucher</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onGoToDashboard}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E38] text-white font-semibold text-xs rounded-lg transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Go to My Stay Portal</span>
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
