
import React, { useState, useEffect, useRef } from 'react';
import {
  Eye,
  EyeOff,
  UserPlus,
  ArrowLeft,
  Key,
  Mail,
  User,
  Lock,
  ShieldCheck,
  Check,
  AlertCircle,
} from 'lucide-react';
import { registerDeveloper } from '../utils/apiConfig';
import './ButtonAnimations.css';

interface DeveloperSignupProps {
  onSignup: (userData: any) => void;
  onSwitchToLogin: () => void;
}

interface PasswordValidation {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

const DeveloperSignup: React.FC<DeveloperSignupProps> = ({
  onSignup,
  onSwitchToLogin,
}) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    accessToken: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showAccessToken, setShowAccessToken] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [passwordValidation, setPasswordValidation] =
    useState<PasswordValidation>({
      minLength: false,
      hasUppercase: false,
      hasLowercase: false,
      hasNumber: false,
      hasSpecialChar: false,
    });

  const validationCount =
    Object.values(passwordValidation).filter(Boolean).length;

  const passwordStrength =
    validationCount <= 2
      ? 'Weak'
      : validationCount <= 4
        ? 'Moderate'
        : 'Strong';

  const strengthWidth =
    validationCount <= 2
      ? '20%'
      : validationCount <= 4
        ? '60%'
        : '100%';

  const validatePassword = (password: string): void => {
    setPasswordValidation({
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[^A-Za-z0-9]/.test(password),
    });
  };

  useEffect(() => {
    validatePassword(formData.password);
  }, [formData.password]);

  useEffect(() => {
    const button = buttonRef.current;

    if (!button) return;

    button.classList.add('btn-pulse');

    const timer = window.setTimeout(() => {
      button.classList.remove('btn-pulse');
    }, 3000);

    const usernameField = document.getElementById('username');
    usernameField?.focus();

    return () => window.clearTimeout(timer);
  }, []);

  const createRipple = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    const rect = button.getBoundingClientRect();

    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');

    const existingRipple = button.getElementsByClassName('ripple')[0];
    existingRipple?.remove();

    button.appendChild(circle);

    window.setTimeout(() => {
      if (circle.parentNode === button) {
        button.removeChild(circle);
      }
    }, 600);
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.accessToken.trim()
    ) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (validationCount < 3) {
      setError('Password is too weak. Please create a stronger password.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const credentials = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        accessToken: formData.accessToken,
      };

      const response = await registerDeveloper(credentials);

      const userData = {
        ...response.user,
        role: 'Developer',
        isDeveloper: true,
      };

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', response.token);
      localStorage.setItem('isDeveloper', 'true');

      onSignup(userData);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = `
    w-full min-h-[48px]
    rounded-xl border border-[#292524]
    bg-[#0C0A0A]
    px-4 py-3
    text-sm text-white
    placeholder:text-[#71717A]
    outline-none
    transition-all duration-200
    hover:border-[#3F3F46]
    focus:border-[#E11D48]
    focus:ring-2 focus:ring-[#E11D48]/15
  `;

  const labelClass =
    'mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FB7185]';

  const iconClass =
    'h-[17px] w-[17px] text-[#A1A1AA]';

  const requirements = [
    { key: 'minLength', label: 'At least 8 characters' },
    { key: 'hasUppercase', label: 'Uppercase letter' },
    { key: 'hasLowercase', label: 'Lowercase letter' },
    { key: 'hasNumber', label: 'At least one number' },
    { key: 'hasSpecialChar', label: 'Special character' },
  ] as const;

  return (
    <div className="relative mx-auto grid w-full max-w-[1040px] items-stretch gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-7">
      {/* Decorative background geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#E11D48]/[0.06] blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-white/[0.025] blur-3xl"
      />

      <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden rounded-3xl border border-[#3A2924] bg-[#171411] p-9 text-white shadow-[0_24px_80px_rgba(0,0,0,0.45)] lg:flex">
        <div aria-hidden="true" className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-[#E11D48]/20" />
        <div aria-hidden="true" className="absolute -right-10 -top-6 h-56 w-56 rounded-full border border-[#E11D48]/25" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#E11D48]/10 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FB7185]">
            <ShieldCheck className="h-3.5 w-3.5" /> Authorized access
          </div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.32em] text-[#FB7185]">Alpha Fitness / Control</p>
          <h1 className="max-w-md text-5xl font-black uppercase leading-[0.98] tracking-[-0.05em]">
            Build better.<br /><span className="text-[#E11D48]">Train smarter.</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-[#B9AFA1]">
            Create an authorized developer profile to manage and maintain the Alpha Fitness platform.
          </p>
        </div>
        <div className="relative z-10 mt-12 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-2xl font-black text-white">01</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">Verify identity</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-2xl font-black text-[#FB7185]">02</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">Secure access</p>
          </div>
        </div>
      </section>

      <div className="relative overflow-hidden rounded-3xl border border-[#3A2924] bg-[#171411] shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
        {/* Top accent */}
        <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#E11D48] to-transparent" />

        <div className="p-5 sm:p-8 md:p-9">
          {/* Header */}
          <div className="mb-7 flex items-center justify-between">
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="
                group inline-flex min-h-[44px] items-center gap-2
                rounded-lg pr-3
                text-sm font-medium text-[#FB7185]
                transition-colors hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-[#E11D48]
              "
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to Login
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E11D48]/25 bg-[#E11D48]/10">
              <UserPlus className="h-5 w-5 text-[#E11D48]" />
            </div>
          </div>

          {/* Title */}
          <div className="mb-7">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-6 bg-[#E11D48]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E11D48]">
                Authorized Personnel
              </span>
            </div>

            <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Developer Signup
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#FB7185]">
              Create your developer account to access ALPHA FITNESS systems.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/[0.08] p-3.5"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
              <p className="text-sm leading-relaxed text-[#E11D48]">
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Username */}
            <div>
              <label htmlFor="username" className={labelClass}>
                Username
              </label>

              <div className="relative">
                <User
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClass}`}
                />

                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`${inputClass} pl-11`}
                  placeholder="Choose a username"
                  autoComplete="username"
                  required
                />
              </div>

              <p className="mt-1.5 text-xs text-[#A1A1AA]">
                This will be your developer identification.
              </p>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>

              <div className="relative">
                <Mail
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClass}`}
                />

                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`${inputClass} pl-11`}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  inputMode="email"
                  required
                />
              </div>

              <p className="mt-1.5 text-xs text-[#A1A1AA]">
                Required for account verification.
              </p>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <Lock
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClass}`}
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`${inputClass} pl-11 pr-12`}
                  placeholder="Create a secure password"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="
                    absolute right-2 top-1/2 flex h-10 w-10
                    -translate-y-1/2 items-center justify-center
                    rounded-lg text-[#A1A1AA]
                    transition-colors hover:bg-white/[0.05]
                    hover:text-white
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-[#E11D48]
                  "
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>

              {/* Password strength */}
              <div className="mt-4 rounded-xl border border-[#292524] bg-[#0C0A0A] p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#FB7185]">
                    Password strength
                  </span>

                  <span
                    className={`text-xs font-semibold ${
                      validationCount <= 2
                        ? 'text-[#FB7185]'
                        : validationCount <= 4
                          ? 'text-[#E11D48]'
                          : 'text-white'
                    }`}
                  >
                    {passwordStrength}
                  </span>
                </div>

                <div
                  className="h-1.5 overflow-hidden rounded-full bg-[#292524]"
                  role="progressbar"
                  aria-label="Password strength"
                  aria-valuenow={validationCount}
                  aria-valuemin={0}
                  aria-valuemax={5}
                >
                  <div
                    className="h-full rounded-full bg-[#E11D48] transition-all duration-300"
                    style={{ width: strengthWidth }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2">
                  {requirements.map((requirement) => {
                    const passed = passwordValidation[requirement.key];

                    return (
                      <div
                        key={requirement.key}
                        className="flex items-center gap-2"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                            passed
                              ? 'bg-[#E11D48] text-white'
                              : 'border border-[#3F3F46] text-transparent'
                          }`}
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>

                        <span
                          className={`text-xs ${
                            passed ? 'text-[#F4F4F5]' : 'text-[#A1A1AA]'
                          }`}
                        >
                          {requirement.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClass}`}
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`${inputClass} pl-11`}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                />
              </div>

              {formData.password &&
                formData.confirmPassword &&
                formData.password !== formData.confirmPassword && (
                  <p className="mt-2 text-xs text-[#FB7185]" role="alert">
                    Passwords do not match.
                  </p>
                )}
            </div>

            {/* Access token */}
            <div>
              <label htmlFor="accessToken" className={labelClass}>
                Developer Access Token
              </label>

              <div className="relative">
                <Key
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${iconClass}`}
                />

                <input
                  type={showAccessToken ? 'text' : 'password'}
                  id="accessToken"
                  name="accessToken"
                  value={formData.accessToken}
                  onChange={handleInputChange}
                  className={`${inputClass} pl-11 pr-12`}
                  placeholder="Enter developer access token"
                  autoComplete="off"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowAccessToken((previous) => !previous)
                  }
                  aria-label={
                    showAccessToken ? 'Hide access token' : 'Show access token'
                  }
                  className="
                    absolute right-2 top-1/2 flex h-10 w-10
                    -translate-y-1/2 items-center justify-center
                    rounded-lg text-[#A1A1AA]
                    transition-colors hover:bg-white/[0.05]
                    hover:text-white
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-[#E11D48]
                  "
                >
                  {showAccessToken ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>

              <p className="mt-1.5 text-xs text-[#A1A1AA]">
                Required for developer account creation.
              </p>
            </div>

            {/* Submit */}
            <button
              ref={buttonRef}
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              onClick={createRipple}
              className="
                btn-animated btn-click relative flex min-h-[50px]
                w-full items-center justify-center gap-2
                overflow-hidden rounded-xl
                border border-[#FB7185]/30
                bg-white px-5 py-3.5
                text-sm font-bold uppercase tracking-[0.12em] text-[#090707]
                shadow-[0_8px_24px_rgba(255,255,255,0.08)]
                transition-all duration-200
                hover:bg-[#E5E5E5]
                hover:shadow-[0_10px_30px_rgba(255,255,255,0.12)]
                active:scale-[0.99]
                disabled:cursor-not-allowed disabled:opacity-60
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-[#E11D48]
                focus-visible:ring-offset-2
                focus-visible:ring-offset-[#171411]
              "
            >
              {isLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  Create Developer Account
                </>
              )}
            </button>
          </form>

          {/* Security note */}
          <div className="mt-6 flex items-start gap-3 border-t border-[#292524] pt-5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />

            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              By creating an account, you agree to the ALPHA FITNESS Developer
              Terms and Conditions. Access is restricted to authorized
              personnel.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-[10px] uppercase tracking-[0.2em] text-[#52525B]">
        ALPHA FITNESS · Developer Portal
      </p>
    </div>
  );
};

export default DeveloperSignup;
