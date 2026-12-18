import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LogIn, X, Lock, User, Eye, EyeOff, Sparkles } from 'lucide-react';
import { KawaiiIllustration } from './KawaiiMascot';

export const LoginModal: React.FC = () => {
  const { loginModalOpen, setLoginModalOpen, login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!loginModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(username, password);
      setLoading(false);
      if (!res.success) {
        setError(res.message || 'ลองตรวจสอบชื่อผู้ใช้และรหัสผ่านอีกครั้งนะ');
      }
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#334155]/45 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-[#FFFCF4] rounded-[20px] shadow-2xl border-2 border-[#A7D8F5] overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#A7D8F5] via-[#C9EAFA] to-[#FFE69A] px-6 py-5 text-[#334155] flex items-center justify-between border-b border-[#A7D8F5]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[14px] bg-white p-0.5 shadow-sm border border-[#A7D8F5] shrink-0">
              <KawaiiIllustration
                variant="kit"
                alt="อุปกรณ์การเรียนน่ารัก"
                className="w-full h-full rounded-[12px]"
              />
            </div>
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-1.5 text-[#334155]">
                <span>เข้าสู่ระบบธนาคารความดี</span>
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              </h2>
              <p className="text-xs text-sky-900">ยินดีต้อนรับคุณครูและผู้ดูแลระบบ!</p>
            </div>
          </div>
          <button
            onClick={() => setLoginModalOpen(false)}
            className="p-2 text-[#334155]/80 hover:text-[#334155] hover:bg-white/60 rounded-[14px] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-white">
          {error && (
            <div className="p-3 text-xs bg-[#FFE8EF] text-rose-800 border border-[#FFBFD3] rounded-[12px] font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              ชื่อผู้ใช้ของคุณครู
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-600">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="กรอกชื่อผู้ใช้ เช่น Admin"
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              รหัสผ่าน
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-600">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-sky-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#65C7F7] hover:bg-[#4cb9f2] text-[#0c4a6e] text-sm font-medium rounded-[14px] border border-[#38BDF8] shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer hover:-translate-y-0.5"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}</span>
            </button>
          </div>
        </form>

        <div className="px-6 py-3.5 bg-[#FFFDF7] border-t border-[#A7D8F5]/40 text-center text-xs text-slate-600">
          น้องๆ นักเรียนสามารถดูคะแนนความดีและอันดับคนเก่งที่หน้าหลักได้เลย โดยไม่ต้องเข้าสู่ระบบจ้า!
        </div>
      </div>
    </div>
  );
};
