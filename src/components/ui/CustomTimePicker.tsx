import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Clock, ChevronDown } from 'lucide-react';

interface CustomTimePickerProps {
  value: string;
  onChange: (time: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const CustomTimePicker: React.FC<CustomTimePickerProps> = ({
  value,
  onChange,
  placeholder,
  disabled,
}) => {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setShow(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShow(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const timeOptions = useMemo(() => {
    const options: { value: string; display: string }[] = [];

    for (let hour = 0; hour < 24; hour++) {
      for (const minute of [0, 30]) {
        const hourString = hour.toString().padStart(2, '0');
        const minuteString = minute.toString().padStart(2, '0');
        const timeString = `${hourString}:${minuteString}`;

        const displayTime = new Date(
          `2000-01-01T${timeString}:00`
        ).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        options.push({
          value: timeString,
          display: displayTime,
        });
      }
    }

    return options;
  }, []);

  const formatDisplayTime = (timeString: string) => {
    if (!timeString) return '';

    try {
      const date = new Date(`2000-01-01T${timeString}:00`);

      if (isNaN(date.getTime())) return timeString;

      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return timeString;
    }
  };

  const selectTime = (time: string) => {
    onChange(time);
    setShow(false);
  };

  return (
    <div className="relative w-full" ref={ref}>
      {/* Time input */}
      <div className="relative group">
        <input
          type="text"
          value={formatDisplayTime(value)}
          readOnly
          disabled={disabled}
          placeholder={placeholder || 'Select time'}
          aria-label="Select time"
          aria-expanded={show}
          aria-haspopup="listbox"
          onClick={() => !disabled && setShow(!show)}
          className="
            w-full min-h-[52px]
            pl-12 pr-11 py-3.5
            bg-[#121212]
            border border-[#303030]
            hover:border-[#F43F5E]/60
            focus:border-[#F43F5E]
            focus:ring-2 focus:ring-[#F43F5E]/20
            text-white font-medium
            placeholder:text-[#858585]
            rounded-xl
            outline-none
            transition-all duration-200
            cursor-pointer
            disabled:opacity-50
            disabled:cursor-not-allowed
          "
        />

        <div className="absolute left-4 top-0 h-full flex items-center pointer-events-none">
          <Clock
            className="w-5 h-5 text-[#F43F5E] transition-transform duration-200 group-hover:scale-110"
            strokeWidth={1.8}
          />
        </div>

        <div className="absolute right-4 top-0 h-full flex items-center pointer-events-none">
          <ChevronDown
            size={17}
            className={`text-[#858585] transition-transform duration-200 ${
              show ? 'rotate-180 text-[#F43F5E]' : ''
            }`}
          />
        </div>
      </div>

      {/* Time options */}
      {show && (
        <div
          role="listbox"
          aria-label="Available times"
          className="
            absolute z-50
            bottom-full mb-2
            left-0
            w-full min-w-[260px]
            max-w-[340px]
            max-h-[260px]
            overflow-y-auto
            overscroll-contain
            bg-[#090909]
            border border-[#303030]
            rounded-2xl
            shadow-[0_20px_60px_rgba(0,0,0,0.65)]
            p-3
            animate-in fade-in slide-in-from-bottom-2 duration-200
          "
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-3 px-1">
            <div>
              <p className="text-white text-sm font-semibold">
                Select Time
              </p>
              <p className="text-[#858585] text-xs mt-0.5">
                30-minute intervals
              </p>
            </div>

            <Clock size={17} className="text-[#F43F5E]" />
          </div>

          <div className="h-px bg-[#303030] mb-3" />

          {/* Options */}
          <div className="grid grid-cols-2 gap-2">
            {timeOptions.map((option) => {
              const isSelected = value === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`
                    min-h-[42px]
                    px-3 py-2.5
                    text-sm font-medium
                    rounded-lg
                    transition-all duration-150
                    focus:outline-none focus:ring-2 focus:ring-[#F43F5E]/50
                    ${
                      isSelected
                        ? 'bg-[#F43F5E] text-[#121212] shadow-[0_4px_14px_rgba(255,255,255,0.12)]'
                        : 'bg-[#151518] text-[#F43F5E] border border-[#303030] hover:border-[#F43F5E]/50 hover:bg-[#F43F5E]/10 hover:text-white'
                    }
                  `}
                  onClick={() => selectTime(option.value)}
                >
                  {option.display}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomTimePicker;
