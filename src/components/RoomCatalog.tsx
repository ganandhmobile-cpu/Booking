import React, { useState } from 'react';
import { 
  Users, 
  Bed, 
  Maximize2, 
  Eye, 
  Check, 
  Wifi, 
  Coffee, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft,
  Info,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { RoomType, RatePlan, SearchParams } from '../types';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface RoomCatalogProps {
  rooms: RoomType[];
  searchParams: SearchParams;
  onSelectRoomAndPlan: (room: RoomType, plan: RatePlan) => void;
  currency: CurrencyCode;
  nights: number;
  loading: boolean;
  pmsMeta?: {
    endpoint?: string;
    propertyCode?: string;
    syncedAt?: string;
    latencyMs?: number;
  };
}

export const RoomCatalog: React.FC<RoomCatalogProps> = ({
  rooms,
  searchParams,
  onSelectRoomAndPlan,
  currency,
  nights,
  loading,
  pmsMeta
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedPlanByRoom, setSelectedPlanByRoom] = useState<Record<string, string>>({});
  const [activeImageIndexByRoom, setActiveImageIndexByRoom] = useState<Record<string, number>>({});
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Dynamically extract categories directly from WinCloud API returned room types
  const categories = ['All', ...Array.from(new Set(rooms.map(r => r.category).filter(Boolean)))];

  const filteredRooms = rooms.filter(room => {
    if (activeCategory !== 'All' && room.category !== activeCategory) {
      return false;
    }
    return true;
  });

  const getSelectedPlan = (room: RoomType): RatePlan => {
    const planId = selectedPlanByRoom[room.id];
    if (planId) {
      const found = room.ratePlans.find(p => p.id === planId);
      if (found) return found;
    }
    // Default to popular or first plan
    return room.ratePlans.find(p => p.isPopular) || room.ratePlans[0];
  };

  const handleNextImage = (roomId: string, max: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndexByRoom(prev => ({
      ...prev,
      [roomId]: ((prev[roomId] || 0) + 1) % max
    }));
  };

  const handlePrevImage = (roomId: string, max: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndexByRoom(prev => ({
      ...prev,
      [roomId]: ((prev[roomId] || 0) - 1 + max) % max
    }));
  };

  return (
    <section id="rooms-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#5A5A40]">
              <Sparkles className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Curated Accommodations</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>WinCloud API Live Synced ({rooms.length} Room Types)</span>
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D2D2A]">
            Available Rooms & Suites
          </h2>
          <p className="text-sm text-[#7A7A72] mt-1 max-w-2xl">
            Live rates, room types, and adult/child capacity synchronized in real-time from WinCloud PMS for {nights} {nights === 1 ? 'night' : 'nights'} ({searchParams.checkIn} to {searchParams.checkOut}).
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#5A5A40] text-white shadow-sm'
                  : 'bg-white text-[#7A7A72] hover:bg-[#F5F2ED] border border-[#E5E2D9]'
              }`}
            >
              {cat === 'All' ? `All (${rooms.length})` : `${cat}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state skeleton */}
      {loading && (
        <div className="space-y-6">
          {[1, 2, 3].map(n => (
            <div key={n} className="bg-white rounded-2xl p-6 border border-[#E5E2D9] animate-pulse flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-80 h-56 bg-[#F5F2ED] rounded-xl" />
              <div className="flex-1 space-y-4">
                <div className="h-6 bg-[#F5F2ED] rounded w-1/3" />
                <div className="h-4 bg-[#F5F2ED] rounded w-2/3" />
                <div className="h-20 bg-[#FAF9F6] rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Listing Cards */}
      {!loading && (
        <div className="space-y-8">
          {filteredRooms.map(room => {
            const currentImgIndex = activeImageIndexByRoom[room.id] || 0;
            const currentImage = room.images[currentImgIndex] || room.images[0];
            const currentPlan = getSelectedPlan(room);
            const planNightlyPrice = currentPlan.pricePerNight;
            const planTotalStay = planNightlyPrice * nights;
            const isLowInventory = room.availableCount <= 3;

            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-[#E5E2D9] hover:border-[#5A5A40] shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                  {/* Left Column: Image Carousel & Gallery */}
                  <div className="lg:col-span-5 relative group min-h-[260px] sm:min-h-[320px] bg-[#3D3D30]">
                    <img
                      src={currentImage}
                      alt={room.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform duration-700"
                      onClick={() => setLightboxImage(currentImage)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D2D22]/80 via-transparent to-black/20 pointer-events-none" />

                    {/* Room Category Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#FAF9F6]/95 backdrop-blur-md text-[#5A5A40] text-xs font-bold uppercase tracking-wider border border-[#E5E2D9]">
                        {room.category}
                      </span>
                      {room.code && (
                        <span className="px-2 py-0.5 rounded bg-black/60 text-[#FAF9F6] font-mono text-[10px]">
                          {room.code}
                        </span>
                      )}
                    </div>

                    {/* Live Inventory Badge */}
                    <div className="absolute top-3 right-3">
                      {room.availableCount > 0 ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5 ${
                          isLowInventory 
                            ? 'bg-rose-600/90 text-white animate-pulse' 
                            : 'bg-[#5A5A40] text-white'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                          {isLowInventory ? `Only ${room.availableCount} left!` : `${room.availableCount} Available`}
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-[#7A7A72] text-white text-xs font-bold">
                          Sold Out
                        </span>
                      )}
                    </div>

                    {/* Image Nav Arrows */}
                    {room.images.length > 1 && (
                      <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handlePrevImage(room.id, room.images.length, e)}
                          className="p-1.5 rounded-full bg-black/60 hover:bg-black text-white"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleNextImage(room.id, room.images.length, e)}
                          className="p-1.5 rounded-full bg-black/60 hover:bg-black text-white"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Bottom Image Indicator Dots */}
                    <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                      {room.images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImageIndexByRoom({ ...activeImageIndexByRoom, [room.id]: idx })}
                          className={`w-2 h-2 rounded-full transition-all ${
                            currentImgIndex === idx ? 'bg-[#D4A373] w-5' : 'bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Room Details, Rate Plans & Booking Action */}
                  <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                    <div>
                      {/* Room Title & Tagline */}
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2D2D2A]">
                            {room.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#7A7A72] font-normal mt-0.5">
                            {room.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Room Key Specs Bar */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3 border-y border-[#E5E2D9] my-3 text-xs text-[#2D2D2A] bg-[#F5F2ED]/70 rounded-xl px-3">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#5A5A40] shrink-0" />
                          <span className="font-semibold">
                            Max: {room.maxAdults} Adults{room.maxChildren ? `, ${room.maxChildren} Child` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Bed className="w-4 h-4 text-[#5A5A40] shrink-0" />
                          <span className="truncate">{room.bedType}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Maximize2 className="w-4 h-4 text-[#5A5A40] shrink-0" />
                          <span>{room.roomSize}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-[#5A5A40] shrink-0" />
                          <span className="truncate">{room.view}</span>
                        </div>
                      </div>

                      {/* Guest Count Capacity Check Warning */}
                      {searchParams.adults > (room.maxAdults * searchParams.rooms) && (
                        <div className="mb-3 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            Selected {searchParams.adults} Adults exceeds max capacity of {room.maxAdults * searchParams.rooms} for {searchParams.rooms} room(s). Consider adding another room or selecting a larger suite.
                          </span>
                        </div>
                      )}

                      {/* Description & Feature Highlights */}
                      <p className="text-xs text-[#7A7A72] line-clamp-2 mb-3">
                        {room.description}
                      </p>

                      {/* Amenity Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {room.features.slice(0, 4).map((feat, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F2ED] text-[#5A5A40] text-[11px] font-semibold border border-[#E5E2D9]"
                          >
                            <Check className="w-3 h-3 text-[#5A5A40]" />
                            <span>{feat}</span>
                          </span>
                        ))}
                      </div>

                      {/* Rate Plan Selection Cards */}
                      <div className="space-y-2 mb-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#2D2D2A] flex items-center justify-between">
                          <span>Select Rate Plan & Meal Inclusions:</span>
                          <span className="text-[10px] text-[#7A7A72] font-medium lowercase">All plans include free Wi-Fi</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {room.ratePlans.map(plan => {
                            const isSelected = currentPlan.id === plan.id;
                            return (
                              <div
                                key={plan.id}
                                onClick={() => setSelectedPlanByRoom(prev => ({ ...prev, [room.id]: plan.id }))}
                                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-[#FAF9F6] border-[#5A5A40] ring-2 ring-[#5A5A40]/20'
                                    : 'bg-white border-[#E5E2D9] hover:border-[#5A5A40]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-1 mb-1">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="radio"
                                      checked={isSelected}
                                      onChange={() => {}}
                                      className="accent-[#5A5A40] text-[#5A5A40] w-3.5 h-3.5"
                                    />
                                    <span className="text-xs font-bold text-[#2D2D2A]">{plan.name}</span>
                                  </div>
                                  {plan.isPopular && (
                                    <span className="bg-[#D4A373] text-white text-[9px] font-bold px-1.5 py-0.2 rounded uppercase">
                                      Best Value
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-bold text-[#5A5A40] ml-5">
                                  {formatPrice(plan.pricePerNight, currency)} <span className="text-[10px] text-[#7A7A72] font-normal">/ night</span>
                                </div>
                                <div className="text-[10px] text-[#7A7A72] ml-5 mt-1">
                                  {plan.inclusions.slice(0, 2).join(' • ')}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Pricing & Checkout Action */}
                    <div className="pt-4 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#7A7A72]">
                          Total for <span className="font-semibold text-[#2D2D2A]">{nights} {nights === 1 ? 'Night' : 'Nights'}</span> ({currentPlan.name})
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2D2A]">
                            {formatPrice(planTotalStay, currency)}
                          </span>
                          <span className="text-xs text-[#7A7A72]">
                            + Govt Taxes (GST)
                          </span>
                        </div>
                        <div className="text-[11px] text-[#5A5A40] font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3 text-[#5A5A40]" />
                          <span>{currentPlan.cancellationPolicy}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectRoomAndPlan(room, currentPlan)}
                        disabled={room.availableCount <= 0}
                        className="px-6 py-3 rounded-xl bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-sm shadow-sm transition-all transform hover:-translate-y-0.5 disabled:opacity-40"
                      >
                        {room.availableCount > 0 ? 'Reserve Room' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div 
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="relative max-w-5xl w-full">
            <img
              src={lightboxImage}
              alt="Room preview"
              referrerPolicy="no-referrer"
              className="w-full max-h-[85vh] object-contain rounded-xl"
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 px-3 py-1.5 bg-white/20 hover:bg-white text-white hover:text-black font-bold text-xs rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
