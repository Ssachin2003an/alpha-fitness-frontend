import React, { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, Lock, Phone } from 'lucide-react';
import logoImage from './Images/alpha-athletes.png';
import { loginUser } from '../utils/apiConfig';
import Toast from './ui/Toast';
import ForgetPassword from './ForgetPassword';
import './ButtonAnimations.css';

interface LoginProps {
  onLogin: (phone: string, token: string) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string>('');
  const [showForgetPassword, setShowForgetPassword] = useState(false);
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

  // Add pulse animation when component mounts
  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.classList.add('btn-pulse');

      // Remove pulse after a short delay
      setTimeout(() => {
        if (buttonRef.current) {
          buttonRef.current.classList.remove('btn-pulse');
        }
      }, 3000);
    }
  }, []);

  // Function to create ripple effect on button click
  const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;

    const circle = document.createElement("span");
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
    circle.classList.add("ripple");

    // Remove existing ripples
    const ripples = button.getElementsByClassName("ripple");
    if (ripples.length > 0) {
      ripples[0].remove();
    }

    button.appendChild(circle);

    // Auto-remove ripple after animation completes
    setTimeout(() => {
      if (circle && circle.parentNode === button) {
        button.removeChild(circle);
      }
    }, 600);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({
      isVisible: true,
      message,
      type
    });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const validateForm = () => {
    const newErrors: { phone?: string; password?: string } = {};

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }

    // Removed password validation - password is now optional

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setLoginError('');

    try {
      console.log('Attempting login with:', { phone: formData.phone });
      const response = await loginUser({
        phone: formData.phone,
        password: formData.password
      });

      console.log('Login response:', response);

      if (response.success && response.token) {
        console.log('Login successful, calling onLogin...');

        // Directly call onLogin without showing any toast - user will be redirected to dashboard immediately
        onLogin(formData.phone, response.token);
      } else {
        console.log('Login failed with response:', response);
        setLoginError(response.message || 'Login failed');
        if (response.message) {
          showToast(response.message, 'error');
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.message || 'Login failed. Please check your credentials and try again.';
      setLoginError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // If showing forget password, render ForgetPassword component
  if (showForgetPassword) {
    return (
      <ForgetPassword onBackToLogin={() => setShowForgetPassword(false)} />
    );
  }

  const item = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: EASE, delay: reduceMotion ? 0 : 0.12 + i * 0.07 }
  });

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[var(--bg)] grid lg:grid-cols-[1.1fr_1fr] relative overflow-x-hidden">
      {/* ===== Brand panel (desktop / large tablet landscape) ===== */}
      <div className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-[var(--bg-2)] border-r border-[var(--border)] p-12 xl:p-16">
        {/* Geometric triangle composition */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 800 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          aria-hidden="true"
        >
          <line x1="0" y1="450" x2="800" y2="450" stroke="#353539" strokeWidth="1" />
        </svg>
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(201,0,18,0.28),transparent_70%)] pointer-events-none" />
        <motion.img
          src={logoImage}
          alt=""
          aria-hidden="true"
          className="absolute right-[-4%] bottom-[6%] w-[80%] max-w-[600px] object-contain pointer-events-none select-none opacity-60 [mask-image:linear-gradient(to_top,transparent,black_30%)]"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 0.6, x: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        />

        <div className="relative z-10 max-w-lg">
          <motion.p
            className="eyebrow mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Studio Management Platform
          </motion.p>
          <motion.h2
            className="font-serif-display text-5xl xl:text-6xl text-white leading-[1.05]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
          >
            Train with <span className="text-[var(--accent-text)]">precision</span>.
            <br />
            Manage with ease.
          </motion.h2>
        </div>

        <p className="relative z-10 text-xs text-[var(--text-muted)] tracking-wide">
          © 2026 ALPHA FITNESS PERSONAL STUDIO. All rights reserved.
        </p>
      </div>

      {/* ===== Form panel ===== */}
      <div className="relative flex items-center justify-center px-4 py-8 sm:p-8 pt-[max(2rem,var(--safe-top))] pb-[max(2rem,var(--safe-bottom))]">
        {/* Mobile geometric accent */}
        <svg
          className="lg:hidden absolute top-0 right-0 w-64 h-64 pointer-events-none opacity-70"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M200 0 L200 160 L40 0 Z" stroke="#353539" strokeWidth="1" />
          <path d="M200 0 L200 100 L100 0 Z" stroke="#C90012" strokeOpacity="0.8" strokeWidth="1" />
        </svg>

        <div className="relative z-10 w-full max-w-[420px]">
          {/* Mobile logo */}
          <motion.div className="lg:hidden flex justify-center mb-8" {...item(0)}>
            <img src={logoImage} alt="ALPHA FITNESS PERSONAL STUDIO" className="h-32 sm:h-36 w-auto object-contain" />
          </motion.div>

          <motion.div {...item(1)}>
            <p className="eyebrow mb-3">Welcome back</p>
            <h1 className="font-serif-display text-4xl sm:text-[2.75rem] text-white mb-2">Sign in</h1>
            <div className="tbg-divider-accent w-16 mb-3" />
            <p className="text-[var(--text-2)] text-sm mb-8">Enter your credentials to access your studio.</p>
          </motion.div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Error Message */}
            {loginError && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--accent-soft)] border border-[var(--accent-ring)] rounded-md p-3"
              >
                <p className="text-[var(--accent-text)] text-sm text-center">{loginError}</p>
              </motion.div>
            )}

            {/* Phone Field */}
            <motion.div {...item(2)}>
              <label htmlFor="phone" className="tbg-label">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Phone className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  aria-invalid={!!errors.phone}
                  className="tbg-input !pl-11"
                  placeholder="Enter your phone number"
                />
              </div>
              {errors.phone && <p className="tbg-error">{errors.phone}</p>}
            </motion.div>

            {/* Password Field */}
            <motion.div {...item(3)}>
              <label htmlFor="password" className="tbg-label">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-[var(--text-muted)]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  aria-invalid={!!errors.password}
                  className="tbg-input !pl-11 !pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[var(--text-muted)] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {errors.password && <p className="tbg-error">{errors.password}</p>}
            </motion.div>

            {/* Remember Me */}
            <motion.div {...item(4)} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label htmlFor="remember-me" className="flex items-center min-h-[44px] cursor-pointer">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 accent-[#C90012] bg-[var(--bg-2)] border-[var(--border)] rounded"
                />
                <span className="ml-2 text-sm text-[var(--text-2)]">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setShowForgetPassword(true)}
                className="min-h-[44px] text-sm font-medium text-[var(--text-2)] hover:text-white btn-underline transition-colors"
              >
                Forgot your password?
              </button>
            </motion.div>

            {/* Login Button */}
            <motion.div {...item(5)}>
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
                    Signing In...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </motion.div>
          </form>

          {/* Footer (mobile only; desktop footer lives in brand panel) */}
          <p className="lg:hidden mt-10 text-center text-[var(--text-muted)] text-xs tracking-wide">
            © 2026 ALPHA FITNESS PERSONAL STUDIO. All rights reserved.
          </p>
        </div>
      </div>

      {/* Toast Component */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </div>
  );
};

export default Login;