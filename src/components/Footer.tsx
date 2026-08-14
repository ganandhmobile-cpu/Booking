import React from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  Calendar, 
  User, 
  MessageSquare,
  Award,
  CreditCard
} from 'lucide-react';
import { HOTEL_CONTACT } from '../data/hotelData';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenDashboard: () => void;
  onOpenChat: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenBooking,
  onOpenDashboard,
  onOpenChat
}) => {
  return (
    <footer id="contact-section" className="bg-[#2D2D22] text-[#E5E2D9] border-t border-[#5A5A40]/40 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#3D3D30]">
          {/* Col 1: Brand & Overview */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#5A5A40] text-[#FAF9F6] border border-[#D4A373]/40 flex items-center justify-center font-serif font-bold text-2xl shadow-sm">
                N
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-wider text-[#FAF9F6] uppercase block">
                  Hotel Natanya
                </span>
                <span className="text-[10px] tracking-widest text-[#D4A373] uppercase font-semibold block">
                  Thanjavur • Luxury Boutique Hotel
                </span>
              </div>
            </div>

            <p className="text-xs text-[#E5E2D9]/80 leading-relaxed">
              Experience the warm heritage of Thanjavur with premier luxury rooms, multi-cuisine dining at Aura, 
              and direct reservation engine ensuring guaranteed instant confirmations.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-[#E5E2D9]">
              <span className="inline-flex items-center gap-1.5 bg-[#3D3D30] px-3 py-1 rounded-full border border-[#5A5A40]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4A373]" />
                <span>Official Direct Booking Channel</span>
              </span>
            </div>
          </div>

          {/* Col 2: Direct Contact & Help Desk */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-serif text-base font-bold text-[#FAF9F6] uppercase tracking-wider text-[#D4A373]">
              Hotel Contact Details
            </h4>
            <div className="space-y-2.5 text-xs text-[#E5E2D9]/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4A373] shrink-0 mt-0.5" />
                <span>{HOTEL_CONTACT.address}, {HOTEL_CONTACT.city}, {HOTEL_CONTACT.state} - {HOTEL_CONTACT.pincode}, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4A373] shrink-0" />
                <div className="flex flex-wrap gap-x-2">
                  {HOTEL_CONTACT.phones.map((phone, i) => (
                    <a 
                      key={i} 
                      href={`tel:${phone.replace(/\s+/g, '')}`} 
                      className="hover:text-[#D4A373] transition-colors font-mono"
                    >
                      {phone}{i < HOTEL_CONTACT.phones.length - 1 ? ' • ' : ''}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4A373] shrink-0" />
                <a href={`mailto:${HOTEL_CONTACT.emails.primary}`} className="hover:text-[#D4A373] transition-colors">
                  {HOTEL_CONTACT.emails.primary}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D4A373] shrink-0" />
                <span>Front Desk & Concierge: {HOTEL_CONTACT.frontDeskHours}</span>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Navigation & Services */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-serif text-base font-bold text-[#FAF9F6] uppercase tracking-wider text-[#D4A373]">
              Guest Services & Portal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-[#D4A373] flex items-center gap-1.5 transition-colors text-[#E5E2D9]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>Room Booking & Availability Calendar</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenDashboard}
                  className="hover:text-[#D4A373] flex items-center gap-1.5 transition-colors text-[#E5E2D9]"
                >
                  <User className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>My Stay Dashboard (Manage & Modify)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenChat}
                  className="hover:text-[#D4A373] flex items-center gap-1.5 transition-colors text-[#E5E2D9]"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#D4A373]" />
                  <span>24/7 AI Guest Concierge Chat</span>
                </button>
              </li>
              <li className="pt-2 text-[11px] text-[#A3A398]">
                <span>Check-in: 02:00 PM | Check-out: 12:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3A398]">
          <p>© {new Date().getFullYear()} Hotel Natanya, Thanjavur. All Rights Reserved.</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[#E5E2D9]">
              <CreditCard className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>Cards, UPI & Cash Accepted</span>
            </span>
            <span>•</span>
            <span className="text-[#D4A373] text-[11px]">
              Direct Official Website
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
