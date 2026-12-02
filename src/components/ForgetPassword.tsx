import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Key, Lock, Mail, Eye, EyeOff, Check, AlertTriangle } from 'lucide-react';
import logoImage from './Images/alpha-fitness-logo2.png';
import Toast from './ui/Toast';
import './ButtonAnimations.css';

interface ForgetPasswordProps {
  onBackToLogin: () => void;
}

type Step = 'email' | 'otp' | 'reset' | 'success';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ForgetPassword: React.FC<ForgetPasswordProps> = ({ onBackToLogin }) => {
  const [currentStep, setCurrentStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resendAttempts, setResendAttempts] = useState(0);
  const [resendTimer, setResendTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [showRateLimitModal, setShowRateLimitModal] = useState(false);
  const [rateLimitMessage, setRateLimitMessage] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    otp?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const [toast, setToast] = useState<{
    isVisible: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    isVisible: false,
    message: '',
    type: 'success'
  });

  // Add pulse animation when step changes
  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.classList.add('btn-pulse');
      setTimeout(() => {
        if (buttonRef.current) {
          buttonRef.current.classList.remove('btn-pulse');
        }
      }, 3000);
    }
  }, [currentStep]);

  // Timer effect for resend OTP cooldown
  useEffect(() => {
    let interval: number;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000) as unknown as number;
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  // Lock body scroll + Escape for rate-limit modal
  useEffect(() => {
    if (!showRateLimitModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowRateLimitModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [showRateLimitModal]);

  const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    const rect = button.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');
    const ripple = button.getElementsByClassName('ripple')[0];
    if (ripple) ripple.remove();
    button.appendChild(circle);
    setTimeout(() => {
      if (circle.parentNode === button) button.removeChild(circle);
    }, 600);
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ isVisible: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const validateEmail = () => {
    const newErrors: any = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateOTP = () => {
    const newErrors: any = {};
    if (!otp) {
      newErrors.otp = 'OTP is required';
    } else if (otp.length !== 6) {
      newErrors.otp = 'OTP must be 6 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswords = () => {
    const newErrors: any = {};
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!validateEmail()) return;
    setIsLoading(true);
    setErrors({});
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (data.success) {
        showToast(data.message || 'OTP sent successfully to your email', 'success');
        setCurrentStep('otp');
        setResendTimer(60);
        setCanResend(false);
        setResendAttempts(1);
      } else {
        if (data.statusCode === 429) {
          setRateLimitMessage(data.message);
          setShowRateLimitModal(true);
        } else {
          showToast(data.message || 'Failed to send OTP. Please try again.', 'error');
        }
      }
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      showToast('Failed to send OTP. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendAttempts >= 3) {
      showToast('Maximum resend attempts reached. Please try again later.', 'error');
      return;
    }
    if (!canResend) {
      showToast(`Please wait ${resendTimer} seconds before requesting another OTP`, 'info');
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (data.success) {
        setResendAttempts(prev => prev + 1);
        setResendTimer(60);
        setCanResend(false);
        showToast(data.message || 'OTP resent successfully to your email', 'success');
      } else {
        if (data.statusCode === 429) {
          setRateLimitMessage(data.message);
          setShowRateLimitModal(true);
        } else {
          showToast(data.message || 'Failed to resend OTP. Please try again.', 'error');
        }
      }
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      showToast('Failed to resend OTP. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!validateOTP()) return;
    setIsLoading(true);
    setErrors({});
    try {
      const response = await fetch('/api/auth/verify-otp-only', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, otp: otp }),
      });
      const data = await response.json();
      if (data.success && data.statusCode === 200) {
        setResetToken(data.data.resetToken);
        showToast(data.message || 'OTP verified successfully', 'success');
        setCurrentStep('reset');
      } else {
        showToast(data.message || 'Invalid or expired OTP. Please try again.', 'error');
        setOtp('');
      }
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      showToast('Failed to verify OTP. Please check your connection and try again.', 'error');
      setOtp('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validatePasswords()) return;
    if (!resetToken) {
      showToast('Invalid session. Please start the password reset process again.', 'error');
      setCurrentStep('email');
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      const response = await fetch('/api/auth/reset-password-with-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken: resetToken, newPassword: newPassword }),
      });
      const data = await response.json();
      if (data.success && data.statusCode === 200) {
        showToast(data.message || 'Password has been reset successfully. Please login with your new password.', 'success');
        setCurrentStep('success');
        setTimeout(() => {
          onBackToLogin();
        }, 2000);
      } else {
        if (data.statusCode === 400) {
          showToast(data.message || 'Invalid or expired reset token. Please request a new OTP.', 'error');
          setCurrentStep('email');
          setResetToken('');
          setEmail('');
          setOtp('');
          setNewPassword('');
          setConfirmPassword('');
        } else {
          showToast(data.message || 'Failed to reset password. Please try again.', 'error');
        }
      }
    } catch (error: any) {
      console.error('Error resetting password:', error);
      showToast('Failed to reset password. Please check your connection and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'email': return 'Forgot password';
      case 'otp': return 'Verify OTP';
      case 'reset': return 'Reset password';
      case 'success': return 'Success';
      default: return 'Forgot password';
    }
  };

  const getStepSubtitle = () => {
    switch (currentStep) {
      case 'email': return 'Enter your email to receive a verification code';
      case 'otp': return 'Enter the 6-digit code sent to your email';
      case 'reset': return 'Create a new secure password';
      case 'success': return 'Your password has been reset successfully';
      default: return '';
    }
  };

  const stepIndex = { email: 1, otp: 2, reset: 3, success: 3 }[currentStep];

  const renderStepContent = () => {
    switch (currentStep) {
      case 'email':
        return (
          <form
            className="space-y-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handleSendOTP();
            }}
          >
            <div>
              <label htmlFor="email" className="tbg-label">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  className="tbg-input !pl-11"
                  placeholder="Enter your email address"
                />
              </div>
              {errors.email && <p className="tbg-error">{errors.email}</p>}
            </div>
            <button
              ref={buttonRef}
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              onClick={createRipple}
              className="tbg-btn tbg-btn-primary w-full !py-3.5 !text-sm uppercase tracking-[0.18em] relative overflow-hidden btn-animated btn-click"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="tbg-spinner" />
                  Sending OTP...
                </span>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        );

      case 'otp':
        return (
          <form
            className="space-y-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyOTP();
            }}
          >
            <div>
              <label htmlFor="otp" className="tbg-label">Verification Code</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Key className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  id="otp"
                  name="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  aria-invalid={!!errors.otp}
                  className="tbg-input !pl-11 text-center tracking-[0.5em] text-lg"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>
              {errors.otp && <p className="tbg-error">{errors.otp}</p>}
            </div>
            <button
              ref={buttonRef}
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              onClick={createRipple}
              className="tbg-btn tbg-btn-primary w-full !py-3.5 !text-sm uppercase tracking-[0.18em] relative overflow-hidden btn-animated btn-click"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="tbg-spinner" />
                  Verifying...
                </span>
              ) : (
                'Verify OTP'
              )}
            </button>

            <div className="border-t border-[var(--border)] pt-4 text-center space-y-1">
              {resendAttempts < 3 ? (
                <>
                  <button
                    type="button"
                    disabled={!canResend || isLoading}
                    onClick={handleResendOTP}
                    className="tbg-btn tbg-btn-ghost min-w-[160px]"
                  >
                    {isLoading
                      ? 'Resending...'
                      : resendTimer > 0
                        ? `Resend OTP (${Math.floor(resendTimer / 60)}:${(resendTimer % 60).toString().padStart(2, '0')})`
                        : 'Resend OTP'}
                  </button>
                  <p className="text-xs text-[var(--text-muted)]">
                    Attempts remaining: {3 - resendAttempts}
                  </p>
                </>
              ) : (
                <p className="text-[var(--accent-hover)] text-sm" role="alert">
                  Maximum resend attempts reached. Please try again later.
                </p>
              )}
              <div>
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="min-h-[44px] text-sm font-medium text-[var(--text-2)] hover:text-white btn-underline transition-colors"
                >
                  Back to Login
                </button>
              </div>
            </div>
          </form>
        );

      case 'reset':
        return (
          <form
            className="space-y-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handleResetPassword();
            }}
          >
            <div>
              <label htmlFor="newPassword" className="tbg-label">New Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  id="newPassword"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  aria-invalid={!!errors.newPassword}
                  className="tbg-input !pl-11 !pr-12"
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[var(--text-muted)] hover:text-white transition-colors"
                >
                  {showNewPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {errors.newPassword && <p className="tbg-error">{errors.newPassword}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="tbg-label">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={!!errors.confirmPassword}
                  className="tbg-input !pl-11 !pr-12"
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[var(--text-muted)] hover:text-white transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="tbg-error">{errors.confirmPassword}</p>}
            </div>

            <button
              ref={buttonRef}
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              onClick={createRipple}
              className="tbg-btn tbg-btn-primary w-full !py-3.5 !text-sm uppercase tracking-[0.18em] relative overflow-hidden btn-animated btn-click"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="tbg-spinner" />
                  Resetting Password...
                </span>
              ) : (
                'Reset Password'
              )}
            </button>
          </form>
        );

      case 'success':
        return (
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <motion.div
                initial={{ scale: reduceMotion ? 1 : 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="w-16 h-16 rounded-full border border-[#E11D48]/30 bg-[#E11D48]/10 flex items-center justify-center"
              >
                <Check className="h-8 w-8 text-[#F43F5E]" />
              </motion.div>
            </div>
            <div className="space-y-2">
              <p className="font-serif-display text-2xl text-white">Password reset successful</p>
              <p className="text-[var(--text-2)] text-sm">
                Your password has been updated. You can now sign in with your new password.
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToLogin}
              className="tbg-btn tbg-btn-primary w-full !py-3.5 !text-sm uppercase tracking-[0.18em] btn-animated btn-click"
            >
              Back to Login
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Rate Limit Modal */}
      <AnimatePresence>
        {showRateLimitModal && (
          <motion.div
            className="tbg-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowRateLimitModal(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="rate-limit-title"
              className="tbg-modal !max-w-md p-6 sm:p-8 text-center"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
              transition={{ duration: 0.3, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-full border border-[#E11D48]/30 bg-[#E11D48]/10 flex items-center justify-center mx-auto mb-5">
                <AlertTriangle className="h-6 w-6 text-[#F43F5E]" />
              </div>
              <h3 id="rate-limit-title" className="font-serif-display text-2xl text-white mb-2">
                Rate limit exceeded
              </h3>
              <p className="text-[var(--text-2)] text-sm leading-relaxed mb-6 break-words">
                {rateLimitMessage}
              </p>
              <div className="space-y-3">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setShowRateLimitModal(false)}
                  className="tbg-btn tbg-btn-primary w-full btn-click"
                >
                  Try Again Later
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRateLimitModal(false);
                    onBackToLogin();
                  }}
                  className="tbg-btn tbg-btn-secondary w-full btn-click"
                >
                  Back to Login
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen min-h-[100dvh] bg-[#09090B] relative overflow-hidden flex items-center justify-center px-4 py-8 pt-[max(2rem,var(--safe-top))] pb-[max(2rem,var(--safe-bottom))]">
        {/* Geometric accents */}
        <svg
          className="absolute top-0 right-0 w-64 h-64 sm:w-96 sm:h-96 pointer-events-none opacity-70"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M200 0 L200 160 L40 0 Z" stroke="#3F1723" strokeWidth="1" />
          <path d="M200 0 L200 100 L100 0 Z" stroke="#E11D48" strokeOpacity="0.55" strokeWidth="1" />
        </svg>
        <svg
          className="hidden sm:block absolute bottom-0 left-0 w-80 h-80 pointer-events-none opacity-50 rotate-180"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M200 0 L200 160 L40 0 Z" stroke="#3F1723" strokeWidth="1" />
        </svg>

        <motion.div
          className="relative z-10 w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6 lg:gap-10 items-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <motion.aside
            className="hidden lg:flex flex-col justify-between min-h-[520px] px-3 py-8"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div>
              <img src={logoImage} alt="ALPHA FITNESS" className="h-24 w-auto object-contain mb-10" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FB7185]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E] shadow-[0_0_12px_#F43F5E]" />
                Member security
              </div>
              <h2 className="mt-8 max-w-md text-5xl font-black uppercase leading-[0.98] tracking-[-0.055em] text-white">
                Reset.<br /><span className="text-[#F43F5E]">Refocus.</span><br />Come back stronger.
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-zinc-400">
                Securely recover access to your Alpha Fitness account and get back to your training journey.
              </p>
            </div>
            <div className="relative mt-10 h-36 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#241016] via-[#171216] to-[#101013] p-5">
              <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[#E11D48]/30" />
              <div className="absolute -right-1 -top-9 h-36 w-36 rounded-full border border-[#E11D48]/20" />
              <p className="relative text-[10px] font-bold uppercase tracking-[0.25em] text-[#FB7185]">Alpha standard</p>
              <p className="relative mt-3 text-xl font-extrabold uppercase tracking-tight text-white">Built on discipline.</p>
              <p className="relative mt-1 text-xs text-zinc-400">Your progress is worth protecting.</p>
            </div>
          </motion.aside>
          <div className="flex justify-center lg:hidden mb-5">
            <img src={logoImage} alt="ALPHA FITNESS" className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_12px_35px_rgba(225,29,72,0.16)]" />
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#121215]/95 p-6 sm:p-9 shadow-[0_28px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl">
            {currentStep === 'email' && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="group inline-flex items-center gap-2 min-h-[44px] -mt-2 mb-2 text-sm text-[var(--text-2)] hover:text-white transition-colors"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Back to Login
              </button>
            )}

            <div className="mb-7">
              <p className="eyebrow mb-3">Step {stepIndex} of 3</p>
              <h1 className="font-serif-display text-3xl sm:text-4xl text-white mb-2">{getStepTitle()}</h1>
              <div className="tbg-divider-accent w-16 mb-3" />
              <p className="text-zinc-400 text-sm">{getStepSubtitle()}</p>
              <div className="mt-5 flex gap-2" aria-label={`Step ${stepIndex} of 3`}>
                {[1, 2, 3].map((step) => (
                  <span key={step} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${step <= stepIndex ? 'bg-[#E11D48]' : 'bg-white/10'}`} />
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: reduceMotion ? 0 : 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : -16 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="mt-8 text-center text-[var(--text-muted)] text-xs tracking-wide">
            © 2026 ALPHA FITNESS. ALL RIGHTS RESERVED.
          </p>
        </motion.div>

        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={hideToast}
        />
      </div>
    </>
  );
};

export default ForgetPassword;