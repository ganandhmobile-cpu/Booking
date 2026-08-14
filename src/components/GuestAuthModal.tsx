import React, { useState } from 'react';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Sparkles, 
  Crown, 
  CheckCircle2, 
  Lock, 
  ArrowRight,
  UserCheck,
  CreditCard,
  Building,
  Eye,
  EyeOff,
  KeyRound
} from 'lucide-react';
import { GuestUser } from '../types';

interface GuestAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (guest: GuestUser) => void;
  initialMode?: 'login' | 'register';
}

export const GuestAuthModal: React.FC<GuestAuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = 'register'
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Form State
  const [title, setTitle] = useState<string>('Mr.');
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [city, setCity] = useState<string>('Thanjavur');
  const [country, setCountry] = useState<string>('India');
  const [idProofType, setIdProofType] = useState<string>('Aadhaar');
  const [idProofNumber, setIdProofNumber] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!firstName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Please enter your First Name, Email, and Phone Number.');
      return;
    }

    if (!password.trim() || password.trim().length < 4) {
      setErrorMsg('Please choose a password with at least 4 characters.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          country: country.trim(),
          idProofType,
          idProofNumber: idProofNumber.trim(),
          password: password.trim()
        })
      });

      const data = await res.json();
      if (data.success && data.guest) {
        setSuccessMsg('Registration successful! Navigating to your Guest Dashboard...');
        setTimeout(() => {
          onLoginSuccess(data.guest);
          onClose();
        }, 1000);
      } else {
        setErrorMsg(data.message || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both your registered Email and Password.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim()
        })
      });

      const data = await res.json();
      if (data.success && data.guest) {
        setSuccessMsg(`Welcome back, ${data.guest.firstName}! Navigating to Guest Dashboard...`);
        setTimeout(() => {
          onLoginSuccess(data.guest);
          onClose();
        }, 800);
      } else {
        setErrorMsg(data.message || 'Invalid email or password. Please verify your credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  // Quick autofill demo accounts for reviewer convenience
  const fillDemoGuest = () => {
    setEmail('ganandh.mobile@gmail.com');
    setPassword('password123');
    setFirstName('Anandh');
    setLastName('Ganesan');
    setPhone('+91 98401 23456');
    setCity('Chennai');
    setIdProofType('Aadhaar');
    setIdProofNumber('9821-4829-9182');
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#E5E2D9] overflow-hidden animate-scaleUp">
        
        {/* Top Header Banner with Privilege Club Badge */}
        <div className="bg-[#5A5A40] text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4A373] text-white text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1">
              <Crown className="w-3 h-3" /> Natanya Privilege Club
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-bold">
            {mode === 'register' ? 'Join Guest Membership' : 'Guest Account Sign In'}
          </h2>
          <p className="text-xs text-white/80 mt-1">
            {mode === 'register' 
              ? 'Create your password to unlock instant 5% member discount, fast check-in, and reservation tracking' 
              : 'Enter your email and password to access your reservations, vouchers, and member benefits'}
          </p>
        </div>

        {/* Privilege Perks Ribbon */}
        <div className="bg-[#FAF9F6] border-b border-[#E5E2D9] px-6 py-2.5 flex items-center justify-between text-[11px] text-[#5A5A40] font-semibold">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>5% Direct Booking Discount</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Instant Voucher Access</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E5E2D9]">
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(null); }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              mode === 'register'
                ? 'text-[#5A5A40] border-b-2 border-[#5A5A40] bg-white'
                : 'text-[#7A7A72] bg-[#FAF9F6] hover:bg-[#F5F2ED]'
            }`}
          >
            New Guest Registration
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(null); }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              mode === 'login'
                ? 'text-[#5A5A40] border-b-2 border-[#5A5A40] bg-white'
                : 'text-[#7A7A72] bg-[#FAF9F6] hover:bg-[#F5F2ED]'
            }`}
          >
            Sign In with Password
          </button>
        </div>

        {/* Notifications */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fadeIn">
              <X className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* REGISTER FORM */}
          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    Title
                  </label>
                  <select
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                  >
                    <option value="Mr.">Mr.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Dr.">Dr.</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Anandh"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Ganesan"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    Mobile Phone *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98400 00000"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                </div>
              </div>

              {/* Password Input for Registration */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                  Create Account Password * (Min 4 characters)
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a password for login..."
                    className="w-full pl-9 pr-10 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2 text-[#7A7A72] hover:text-[#2D2D2A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    City of Residence
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Chennai / Bengaluru"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                    ID Proof (For Fast Check-in)
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={idProofType}
                      onChange={(e) => setIdProofType(e.target.value)}
                      className="w-1/2 px-2.5 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                    >
                      <option value="Aadhaar">Aadhaar</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">DL</option>
                      <option value="Voter ID">Voter ID</option>
                    </select>
                    <input
                      type="text"
                      value={idProofNumber}
                      onChange={(e) => setIdProofNumber(e.target.value)}
                      placeholder="Proof No."
                      className="w-1/2 px-2.5 py-2 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? 'Creating Member Account...' : 'Complete Registration & Go to Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* LOGIN FORM WITH EMAIL & PASSWORD */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ganandh.mobile@gmail.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40] text-[#2D2D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                  Account Password *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#7A7A72] absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password..."
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-lg border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40] text-[#2D2D2A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#7A7A72] hover:text-[#2D2D2A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-[#7A7A72] mt-1">
                  Enter your email and password to securely sign in and view your stay dashboard.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Validating Credentials...' : 'Sign In to Guest Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Autofill helper */}
          <div className="mt-5 pt-4 border-t border-[#E5E2D9] flex items-center justify-between text-xs">
            <span className="text-[#7A7A72]">Quick Demo Test:</span>
            <button
              type="button"
              onClick={fillDemoGuest}
              className="text-[#5A5A40] hover:underline font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" /> Autofill Demo Guest (Anandh / password123)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

