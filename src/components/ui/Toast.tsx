import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, X, Info, XCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({
  message,
  type = 'success',
  isVisible,
  onClose,
  duration = 3000,
}) => {
  useEffect(() => {
    if (!isVisible) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [isVisible, onClose, duration]);

  const getIcon = () => {
    const iconClass = 'w-5 h-5';

    switch (type) {
      case 'error':
        return (
          <XCircle
            className={`${iconClass} text-white`}
            strokeWidth={2}
          />
        );

      case 'info':
        return (
          <Info
            className={`${iconClass} text-white`}
            strokeWidth={2}
          />
        );

      case 'success':
      default:
        return (
          <CheckCircle
            className={`${iconClass} text-white`}
            strokeWidth={2}
          />
        );
    }
  };

  const getIconBgColor = () => {
    switch (type) {
      case 'error':
        return 'bg-[#E11D48] shadow-[0_4px_16px_rgba(225,29,72,0.22)]';

      case 'info':
        return 'bg-[#303030] border border-[#454545]';

      case 'success':
      default:
        return 'bg-[#E11D48] shadow-[0_4px_16px_rgba(225,29,72,0.18)]';
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case 'error':
        return 'border-[#E11D48]/45';

      case 'info':
        return 'border-[#454545]';

      case 'success':
      default:
        return 'border-[#303030]';
    }
  };

  if (!isVisible) return null;

  const toastContent = (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      <div
        className="
          absolute bottom-4 right-4 left-4
          sm:left-auto sm:bottom-6 sm:right-6
          pointer-events-auto
          animate-slide-in-left
          w-auto sm:w-[420px] sm:max-w-[calc(100vw-3rem)]
        "
      >
        <div
          role={type === 'error' ? 'alert' : 'status'}
          aria-live={type === 'error' ? 'assertive' : 'polite'}
          className={`
            flex items-center gap-3 sm:gap-4
            min-w-0
            rounded-2xl
            border ${getBorderColor()}
            bg-[#121212]/95
            backdrop-blur-xl
            px-4 py-4 sm:px-5
            shadow-[0_16px_50px_rgba(0,0,0,0.65)]
            transition-all duration-300
          `}
        >
          <div
            className={`
              flex h-10 w-10 shrink-0 items-center justify-center
              rounded-xl
              ${getIconBgColor()}
            `}
          >
            {getIcon()}
          </div>

          <p
            className="
              min-w-0 flex-1
              text-sm font-medium leading-relaxed
              text-[#F5F5F5]
              break-words
            "
          >
            {message}
          </p>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-xl
              text-[#858585]
              transition-all duration-200
              hover:bg-[#E11D48]/10
              hover:text-white
              active:scale-95
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#E11D48]
              focus-visible:ring-offset-2
              focus-visible:ring-offset-[#121212]
            "
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(toastContent, document.body);
};

export default Toast;
