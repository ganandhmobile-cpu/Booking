import React from 'react';
import { X, Mail, CheckCircle2, QrCode, Phone, MapPin, Printer, ExternalLink, Calendar, User } from 'lucide-react';
import { BookingRecord } from '../types';
import { HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface EmailViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingRecord | null;
  currency: CurrencyCode;
}

export const EmailViewerModal: React.FC<EmailViewerModalProps> = ({
  isOpen,
  onClose,
  booking,
  currency
}) => {
  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2D2D22]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-[#FAF9F6] w-full max-w-3xl rounded-2xl shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Email Client Header Bar */}
        <div className="bg-[#38382A] text-[#FAF9F6] px-5 py-3.5 flex items-center justify-between border-b border-[#5A5A40]">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#D4A373]" />
            <span className="text-xs font-semibold text-[#E5E2D9]">
              Inbox Simulator: <strong className="text-white">{booking.guestDetails.email}</strong>
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Metadata */}
        <div className="bg-white px-6 py-3 border-b border-[#E5E2D9] text-xs space-y-1">
          <div className="flex">
            <span className="w-16 text-[#7A7A72] font-medium">From:</span>
            <span className="font-semibold text-[#2D2D2A]">Hotel Natanya Reservations &lt;reservations@hotelnatanya.com&gt;</span>
          </div>
          <div className="flex">
            <span className="w-16 text-[#7A7A72] font-medium">To:</span>
            <span className="text-[#2D2D2A]">{booking.guestDetails.title} {booking.guestDetails.firstName} {booking.guestDetails.lastName} &lt;{booking.guestDetails.email}&gt;</span>
          </div>
          <div className="flex">
            <span className="w-16 text-[#7A7A72] font-medium">Subject:</span>
            <span className="font-bold text-[#2D2D2A]">Your Booking is Confirmed! (PNR: {booking.pnr}) - Hotel Natanya, Thanjavur</span>
          </div>
        </div>

        {/* Rendered HTML Email Content */}
        <div className="p-6 overflow-y-auto bg-[#FAF9F6]">
          <div className="bg-white rounded-2xl border border-[#E5E2D9] shadow-sm p-6 sm:p-8 max-w-2xl mx-auto space-y-6 font-sans">
            {/* Email Brand Header */}
            <div className="text-center pb-6 border-b border-[#E5E2D9]">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#5A5A40] text-[#FAF9F6] font-serif font-bold text-2xl mb-2 shadow-sm border border-[#D4A373]/30">
                N
              </div>
              <h1 className="font-serif text-2xl font-bold text-[#2D2D2A] tracking-wider uppercase">
                Hotel Natanya
              </h1>
              <p className="text-xs text-[#5A5A40] font-medium tracking-widest uppercase mt-0.5">
                Thanjavur • Luxury Boutique Hotel
              </p>
            </div>

            {/* Greeting & PNR */}
            <div>
              <h2 className="font-serif text-xl font-bold text-[#2D2D2A]">
                Dear {booking.guestDetails.title} {booking.guestDetails.lastName},
              </h2>
              <p className="text-xs text-[#7A7A72] mt-1 leading-relaxed">
                Thank you for choosing Hotel Natanya for your upcoming visit to Thanjavur. Your reservation has been successfully confirmed in our central WinCloud PMS system. Below are your stay details:
              </p>
            </div>

            {/* PNR Banner */}
            <div className="bg-[#2D2D22] text-[#FAF9F6] rounded-xl p-4 flex items-center justify-between border border-[#3D3D30]">
              <div>
                <p className="text-[10px] text-[#D4A373] uppercase font-semibold">Confirmation Reference / PNR</p>
                <p className="font-mono text-xl font-bold text-white tracking-wider mt-0.5">{booking.pnr}</p>
                <p className="text-[10px] text-[#A3A398] mt-1">Status: Confirmed & Synced</p>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-[#E5E2D9]">
                <QrCode className="w-12 h-12 text-[#2D2D2A]" />
              </div>
            </div>

            {/* Reservation Summary Table */}
            <div className="border border-[#E5E2D9] rounded-xl overflow-hidden text-xs">
              <div className="bg-[#F5F2ED] px-4 py-2.5 font-bold text-[#2D2D2A] border-b border-[#E5E2D9] uppercase tracking-wider text-[11px]">
                Reservation Details
              </div>
              <div className="divide-y divide-[#E5E2D9] p-2">
                <div className="flex justify-between py-2 px-2">
                  <span className="text-[#7A7A72]">Room Category:</span>
                  <span className="font-bold text-[#2D2D2A]">{booking.roomName}</span>
                </div>
                <div className="flex justify-between py-2 px-2">
                  <span className="text-[#7A7A72]">Rate Plan / Inclusions:</span>
                  <span className="font-medium text-[#5A5A40]">{booking.ratePlan.name}</span>
                </div>
                <div className="flex justify-between py-2 px-2">
                  <span className="text-[#7A7A72]">Check-In Date:</span>
                  <span className="font-bold text-[#2D2D2A]">{booking.checkIn} (From 2:00 PM)</span>
                </div>
                <div className="flex justify-between py-2 px-2">
                  <span className="text-[#7A7A72]">Check-Out Date:</span>
                  <span className="font-bold text-[#2D2D2A]">{booking.checkOut} (Until 12:00 PM)</span>
                </div>
                <div className="flex justify-between py-2 px-2">
                  <span className="text-[#7A7A72]">Duration & Guests:</span>
                  <span className="text-[#2D2D2A]">{booking.nights} Night(s), {booking.adults} Adults, {booking.children} Children</span>
                </div>
                <div className="flex justify-between py-2 px-2 font-bold text-sm bg-[#F5F2ED]">
                  <span className="text-[#2D2D2A]">Grand Total Paid:</span>
                  <span className="font-serif text-[#5A5A40]">{formatPrice(booking.pricing.grandTotal, currency)}</span>
                </div>
              </div>
            </div>

            {/* Check-In Instructions */}
            <div className="bg-[#FAF9F6] border border-[#E5E2D9] rounded-xl p-4 text-xs space-y-2">
              <p className="font-bold text-[#2D2D2A] uppercase text-[11px] tracking-wider">Important Information for Your Arrival</p>
              <ul className="list-disc list-inside text-[#7A7A72] space-y-1">
                <li>Check-in begins at <strong>02:00 PM IST</strong>. Early check-in is subject to availability.</li>
                <li>Please present a valid government-issued photo ID (Aadhaar / Passport / Driving License) upon check-in.</li>
                <li>Complimentary valet parking is available for all registered guests.</li>
                <li>Need directions from Thanjavur Junction or Tiruchirappalli Airport? Call our concierge 24/7.</li>
              </ul>
            </div>

            {/* Contact & Map Help */}
            <div className="border-t border-[#E5E2D9] pt-4 text-center text-xs text-[#7A7A72] space-y-1">
              <p className="font-semibold text-[#2D2D2A]">Hotel Natanya Thanjavur</p>
              <p>{HOTEL_CONTACT.address}, {HOTEL_CONTACT.city}, {HOTEL_CONTACT.state} - {HOTEL_CONTACT.pincode}</p>
              <p>Hotlines: {HOTEL_CONTACT.phones.join(' • ')} | Email: {HOTEL_CONTACT.emails.primary}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#2D2D22] px-6 py-3 border-t border-[#3D3D30] flex justify-end gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#38382A] hover:bg-[#4E4E38] text-[#E5E2D9] text-xs font-semibold rounded-lg transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Email</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#D4A373] hover:bg-[#C39262] text-white text-xs font-bold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
