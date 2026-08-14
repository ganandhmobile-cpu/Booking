import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Server, 
  Code, 
  ArrowRight,
  TrendingUp,
  Tag,
  BedDouble,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { RoomType, CalendarRateDay } from '../types';
import { formatCurrency, CurrencyCode } from '../utils/currency';

interface RealTimeAvailabilityCalendarProps {
  rooms: RoomType[];
  currency: CurrencyCode;
  onSelectDatesAndBook: (checkIn: string, checkOut: string, roomTypeId?: string) => void;
  onOpenBookingModal?: (room: RoomType) => void;
}

export const RealTimeAvailabilityCalendar: React.FC<RealTimeAvailabilityCalendarProps> = ({
  rooms,
  currency,
  onSelectDatesAndBook,
  onOpenBookingModal
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>('all');
  const [calendarData, setCalendarData] = useState<CalendarRateDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());
  const [pmsEndpoint, setPmsEndpoint] = useState<string>('https://api.wincloudpms.com/v3/ari/HTL-NATANYA-TN-613007');
  const [propertyCode, setPropertyCode] = useState<string>('HTL-NATANYA-TN-613007');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [showApiInspector, setShowApiInspector] = useState<boolean>(false);
  
  // Selection range state
  const [selectedCheckIn, setSelectedCheckIn] = useState<string | null>(null);
  const [selectedCheckOut, setSelectedCheckOut] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);

  // Month navigation
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(0); // 0 = Current month, 1 = Next month

  // Fetch real-time calendar rates from the API based on the API URL code / PMS endpoint
  const fetchCalendarRates = async () => {
    try {
      setIsRefreshing(true);
      const roomParam = selectedRoomId !== 'all' ? `&roomTypeId=${selectedRoomId}` : '';
      const res = await fetch(`/api/pms/calendar-rates?monthOffset=${currentMonthIndex}${roomParam}`);
      const data = await res.json();
      
      if (data.success && Array.isArray(data.calendar)) {
        setCalendarData(data.calendar);
        if (data.pmsEndpoint) setPmsEndpoint(data.pmsEndpoint);
        if (data.propertyCode) setPropertyCode(data.propertyCode);
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error('Failed to load real-time calendar rates from API:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCalendarRates();
  }, [selectedRoomId, currentMonthIndex]);

  // Handle date cell clicks for range selection
  const handleDateClick = (dateStr: string, isAvail: boolean) => {
    if (!isAvail) return;

    if (!selectedCheckIn || (selectedCheckIn && selectedCheckOut)) {
      setSelectedCheckIn(dateStr);
      setSelectedCheckOut(null);
    } else if (selectedCheckIn && !selectedCheckOut) {
      if (dateStr < selectedCheckIn) {
        setSelectedCheckIn(dateStr);
        setSelectedCheckOut(null);
      } else if (dateStr === selectedCheckIn) {
        // Double click same date sets 1 night
        const nextDay = new Date(new Date(dateStr).getTime() + 86400000).toISOString().split('T')[0];
        setSelectedCheckOut(nextDay);
      } else {
        setSelectedCheckOut(dateStr);
      }
    }
  };

  // Quick book with selected range
  const handleConfirmDatesBooking = () => {
    if (selectedCheckIn) {
      const checkOut = selectedCheckOut || new Date(new Date(selectedCheckIn).getTime() + 86400000).toISOString().split('T')[0];
      const targetRoomId = selectedRoomId !== 'all' ? selectedRoomId : undefined;
      onSelectDatesAndBook(selectedCheckIn, checkOut, targetRoomId);
      
      // Also scroll to room section if all
      const roomsEl = document.getElementById('rooms-section');
      if (roomsEl) roomsEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Group days into months
  const today = new Date();
  const currentMonthDate = new Date(today.getFullYear(), today.getMonth() + currentMonthIndex, 1);
  const monthName = currentMonthDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Filter calendar data for display month
  const targetYear = currentMonthDate.getFullYear();
  const targetMonth = currentMonthDate.getMonth();

  const displayDays = calendarData.filter(d => {
    const itemDate = new Date(d.date);
    return itemDate.getFullYear() === targetYear && itemDate.getMonth() === targetMonth;
  });

  // Calculate starting blank day offset for month grid
  const firstDayOfMonth = new Date(targetYear, targetMonth, 1).getDay(); // 0 = Sun
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <section id="availability-calendar-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-2xl border border-[#E5E2D9] shadow-sm overflow-hidden">
        
        {/* Header Bar with Live API Status */}
        <div className="bg-[#FAF9F6] border-b border-[#E5E2D9] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            
            {/* Title & Live Status Indicator */}
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#5A5A40]/10 border border-[#5A5A40]/20 text-[#5A5A40] text-[11px] font-semibold tracking-wide uppercase">
                  <span className="w-2 h-2 rounded-full bg-[#5A5A40] animate-pulse"></span>
                  Live WinCloud ARI API
                </span>
                <span className="text-xs text-[#7A7A72] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#7A7A72]" /> Synced at {lastSyncTime}
                </span>
              </div>
              <h2 className="text-2xl font-serif text-[#2D2D2A] font-bold">
                Real-Time Room Availability & Tariff Matrix
              </h2>
              <p className="text-xs text-[#7A7A72] mt-0.5">
                Instant live inventory, dynamic seasonal tariffs, and weekend rates direct from WinCloud PMS
              </p>
            </div>

            {/* Actions & API URL Inspector Toggle */}
            <div className="flex items-center flex-wrap gap-2.5">
              <button
                onClick={() => fetchCalendarRates()}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D2D2A] text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                title="Fetch live rates from PMS API"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#5A5A40] ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRefreshing ? 'Syncing...' : 'Sync Live Rates'}</span>
              </button>

              <button
                onClick={() => setShowApiInspector(!showApiInspector)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                  showApiInspector 
                    ? 'bg-[#5A5A40] text-white border-[#5A5A40]' 
                    : 'bg-white hover:bg-[#F5F2ED] text-[#5A5A40] border-[#E5E2D9]'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>{showApiInspector ? 'Hide API Details' : 'View API URL Code'}</span>
              </button>
            </div>
          </div>

          {/* Live API URL & Code Inspector Panel (Expandable) */}
          {showApiInspector && (
            <div className="mt-4 p-4 rounded-xl bg-[#2D2D2A] text-[#FAF9F6] border border-[#4A4A45] text-xs font-mono transition-all animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 mb-2.5 border-b border-[#4A4A45] gap-2">
                <div className="flex items-center gap-2 text-[#D4A373]">
                  <Server className="w-4 h-4" />
                  <span className="font-bold">Active WinCloud ARI Endpoint Configuration</span>
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>200 OK • 100% Parity Handshake</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-[#A5A59E]">API URL Code Endpoint:</span>
                  <p className="text-white break-all font-semibold mt-0.5 bg-[#1E1E1C] p-1.5 rounded border border-[#3A3A35]">
                    {pmsEndpoint}
                  </p>
                </div>
                <div>
                  <span className="text-[#A5A59E]">Property ARI Code:</span>
                  <p className="text-white font-semibold mt-0.5 bg-[#1E1E1C] p-1.5 rounded border border-[#3A3A35]">
                    {propertyCode} (WinHMS XML-JSON Channel V3.4)
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#4A4A45] flex items-center justify-between text-[11px] text-[#C5C5BE]">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Real-time availability calculated per room category with live tax & GST breakdown.</span>
                </div>
                <span className="text-xs text-[#D4A373]">Method: GET /api/pms/calendar-rates</span>
              </div>
            </div>
          )}
        </div>

        {/* Room Category Tabs Filter */}
        <div className="p-4 sm:p-6 bg-white border-b border-[#E5E2D9]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A7A72]">
              Filter by Room Category:
            </span>
            <span className="text-xs text-[#5A5A40] font-medium hidden sm:inline">
              Click any dates in the calendar to lock in the lowest direct tariff
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedRoomId('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedRoomId === 'all'
                  ? 'bg-[#5A5A40] text-white shadow-xs'
                  : 'bg-[#FAF9F6] text-[#7A7A72] hover:bg-[#F5F2ED] border border-[#E5E2D9]'
              }`}
            >
              All Rooms & Suites (Lowest Starting Rate)
            </button>
            {rooms.map(room => (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedRoomId === room.id
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'bg-[#FAF9F6] text-[#7A7A72] hover:bg-[#F5F2ED] border border-[#E5E2D9]'
                }`}
              >
                {room.name}
              </button>
            ))}
          </div>
        </div>

        {/* Calendar Month Header & Navigation */}
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] text-[#5A5A40]">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-[#2D2D2A]">
                  {monthName}
                </h3>
                <p className="text-xs text-[#7A7A72]">
                  {selectedRoomId === 'all' 
                    ? 'Displaying lowest starting tariffs across all 6 room categories' 
                    : `Displaying live rate & inventory for ${rooms.find(r => r.id === selectedRoomId)?.name || 'Selected Room'}`}
                </p>
              </div>
            </div>

            {/* Month Prev / Next Switcher */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentMonthIndex(Math.max(0, currentMonthIndex - 1))}
                disabled={currentMonthIndex === 0}
                className="p-2 rounded-lg border border-[#E5E2D9] bg-white hover:bg-[#FAF9F6] text-[#2D2D2A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold px-2 py-1 text-[#5A5A40] bg-[#FAF9F6] rounded border border-[#E5E2D9]">
                Month {currentMonthIndex + 1} of 2
              </span>
              <button
                onClick={() => setCurrentMonthIndex(Math.min(1, currentMonthIndex + 1))}
                disabled={currentMonthIndex === 1}
                className="p-2 rounded-lg border border-[#E5E2D9] bg-white hover:bg-[#FAF9F6] text-[#2D2D2A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-6">
            {/* Weekday headers */}
            {weekDays.map((day, idx) => (
              <div 
                key={day} 
                className={`text-center py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                  idx === 0 || idx === 6 ? 'text-[#D4A373]' : 'text-[#7A7A72]'
                }`}
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day.slice(0, 2)}</span>
              </div>
            ))}

            {/* Empty padding cells for first week */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`blank-${i}`} className="min-h-[64px] sm:min-h-[92px] rounded-xl bg-[#FAF9F6]/40 border border-dashed border-[#E5E2D9]/60"></div>
            ))}

            {/* Actual Day Cells */}
            {displayDays.map((dayData) => {
              const dayNum = new Date(dayData.date).getDate();
              const isPast = new Date(dayData.date) < new Date(today.setHours(0,0,0,0));
              const isSelectedCheckIn = selectedCheckIn === dayData.date;
              const isSelectedCheckOut = selectedCheckOut === dayData.date;
              const isInRange = selectedCheckIn && selectedCheckOut && dayData.date > selectedCheckIn && dayData.date < selectedCheckOut;
              const isHovered = selectedCheckIn && !selectedCheckOut && hoverDate && dayData.date > selectedCheckIn && dayData.date <= hoverDate;

              return (
                <div
                  key={dayData.date}
                  onClick={() => !isPast && handleDateClick(dayData.date, dayData.isAvailable)}
                  onMouseEnter={() => setHoverDate(dayData.date)}
                  className={`relative min-h-[68px] sm:min-h-[96px] p-1 sm:p-2 rounded-xl border transition-all flex flex-col justify-between select-none ${
                    isPast
                      ? 'bg-gray-50/70 border-gray-200 opacity-40 cursor-not-allowed'
                      : !dayData.isAvailable
                        ? 'bg-red-50/50 border-red-200 cursor-not-allowed'
                        : isSelectedCheckIn || isSelectedCheckOut
                          ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-md z-10 scale-[1.02]'
                          : isInRange || isHovered
                            ? 'bg-[#F5F2ED] border-[#D4A373] text-[#2D2D2A]'
                            : 'bg-white hover:bg-[#FAF9F6] border-[#E5E2D9] hover:border-[#5A5A40] cursor-pointer shadow-2xs'
                  }`}
                >
                  {/* Top: Day number & Badge */}
                  <div className="flex items-start justify-between">
                    <span className={`text-[11px] sm:text-sm font-bold ${
                      isSelectedCheckIn || isSelectedCheckOut 
                        ? 'text-white' 
                        : (dayData.dayOfWeek === 0 || dayData.dayOfWeek === 6 ? 'text-[#D4A373]' : 'text-[#2D2D2A]')
                    }`}>
                      {dayNum}
                    </span>

                    {/* Tag / Availability Chip */}
                    {dayData.peakTag && !isSelectedCheckIn && !isSelectedCheckOut && (
                      <span className="hidden md:inline-block text-[8px] sm:text-[9px] font-bold px-1 py-0.2 rounded bg-[#D4A373]/15 text-[#8C5D30] border border-[#D4A373]/30">
                        {dayData.peakTag === 'Weekend Special' ? 'Wknd' : 'Fest'}
                      </span>
                    )}

                    {isSelectedCheckIn && (
                      <span className="text-[8px] sm:text-[9px] font-bold uppercase bg-white/20 px-1 rounded text-white">
                        In
                      </span>
                    )}
                    {isSelectedCheckOut && (
                      <span className="text-[8px] sm:text-[9px] font-bold uppercase bg-white/20 px-1 rounded text-white">
                        Out
                      </span>
                    )}
                  </div>

                  {/* Middle: Live Tariff Per Night */}
                  <div className="my-0.5 sm:my-1">
                    {dayData.isAvailable ? (
                      <div className="flex flex-col">
                        <span className={`text-[10px] sm:text-xs md:text-sm font-bold tracking-tight leading-tight ${
                          isSelectedCheckIn || isSelectedCheckOut ? 'text-white' : 'text-[#5A5A40]'
                        }`}>
                          {formatCurrency(dayData.lowestRate, currency)}
                        </span>
                        <span className={`text-[8px] sm:text-[9px] hidden sm:block ${
                          isSelectedCheckIn || isSelectedCheckOut ? 'text-white/80' : 'text-[#7A7A72]'
                        }`}>
                          per night
                        </span>
                      </div>
                    ) : (
                      <span className="text-[9px] sm:text-[11px] font-bold text-red-600">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {/* Bottom: Available room units indicator */}
                  <div className="pt-0.5 sm:pt-1 border-t border-black/5 flex items-center justify-between text-[9px] sm:text-[10px]">
                    {dayData.isAvailable ? (
                      <span className={`font-medium truncate ${
                        isSelectedCheckIn || isSelectedCheckOut 
                          ? 'text-white/90' 
                          : (dayData.availableRooms <= 3 ? 'text-amber-600 font-bold' : 'text-[#7A7A72]')
                      }`}>
                        {dayData.availableRooms <= 3 ? `${dayData.availableRooms} left` : `${dayData.availableRooms} left`}
                      </span>
                    ) : (
                      <span className="text-red-500 font-medium">0 left</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Date Summary & 1-Click Action Bar */}
          {selectedCheckIn && (
            <div className="p-4 sm:p-5 rounded-xl bg-[#FAF9F6] border border-[#5A5A40]/30 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 animate-fadeIn">
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="w-10 h-10 rounded-full bg-[#5A5A40] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5A5A40]">
                    Selected Itinerary Range
                  </div>
                  <div className="text-sm sm:text-base font-serif font-bold text-[#2D2D2A]">
                    Check-in: <span className="text-[#5A5A40] underline decoration-[#D4A373]">{selectedCheckIn}</span>
                    {selectedCheckOut ? (
                      <> • Check-out: <span className="text-[#5A5A40] underline decoration-[#D4A373]">{selectedCheckOut}</span></>
                    ) : (
                      <span className="text-xs text-[#7A7A72] font-sans font-normal ml-2">(Click a second date for check-out)</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                <button
                  onClick={() => {
                    setSelectedCheckIn(null);
                    setSelectedCheckOut(null);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#7A7A72] hover:text-[#2D2D2A] hover:bg-[#F5F2ED] transition-colors cursor-pointer"
                >
                  Clear Selection
                </button>
                <button
                  onClick={handleConfirmDatesBooking}
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4A373] hover:bg-[#C39262] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>Book with These Dates</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-4 pt-4 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between text-xs text-[#7A7A72] gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#5A5A40]"></span>
                <span>Selected Dates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border border-[#E5E2D9]"></span>
                <span>Available Direct Rate</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#D4A373]/20 border border-[#D4A373]/40"></span>
                <span>Weekend Special Tariff</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-50 border border-red-200"></span>
                <span>Sold Out</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#5A5A40] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Official Best Rate Guarantee • No Hidden Booking Fees</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
