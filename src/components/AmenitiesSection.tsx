import React from 'react';
import { 
  Utensils, 
  Wifi, 
  Car, 
  ShieldCheck, 
  Clock, 
  Tv, 
  Coffee, 
  Landmark, 
  Sparkles, 
  MapPin, 
  Phone, 
  ExternalLink,
  Award
} from 'lucide-react';
import { AMENITIES, ATTRACTIONS, HOTEL_CONTACT } from '../data/hotelData';

interface AmenitiesSectionProps {
  onOpenBooking: () => void;
  onOpenChat: () => void;
}

export const AmenitiesSection: React.FC<AmenitiesSectionProps> = ({
  onOpenBooking,
  onOpenChat
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Utensils': return <Utensils className="w-5 h-5 text-[#5A5A40]" />;
      case 'Wifi': return <Wifi className="w-5 h-5 text-[#5A5A40]" />;
      case 'Car': return <Car className="w-5 h-5 text-[#5A5A40]" />;
      case 'ShieldCheck': return <ShieldCheck className="w-5 h-5 text-[#5A5A40]" />;
      case 'Clock': return <Clock className="w-5 h-5 text-[#5A5A40]" />;
      case 'Tv': return <Tv className="w-5 h-5 text-[#5A5A40]" />;
      case 'Coffee': return <Coffee className="w-5 h-5 text-[#5A5A40]" />;
      default: return <Sparkles className="w-5 h-5 text-[#5A5A40]" />;
    }
  };

  return (
    <div className="space-y-20 py-12">
      {/* 1. Curated Amenities & Facilities Grid */}
      <section id="amenities-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#5A5A40] mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>World-Class Hospitality</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D2D2A]">
            Thoughtfully Crafted Hotel Amenities
          </h2>
          <p className="text-sm text-[#7A7A72] mt-2">
            Combining royal Chola hospitality with contemporary comforts for pilgrims, business travelers, and families visiting Thanjavur.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {AMENITIES.map(amenity => (
            <div
              key={amenity.id}
              className="bg-white p-6 rounded-2xl border border-[#E5E2D9] hover:border-[#5A5A40] shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F5F2ED] group-hover:bg-[#E5E2D9] flex items-center justify-center mb-4 transition-colors">
                {getIcon(amenity.icon)}
              </div>
              <h3 className="font-serif font-bold text-[#2D2D2A] text-lg mb-1">{amenity.name}</h3>
              <p className="text-xs text-[#7A7A72] leading-relaxed">{amenity.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Aura Multi-Cuisine Fine Dining Spotlight */}
      <section id="dining-section" className="bg-[#38382A] text-[#FAF9F6] py-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Image Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden border border-[#D4A373]/40 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
                  alt="Aura Restaurant at Hotel Natanya"
                  referrerPolicy="no-referrer"
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D2D22] via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 bg-[#2D2D22]/90 backdrop-blur-md p-4 rounded-xl border border-[#D4A373]/30">
                  <span className="text-xs text-[#D4A373] font-bold uppercase tracking-wider">Signature Gastronomy</span>
                  <h4 className="font-serif text-lg font-bold text-[#FAF9F6] mt-0.5">Aura Multi-Cuisine Restaurant</h4>
                  <p className="text-xs text-[#E5E2D9]">Open Daily: 07:00 AM – 10:30 PM • Buffet & À la carte</p>
                </div>
              </div>
            </div>

            {/* Right Dining Description */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#5A5A40]/40 border border-[#D4A373]/40 text-[#FAF9F6] text-xs font-semibold">
                <Utensils className="w-3.5 h-3.5 text-[#D4A373]" />
                <span>Culinary Excellence</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF9F6] leading-tight">
                Authentic Thanjavur Flavours & Global Gastronomy
              </h2>

              <p className="text-sm text-[#E5E2D9] leading-relaxed">
                Indulge in authentic Thanjavur culinary traditions with our signature South Indian vegetarian Thali, 
                rich Chettinad specialties, North Indian delicacies, and Continental comfort meals prepared by master chefs using local farm-fresh spices.
              </p>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-[#2D2D22]/90 p-3.5 rounded-xl border border-[#5A5A40]">
                  <p className="font-bold text-[#D4A373]">Royal South Indian Thali</p>
                  <p className="text-[#E5E2D9]/80 mt-1">12+ authentic heritage dishes served on banana leaf</p>
                </div>
                <div className="bg-[#2D2D22]/90 p-3.5 rounded-xl border border-[#5A5A40]">
                  <p className="font-bold text-[#D4A373]">24/7 In-Room Dining</p>
                  <p className="text-[#E5E2D9]/80 mt-1">Freshly prepared hot delicacies delivered to your door</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={onOpenBooking}
                  className="px-6 py-3 bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all"
                >
                  Book Stay with Breakfast & Dinner (MAP)
                </button>
                <button
                  onClick={onOpenChat}
                  className="px-5 py-3 bg-[#2D2D22] hover:bg-[#38382A] text-[#FAF9F6] border border-[#E5E2D9]/30 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
                >
                  Ask Concierge for Today's Special Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Nearby Heritage Attractions & Pilgrimage Circuit */}
      <section id="heritage-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#5A5A40] mb-2">
              <Landmark className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Explore Thanjavur</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D2D2A]">
              Prime Location Near Historic Landmarks
            </h2>
            <p className="text-sm text-[#7A7A72] mt-1">
              Conveniently located for temple darshan, historical palace walks, and cultural explorations.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#7A7A72]">
            <MapPin className="w-4 h-4 text-[#5A5A40]" />
            <span>Hotel Natanya: 2.5 km from Big Temple</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ATTRACTIONS.map(attraction => (
            <div
              key={attraction.id}
              className="bg-white rounded-2xl border border-[#E5E2D9] overflow-hidden shadow-sm hover:shadow-md transition-all group"
            >
              <div className="h-44 relative overflow-hidden">
                <img
                  src={attraction.image}
                  alt={attraction.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-2.5 right-2.5 bg-[#FAF9F6]/95 backdrop-blur-md text-[#5A5A40] border border-[#E5E2D9] px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                  {attraction.distance}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-serif font-bold text-[#2D2D2A] text-base">{attraction.name}</h3>
                <p className="text-xs text-[#7A7A72] line-clamp-2">{attraction.description}</p>
                <div className="pt-2 border-t border-[#E5E2D9] flex items-center justify-between text-[11px]">
                  <span className="text-[#7A7A72] font-medium">Timings: {attraction.timings}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
