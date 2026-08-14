import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles, Check } from 'lucide-react';
import { CurrencyCode, formatPrice } from '../utils/currency';

interface BookingCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkIn: string;
  checkOut: string;
  onSelectDates: (checkIn: string, checkOut: string) => void;
  currency: CurrencyCode;
}

export const BookingCalendarModal: React.FC<BookingCalendarModalProps> = ({
  isOpen,
  onClose,
  checkIn,
  checkOut,
  onSelectDates,
  currency
}) => {
  const [selectedStart, setSelectedStart] = useState<string>(checkIn);
  const [selectedEnd, setSelectedEnd] = useState<string>(checkOut);
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0); // 0 = current month, 1 = next month

  if (!isOpen) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Month navigation
  const baseMonth = new Date(today.getFullYear(), today.getMonth() + currentMonthIndex, 1);
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + currentMonthIndex + 1, 1);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const handleDateClick = (dateStr: string) => {
    const clickedDate = new Date(dateStr);
    clickedDate.setHours(0, 0, 0, 0);

    if (clickedDate < today) return; // Past dates disabled

    if (!selectedStart || (selectedStart && selectedEnd)) {
      // Start a new selection
      setSelectedStart(dateStr);
      // Automatically default next day as checkOut
      const nextDay = new Date(clickedDate);
      nextDay.setDate(clickedDate.getDate() + 1);
      setSelectedEnd(nextDay.toISOString().split('T')[0]);
    } else if (selectedStart && !selectedEnd) {
      const startDate = new Date(selectedStart);
      if (clickedDate <= startDate) {
        setSelectedStart(dateStr);
      } else {
        setSelectedEnd(dateStr);
      }
    }
  };

  const handleConfirm = () => {
    if (selectedStart && selectedEnd) {
      onSelectDates(selectedStart, selectedEnd);
      onClose();
    }
  };

  const renderMonthGrid = (targetDate: Date) => {
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();
    const monthName = targetDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];
    // Leading empty cells
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-14 sm:h-16" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const current = new Date(year, month, day);
      current.setHours(0, 0, 0, 0);
      const dateStr = current.toISOString().split('T')[0];
      const isPast = current < today;
      const isWeekend = current.getDay() === 0 || current.getDay() === 6;

      const isStart = selectedStart === dateStr;
      const isEnd = selectedEnd === dateStr;
      const isInRange = selectedStart && selectedEnd && dateStr > selectedStart && dateStr < selectedEnd;

      // Simulated dynamic rate per day
      const baseDailyRate = isWeekend ? 3200 : 2790;

      let cellStyle = "bg-white text-[#2D2D2A] hover:bg-[#F5F2ED] hover:border-[#5A5A40] border border-[#E5E2D9]";
      if (isPast) {
        cellStyle = "bg-[#FAF9F6] text-[#A3A398] cursor-not-allowed border border-transparent";
      } else if (isStart || isEnd) {
        cellStyle = "bg-[#5A5A40] text-white font-bold shadow-md scale-105 z-10 rounded-lg";
      } else if (isInRange) {
        cellStyle = "bg-[#F5F2ED] text-[#2D2D2A] font-medium border-y border-[#E5E2D9]";
      }

      days.push(
        <button
          key={dateStr}
          onClick={() => !isPast && handleDateClick(dateStr)}
          disabled={isPast}
          className={`h-14 sm:h-16 p-1 flex flex-col justify-between items-center transition-all relative ${cellStyle}`}
        >
          <span className={`text-xs sm:text-sm ${isStart || isEnd ? 'text-white font-bold' : (isPast ? 'text-[#A3A398]' : 'text-[#2D2D2A]')}`}>
            {day}
          </span>
          {!isPast && (
            <span className={`text-[10px] font-mono leading-none ${isStart || isEnd ? 'text-[#FAF9F6]' : 'text-[#7A7A72]'}`}>
              {formatPrice(baseDailyRate, currency)}
            </span>
          )}
          {isStart && (
            <span className="text-[8px] bg-[#2D2D22] text-[#FAF9F6] px-1 rounded uppercase tracking-tighter absolute -top-1.5 border border-[#5A5A40]">
              Check-In
            </span>
          )}
          {isEnd && (
            <span className="text-[8px] bg-[#2D2D22] text-[#FAF9F6] px-1 rounded uppercase tracking-tighter absolute -top-1.5 border border-[#5A5A40]">
              Check-Out
            </span>
          )}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[280px]">
        <h4 className="font-serif font-bold text-center text-[#2D2D2A] mb-3 text-base sm:text-lg">
          {monthName}
        </h4>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#7A7A72] mb-2">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </div>
    );
  };

  // Calculate nights
  let calculatedNights = 1;
  if (selectedStart && selectedEnd) {
    const s = new Date(selectedStart);
    const e = new Date(selectedEnd);
    calculatedNights = Math.max(1, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2D22]/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-[#E5E2D9] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#38382A] text-[#FAF9F6] px-6 py-4 flex items-center justify-between border-b border-[#5A5A40]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#5A5A40] text-[#D4A373] border border-[#D4A373]/30">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#FAF9F6]">Select Dates & Rates</h3>
              <p className="text-xs text-[#E5E2D9]/80">Live inventory synchronized via central reservation system</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Selected Range Summary Bar */}
        <div className="bg-[#F5F2ED] border-b border-[#E5E2D9] px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-xs text-[#5A5A40] font-bold uppercase">Check-In: </span>
              <span className="font-bold text-[#2D2D2A]">
                {selectedStart ? new Date(selectedStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', weekday: 'short' }) : 'Select date'}
              </span>
            </div>
            <span className="text-[#5A5A40] font-bold">→</span>
            <div>
              <span className="text-xs text-[#5A5A40] font-bold uppercase">Check-Out: </span>
              <span className="font-bold text-[#2D2D2A]">
                {selectedEnd ? new Date(selectedEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', weekday: 'short' }) : 'Select date'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-[#5A5A40] text-white font-bold text-xs px-3 py-1 rounded-full">
              {calculatedNights} {calculatedNights === 1 ? 'Night' : 'Nights'} Stay
            </span>
          </div>
        </div>

        {/* Month Navigation Controls */}
        <div className="flex justify-between items-center px-6 pt-4">
          <button
            onClick={() => setCurrentMonthIndex(Math.max(0, currentMonthIndex - 1))}
            disabled={currentMonthIndex === 0}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E5E2D9] text-[#2D2D2A] hover:bg-[#F5F2ED] disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Month</span>
          </button>
          <span className="text-xs text-[#7A7A72] font-medium">
            Daily starting rates shown in {currency}
          </span>
          <button
            onClick={() => setCurrentMonthIndex(currentMonthIndex + 1)}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E5E2D9] text-[#2D2D2A] hover:bg-[#F5F2ED]"
          >
            <span>Next Month</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Month Dual Calendar Grid */}
        <div className="p-6 overflow-y-auto flex flex-col md:flex-row gap-8">
          {renderMonthGrid(baseMonth)}
          <div className="hidden md:block w-px bg-[#E5E2D9] self-stretch" />
          {renderMonthGrid(nextMonth)}
        </div>

        {/* Footer Actions */}
        <div className="bg-[#FAF9F6] px-6 py-4 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#7A7A72]">
            <span className="w-3 h-3 rounded bg-[#5A5A40] inline-block"></span> Selected
            <span className="w-3 h-3 rounded bg-[#F5F2ED] border border-[#E5E2D9] inline-block ml-2"></span> In-Stay Range
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5E2D9] text-[#2D2D2A] text-sm font-semibold hover:bg-[#F5F2ED]"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-[#D4A373] hover:bg-[#C39262] text-white text-sm font-bold shadow-sm transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Apply Selected Dates</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
