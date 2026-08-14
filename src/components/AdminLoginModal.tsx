import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  User, 
  ArrowRight, 
  Building2, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff,
  KeyRound
} from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (adminData?: any) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both Admin Username and Password.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim()
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Authentication verified! Navigating to Admin Dashboard...');
        setTimeout(() => {
          onLoginSuccess(data);
          onClose();
        }, 800);
      } else {
        setErrorMsg(data.message || 'Invalid administrator credentials. Please check your username and password.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred while authenticating.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setUsername('admin');
    setPassword('admin123');
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[#E5E2D9] overflow-hidden">
        
        {/* Top Luxury Dark Header */}
        <div className="bg-[#2D2D2A] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4A373] text-[#2D2D2A] text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1 font-sans">
              <ShieldCheck className="w-3.5 h-3.5" /> Restricted Access
            </span>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <div className="w-10 h-10 rounded-xl bg-[#5A5A40] flex items-center justify-center text-white border border-[#D4A373]/30 shrink-0">
              <Building2 className="w-5 h-5 text-[#D4A373]" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-white">
                Admin Executive Sign In
              </h2>
              <p className="text-xs text-white/70">
                Hotel Natanya Property Management Console
              </p>
            </div>
          </div>
        </div>

        {/* Security Notice Ribbon */}
        <div className="bg-[#FAF9F6] border-b border-[#E5E2D9] px-6 py-2.5 flex items-center justify-between text-[11px] text-[#5A5A40] font-medium">
          <span>Official General Manager & Backoffice Console</span>
          <span className="font-mono text-[10px] bg-[#E5E2D9] px-1.5 py-0.5 rounded text-[#2D2D2A]">SSL Encrypted</span>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                Admin Username or Email *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7A7A72] absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40] text-[#2D2D2A] font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#7A7A72] mb-1">
                Admin Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7A7A72] absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-[#E5E2D9] bg-[#FAF9F6] focus:bg-white focus:outline-none focus:border-[#5A5A40] text-[#2D2D2A] font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-[#7A7A72] hover:text-[#2D2D2A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-[#2D2D2A] hover:bg-[#1E1E1C] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Authenticate & Enter Admin Section</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Helper */}
          <div className="mt-5 pt-4 border-t border-[#E5E2D9] flex items-center justify-between text-xs">
            <span className="text-[#7A7A72]">Demo Credentials:</span>
            <button
              type="button"
              onClick={handleFillDemoAdmin}
              className="text-[#5A5A40] hover:underline font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" /> Autofill Demo Admin (admin / admin123)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
