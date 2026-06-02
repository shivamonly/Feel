import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, User, X, CheckCircle, Mic } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { useLanguage } from '../context/LanguageContext';

function AuthModal({ mode, onClose }: { mode: 'signup' | 'login'; onClose: () => void }) {
  const [isSignup, setIsSignup] = useState(mode === 'signup');
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loginError, setLoginError] = useState('');
  const { t } = useLanguage();
  const { setIsModalOpen } = useMusicPlayer();

  useEffect(() => {
    setIsModalOpen(true);
    return () => setIsModalOpen(false);
  }, []);

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const isValidEmail = email.length > 0 && validateEmail(email);
  const isValidPassword = password.length >= 6;
  const isValidName = name.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoginError('');

    const newErrors: Record<string, string> = {};
    if (isSignup && !name.trim()) newErrors.name = 'Name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!validateEmail(email)) newErrors.email = 'Invalid email format';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Minimum 6 characters';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (isSignup) {
      const stored = JSON.parse(localStorage.getItem('feel_users') || '[]');
      if (stored.some((u: any) => u.email === email)) {
        setErrors({ email: 'Email already registered' });
        return;
      }
      stored.push({ name: name.trim(), email, password: btoa(password) });
      localStorage.setItem('feel_users', JSON.stringify(stored));
      localStorage.setItem('feel_user_name', name.trim());
      localStorage.setItem('feel_user_email', email);
      window.dispatchEvent(new Event('user-changed'));
      setSignupSuccess(true);
    } else {
      const stored = JSON.parse(localStorage.getItem('feel_users') || '[]');
      const user = stored.find((u: any) => u.email === email && atob(u.password) === password);
      if (user) {
        localStorage.setItem('feel_user_name', user.name);
        localStorage.setItem('feel_user_email', user.email);
        window.dispatchEvent(new Event('user-changed'));
        onClose();
      } else {
        setLoginError('Invalid email or password');
      }
    }
  };

  const handleGoogleSuccess = async (tokenResponse: any) => {
    try {
      const accessToken = tokenResponse?.access_token;
      if (!accessToken) return;
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (!data || !data.name) return;
      const googleName = data.name;
      const googleEmail = data.email || '';
      const stored = JSON.parse(localStorage.getItem('feel_users') || '[]');
      if (!stored.some((u: any) => u.email === googleEmail)) {
        stored.push({ name: googleName, email: googleEmail, password: '', googleId: data.sub });
        localStorage.setItem('feel_users', JSON.stringify(stored));
      }
      localStorage.setItem('feel_user_name', googleName);
      localStorage.setItem('feel_user_email', googleEmail);
      window.dispatchEvent(new Event('user-changed'));
      onClose();
    } catch (err) {
      console.error('Google auth failed:', err);
    }
  };

  const signInWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: (errorResponse) => console.error('Google login failed:', errorResponse),
  });

  const switchToLogin = () => {
    setTransitioning(true);
    setTimeout(() => {
      setIsSignup(false);
      setSignupSuccess(false);
      setTransitioning(false);
    }, 200);
  };

  const switchMode = () => {
    if (isSignup) {
      switchToLogin();
    } else {
      setErrors({});
      setLoginError('');
      setIsSignup(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[9000] animate-fade-in" onClick={onClose}>
      <div
        className="relative bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl max-w-sm w-full p-8 shadow-2xl z-[9999] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={signupSuccess ? switchToLogin : onClose}
          className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#1a1a1a] hover:bg-[#2a2a2a] flex items-center justify-center transition-all text-white/40 hover:text-white"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#1a1a1a] hover:bg-[#2a2a2a] flex items-center justify-center transition-all text-white/40 hover:text-white"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col items-center mb-8 pt-4">
          <div
            className="w-20 h-20 rounded-[20px] flex items-center justify-center overflow-hidden transition-transform duration-300 hover:scale-105"
            style={{
              background: '#0d0d0d',
              boxShadow: '0 8px 25px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06) inset',
            }}
          >
            <img
              src="https://i.ibb.co/LD23rT47/verbicon-feel-by-Aan-Kurniawan-akdesain-Makassar-Indonesia-1.jpg"
              alt="Feel"
              className="w-full h-full object-contain object-center"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-white/40 text-[11px] tracking-[0.2em] uppercase font-medium mt-3">Feel</span>
        </div>

        <div className="relative overflow-hidden" style={{ minHeight: signupSuccess ? '280px' : 'auto' }}>
          {/* Success state */}
          <div
            className={`transition-all duration-250 ${
              signupSuccess && !transitioning
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 translate-x-8 pointer-events-none absolute inset-0'
            }`}
          >
            {signupSuccess && !transitioning && (
              <div className="text-center py-2">
                <div className="w-16 h-16 rounded-full bg-[#22c55e]/15 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle size={34} className="text-white/40" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">{t('auth.success_title')}</h2>
                <p className="text-sm text-[#bbb] mb-7">{t('auth.success_desc')}</p>
                <button
                  onClick={switchToLogin}
                  className="w-full py-3.5 rounded-xl bg-white text-black font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-white/15 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {t('auth.continue')}
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Form state (signup or login) */}
          <div
            className={`transition-all duration-250 ${
              !signupSuccess || transitioning
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 -translate-x-8 pointer-events-none absolute inset-0'
            }`}
          >
            {(!signupSuccess || transitioning) && (
              <>
                <h2 className={`text-xl font-bold text-white text-center mb-6 transition-opacity duration-200 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
                  {isSignup ? 'Create Account' : t('auth.welcome_back')}
                </h2>

                <form onSubmit={handleSubmit} className={`space-y-4 transition-opacity duration-200 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
                  {isSignup && (
                    <div>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={`w-full bg-[#141414] text-white text-sm px-4 py-3.5 rounded-xl border transition-all duration-200 placeholder-[#555] focus:outline-none ${
                            errors.name
                              ? 'border-[#535353]/50 focus:border-[#535353]'
                              : name
                              ? 'border-[#2a2a2a] focus:border-white'
                              : 'border-[#1f1f1f] focus:border-white'
                          }`}
                          style={name && !errors.name ? { boxShadow: '0 0 12px rgba(255,255,255,0.08)' } : undefined}
                        />
                        {isValidName && !errors.name && (
                          <CheckCircle size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
                        )}
                      </div>
                      {errors.name && <p className="text-[#b3b3b3] text-xs mt-1.5 ml-1">{errors.name}</p>}
                    </div>
                  )}

                  <div>
                    <div className="relative">
                      <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`w-full bg-[#141414] text-white text-sm px-4 py-3.5 rounded-xl border transition-all duration-200 placeholder-[#555] focus:outline-none ${
                          errors.email
                            ? 'border-[#535353]/50 focus:border-[#535353]'
                            : isValidEmail
                              ? 'border-[#2a2a2a] focus:border-white'
                              : 'border-[#1f1f1f] focus:border-white'
                          }`}
                        style={isValidEmail ? { boxShadow: '0 0 12px rgba(255,255,255,0.08)' } : undefined}
                      />
                      {isValidEmail && (
                        <CheckCircle size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
                      )}
                    </div>
                    {errors.email && <p className="text-[#b3b3b3] text-xs mt-1.5 ml-1">{errors.email}</p>}
                  </div>

                  <div>
                    <div className="relative">
                      <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full bg-[#141414] text-white text-sm px-4 py-3.5 rounded-xl border transition-all duration-200 placeholder-[#555] focus:outline-none ${
                          errors.password
                            ? 'border-[#535353]/50 focus:border-[#535353]'
                            : password
                            ? 'border-[#2a2a2a] focus:border-white'
                            : 'border-[#1f1f1f] focus:border-white'
                        }`}
                        style={password && isValidPassword && !errors.password ? { boxShadow: '0 0 12px rgba(255,255,255,0.08)' } : undefined}
                      />
                      {isValidPassword && (
                        <CheckCircle size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
                      )}
                    </div>
                    {errors.password && <p className="text-[#b3b3b3] text-xs mt-1.5 ml-1">{errors.password}</p>}
                  </div>

                  {!isSignup && (
                    <div className="text-right">
                      <button type="button" className="text-xs text-[#666] hover:text-white transition-colors">
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  {loginError && (
                    <p className="text-[#b3b3b3] text-xs text-center">{loginError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-white text-black font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-white/15 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  >
                    {isSignup ? 'Create Account' : 'Log In'}
                  </button>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#1f1f1f]"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-[#0a0a0a] px-3 text-[#555]">{t('auth.or')}</span>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={() => signInWithGoogle()}
                    className="w-full h-[52px] rounded-[14px] px-4 flex items-center justify-center gap-3 transition-all duration-250 active:scale-[0.97]"
                    style={{
                      background: 'linear-gradient(145deg, #1a1a1a, #0d0d0d)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(145deg, #222, #111)';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(145deg, #1a1a1a, #0d0d0d)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" className="opacity-60">
                      <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                      <path fill="#fff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#fff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#fff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="text-white font-medium text-[15px] tracking-[0.3px]">Sign in with Google</span>
                  </button>
                </div>

                <p className="text-center text-sm text-[#555] mt-6">
                  {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={switchMode}
                    className="text-white/60 hover:text-white font-medium transition-colors cursor-pointer"
                  >
                    {isSignup ? 'Log In' : 'Create Account'}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const {
    currentView,
    setCurrentView,
    searchTerm,
    setSearchTerm,
    goBack,
    goForward,
    canGoBack,
    canGoForward
  } = useMusicPlayer();

  const { t } = useLanguage();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [showAuth, setShowAuth] = useState<'signup' | 'login' | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => {
    const name = localStorage.getItem('feel_user_name');
    if (!name) return null;
    const users = JSON.parse(localStorage.getItem('feel_users') || '[]');
    const found = users.find((u: any) => u.name === name);
    return found ? { name: found.name, email: found.email || '' } : { name, email: '' };
  });

  const searchOpen = currentView.type === 'search';

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAuthClose = () => {
    const name = localStorage.getItem('feel_user_name');
    if (name) {
      const users = JSON.parse(localStorage.getItem('feel_users') || '[]');
      const found = users.find((u: any) => u.name === name);
      setUser(found ? { name: found.name, email: found.email || '' } : { name, email: '' });
    }
    setShowAuth(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('feel_user_name');
    localStorage.removeItem('feel_user_email');
    window.dispatchEvent(new Event('user-changed'));
    setUser(null);
    setProfileOpen(false);
    setCurrentView({ type: 'home' });
  };

  const handleSearchToggle = () => {
    if (currentView.type === 'search') {
      setCurrentView({ type: 'home' });
    } else {
      setCurrentView({ type: 'search' });
    }
  };

  const handleBlur = (e: React.FocusEvent) => {
    if (containerRef.current?.contains(e.relatedTarget as Node)) return;
    if (!searchTerm.trim()) {
      setSearchTerm('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && currentView.type === 'search') {
      setCurrentView({ type: 'home' });
    }
  };

  return (
    <>
      <header className="h-14 md:h-16 bg-[#121212] flex items-center px-3 md:px-6 select-none shrink-0 z-20 gap-2">
        {/* Left: Nav Buttons */}
        <div className="hidden md:flex items-center gap-2.5 flex-1">
          <button
            onClick={goBack}
            disabled={!canGoBack}
            className="w-10 h-10 rounded-full bg-white/8 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ChevronLeft size={18} className="text-white" />
          </button>
          <button
            onClick={goForward}
            disabled={!canGoForward}
            className="w-10 h-10 rounded-full bg-white/8 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ChevronRight size={18} className="text-white" />
          </button>
        </div>

        {/* Center: Premium Search Pill */}
        <div className="flex-1 flex justify-center md:flex-initial" ref={containerRef}>
          <div
            className={`flex items-center h-10 md:h-12 rounded-full border transition-all duration-200 group cursor-text ${
              searchOpen
                ? 'w-full md:w-96 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.06)] bg-[#1a1a1a]'
                : 'w-full max-w-[160px] md:max-w-none md:w-96 border-white/10 hover:border-white/20 hover:bg-[#1a1a1a] bg-[#121212]'
            }`}
            onClick={() => {
              if (!searchOpen) handleSearchToggle();
              else searchInputRef.current?.focus();
            }}
          >
            {/* Left: Search icon */}
            <div className="flex items-center justify-center pl-3 md:pl-4 pr-2 md:pr-3">
              <Search
                size={16}
                className={`transition-colors duration-200 ${
                  searchOpen ? 'text-white' : 'text-[#b3b3b3] group-hover:text-white'
                }`}
              />
            </div>

            {/* Center: Input */}
            <input
              ref={searchInputRef}
              type="text"
              placeholder="What do you want to play?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => { if (!searchOpen) handleSearchToggle(); }}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-white text-xs md:text-sm placeholder-[#b3b3b3] focus:outline-none min-w-0 py-2 md:py-3 pr-2"
            />

            {/* Right: Divider + optional icon */}
            {searchOpen && (
              <div className="flex items-center gap-2 pr-3 md:pr-4">
                <div className="w-px h-4 md:h-5 bg-white/10" />
                <button
                  onClick={(e) => { e.stopPropagation(); setSearchTerm(''); searchInputRef.current?.focus(); }}
                  className="text-[#b3b3b3] hover:text-white transition-colors p-0.5"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 md:gap-3 flex-1 justify-end">
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-white hover:bg-[#e6e6e6] text-black flex items-center justify-center transition-all cursor-pointer overflow-hidden btn-press"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="text-xs md:text-sm font-bold">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-[9998]" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 z-[9999] w-[220px] p-4 rounded-xl animate-scale-in origin-top-right"
                    style={{
                      background: 'rgba(20,20,20,0.92)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06) inset',
                    }}
                  >
                    <div className="flex flex-col items-center text-center mb-3">
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-2 overflow-hidden">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-sm font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-white leading-tight truncate max-w-full">{user.name}</h4>
                      {user.email && <p className="text-xs text-[#aaa] truncate max-w-full mt-0.5">{user.email}</p>}
                    </div>
                    <div className="h-px bg-white/[0.08] my-3" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-[#b3b3b3] hover:text-white bg-white/5 hover:bg-white/10 py-2.5 rounded-lg transition-all btn-press"
                    >
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowAuth('signup')}
                className="hidden md:inline-block text-xs font-bold text-[#b3b3b3] hover:text-white bg-transparent px-4 py-2 rounded-full transition-colors cursor-pointer"
              >
                {t('header.signup')}
              </button>
              <button
                onClick={() => setShowAuth('login')}
                className="text-xs font-bold text-black bg-white hover:bg-[#e6e6e6] px-3 md:px-6 py-1.5 md:py-2 rounded-full transition-all cursor-pointer whitespace-nowrap"
              >
                {t('header.login')}
              </button>
            </>
          )}
        </div>
      </header>

      {showAuth && <AuthModal mode={showAuth} onClose={handleAuthClose} />}
    </>
  );
}
