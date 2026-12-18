import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Award,
  Users,
  Star,
  AlertTriangle,
  FileText,
  Settings,
  LogIn,
  LogOut,
  Printer,
  ShieldCheck,
  UserCheck,
  Menu,
  X,
  Cloud,
  Edit2
} from 'lucide-react';
import { ProfileModal } from './ProfileModal';
import { KawaiiIllustration } from './KawaiiMascot';

export const Navbar: React.FC = () => {
  const {
    settings,
    currentUser,
    logout,
    activeTab,
    setActiveTab,
    setLoginModalOpen,
    isFirebaseConnected,
    firebaseProjectId
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  interface NavItem {
    id: 'dashboard' | 'attendance' | 'students' | 'merit' | 'demerit' | 'reports' | 'admin';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    requireAuth?: boolean;
    requireAdmin?: boolean;
    highlight?: 'merit' | 'demerit';
  }

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'เมนูหลัก', icon: Award },
    { id: 'attendance', label: 'เช็คชื่อ', icon: UserCheck, requireAuth: true },
    { id: 'merit', label: 'บันทึกความดี', icon: Star, requireAuth: true, highlight: 'merit' },
    { id: 'demerit', label: 'พฤติกรรมลบ', icon: AlertTriangle, requireAuth: true, highlight: 'demerit' },
    { id: 'reports', label: 'รายงาน', icon: FileText },
    { id: 'students', label: 'เพิ่มชื่อ', icon: Users, requireAuth: true },
    { id: 'admin', label: 'ตั้งค่าระบบ', icon: Settings, requireAdmin: true }
  ];

  const handleNavClick = (tabId: typeof activeTab, requireAuth?: boolean, requireAdmin?: boolean) => {
    if (requireAuth && !currentUser) {
      setLoginModalOpen(true);
      return;
    }
    if (requireAdmin && currentUser?.role !== 'admin') {
      setLoginModalOpen(true);
      return;
    }
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-[#A7D8F5]/70 shadow-sm">
      <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16 sm:h-[70px] gap-1.5 sm:gap-2.5 lg:gap-3">
          {/* Brand & School with Cute Chibi Avatar */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink min-w-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2.5 text-left focus:outline-none min-w-0 group cursor-pointer"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[14px] bg-gradient-to-br from-[#A7D8F5] via-[#E0F4FF] to-[#FFE69A] p-0.5 shadow-sm ring-2 ring-[#A7D8F5]/60 shrink-0 group-hover:-translate-y-0.5 transition-transform">
                <KawaiiIllustration
                  variant="girl"
                  alt="มาสคอตธนาคารความดี"
                  className="w-full h-full rounded-[12px]"
                />
              </div>
              <div className="leading-tight min-w-0">
                <div className="font-semibold text-[#334155] text-xs sm:text-sm lg:text-[13px] xl:text-base tracking-tight truncate max-w-[130px] xs:max-w-[170px] sm:max-w-[210px] lg:max-w-[170px] xl:max-w-[240px]">
                  {settings.system_name}
                </div>
                <div className="text-[10px] sm:text-xs text-sky-700 font-medium truncate max-w-[130px] xs:max-w-[170px] sm:max-w-[210px] lg:max-w-[170px] xl:max-w-[240px]">
                  {settings.school_name}
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isLocked = (item.requireAuth && !currentUser) || (item.requireAdmin && currentUser?.role !== 'admin');

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id, item.requireAuth, item.requireAdmin)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 xl:px-3 xl:py-2 rounded-[14px] text-xs xl:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer hover:-translate-y-0.5 ${
                    isActive
                      ? 'bg-[#65C7F7] text-[#0c4a6e] font-semibold shadow-sm border border-[#38BDF8]'
                      : 'text-[#334155] hover:text-sky-900 hover:bg-[#E8F6FE] border border-transparent'
                  }`}
                  title={isLocked ? 'สำหรับคุณครู (ต้องเข้าสู่ระบบก่อน)' : item.label}
                >
                  <Icon
                    className={`w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0 ${
                      isActive
                        ? 'text-[#0c4a6e]'
                        : item.highlight === 'merit'
                        ? 'text-amber-500 fill-amber-300'
                        : item.highlight === 'demerit'
                        ? 'text-rose-500'
                        : 'text-sky-600'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action & User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Cloud Sync Badge */}
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[14px] text-[10px] xl:text-xs font-medium border shrink-0 ${
                isFirebaseConnected
                  ? 'bg-[#E9F9F0] text-emerald-900 border-[#B8E8CE]'
                  : 'bg-[#FFF9E2] text-amber-900 border-[#FFE69A]'
              }`}
              title={
                isFirebaseConnected
                  ? `เชื่อมต่อฐานข้อมูลออนไลน์ (${firebaseProjectId}) พร้อมใช้งานทุกอุปกรณ์`
                  : 'กำลังเชื่อมต่อข้อมูลออนไลน์...'
              }
            >
              <Cloud className={`w-3.5 h-3.5 shrink-0 ${isFirebaseConnected ? 'text-emerald-600' : 'text-amber-600'}`} />
              <span className="hidden xl:inline whitespace-nowrap">
                {isFirebaseConnected ? 'ซิงค์ข้อมูลอัตโนมัติ' : 'กำลังเชื่อมต่อ...'}
              </span>
            </div>

            {/* Quick Print Button */}
            <button
              onClick={handlePrint}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#FFF9E2] hover:bg-[#FFE69A]/70 rounded-[14px] transition-all border border-[#FFE69A] shrink-0 cursor-pointer shadow-2xs hover:-translate-y-0.5"
              title="พิมพ์หน้านี้ / บันทึกเป็น PDF"
            >
              <Printer className="w-3.5 h-3.5 text-amber-700" />
              <span>พิมพ์</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l-2 border-[#A7D8F5]/50 shrink-0">
                {/* Desktop User Info */}
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="hidden md:flex flex-col text-right hover:opacity-85 transition-all group focus:outline-none cursor-pointer max-w-[115px] lg:max-w-[140px] xl:max-w-[180px]"
                  title="คลิกเพื่อแก้ไขชื่อ-นามสกุล หรือเปลี่ยนรหัสผ่าน"
                >
                  <span className="text-xs font-semibold text-[#334155] flex items-center justify-end gap-1 group-hover:text-sky-800 truncate">
                    {currentUser.role === 'admin' ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    <span className="truncate">{currentUser.name}</span>
                    <Edit2 className="w-2.5 h-2.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-sky-700 truncate">
                    {currentUser.role === 'admin' ? 'คุณครูผู้ดูแลระบบ' : 'คุณครูผู้บันทึก'}
                  </span>
                </button>

                {/* Mobile/Tablet Compact User Avatar Button */}
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center text-[#334155] hover:text-sky-800 bg-[#E8F6FE] hover:bg-[#A7D8F5]/50 rounded-[14px] border border-[#A7D8F5] shrink-0"
                  title={`${currentUser.name} - แตะเพื่อแก้ไข`}
                >
                  {currentUser.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 text-sky-600" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                  )}
                </button>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1 min-h-[40px] md:min-h-0 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-rose-900 bg-[#FFE8EF] hover:bg-[#FFBFD3] rounded-[14px] border border-[#FFBFD3] transition-all shrink-0 cursor-pointer hover:-translate-y-0.5"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">ออก</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] md:min-h-0 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] border border-[#38BDF8] rounded-[14px] shadow-sm transition-all shrink-0 cursor-pointer hover:-translate-y-0.5"
              >
                <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>เข้าสู่ระบบ</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-[42px] min-h-[42px] flex items-center justify-center text-[#334155] hover:text-sky-900 rounded-[14px] bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 border border-[#A7D8F5] shrink-0"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3.5 px-3 mb-3 border-2 border-[#A7D8F5]/70 space-y-2 bg-[#FFFCF4] rounded-[20px] shadow-lg">
            {currentUser && (
              <div className="pb-2.5 mb-2 border-b border-[#A7D8F5]/50">
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 text-xs font-medium text-[#334155] bg-[#E8F6FE] hover:bg-[#A7D8F5]/40 rounded-[14px] border border-[#A7D8F5] transition-colors"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {currentUser.role === 'admin' ? (
                      <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
                    ) : (
                      <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    <div className="text-left truncate">
                      <div className="font-semibold truncate">{currentUser.name}</div>
                      <div className="text-[11px] text-sky-700 font-normal">
                        {currentUser.role === 'admin' ? 'คุณครูผู้ดูแลระบบ · แตะเพื่อแก้ไข' : 'คุณครูผู้บันทึก · แตะเพื่อแก้ไข'}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] bg-white px-2.5 py-1 rounded-[12px] text-sky-800 font-medium border border-[#A7D8F5] shrink-0">
                    แก้ไข
                  </span>
                </button>
              </div>
            )}

            {/* Nav items in mobile drawer (Touch-friendly >= 44px height) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id, item.requireAuth, item.requireAdmin)}
                    className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-[14px] text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#65C7F7] text-[#0c4a6e] font-semibold shadow-sm border border-[#38BDF8]'
                        : 'text-[#334155] bg-white hover:bg-[#E8F6FE] border border-[#A7D8F5]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-[#0c4a6e]'
                            : item.highlight === 'merit'
                            ? 'text-amber-500 fill-amber-300'
                            : item.highlight === 'demerit'
                            ? 'text-rose-500'
                            : 'text-sky-600'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.requireAuth && !currentUser && (
                      <span className="text-[11px] text-amber-800 bg-[#FFF9E2] px-2 py-0.5 rounded-[12px] border border-[#FFE69A]">
                        สำหรับครู
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#A7D8F5]/50 flex items-center justify-between gap-2">
              <button
                onClick={handlePrint}
                className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-[#FFF9E2] hover:bg-[#FFE69A]/70 rounded-[14px] border border-[#FFE69A] cursor-pointer"
              >
                <Printer className="w-4 h-4 text-amber-700" />
                <span>พิมพ์หน้านี้</span>
              </button>
              {currentUser && (
                <button
                  onClick={logout}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-rose-900 bg-[#FFE8EF] hover:bg-[#FFBFD3] rounded-[14px] border border-[#FFBFD3] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>ออกจากระบบ</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Profile & Password Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </header>
  );
};
