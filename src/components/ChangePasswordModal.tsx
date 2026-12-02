
import React, { useState, memo, useEffect } from 'react';
import {
  X,
  Save,
  Lock,
  EyeOff,
  Eye,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = memo(
  ({ isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [passwordsMatch, setPasswordsMatch] = useState(true);
    const [animateIn, setAnimateIn] = useState(false);

    useEffect(() => {
      if (isOpen) {
        setAnimateIn(true);
      } else {
        setAnimateIn(false);
      }
    }, [isOpen]);

    // Close on Escape and lock background scrolling.
    useEffect(() => {
      if (!isOpen) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && !isLoading) {
          onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isOpen, isLoading, onClose]);

    const handleInputChange = (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const { name, value } = event.target;

      const updatedForm = {
        ...formData,
        [name]: value,
      };

      setFormData(updatedForm);

      if (error) setError(null);

      if (name === 'newPassword' || name === 'confirmPassword') {
        setPasswordsMatch(
          updatedForm.newPassword === updatedForm.confirmPassword ||
            updatedForm.confirmPassword === ''
        );
      }
    };

    const handleSubmit = async (event: React.FormEvent) => {
      event.preventDefault();

      if (
        !formData.currentPassword ||
        !formData.newPassword ||
        !formData.confirmPassword
      ) {
        setError('Please fill in all fields');
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setError('New passwords do not match');
        setPasswordsMatch(false);
        return;
      }

      if (formData.newPassword.length < 1) {
        setError('Please enter a new password');
        return;
      }

      if (formData.newPassword.length > 6) {
        setError('New password cannot exceed 6 characters');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        await onSave({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        });

        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });

        setPasswordsMatch(true);
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);

        onClose();
      } catch (error: any) {
        setError(error.message || 'Failed to update password');
      } finally {
        setIsLoading(false);
      }
    };

    if (!isOpen) return null;

    const inputClass = `
      w-full min-h-[48px]
      rounded-xl border border-[#29292F]
      bg-[#09090B]
      px-4 py-3 pr-12
      text-sm text-white
      placeholder:text-[#62626B]
      outline-none
      transition-all duration-200
      hover:border-[#414149]
      focus:border-[#C90012]
      focus:ring-2 focus:ring-[#C90012]/20
    `;

    const labelClass =
      'mb-2 block text-[11px] font-semibold uppercase tracking-[0.13em] text-[#A1A1AA]';

    const visibilityButtonClass = `
      absolute inset-y-0 right-2
      flex h-10 w-10 my-auto items-center justify-center
      rounded-lg text-[#71717A]
      transition-colors duration-200
      hover:bg-white/[0.05] hover:text-white
      focus-visible:outline-none focus-visible:ring-2
      focus-visible:ring-[#C90012]
    `;

    return (
      <div
        className="
          fixed inset-0 z-[1000]
          flex items-center justify-center
          bg-black/80 p-3
          backdrop-blur-md
          sm:p-5
        "
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isLoading) {
            onClose();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
          className={`
            relative w-full max-w-[460px]
            max-h-[calc(100dvh-24px)]
            overflow-y-auto overscroll-contain
            rounded-2xl
            border border-[#29292F]
            bg-[#111114]
            shadow-[0_24px_90px_rgba(0,0,0,0.65)]
            transition-all duration-300
            ${
              animateIn
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-4 scale-[0.98] opacity-0'
            }
          `}
        >
          {/* Top accent */}
          <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#C90012] to-transparent" />

          <div className="p-5 sm:p-7">
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C90012]/30 bg-[#C90012]/10">
                  <Lock className="h-5 w-5 text-[#FF3B47]" />
                </div>

                <div className="min-w-0">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                    Account Security
                  </span>

                  <h2
                    id="change-password-title"
                    className="font-serif-display text-xl font-semibold text-white sm:text-2xl"
                  >
                    Change Password
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close change password dialog"
                className="
                  flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl border border-[#29292F]
                  text-[#71717A]
                  transition-all duration-200
                  hover:border-[#C90012]/50
                  hover:bg-[#C90012]/10
                  hover:text-white
                  disabled:cursor-not-allowed disabled:opacity-40
                  focus-visible:outline-none focus-visible:ring-2
                  focus-visible:ring-[#C90012]
                "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-6 border-b border-[#29292F] pb-5 text-sm leading-relaxed text-[#A1A1AA]">
              For your security, enter your current password before setting a
              new one.
            </p>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="
                  mb-5 flex items-start gap-3
                  rounded-xl border border-[#FF3B47]/30
                  bg-[#C90012]/[0.08] p-3.5
                "
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF3B47]" />

                <p className="text-sm leading-relaxed text-[#FF3B47]">
                  {error}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Current password */}
              <div>
                <label htmlFor="currentPassword" className={labelClass}>
                  Current Password
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#71717A]" />

                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    id="currentPassword"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleInputChange}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword((previous) => !previous)
                    }
                    aria-label={
                      showCurrentPassword ? 'Hide password' : 'Show password'
                    }
                    className={visibilityButtonClass}
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <label htmlFor="newPassword" className={labelClass}>
                  New Password
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#71717A]" />

                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    id="newPassword"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    maxLength={6}
                    className={`${inputClass} pl-11`}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowNewPassword((previous) => !previous)
                    }
                    aria-label={
                      showNewPassword ? 'Hide password' : 'Show password'
                    }
                    className={visibilityButtonClass}
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-[#71717A]">
                    Maximum 6 characters
                  </p>

                  {formData.newPassword && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          formData.newPassword.length < 3
                            ? 'text-[#FF3B47]'
                            : formData.newPassword.length < 5
                              ? 'text-[#A6A6A6]'
                              : 'text-white'
                        }`}
                      >
                        {formData.newPassword.length < 3
                          ? 'Weak'
                          : formData.newPassword.length < 5
                            ? 'Moderate'
                            : 'Strong'}
                      </span>

                      <div className="h-1.5 w-9 overflow-hidden rounded-full bg-[#29292F]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            formData.newPassword.length < 3
                              ? 'w-1/3 bg-[#FF3B47]'
                              : formData.newPassword.length < 5
                                ? 'w-2/3 bg-[#A6A6A6]'
                                : 'w-full bg-white'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm New Password
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#71717A]" />

                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    maxLength={6}
                    className={`
                      ${inputClass} pl-11
                      ${
                        !passwordsMatch
                          ? 'border-[#A1A1AA] focus:border-[#C90012]'
                          : ''
                      }
                    `}
                    placeholder="Confirm your new password"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    className={visibilityButtonClass}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>

                {formData.confirmPassword && (
                  <div className="mt-2 flex items-center gap-2">
                    {passwordsMatch ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-white" />
                        <p className="text-xs text-[#A1A1AA]">
                          Passwords match
                        </p>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 text-[#FF3B47]" />
                        <p className="text-xs text-[#A1A1AA]">
                          Passwords do not match
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Security note */}
              <div className="flex items-start gap-3 rounded-xl border border-[#29292F] bg-[#09090B] p-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B47]" />

                <p className="text-xs leading-relaxed text-[#71717A]">
                  Keep your password private. Never share your account
                  credentials with anyone.
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#29292F] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                  className="
                    flex min-h-[46px] items-center justify-center gap-2
                    rounded-xl border border-[#29292F]
                    bg-[#19191D] px-5 py-3
                    text-sm font-medium text-[#FF3B47]
                    transition-all duration-200
                    hover:border-[#414149] hover:bg-[#222228]
                    hover:text-white
                    disabled:cursor-not-allowed disabled:opacity-50
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-[#C90012]
                  "
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="
                    flex min-h-[46px] items-center justify-center gap-2
                    rounded-xl border border-[#C90012]/40
                    bg-[#C90012] px-5 py-3
                    text-sm font-semibold text-white
                    shadow-[0_6px_20px_rgba(201,0,18,0.22)]
                    transition-all duration-200
                    hover:bg-[#E01526]
                    hover:shadow-[0_8px_24px_rgba(201,0,18,0.3)]
                    active:scale-[0.98]
                    disabled:cursor-not-allowed disabled:opacity-50
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-[#C90012]
                    focus-visible:ring-offset-2
                    focus-visible:ring-offset-[#111114]
                  "
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
);

ChangePasswordModal.displayName = 'ChangePasswordModal';

export default ChangePasswordModal;
