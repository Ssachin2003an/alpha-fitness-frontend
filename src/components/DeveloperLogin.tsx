import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Code, Eye, EyeOff, UserPlus, LogIn, Key, Mail, User, Lock } from 'lucide-react';
import { loginDeveloper, registerDeveloper } from '../utils/apiConfig';
import logoImage from './Images/alpha-fitness-logo2.png';
import './ButtonAnimations.css';
import Toast from './ui/Toast';

interface DeveloperLoginProps {
  onLogin: (userData: any) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DeveloperLogin: React.FC<DeveloperLoginProps> = ({ onLogin }) => {
  // Toggle between login and signup modes
  const [isLoginMode, setIsLoginMode] = useState(true);

  // Form data for both login and signup
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '', // Only used in signup mode
    accessToken: '' // Only used in signup mode
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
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

  // Function to create ripple effect on button click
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

    const ripples = button.getElementsByClassName('ripple');
    if (ripples.length > 0) {
      ripples[0].remove();
    }

    button.appendChild(circle);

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
    if (error) setError('');
  };

  // Toggle between login and signup modes
  const toggleMode = (mode: boolean) => {
    setIsLoginMode(mode);
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      accessToken: ''
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoginMode && (!formData.username || !formData.password)) {
      setError('Please fill in all required fields');
      return;
    }

    if (!isLoginMode && (!formData.username || !formData.email || !formData.password || !formData.confirmPassword || !formData.accessToken)) {
      setError('Please fill in all required fields');
      return;
    }

    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (isLoginMode) {
        // Login mode (using email)
        const credentials = {
          username: formData.username, // This will now be the email value in login mode
          password: formData.password
        };

        const response = await loginDeveloper(credentials);

        const userData = {
          ...response.user,
          role: 'Developer',
          isDeveloper: true
        };

        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', response.token);
        localStorage.setItem('isDeveloper', 'true');

        onLogin(userData);
      } else {
        // Signup mode
        if (formData.password.length < 8) {
          setError('Password must be at least 8 characters long');
          setIsLoading(false);
          return;
        }

        if (!formData.accessToken) {
          setError('Access token is required for developer signup');
          setIsLoading(false);
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          setError('Please enter a valid email address');
          setIsLoading(false);
          return;
        }

        const credentials = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          accessToken: formData.accessToken
        };

        const response = await registerDeveloper(credentials);

        const userData = {
          ...response.user,
          role: 'Developer',
          isDeveloper: true
        };

        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', response.token);
        localStorage.setItem('isDeveloper', 'true');

        onLogin(userData);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Button pulse on mount
  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.classList.add('btn-pulse');
      setTimeout(() => {
        if (buttonRef.current) {
          buttonRef.current.classList.remove('btn-pulse');
        }
      }, 3000);
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ isVisible: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const handleBackToMain = () => {
    window.location.href = '/';
  };

