import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Users, 
  Check, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  CreditCard, 
  QrCode, 
  Building2, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  Lock,
  Clock,
  Car,
  Landmark,
  Utensils,
  Train,
  Tag
} from 'lucide-react';
import { RoomType, RatePlan, SearchParams, GuestDetails, AddOnOption, BookingRecord } from '../types';
import { ADD_ONS, HOTEL_CONTACT } from '../data/hotelData';
import { CurrencyCode, formatPrice } from '../utils/currency';
import { GuestUser } from '../types';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomType | null;
  ratePlan: RatePlan | null;
  searchParams: SearchParams;
  currency: CurrencyCode;
  guestUser?: GuestUser | null;
  onBookingComplete: (booking: BookingRecord, emailDispatch: any) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  room,
  ratePlan,
  searchParams,
  currency,
  guestUser,
  onBookingComplete
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'pay_at_hotel'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Guest Details State
  const [guestDetails, setGuestDetails] = useState<GuestDetails>({
    title: guestUser?.title || 'Mr.',
    firstName: guestUser?.firstName || '',
    lastName: guestUser?.lastName || '',
    email: guestUser?.email || '',
    phone: guestUser?.phone || '',
    country: guestUser?.country || 'India',
    city: guestUser?.city || 'Chennai',
    arrivalTime: '14:00',
    specialRequests: '',
    isBusinessBooking: false,
    gstin: '',
    companyName: ''
  });

  // Keep synced if guest logs in while browsing
  React.useEffect(() => {
    if (guestUser) {
      setGuestDetails(prev => ({
        ...prev,
        title: guestUser.title || prev.title,
        firstName: guestUser.firstName || prev.firstName,
        lastName: guestUser.lastName || prev.lastName,
        email: guestUser.email || prev.email,
        phone: guestUser.phone || prev.phone,
        country: guestUser.country || prev.country,
        city: guestUser.city || prev.city
      }));
    }
  }, [guestUser]);

  // Card details state
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8842');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('892');
  const [cardHolder, setCardHolder] = useState('');

  if (!isOpen || !room || !ratePlan) return null;

  // Nights calculation
  const d1 = new Date(searchParams.checkIn);
  const d2 = new Date(searchParams.checkOut);
  const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

  // Pricing calculations
  const baseRoomTotal = ratePlan.pricePerNight * nights * searchParams.rooms;
  
  // Addons total
  let addOnsTotal = 0;
  const activeAddons = ADD_ONS.filter(a => selectedAddOnIds.includes(a.id));
  activeAddons.forEach(a => {
    if (a.unit === 'per_person') {
      addOnsTotal += a.price * (searchParams.adults + searchParams.children);
    } else if (a.unit === 'per_night') {
      addOnsTotal += a.price * nights;
    } else {
      addOnsTotal += a.price;
    }
  });

  const subtotal = baseRoomTotal + addOnsTotal;
  const gstRate = (baseRoomTotal / (nights * searchParams.rooms)) > 7500 ? 0.18 : 0.12;
  const taxesGst = Math.round(subtotal * gstRate * 100) / 100;
  const grandTotal = Math.round((subtotal + taxesGst) * 100) / 100;

  const toggleAddon = (addonId: string) => {
    if (selectedAddOnIds.includes(addonId)) {
      setSelectedAddOnIds(selectedAddOnIds.filter(id => id !== addonId));
    } else {
      setSelectedAddOnIds([...selectedAddOnIds, addonId]);
    }
  };

  const getAddonIcon = (iconName: string) => {
    switch (iconName) {
      case 'Landmark': return <Landmark className="w-5 h-5 text-[#5A5A40]" />;
      case 'Car': return <Car className="w-5 h-5 text-[#5A5A40]" />;
      case 'Train': return <Train className="w-5 h-5 text-[#5A5A40]" />;
      case 'Utensils': return <Utensils className="w-5 h-5 text-[#5A5A40]" />;
      case 'Clock': return <Clock className="w-5 h-5 text-[#5A5A40]" />;
      default: return <Sparkles className="w-5 h-5 text-[#5A5A40]" />;
    }
  };

  const handleSubmitBooking = async () => {
    setSubmitError(null);

    // Validation
    if (!guestDetails.firstName.trim() || !guestDetails.lastName.trim()) {
      setSubmitError('Please enter primary guest first and last name.');
      setCurrentStep(2);
      return;
    }
    if (!guestDetails.email.trim() || !guestDetails.email.includes('@')) {
      setSubmitError('Please provide a valid email address to receive your confirmation voucher.');
      setCurrentStep(2);
      return;
    }
    if (!guestDetails.phone.trim()) {
      setSubmitError('Please provide a contact phone number for check-in coordination.');
      setCurrentStep(2);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/pms/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomTypeId: room.id,
          ratePlanId: ratePlan.id,
          checkIn: searchParams.checkIn,
          checkOut: searchParams.checkOut,
          adults: searchParams.adults,
          children: searchParams.children,
          roomsCount: searchParams.rooms,
          guestDetails,
          selectedAddOns: activeAddons.map(a => ({ id: a.id, quantity: 1 })),
          promoCode: searchParams.promoCode,
          paymentMethod
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Booking submission failed.');
      }

      onBookingComplete(data.booking, data.emailDispatch);
    } catch (err: any) {
      setSubmitError(err.message || 'Could not complete reservation with WinCloud PMS.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2D2D22]/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#38382A] text-[#FAF9F6] px-6 py-4 flex items-center justify-between border-b border-[#5A5A40]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#5A5A40] border border-[#D4A373]/40 flex items-center justify-center font-serif text-[#FAF9F6] font-bold text-xl">
              N
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#FAF9F6]">Hotel Natanya Reservation</h3>
                <span className="text-[10px] bg-[#5A5A40] text-[#FAF9F6] border border-[#D4A373]/40 px-2 py-0.5 rounded font-mono">
                  WinCloud PMS Direct
                </span>
              </div>
              <p className="text-xs text-[#E5E2D9]/80">Step {currentStep} of 3 • {currentStep === 1 ? 'Stay & Add-ons' : (currentStep === 2 ? 'Guest Details' : 'Secure Payment')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] rounded-lg transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Multi-step progress bar */}
        <div className="grid grid-cols-3 bg-[#2D2D22] text-[11px] sm:text-xs border-b border-[#3D3D30]">
          <button
            onClick={() => setCurrentStep(1)}
            className={`py-2 px-1.5 sm:py-2.5 sm:px-4 font-semibold text-center transition-colors flex items-center justify-center gap-1.5 sm:gap-2 ${
              currentStep === 1 ? 'bg-[#5A5A40] text-[#FAF9F6]' : 'text-[#E5E2D9]/70 hover:text-white'
            }`}
          >
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#2D2D22]/60 flex items-center justify-center text-[9px] sm:text-[10px] font-bold">1</span>
            <span className="hidden sm:inline">Room & Add-ons</span>
            <span className="sm:hidden">Room</span>
          </button>
          <button
            onClick={() => setCurrentStep(2)}
            className={`py-2 px-1.5 sm:py-2.5 sm:px-4 font-semibold text-center transition-colors flex items-center justify-center gap-1.5 sm:gap-2 ${
              currentStep === 2 ? 'bg-[#5A5A40] text-[#FAF9F6]' : 'text-[#E5E2D9]/70 hover:text-white'
            }`}
          >
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#2D2D22]/60 flex items-center justify-center text-[9px] sm:text-[10px] font-bold">2</span>
            <span className="hidden sm:inline">Guest Details</span>
            <span className="sm:hidden">Guest</span>
          </button>
          <button
            onClick={() => setCurrentStep(3)}
            className={`py-2 px-1.5 sm:py-2.5 sm:px-4 font-semibold text-center transition-colors flex items-center justify-center gap-1.5 sm:gap-2 ${
              currentStep === 3 ? 'bg-[#5A5A40] text-[#FAF9F6]' : 'text-[#E5E2D9]/70 hover:text-white'
            }`}
          >
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#2D2D22]/60 flex items-center justify-center text-[9px] sm:text-[10px] font-bold">3</span>
            <span className="hidden sm:inline">Payment & Confirm</span>
            <span className="sm:hidden">Pay</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Error Banner */}
          {submitError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center justify-between">
              <span>{submitError}</span>
              <button onClick={() => setSubmitError(null)} className="text-rose-500 hover:text-rose-800">×</button>
            </div>
          )}

          {/* STEP 1: Room Review & Curated Add-ons */}
          {currentStep === 1 && (
            <div className="space-y-6">
              {/* Selected Room Summary Card */}
              <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={room.images[0]}
                    alt={room.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-lg object-cover border border-[#E5E2D9]"
                  />
                  <div>
                    <span className="text-[10px] bg-[#E5E2D9] text-[#2D2D2A] font-bold px-2 py-0.5 rounded uppercase">
                      {room.category}
                    </span>
                    <h4 className="font-serif text-lg font-bold text-[#2D2D2A] mt-0.5">{room.name}</h4>
                    <p className="text-xs text-[#5A5A40] font-semibold">{ratePlan.name}</p>
                    <div className="flex items-center gap-3 text-xs text-[#7A7A72] mt-1">
                      <span>{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                      <span>•</span>
                      <span>{searchParams.adults} Adults, {searchParams.children} Children</span>
                      <span>•</span>
                      <span>{searchParams.rooms} Room</span>
                    </div>
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-[#E5E2D9] sm:pl-4">
                  <div className="text-xs text-[#7A7A72]">Nightly Rate</div>
                  <div className="text-xl font-bold font-serif text-[#2D2D2A]">
                    {formatPrice(ratePlan.pricePerNight, currency)}
                  </div>
                </div>
              </div>

              {/* Curated Experiences / Add-ons */}
              <div>
                <h4 className="font-serif text-lg font-bold text-[#2D2D2A] mb-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#5A5A40]" />
                  <span>Enhance Your Thanjavur Stay (Add-Ons)</span>
                </h4>
                <p className="text-xs text-[#7A7A72] mb-3">
                  Tailor your stay with guided heritage tours, chauffeur airport transfers, and royal dining.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ADD_ONS.map(addon => {
                    const isSelected = selectedAddOnIds.includes(addon.id);
                    return (
                      <div
                        key={addon.id}
                        onClick={() => toggleAddon(addon.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#F5F2ED] border-[#5A5A40] ring-2 ring-[#5A5A40]/20'
                            : 'bg-white border-[#E5E2D9] hover:border-[#5A5A40]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-[#E5E2D9]/60 shrink-0">
                            {getAddonIcon(addon.icon)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#2D2D2A] leading-tight">{addon.name}</p>
                            <p className="text-[11px] text-[#7A7A72] mt-1 line-clamp-2">{addon.description}</p>
                            <p className="text-xs font-bold text-[#5A5A40] mt-1.5">
                              +{formatPrice(addon.price, currency)}{' '}
                              <span className="text-[10px] text-[#7A7A72] font-normal">
                                ({addon.unit.replace('_', ' ')})
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                          isSelected ? 'bg-[#5A5A40] border-[#5A5A40] text-white' : 'border-[#E5E2D9] bg-white'
                        }`}>
                          {isSelected && <Check className="w-4 h-4" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Guest Details Form */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif text-lg font-bold text-[#2D2D2A]">Primary Guest Contact Information</h4>
                <p className="text-xs text-[#7A7A72]">
                  Your reservation confirmation email and digital room voucher will be dispatched instantly to this address.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                {/* Title */}
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">Title</label>
                  <select
                    value={guestDetails.title}
                    onChange={e => setGuestDetails({ ...guestDetails, title: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs font-semibold text-[#2D2D2A]"
                  >
                    <option>Mr.</option>
                    <option>Mrs.</option>
                    <option>Ms.</option>
                    <option>Dr.</option>
                  </select>
                </div>

                {/* First Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anandh"
                    value={guestDetails.firstName}
                    onChange={e => setGuestDetails({ ...guestDetails, firstName: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* Last Name */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ganesan"
                    value={guestDetails.lastName}
                    onChange={e => setGuestDetails({ ...guestDetails, lastName: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* Email Address */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">Email Address (for instant voucher) *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. guest@example.com"
                    value={guestDetails.email}
                    onChange={e => setGuestDetails({ ...guestDetails, email: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* Phone */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">Phone Number (with country code) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98401 23456"
                    value={guestDetails.phone}
                    onChange={e => setGuestDetails({ ...guestDetails, phone: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* City & Country */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">City</label>
                  <input
                    type="text"
                    placeholder="Chennai"
                    value={guestDetails.city}
                    onChange={e => setGuestDetails({ ...guestDetails, city: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">Estimated Arrival Time</label>
                  <select
                    value={guestDetails.arrivalTime}
                    onChange={e => setGuestDetails({ ...guestDetails, arrivalTime: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A]"
                  >
                    <option value="12:00">12:00 PM (Early Check-In Subject to Availability)</option>
                    <option value="14:00">02:00 PM (Standard Check-in Time)</option>
                    <option value="16:00">04:00 PM</option>
                    <option value="18:00">06:00 PM</option>
                    <option value="20:00">08:00 PM</option>
                    <option value="22:00">10:00 PM (Late Night Arrival)</option>
                  </select>
                </div>

                {/* Special Requests */}
                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                    Special Requests (High floor, quiet room, baby crib, dietary preference, temple view)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Traveling for temple pilgrimage, quiet higher-floor room requested..."
                    value={guestDetails.specialRequests}
                    onChange={e => setGuestDetails({ ...guestDetails, specialRequests: e.target.value })}
                    className="w-full p-2 bg-[#FAF9F6] border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Payment Simulation */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-serif text-lg font-bold text-[#2D2D2A]">Select Payment Method</h4>
                <p className="text-xs text-[#7A7A72]">
                  Transactions are encrypted and registered in real-time in WinCloud PMS with instant confirmation receipt.
                </p>
              </div>

              {/* Payment Tabs */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-[#F5F2ED] border-[#5A5A40] ring-2 ring-[#5A5A40]/20 text-[#2D2D2A] font-bold'
                      : 'bg-white border-[#E5E2D9] text-[#2D2D2A] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-[#5A5A40]" />
                  <span className="text-xs">Credit / Debit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all ${
                    paymentMethod === 'upi'
                      ? 'bg-[#F5F2ED] border-[#5A5A40] ring-2 ring-[#5A5A40]/20 text-[#2D2D2A] font-bold'
                      : 'bg-white border-[#E5E2D9] text-[#2D2D2A] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <QrCode className="w-5 h-5 text-[#5A5A40]" />
                  <span className="text-xs">UPI / QR Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay_at_hotel')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all ${
                    paymentMethod === 'pay_at_hotel'
                      ? 'bg-[#F5F2ED] border-[#5A5A40] ring-2 ring-[#5A5A40]/20 text-[#2D2D2A] font-bold'
                      : 'bg-white border-[#E5E2D9] text-[#2D2D2A] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-[#5A5A40]" />
                  <span className="text-xs">Pay at Hotel Front Desk</span>
                </button>
              </div>

              {/* Card Form */}
              {paymentMethod === 'card' && (
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#5A5A40] font-semibold mb-1">
                    <span>Card Information</span>
                    <span className="flex items-center gap-1 text-[#5A5A40] text-[11px]">
                      <Lock className="w-3 h-3" /> 256-Bit SSL Encrypted
                    </span>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#7A7A72] mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder={`${guestDetails.firstName || 'Anandh'} ${guestDetails.lastName || 'Ganesan'}`}
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      className="w-full p-2 bg-white border border-[#E5E2D9] rounded-lg text-xs text-[#2D2D2A]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[11px] text-[#7A7A72] mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                        className="w-full p-2 bg-white border border-[#E5E2D9] rounded-lg text-xs font-mono text-[#2D2D2A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#7A7A72] mb-1">Expires / CVV</label>
                      <input
                        type="text"
                        value={`${cardExpiry} •••`}
                        onChange={() => {}}
                        className="w-full p-2 bg-white border border-[#E5E2D9] rounded-lg text-xs font-mono text-[#2D2D2A]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* UPI Form */}
              {paymentMethod === 'upi' && (
                <div className="bg-[#F5F2ED] border border-[#E5E2D9] p-4 rounded-xl text-center space-y-2">
                  <div className="w-32 h-32 mx-auto bg-white p-2 rounded-lg border border-[#E5E2D9] shadow-inner flex items-center justify-center">
                    <QrCode className="w-28 h-28 text-[#2D2D2A]" />
                  </div>
                  <p className="text-xs font-bold text-[#2D2D2A]">Scan QR Code using Google Pay, PhonePe, or Paytm</p>
                  <p className="text-[11px] text-[#7A7A72]">UPI ID: <span className="font-mono font-bold text-[#5A5A40]">hotelnatanya@icici</span></p>
                </div>
              )}

              {/* Pay at Hotel Notice */}
              {paymentMethod === 'pay_at_hotel' && (
                <div className="bg-[#FAF9F6] border border-[#E5E2D9] p-4 rounded-xl text-xs text-[#2D2D2A] space-y-2">
                  <div className="flex items-center gap-2 font-bold text-[#2D2D2A]">
                    <ShieldCheck className="w-4 h-4 text-[#5A5A40]" />
                    <span>No advance deposit charged right now</span>
                  </div>
                  <p className="text-[#7A7A72] text-xs">
                    Your room is guaranteed via WinCloud PMS. You can pay total amount ({formatPrice(grandTotal, currency)}) via Cash, Card, or UPI upon checking in at Hotel Natanya reception.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pricing Breakdown Card */}
          <div className="bg-[#FAF9F6] rounded-xl p-4 border border-[#E5E2D9] text-xs space-y-2">
            <div className="font-bold text-[#2D2D2A] text-xs uppercase tracking-wider mb-1">
              Live Fare Summary (WinCloud PMS ARI)
            </div>
            <div className="flex justify-between text-[#7A7A72]">
              <span>{room.name} ({nights} nights x {searchParams.rooms} room)</span>
              <span className="font-mono font-medium text-[#2D2D2A]">{formatPrice(baseRoomTotal, currency)}</span>
            </div>
            {activeAddons.length > 0 && (
              <div className="flex justify-between text-[#7A7A72]">
                <span>Selected Add-ons ({activeAddons.length})</span>
                <span className="font-mono font-medium text-[#2D2D2A]">+{formatPrice(addOnsTotal, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#7A7A72]">
              <span>Estimated Goods & Services Tax (GST)</span>
              <span className="font-mono font-medium text-[#2D2D2A]">+{formatPrice(taxesGst, currency)}</span>
            </div>
            <div className="pt-2 border-t border-[#E5E2D9] flex justify-between items-baseline font-bold text-[#2D2D2A] text-sm">
              <span>Total Payable Amount</span>
              <span className="text-xl font-serif text-[#5A5A40]">{formatPrice(grandTotal, currency)}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="bg-[#FAF9F6] px-6 py-4 border-t border-[#E5E2D9] flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              onClick={() => setCurrentStep((currentStep - 1) as 1 | 2)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5E2D9] text-[#2D2D2A] text-xs font-semibold hover:bg-[#F5F2ED]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5E2D9] text-[#2D2D2A] text-xs font-semibold hover:bg-[#F5F2ED]"
            >
              Cancel
            </button>
          )}

          {currentStep < 3 ? (
            <button
              onClick={() => {
                if (currentStep === 1) setCurrentStep(2);
                else if (currentStep === 2) {
                  if (!guestDetails.firstName || !guestDetails.lastName || !guestDetails.email) {
                    setSubmitError('Please complete required guest details.');
                    return;
                  }
                  setCurrentStep(3);
                }
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmitBooking}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 rounded-lg bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Confirming with WinCloud PMS...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-white" />
                  <span>Confirm Reservation ({formatPrice(grandTotal, currency)})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
