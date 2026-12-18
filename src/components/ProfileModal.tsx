import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, KeyRound, X, Check, ShieldCheck, UserCheck } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateUserProfile, updateUserPassword, showToast } = useApp();

  const [name, setName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'password'>('profile');

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('กรุณากรอกชื่อ - นามสกุล', 'error');
      return;
    }
    const res = updateUserProfile(currentUser.id, { name: name.trim() });
    if (res.success) {
      onClose();
    }
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      showToast('กรุณากรอกรหัสผ่านใหม่', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'error');
      return;
    }
    const res = updateUserPassword(currentUser.id, newPassword.trim());
    if (res.success) {
      setNewPassword('');
      setConfirmPassword('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-white rounded-[20px] shadow-2xl border border-[#A7D8F5] overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#E0F4FF] to-[#EDE8FF] px-6 py-4 text-[#334155] border-b border-[#A7D8F5]/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-white border border-[#A7D8F5] flex items-center justify-center shadow-2xs shrink-0">
              {currentUser.role === 'admin' ? (
                <ShieldCheck className="w-5 h-5 text-amber-500" />
              ) : (
                <UserCheck className="w-5 h-5 text-sky-500" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold truncate text-[#334155]">ข้อมูลบัญชีผู้ใช้งาน</h2>
              <div className="text-xs text-slate-600 flex items-center gap-1.5 truncate">
                <span className="font-mono">{currentUser.username}</span>
                <span>·</span>
                <span>{currentUser.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'คุณครูผู้บันทึก (User)'}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#334155]/80 hover:text-[#334155] hover:bg-white/70 rounded-[10px] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs selector */}
        <div className="flex border-b border-[#A7D8F5]/50 bg-[#FFFCF4] p-1.5 gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('profile')}
            className={`flex-1 py-2 text-xs font-medium rounded-[12px] flex items-center justify-center gap-1.5 transition-all ${
              activeSubTab === 'profile'
                ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs font-semibold'
                : 'text-[#334155] hover:bg-[#E8F6FE]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>1. แก้ไข ชื่อ - นามสกุล</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('password')}
            className={`flex-1 py-2 text-xs font-medium rounded-[12px] flex items-center justify-center gap-1.5 transition-all ${
              activeSubTab === 'password'
                ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs font-semibold'
                : 'text-[#334155] hover:bg-[#E8F6FE]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>2. เปลี่ยนรหัสผ่าน</span>
          </button>
        </div>

        {/* Tab 1: Edit Profile Name */}
        {activeSubTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                ชื่อผู้ใช้ (Username)
              </label>
              <input
                type="text"
                disabled
                value={currentUser.username}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-[12px] text-slate-500 font-mono cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                ชื่อ - นามสกุล / ตำแหน่ง
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น ครูสมชาย สว่างจิตต์ หรือ ผู้ดูแลระบบ"
                className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                ชื่อนี้จะปรากฏในรายงานและประวัติการบันทึกคะแนนความดี
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] transition-colors min-h-[38px]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#65C7F7] hover:bg-sky-400 text-[#0c4a6e] border border-sky-400 rounded-[14px] shadow-xs transition-colors flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>บันทึกชื่อ - นามสกุล</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Change Password */}
        {activeSubTab === 'password' && (
          <form onSubmit={handleSavePassword} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                รหัสผ่านใหม่
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านใหม่"
                className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                ยืนยันรหัสผ่านใหม่
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] transition-colors min-h-[38px]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#D8C9FF] hover:bg-purple-300 text-[#334155] border border-purple-300 rounded-[14px] shadow-xs transition-colors flex items-center gap-1.5 min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>ยืนยันเปลี่ยนรหัสผ่าน</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
