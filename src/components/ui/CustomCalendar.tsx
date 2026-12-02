
import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

interface CustomCalendarProps {
  value: string;
  onChange: (date: string) => void;
  minDate?: string;
  initialDate?: string;
  placeholder?: string;
  disabled?: boolean;
}

interface CalendarDay {
  day: number;
  disabled: boolean;
  date: number;
  isToday: boolean;
  isSelected: boolean;
}

const parseLocalDate = (dateString?: string): Date => {
  if (!dateString) return new Date();

  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
  }

  const parsed = new Date(dateString);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

const formatDateValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

function getDaysInMonth(dateString?: string): CalendarDay[] {
  const date = parseLocalDate(dateString);
  const year = date.getFullYear();
  const month = date.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = firstDay.getDay();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedDate = dateString
    ? parseLocalDate(dateString)
    : null;

  if (selectedDate) selectedDate.setHours(0, 0, 0, 0);

  const days: CalendarDay[] = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    days.push({
      day: 0,
      disabled: true,
      date: new Date(year, month, -firstDayOfWeek + i + 1).getTime(),
      isToday: false,
      isSelected: false,
    });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const currentDate = new Date(year, month, i);
    currentDate.setHours(0, 0, 0, 0);

    days.push({
      day: i,
      disabled: false,
      date: currentDate.getTime(),
      isToday: currentDate.getTime() === today.getTime(),
      isSelected: selectedDate
        ? currentDate.getTime() === selectedDate.getTime()
        : false,
    });
  }

  const remainingCells = 42 - days.length;

  for (let i = 1; i <= remainingCells; i++) {
    days.push({
      day: 0,
      disabled: true,
      date: new Date(year, month + 1, i).getTime(),
      isToday: false,
      isSelected: false,
    });
  }

  return days;
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({
  value,
  onChange,
  minDate,
  initialDate,
  placeholder,
  disabled,
}) => {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const [monthDate, setMonthDate] = useState(() => {
    return parseLocalDate(initialDate || value);
  });

  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);

  useEffect(() => {
    if (value && !show) {
      setMonthDate(parseLocalDate(value));
    }
  }, [value, show]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setShow(false);
        setShowYearDropdown(false);
        setShowMonthDropdown(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShow(false);
        setShowYearDropdown(false);
        setShowMonthDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const min = minDate
    ? parseLocalDate(minDate).setHours(0, 0, 0, 0)
    : undefined;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayDisabled = min !== undefined && today.getTime() < min;

  const currentYear = new Date().getFullYear();
  const startYear = 1950;
  const endYear = currentYear + 25;

  const yearOptions = Array.from(
    { length: endYear - startYear + 1 },
    (_, i) => startYear + i
  );

  const monthOptions = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const selectDate = (date: Date) => {
    onChange(formatDateValue(date));
    setShow(false);
    setShowYearDropdown(false);
    setShowMonthDropdown(false);
  };

  const changeMonth = (direction: number) => {
    setMonthDate(
      new Date(
        monthDate.getFullYear(),
        monthDate.getMonth() + direction,
        1
      )
    );
  };

  const formattedValue = (() => {
    if (!value) return '';

    const date = parseLocalDate(value);

    return isNaN(date.getTime())
      ? ''
      : date.toLocaleDateString();
  })();

  return (
    <div className="relative w-full" ref={ref}>
      {/* Date input */}
      <div className="relative group">
        <input
          type="text"
          value={formattedValue}
          readOnly
          className="
            w-full min-h-[52px]
            pl-12 pr-4 py-3.5
            bg-[#121212]
            border border-[#303030]
            hover:border-[#E11D48]/70
            focus:border-[#E11D48]
            focus:ring-2 focus:ring-[#E11D48]/20
            text-white font-medium
            placeholder:text-[#858585]
            rounded-xl
            outline-none
            transition-all duration-200
            cursor-pointer
            disabled:opacity-50
            disabled:cursor-not-allowed
          "
          placeholder={placeholder || 'Select date'}
          onClick={() => {
            if (!disabled) {
              setShow(!show);
              setShowMonthDropdown(false);
              setShowYearDropdown(false);
            }
          }}
          disabled={disabled}
          aria-label="Select date"
          aria-expanded={show}
          aria-haspopup="dialog"
        />

        <div className="absolute left-4 top-0 h-full flex items-center pointer-events-none">
          <Calendar
            className="w-5 h-5 text-[#E11D48] transition-transform duration-200 group-hover:scale-110"
            strokeWidth={1.8}
          />
        </div>
      </div>

      {/* Calendar popup */}
      {show && (
        <div
          role="dialog"
          aria-label="Calendar date picker"
          className="
            absolute z-50
            bottom-full mb-2
            left-0
            w-full min-w-[280px]
            max-w-[360px]
            bg-[#090909]
            border border-[#303030]
            rounded-2xl
            shadow-[0_20px_60px_rgba(0,0,0,0.65)]
            p-3 sm:p-4
            animate-in fade-in slide-in-from-bottom-2 duration-200
          "
        >
          {/* Calendar header */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <button
              type="button"
              aria-label="Previous month"
              className="
                w-9 h-9 flex items-center justify-center
                rounded-lg
                text-[#A3A3A3]
                hover:text-white
                hover:bg-[#1B1B1B]
                active:scale-95
                transition-all
                focus:outline-none focus:ring-2 focus:ring-[#E11D48]/40
              "
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft size={19} />
            </button>

            <div className="flex items-center gap-1">
              {/* Month dropdown */}
              <div className="relative">
                <button
                  type="button"
                  className="
                    min-h-[38px]
                    flex items-center gap-1
                    px-2.5 py-1.5
                    rounded-lg
                    text-white text-sm font-semibold
                    hover:bg-[#1B1B1B]
                    hover:text-[#E11D48]
                    transition-colors
                    focus:outline-none focus:ring-2 focus:ring-[#E11D48]/30
                  "
                  onClick={() => {
                    setShowMonthDropdown(!showMonthDropdown);
                    setShowYearDropdown(false);
                  }}
                >
                  {monthOptions[monthDate.getMonth()]}
                  <ChevronDown size={14} />
                </button>

                {showMonthDropdown && (
                  <div
                    className="
                      absolute top-full left-0 mt-2
                      z-[60]
                      min-w-[145px]
                      max-h-52 overflow-y-auto
                      bg-[#151518]
                      border border-[#303030]
                      rounded-xl
                      shadow-xl
                      p-1
                    "
                  >
                    {monthOptions.map((month, index) => {
                      const isActive = monthDate.getMonth() === index;

                      return (
                        <button
                          key={month}
                          type="button"
                          className={`
                            block w-full text-left
                            px-3 py-2.5
                            text-sm rounded-lg
                            transition-colors
                            ${
                              isActive
                                ? 'bg-[#E11D48]/15 text-[#FFFFFF] font-semibold'
                                : 'text-[#E11D48] hover:bg-[#222226] hover:text-white'
                            }
                          `}
                          onClick={() => {
                            setMonthDate(
                              new Date(
                                monthDate.getFullYear(),
                                index,
                                1
                              )
                            );
                            setShowMonthDropdown(false);
                          }}
                        >
                          {month}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Year dropdown */}
              <div className="relative">
                <button
                  type="button"
                  className="
                    min-h-[38px]
                    flex items-center gap-1
                    px-2.5 py-1.5
                    rounded-lg
                    text-white text-sm font-semibold
                    hover:bg-[#1B1B1B]
                    hover:text-[#E11D48]
                    transition-colors
                    focus:outline-none focus:ring-2 focus:ring-[#E11D48]/30
                  "
                  onClick={() => {
                    setShowYearDropdown(!showYearDropdown);
                    setShowMonthDropdown(false);
                  }}
                >
                  {monthDate.getFullYear()}
                  <ChevronDown size={14} />
                </button>

                {showYearDropdown && (
                  <div
                    className="
                      absolute top-full right-0 mt-2
                      z-[60]
                      min-w-[90px]
                      max-h-52 overflow-y-auto
                      bg-[#151518]
                      border border-[#303030]
                      rounded-xl
                      shadow-xl
                      p-1
                    "
                  >
                    {yearOptions.map((year) => {
                      const isActive =
                        monthDate.getFullYear() === year;

                      return (
                        <button
                          key={year}
                          type="button"
                          className={`
                            block w-full text-left
                            px-3 py-2.5
                            text-sm rounded-lg
                            transition-colors
                            ${
                              isActive
                                ? 'bg-[#E11D48]/15 text-[#FFFFFF] font-semibold'
                                : 'text-[#E11D48] hover:bg-[#222226] hover:text-white'
                            }
                          `}
                          onClick={() => {
                            setMonthDate(
                              new Date(
                                year,
                                monthDate.getMonth(),
                                1
                              )
                            );
                            setShowYearDropdown(false);
                          }}
                        >
                          {year}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              aria-label="Next month"
              className="
                w-9 h-9 flex items-center justify-center
                rounded-lg
                text-[#A3A3A3]
                hover:text-white
                hover:bg-[#1B1B1B]
                active:scale-95
                transition-all
                focus:outline-none focus:ring-2 focus:ring-[#E11D48]/40
              "
              onClick={() => changeMonth(1)}
            >
              <ChevronRight size={19} />
            </button>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(
              (day) => (
                <div
                  key={day}
                  className="
                    text-center
                    text-[10px] sm:text-[11px]
                    text-[#858585]
                    font-bold
                    py-2
                    uppercase
                    tracking-wider
                  "
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* Calendar dates */}
          <div className="grid grid-cols-7 gap-1">
            {getDaysInMonth(
              formatDateValue(monthDate)
            ).map((day, index) => {
              const isBlockedByMin =
                min !== undefined &&
                day.date < min &&
                !day.disabled;

              return (
                <button
                  key={index}
                  type="button"
                  disabled={
                    day.disabled ||
                    (min !== undefined && day.date < min)
                  }
                  aria-label={
                    day.day > 0
                      ? `${monthOptions[monthDate.getMonth()]} ${day.day}, ${monthDate.getFullYear()}`
                      : undefined
                  }
                  aria-pressed={day.isSelected}
                  className={`
                    aspect-square
                    min-h-[34px] sm:min-h-[38px]
                    flex items-center justify-center
                    text-xs sm:text-sm
                    rounded-lg
                    font-medium
                    transition-all duration-150
                    focus:outline-none focus:ring-2 focus:ring-[#E11D48]/50
                    ${
                      day.disabled
                        ? 'text-transparent cursor-default'
                        : isBlockedByMin
                          ? 'text-[#666666] cursor-not-allowed opacity-40'
                          : 'text-[#E11D48] cursor-pointer hover:bg-[#E11D48]/15 hover:text-white active:scale-95'
                    }
                    ${
                      day.isToday && !day.isSelected
                        ? 'border border-[#E11D48] text-[#FFFFFF] font-bold'
                        : ''
                    }
                    ${
                      day.isSelected
                        ? 'bg-[#E11D48] text-white font-bold shadow-[0_4px_14px_rgba(225,29,72,0.28)] hover:bg-[#BE123C] hover:text-white'
                        : ''
                    }
                  `}
                  onClick={() => {
                    if (
                      !day.disabled &&
                      (min === undefined || day.date >= min)
                    ) {
                      selectDate(new Date(day.date));
                    }
                  }}
                >
                  {day.day > 0 ? day.day : ''}
                </button>
              );
            })}
          </div>

          {/* Calendar footer */}
          <div className="mt-4 pt-3 border-t border-[#303030] flex items-center justify-between">
            <button
              type="button"
              disabled={todayDisabled}
              className="
                min-h-[36px]
                px-3 py-2
                rounded-lg
                text-xs font-bold uppercase tracking-wider
                text-[#FFFFFF]
                hover:bg-[#E11D48]/10
                transition-colors
                disabled:opacity-30 disabled:cursor-not-allowed
              "
              onClick={() => {
                if (!todayDisabled) {
                  selectDate(new Date());
                  setMonthDate(new Date());
                }
              }}
            >
              Today
            </button>

            <button
              type="button"
              className="
                min-h-[36px]
                px-3 py-2
                rounded-lg
                text-xs font-semibold
                text-[#A3A3A3]
                hover:text-white
                hover:bg-[#1B1B1B]
                transition-colors
              "
              onClick={() => setShow(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomCalendar;
