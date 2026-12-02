import React from 'react';
import { Bell, ShieldAlert, ArrowRight } from 'lucide-react';

interface AccessDeniedProps {
  title?: string;
  message: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

const AccessDenied: React.FC<AccessDeniedProps> = ({
  title = 'Access Denied',
  message,
  subtitle = 'Please contact your administrator for access',
  icon
}) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#303030] bg-[#121212] p-6 shadow-xl shadow-black/30 transition-all duration-300 hover:border-[#E11D48]/45 sm:p-8">
      {/* Crimson accent */}
      <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#E11D48] to-transparent opacity-80" />

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#E11D48]/[0.07] blur-3xl transition-opacity duration-500 group-hover:bg-[#E11D48]/[0.12]" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-white/[0.025] blur-3xl" />

      <div className="relative flex flex-col items-center gap-5 text-center">
        {/* Icon */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E11D48]/30 bg-[#E11D48]/[0.09] transition-all duration-300 group-hover:scale-105 group-hover:border-[#E11D48]/55 group-hover:bg-[#E11D48]/[0.14]">
          <div className="absolute inset-1 rounded-xl border border-[#E11D48]/15" />
          <div className="relative text-[#FDA4AF] [&>svg]:h-8 [&>svg]:w-8">
            {icon || <ShieldAlert className="h-8 w-8" />}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-lg">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FDA4AF]">
            ALPHA FITNESS · RESTRICTED
          </p>

          <h3 className="mb-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h3>

          <p className="text-sm leading-relaxed text-[#D0D0D0] sm:text-base">
            {message}
          </p>

          {subtitle && (
            <div className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3 transition-colors duration-200 hover:border-[#E11D48]/35">
              <Bell className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
              <p className="text-xs leading-relaxed text-[#A3A3A3]">
                {subtitle}
              </p>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#737373]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