  const item = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: EASE, delay: reduceMotion ? 0 : 0.1 + i * 0.07 }
  });

  const fieldIcon = 'h-[18px] w-[18px] text-[var(--text-muted)]';
  const iconWrap = 'absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none';

  return (
    <div className="relative flex min-h-screen min-h-[100dvh] items-center justify-center overflow-hidden bg-[#09090B] px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#E11D48]/10 blur-[110px]" />
        <div className="absolute -bottom-40 -left-32 h-[30rem] w-[30rem] rounded-full bg-[#BE123C]/10 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)', backgroundSize: '54px 54px' }} />
      </div>

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/10 bg-[#111114] shadow-[0_30px_100px_rgba(0,0,0,.65)] lg:grid-cols-[1.02fr_.98fr]">
        <motion.aside
          className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden border-r border-white/10 bg-[#17171B] p-10 lg:flex"
          {...item(0)}
        >
          <div className="absolute -right-24 top-24 h-72 w-72 rounded-full border border-[#E11D48]/25" />
          <div className="absolute -right-10 top-40 h-44 w-44 rounded-full border border-[#E11D48]/20" />
          <div className="absolute bottom-24 right-10 h-56 w-56 rounded-full bg-[#E11D48]/10 blur-3xl" />
          <div className="relative">
            <img src={logoImage} alt="Alpha Fitness" className="h-24 w-auto object-contain" />
            <div className="mt-16 max-w-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.24em] text-[#FB7185]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E]" />
                Restricted workspace
              </span>
              <h1 className="mt-6 text-5xl font-black leading-[1.04] tracking-[-.055em]">
                Built for the
                <span className="mt-2 block text-[#F43F5E]">people behind</span>
                the performance.
              </h1>
              <p className="mt-6 max-w-xs text-sm leading-7 text-zinc-400">
                Secure developer access to the Alpha Fitness management environment.
              </p>
            </div>
          </div>
          <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-[10px] font-semibold uppercase tracking-[.2em] text-zinc-500">
            <span>ALPHA FITNESS / SYSTEMS</span>
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Secure access</span>
          </div>
        </motion.aside>

        <div className="relative flex flex-col justify-center p-6 sm:p-10 lg:px-12">
          <motion.div className="mb-8 lg:hidden" {...item(0)}>
            <img src={logoImage} alt="Alpha Fitness" className="mx-auto h-24 w-auto object-contain" />
          </motion.div>

          <motion.div className="mb-8" {...item(1)}>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.25em] text-[#FB7185]">
              <Code className="h-4 w-4" />
              Developer access portal
            </div>
            <h2 className="text-3xl font-black tracking-[-.04em] text-white sm:text-4xl">
              {isLoginMode ? 'Welcome back.' : 'Create access.'}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              {isLoginMode ? 'Sign in to continue to the developer console.' : 'Register an authorized developer account.'}
            </p>
          </motion.div>

          <motion.div {...item(2)}>
            <div role="tablist" aria-label="Authentication mode" className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-[#09090B] p-1.5">
              {[
                { mode: true, label: 'Sign in', Icon: LogIn },
                { mode: false, label: 'Create account', Icon: UserPlus }
              ].map(({ mode, label, Icon }) => {
                const active = isLoginMode === mode;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`relative flex min-h-11 items-center justify-center gap-2 rounded-lg text-xs font-bold transition-colors ${active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'}`}
                    onClick={(e) => {
                      if (isLoginMode !== mode) {
                        createRipple(e);
                        toggleMode(mode);
                      }
                    }}
                  >
                    {active && <motion.span layoutId="dev-mode-pill" className="absolute inset-0 rounded-lg border border-[#F43F5E]/30 bg-[#E11D48]/15" transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE }} />}
                    <span className="relative z-10 flex items-center gap-2"><Icon className="h-4 w-4" />{label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
              <div>
                <label htmlFor="username" className="mb-2 block text-[10px] font-bold uppercase tracking-[.18em] text-zinc-400">
                  {isLoginMode ? 'Email address' : 'Developer username'}
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500">
                    {isLoginMode ? <Mail className="h-[18px] w-[18px]" /> : <User className="h-[18px] w-[18px]" />}
                  </div>
                  <input
                    type={isLoginMode ? 'email' : 'text'}
                    inputMode={isLoginMode ? 'email' : undefined}
                    autoComplete={isLoginMode ? 'email' : 'username'}
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="h-13 w-full rounded-xl border border-white/10 bg-[#09090B] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F43F5E] focus:ring-2 focus:ring-[#E11D48]/15"
                    placeholder={isLoginMode ? 'name@example.com' : 'Choose a username'}
                    required
                    autoFocus
                  />
                </div>
                {!isLoginMode && <p className="mt-2 text-xs text-zinc-500">This will be your developer identification.</p>}
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-[10px] font-bold uppercase tracking-[.18em] text-zinc-400">Password</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500"><Lock className="h-[18px] w-[18px]" /></div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isLoginMode ? 'current-password' : 'new-password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="h-13 w-full rounded-xl border border-white/10 bg-[#09090B] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F43F5E] focus:ring-2 focus:ring-[#E11D48]/15"
                    placeholder="Enter your password"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-zinc-500 transition hover:text-white">
                    {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {!isLoginMode && (
                  <motion.div
                    key="signup-fields"
                    className="space-y-5"
                    initial={{ opacity: 0, height: reduceMotion ? 'auto' : 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: reduceMotion ? 'auto' : 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div>
                      <label htmlFor="confirmPassword" className="mb-2 block text-[10px] font-bold uppercase tracking-[.18em] text-zinc-400">Confirm password</label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500"><Lock className="h-[18px] w-[18px]" /></div>
                        <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} className="h-13 w-full rounded-xl border border-white/10 bg-[#09090B] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F43F5E] focus:ring-2 focus:ring-[#E11D48]/15" placeholder="Confirm your password" required />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-2 block text-[10px] font-bold uppercase tracking-[.18em] text-zinc-400">Email address</label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500"><Mail className="h-[18px] w-[18px]" /></div>
                        <input type="email" inputMode="email" autoComplete="email" id="email" name="email" value={formData.email} onChange={handleInputChange} className="h-13 w-full rounded-xl border border-white/10 bg-[#09090B] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F43F5E] focus:ring-2 focus:ring-[#E11D48]/15" placeholder="name@example.com" required />
                      </div>
                      <p className="mt-2 text-xs text-zinc-500">Required for account verification.</p>
                    </div>
                    <div>
                      <label htmlFor="accessToken" className="mb-2 block text-[10px] font-bold uppercase tracking-[.18em] text-zinc-400">Developer access token</label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500"><Key className="h-[18px] w-[18px]" /></div>
                        <input type="text" autoComplete="off" id="accessToken" name="accessToken" value={formData.accessToken} onChange={handleInputChange} className="h-13 w-full rounded-xl border border-white/10 bg-[#09090B] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#F43F5E] focus:ring-2 focus:ring-[#E11D48]/15" placeholder="Enter developer access token" required />
                      </div>
                      <p className="mt-2 text-xs text-zinc-500">Required for developer account creation.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.div role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <p className="text-center text-sm text-rose-300">{error}</p>
                </motion.div>
              )}

              <button
                ref={buttonRef}
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                onClick={createRipple}
                className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#F43F5E] py-4 text-xs font-black uppercase tracking-[.2em] text-white shadow-[0_10px_30px_rgba(225,29,72,.22)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(225,29,72,.32)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />{isLoginMode ? 'Authenticating...' : 'Creating account...'}</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Code className="h-4 w-4" />{isLoginMode ? 'Enter developer console' : 'Create developer account'}</span>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-[11px] leading-5 text-zinc-500">
              {isLoginMode ? 'Authorized Alpha Fitness developers only.' : 'Register for authorized access to Alpha Fitness systems.'}
            </p>
          </motion.div>

          <motion.div className="mt-7 text-center" {...item(3)}>
            <button type="button" onClick={handleBackToMain} className="inline-flex min-h-11 items-center px-3 text-xs font-semibold text-zinc-400 transition hover:text-white">
              <span className="mr-2 text-[#F43F5E]">←</span> Back to main login
            </button>
          </motion.div>
        </div>
      </div>

      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={hideToast} />
    </div>
  );
};

export default DeveloperLogin;