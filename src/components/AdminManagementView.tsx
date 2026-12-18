import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, TOP3_COLOR_PRESETS } from '../types';
import {
  Settings,
  Users,
  Shield,
  KeyRound,
  Trash2,
  Database,
  Download,
  Upload,
  Palette,
  Type,
  AlertTriangle,
  Check,
  RotateCcw,
  UserPlus,
  Lock,
  X,
  Edit2,
  User,
  Calendar,
  UserCheck,
  Building,
  Star,
  Plus,
  PenTool
} from 'lucide-react';
import { KawaiiIllustration } from './KawaiiMascot';

export const AdminManagementView: React.FC = () => {
  const {
    currentUser,
    users,
    addUser,
    updateUserPassword,
    updateUserProfile,
    deleteUser,
    settings,
    updateSettings,
    resetSettings,
    clearMerits,
    clearDemerits,
    clearAllData,
    resetToDemo,
    exportJSON,
    importJSON,
    setLoginModalOpen,
    showToast,
    academicYears,
    setAcademicYearModalOpen,
    setTop3ColorModalOpen,
    meritBehaviors,
    demeritBehaviors,
    addMeritBehavior,
    updateMeritBehavior,
    deleteMeritBehavior,
    resetMeritBehaviors,
    addDemeritBehavior,
    updateDemeritBehavior,
    deleteDemeritBehavior,
    resetDemeritBehaviors
  } = useApp();

  // Active Admin Tab
  const [adminTab, setAdminTab] = useState<'users' | 'security' | 'data' | 'theme' | 'behaviors'>('users');
  const [behaviorSubTab, setBehaviorSubTab] = useState<'merit' | 'demerit'>('merit');
  const [newAdminBehavior, setNewAdminBehavior] = useState('');
  const [editingBehaviorIdx, setEditingBehaviorIdx] = useState<number | null>(null);
  const [editingBehaviorVal, setEditingBehaviorVal] = useState('');

  // User Management Form State
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('user');
  const [addUserOpen, setAddUserOpen] = useState(false);

  // User Delete 2-step confirm tracker
  const [deleteUserConfirmId, setDeleteUserConfirmId] = useState<string | null>(null);

  // Edit User Profile (Name / Username) Modal State
  const [editingUser, setEditingUser] = useState<{ id: string; name: string; username: string } | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserUsername, setEditUserUsername] = useState('');

  // Change Password for any user Modal State
  const [changingPassUser, setChangingPassUser] = useState<{ id: string; name: string } | null>(null);
  const [targetNewPass, setTargetNewPass] = useState('');
  const [targetConfirmPass, setTargetConfirmPass] = useState('');

  // Change My Profile & Password State (Tab 2)
  const [myNewName, setMyNewName] = useState(currentUser?.name || '');
  const [myNewPassword, setMyNewPassword] = useState('');
  const [myConfirmPassword, setMyConfirmPassword] = useState('');

  // 3-Step Confirmation Modal State for Data Clearing
  // Action type: 'merits' | 'demerits' | 'all'
  const [clearModalAction, setClearModalAction] = useState<'merits' | 'demerits' | 'all' | null>(null);
  const [clearStep, setClearStep] = useState<number>(1);

  // Theme Settings local state
  const [systemName, setSystemName] = useState(settings.system_name);
  const [systemDescription, setSystemDescription] = useState(
    settings.system_description ||
      'ระบบสนับสนุนการพัฒนาคุณธรรม จริยธรรม และวินัยเชิงบวกตามหลักสูตรการศึกษาขั้นพื้นฐาน'
  );
  const [schoolName, setSchoolName] = useState(settings.school_name);
  const [academicYear, setAcademicYear] = useState(settings.academic_year);
  const [bgColor, setBgColor] = useState(settings.bg_color);
  const [surfaceColor, setSurfaceColor] = useState(settings.surface_color);
  const [textColor, setTextColor] = useState(settings.text_color);
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color);
  const [secondaryColor, setSecondaryColor] = useState(settings.secondary_color);
  const [fontSize, setFontSize] = useState<number>(settings.font_size);

  // Report Signatures State
  const [sig1Title, setSig1Title] = useState(settings.signatory1_title || 'ครูประจำชั้น ป.5/1');
  const [sig1Name, setSig1Name] = useState(settings.signatory1_name || '');
  const [sig2Title, setSig2Title] = useState(settings.signatory2_title || 'หัวหน้ากลุ่มงานกิจการนักเรียน');
  const [sig2Name, setSig2Name] = useState(settings.signatory2_name || '');
  const [sig3Title, setSig3Title] = useState(settings.signatory3_title || 'ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)');
  const [sig3Name, setSig3Name] = useState(settings.signatory3_name || '');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // If not logged in as admin, show lock guard
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="bg-white rounded-[20px] p-8 max-w-lg mx-auto text-center border-2 border-[#A7D8F5] shadow-[0_10px_28px_-10px_rgba(101,199,247,0.3)] mt-8 space-y-4">
        <div className="w-16 h-16 bg-[#FFE8EF] text-[#9f1239] rounded-[20px] flex items-center justify-center mx-auto ring-4 ring-[#FFBFD3]/50 border border-[#FFBFD3]">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-semibold text-[#334155]">พื้นที่เฉพาะผู้ดูแลระบบ (Admin)</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          กรุณาเข้าสู่ระบบด้วยบัญชี Admin เพื่อจัดการผู้ใช้ สำรองข้อมูล หรือตั้งค่าระบบของเรา
        </p>
        <button
          onClick={() => setLoginModalOpen(true)}
          className="px-6 py-3 bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] font-medium text-xs sm:text-sm rounded-[14px] shadow-xs transition-all hover:-translate-y-0.5 border border-[#65C7F7]"
        >
          เข้าสู่ระบบด้วยบัญชี Admin
        </button>
      </div>
    );
  }

  // Handle Add User
  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addUser({
      username: newUsername,
      password: newPassword,
      role: newRole,
      name: newName
    });
    if (res.success) {
      setNewUsername('');
      setNewPassword('');
      setNewName('');
      setNewRole('user');
      setAddUserOpen(false);
    }
  };

  // Handle Delete User with 2-click confirm
  const handleDeleteUserClick = (userId: string) => {
    if (deleteUserConfirmId === userId) {
      deleteUser(userId);
      setDeleteUserConfirmId(null);
    } else {
      setDeleteUserConfirmId(userId);
      showToast('คลิกปุ่มลบอีกครั้งเพื่อยืนยัน', 'info');
      setTimeout(() => {
        setDeleteUserConfirmId((prev) => (prev === userId ? null : prev));
      }, 4000);
    }
  };

  // Handle Save Edited User Profile (Name / Username)
  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editUserName.trim()) return;
    const res = updateUserProfile(editingUser.id, {
      name: editUserName,
      username: editUserUsername
    });
    if (res.success) {
      setEditingUser(null);
    }
  };

  // Handle Save User Password
  const handleSaveUserPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changingPassUser || !targetNewPass.trim()) return;
    if (targetConfirmPass && targetNewPass !== targetConfirmPass) {
      showToast('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'error');
      return;
    }
    const res = updateUserPassword(changingPassUser.id, targetNewPass);
    if (res.success) {
      setChangingPassUser(null);
      setTargetNewPass('');
      setTargetConfirmPass('');
    }
  };

  // Handle Save My Name
  const handleSaveMyProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myNewName.trim()) {
      showToast('กรุณากรอกชื่อ - นามสกุล', 'error');
      return;
    }
    updateUserProfile(currentUser.id, { name: myNewName });
  };

  // Handle Change My Password (Allowed for all users, including Admin)
  const handleSaveMyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myNewPassword.trim()) {
      showToast('กรุณากรอกรหัสผ่านใหม่', 'error');
      return;
    }
    if (myNewPassword !== myConfirmPassword) {
      showToast('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'error');
      return;
    }
    const res = updateUserPassword(currentUser.id, myNewPassword);
    if (res.success) {
      setMyNewPassword('');
      setMyConfirmPassword('');
    }
  };

  // Handle 3-step clear data confirmation
  const handleClearModalNext = () => {
    if (clearStep < 3) {
      setClearStep(clearStep + 1);
    } else {
      // Step 3 confirmed! Execute destructive action
      if (clearModalAction === 'merits') {
        clearMerits();
      } else if (clearModalAction === 'demerits') {
        clearDemerits();
      } else if (clearModalAction === 'all') {
        clearAllData();
      }
      setClearModalAction(null);
      setClearStep(1);
    }
  };

  // Handle JSON file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        importJSON(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  useEffect(() => {
    setSystemName(settings.system_name);
    setSchoolName(settings.school_name);
    setAcademicYear(settings.academic_year);
    if (settings.system_description) {
      setSystemDescription(settings.system_description);
    }
  }, [settings.system_name, settings.school_name, settings.academic_year, settings.system_description]);

  // Save Theme and Content Settings
  const handleSaveThemeSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      system_name: systemName,
      system_description:
        systemDescription.trim() ||
        'ระบบสนับสนุนการพัฒนาคุณธรรม จริยธรรม และวินัยเชิงบวกตามหลักสูตรการศึกษาขั้นพื้นฐาน',
      school_name: schoolName,
      academic_year: academicYear,
      bg_color: bgColor,
      surface_color: surfaceColor,
      text_color: textColor,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      font_size: fontSize,
      signatory1_title: sig1Title.trim() || 'ครูประจำชั้น ป.5/1',
      signatory1_name: sig1Name.trim(),
      signatory2_title: sig2Title.trim() || 'หัวหน้ากลุ่มงานกิจการนักเรียน',
      signatory2_name: sig2Name.trim(),
      signatory3_title: sig3Title.trim() || 'ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)',
      signatory3_name: sig3Name.trim()
    });
    showToast('บันทึกการตั้งค่าระบบและผู้ลงนามสำเร็จ', 'success');
  };

  const handleResetColors = () => {
    setBgColor('#FFFCF4');
    setSurfaceColor('#FFFFFF');
    setTextColor('#334155');
    setPrimaryColor('#65C7F7');
    setSecondaryColor('#FFE69A');
    setFontSize(16);
    setSig1Title('ครูประจำชั้น ป.5/1');
    setSig1Name('');
    setSig2Title('หัวหน้ากลุ่มงานกิจการนักเรียน');
    setSig2Name('');
    setSig3Title('ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)');
    setSig3Name('');
    resetSettings();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-br from-white via-[#F5F9FF] to-[#FFFDF2] rounded-[20px] p-5 sm:p-6 shadow-[0_10px_28px_-12px_rgba(101,199,247,0.3)] border-2 border-[#A7D8F5] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <KawaiiIllustration
            variant="kit"
            alt="อุปกรณ์เครื่องเขียนและของตกแต่งพาสเทล"
            className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-[18px] shadow-xs border-2 border-white bg-[#E0F4FF]"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-[12px] bg-[#E0F4FF] text-[#0c4a6e] border border-[#A7D8F5] mb-1.5">
              <Settings className="w-3.5 h-3.5 text-[#0284c7]" />
              <span>ศูนย์จัดการสำหรับผู้ดูแลระบบ</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#334155] tracking-tight">
              ตั้งค่าระบบและจัดการข้อมูล
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              จัดการบัญชีครูและผู้ใช้ สำรองข้อมูล ตกแต่งสีสันน่ารัก และปรับรายการความดีมาตรฐาน
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 bg-[#E9F9F0] rounded-[14px] border border-[#B8E8CE] text-xs font-medium text-[#166534] self-start md:self-center shadow-2xs">
          <Shield className="w-4 h-4 text-[#16a34a]" />
          <span>เข้าสู่ระบบในฐานะ: {currentUser.name}</span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#A7D8F5]/60 pb-3">
        <button
          onClick={() => setAdminTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            adminTab === 'users'
              ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs border border-[#65C7F7]'
              : 'bg-white text-[#334155] hover:bg-[#E0F4FF]/70 border border-[#A7D8F5]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>1.จัดการผู้ใช้</span>
        </button>

        <button
          onClick={() => setAdminTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            adminTab === 'security'
              ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs border border-[#65C7F7]'
              : 'bg-white text-[#334155] hover:bg-[#E0F4FF]/70 border border-[#A7D8F5]'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>2.ตั้งค่ารหัสผ่าน</span>
        </button>

        <button
          onClick={() => setAdminTab('data')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            adminTab === 'data'
              ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs border border-[#65C7F7]'
              : 'bg-white text-[#334155] hover:bg-[#E0F4FF]/70 border border-[#A7D8F5]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>3.สำรอง/กู้คืน</span>
        </button>

        <button
          onClick={() => setAdminTab('theme')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            adminTab === 'theme'
              ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs border border-[#65C7F7]'
              : 'bg-white text-[#334155] hover:bg-[#E0F4FF]/70 border border-[#A7D8F5]'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>4.ตั้งค่าระบบ</span>
        </button>

        <button
          onClick={() => setAdminTab('behaviors')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            adminTab === 'behaviors'
              ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs border border-[#65C7F7]'
              : 'bg-white text-[#334155] hover:bg-[#FFF9E2] border border-[#A7D8F5]'
          }`}
        >
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>5. รายการพฤติกรรมมาตรฐาน (21 รายการ)</span>
        </button>
      </div>

      {/* ---------------- TAB 1: USER MANAGEMENT ---------------- */}
      {adminTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-5 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#334155]">บัญชีผู้ใช้งานในระบบ</h2>
              <p className="text-xs text-slate-500">
                แอดมินสามารถเพิ่มผู้บันทึก (User) แก้ไขชื่อ และเปลี่ยนรหัสผ่านได้
              </p>
            </div>

            <button
              onClick={() => setAddUserOpen(!addUserOpen)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium bg-[#B8E8CE] hover:bg-[#9ee0bd] text-[#14532d] border border-[#8fd6b1] rounded-[14px] shadow-2xs transition-all hover:-translate-y-0.5 self-start sm:self-center"
            >
              <UserPlus className="w-4 h-4" />
              <span>{addUserOpen ? 'ปิดฟอร์ม' : 'เพิ่มผู้ใช้ใหม่'}</span>
            </button>
          </div>

          {/* Add User Form */}
          {addUserOpen && (
            <form
              onSubmit={handleAddUserSubmit}
              className="bg-[#E9F9F0]/75 border-2 border-[#B8E8CE] rounded-[20px] p-5 space-y-4 shadow-xs"
            >
              <h3 className="text-sm font-semibold text-[#14532d] flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#16a34a]" />
                เพิ่มผู้ใช้ใหม่
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    ชื่อผู้ใช้ (Username)
                  </label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="เช่น kru_malee"
                    className="w-full px-3 py-2 text-xs bg-[#FFFCF4] border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    รหัสผ่าน (Password)
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="รหัสผ่าน"
                    className="w-full px-3 py-2 text-xs bg-[#FFFCF4] border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    ชื่อ-นามสกุล / ตำแหน่ง
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="เช่น ครูมาลี ศรีสุข"
                    className="w-full px-3 py-2 text-xs bg-[#FFFCF4] border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    บทบาท (Role)
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-xs bg-[#FFFCF4] border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  >
                    <option value="user">ผู้บันทึก (User)</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddUserOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#334155] bg-white hover:bg-slate-100 border border-[#A7D8F5] rounded-[14px]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] rounded-[14px] shadow-xs flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>บันทึกผู้ใช้</span>
                </button>
              </div>
            </form>
          )}

          {/* User List Table */}
          <div className="bg-white rounded-[20px] border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#E0F4FF]/65 text-[#334155] border-b border-[#A7D8F5]/60 font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">ชื่อ - นามสกุล</th>
                    <th className="py-3.5 px-4">ชื่อผู้ใช้ (Username)</th>
                    <th className="py-3.5 px-4 text-center">บทบาท (Role)</th>
                    <th className="py-3.5 px-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A7D8F5]/30">
                  {users.map((u) => {
                    const isCurrentUser = currentUser.id === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#FFFCF4] transition-colors">
                        <td className="py-3.5 px-4 font-medium text-[#334155]">
                          {u.name}
                          {isCurrentUser && (
                            <span className="text-[10px] ml-2 font-medium text-[#166534] bg-[#E9F9F0] px-2.5 py-0.5 rounded-[10px] border border-[#B8E8CE]">
                              บัญชีของคุณ
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {u.username}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-[10px] text-xs font-medium border ${
                            u.role === 'admin'
                              ? 'bg-[#EDE8FF] text-[#4c1d95] border-[#D8C9FF]'
                              : 'bg-[#E0F4FF] text-[#0c4a6e] border-[#A7D8F5]'
                          }`}>
                            {u.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'ผู้บันทึก (User)'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {/* Edit Name & Username */}
                            <button
                              onClick={() => {
                                setEditingUser({ id: u.id, name: u.name, username: u.username });
                                setEditUserName(u.name);
                                setEditUserUsername(u.username);
                              }}
                              className="px-2.5 py-1.5 text-xs text-[#0c4a6e] bg-[#E0F4FF] hover:bg-[#c7ebfe] rounded-[12px] border border-[#A7D8F5] flex items-center gap-1 font-medium transition-colors"
                              title="แก้ไข ชื่อ - นามสกุล"
                            >
                              <Edit2 className="w-3 h-3 text-[#0284c7]" />
                              <span>แก้ไขชื่อ</span>
                            </button>

                            {/* Change Password */}
                            <button
                              onClick={() => {
                                setChangingPassUser({ id: u.id, name: u.name });
                                setTargetNewPass('');
                                setTargetConfirmPass('');
                              }}
                              className="px-2.5 py-1.5 text-xs text-[#334155] bg-[#FFF9E2] hover:bg-[#FFE69A]/70 rounded-[12px] border border-[#FFE69A] flex items-center gap-1 font-medium transition-colors"
                              title="เปลี่ยนรหัสผ่าน"
                            >
                              <KeyRound className="w-3 h-3 text-amber-600" />
                              <span>เปลี่ยนรหัส</span>
                            </button>

                            {/* Delete User (2 clicks) */}
                            {!isCurrentUser && (u.role !== 'admin' || users.filter((usr) => usr.role === 'admin').length > 1) ? (
                              <button
                                onClick={() => handleDeleteUserClick(u.id)}
                                className={`px-2.5 py-1.5 rounded-[12px] text-xs transition-all flex items-center gap-1 ${
                                  deleteUserConfirmId === u.id
                                    ? 'bg-[#f43f5e] text-white font-semibold animate-pulse'
                                    : 'text-slate-400 hover:text-[#be123c] hover:bg-[#FFE8EF]'
                                }`}
                                title="ลบผู้ใช้"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {deleteUserConfirmId === u.id && <span>ยืนยันลบ?</span>}
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic px-1">
                                {isCurrentUser ? 'คุณใช้งานอยู่' : 'Admin หลัก'}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: MY PROFILE & PASSWORD ---------------- */}
      {adminTab === 'security' && (
        <div className="max-w-xl space-y-6">
          {/* Card 1: My Profile (Name - Surname) */}
          <div className="bg-white rounded-[20px] p-6 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#334155] pb-2.5 border-b border-[#A7D8F5]/40">
              <User className="w-4 h-4 text-[#0284c7]" />
              <span>แก้ไข ชื่อ - นามสกุล ของฉัน ({currentUser.role === 'admin' ? 'ผู้ดูแลระบบ Admin' : 'ผู้บันทึกข้อมูล'})</span>
            </div>

            <form onSubmit={handleSaveMyProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อผู้ใช้ (Username)
                </label>
                <input
                  type="text"
                  disabled
                  value={currentUser.username}
                  className="w-full px-3 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-[12px] text-slate-500 font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อ - นามสกุล / ตำแหน่งที่แสดง
                </label>
                <input
                  type="text"
                  required
                  value={myNewName}
                  onChange={(e) => setMyNewName(e.target.value)}
                  placeholder="กรอกชื่อ - นามสกุล"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ชื่อนี้จะแสดงในส่วนหัวระบบ ใบรายงาน และประวัติผู้บันทึกคะแนน
                </p>
              </div>

              <button
                type="submit"
                className="py-2.5 px-5 bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] font-medium text-xs sm:text-sm rounded-[14px] shadow-xs transition-all hover:-translate-y-0.5 flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>บันทึกชื่อ - นามสกุล</span>
              </button>
            </form>
          </div>

          {/* Card 2: Change My Password */}
          <div className="bg-white rounded-[20px] p-6 border-2 border-[#D8C9FF]/70 shadow-[0_8px_22px_-12px_rgba(216,201,255,0.28)] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#334155] pb-2.5 border-b border-[#D8C9FF]/40">
              <KeyRound className="w-4 h-4 text-[#6d28d9]" />
              <span>เปลี่ยนรหัสผ่านของฉัน ({currentUser.name})</span>
            </div>

            <form onSubmit={handleSaveMyPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  รหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  required
                  value={myNewPassword}
                  onChange={(e) => setMyNewPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านใหม่"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  required
                  value={myConfirmPassword}
                  onChange={(e) => setMyConfirmPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-5 bg-[#D8C9FF] hover:bg-[#c8b4fd] text-[#4c1d95] font-medium text-xs sm:text-sm rounded-[14px] shadow-xs transition-all hover:-translate-y-0.5 flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>ยืนยันการเปลี่ยนรหัสผ่าน</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- TAB 3: DATA MANAGEMENT & BACKUP ---------------- */}
      {adminTab === 'data' && (
        <div className="space-y-6">
          {/* Backup & Restore Panel */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#334155] flex items-center gap-2">
                <Database className="w-5 h-5 text-[#0284c7]" />
                <span>สำรองและกู้คืนข้อมูล (Backup & Restore)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                ดาวน์โหลดไฟล์สำรองข้อมูล (JSON) เก็บไว้ในเครื่อง หรือนำเข้าไฟล์ JSON เพื่อกู้คืนข้อมูล
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                onClick={exportJSON}
                className="p-4 rounded-[18px] border-2 border-[#B8E8CE] bg-[#E9F9F0]/80 hover:bg-[#E9F9F0] text-left transition-all hover:-translate-y-0.5 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Download className="w-5 h-5 text-[#15803d] group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-mono text-[#166534] bg-white px-2 py-0.5 rounded-[8px] border border-[#B8E8CE]">.json</span>
                </div>
                <div className="font-semibold text-sm text-[#14532d]">สำรองข้อมูล (Download JSON)</div>
                <div className="text-xs text-[#166534] mt-1">บันทึกข้อมูลนักเรียน บันทึกคะแนน และการตั้งค่า</div>
              </button>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-4 rounded-[18px] border-2 border-[#A7D8F5] bg-[#E0F4FF]/70 hover:bg-[#E0F4FF] text-left transition-all hover:-translate-y-0.5 cursor-pointer group"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".json"
                  className="hidden"
                />
                <div className="flex items-center justify-between mb-2">
                  <Upload className="w-5 h-5 text-[#0284c7] group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-mono text-[#0c4a6e] bg-white px-2 py-0.5 rounded-[8px] border border-[#A7D8F5]">.json</span>
                </div>
                <div className="font-semibold text-sm text-[#0c4a6e]">กู้คืนข้อมูล (Upload JSON)</div>
                <div className="text-xs text-[#0369a1] mt-1">เลือกไฟล์สำรองข้อมูล JSON เพื่อนำเข้าสู่ระบบ</div>
              </div>

              <button
                onClick={resetToDemo}
                className="p-4 rounded-[18px] border-2 border-[#FFE69A] bg-[#FFF9E2]/80 hover:bg-[#FFF9E2] text-left transition-all hover:-translate-y-0.5 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <RotateCcw className="w-5 h-5 text-amber-600 group-hover:rotate-180 transition-transform duration-500" />
                  <span className="text-[11px] text-[#78350f] bg-white px-2 py-0.5 rounded-[8px] border border-[#FFE69A]">เริ่มต้นใหม่</span>
                </div>
                <div className="font-semibold text-sm text-[#334155]">ล้างระบบเป็นค่าเริ่มต้น (Reset System)</div>
                <div className="text-xs text-slate-600 mt-1">ลบข้อมูลนักเรียนและคะแนนทั้งหมด เริ่มต้นระบบสะอาด</div>
              </button>
            </div>
          </div>

          {/* Danger Zone: Clear Data with 3-Step Confirmation */}
          <div className="bg-[#FFE8EF]/65 rounded-[20px] p-5 sm:p-6 border-2 border-[#FFBFD3] shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#881337] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#be123c]" />
                <span>พื้นที่จัดการข้อมูลระดับสูง (ยืนยัน 3 ครั้งก่อนลบ)</span>
              </h2>
              <p className="text-xs text-[#9f1239] mt-1">
                การล้างข้อมูลจะลบรายการออกจากระบบอย่างถาวร กรุณาสำรองข้อมูลก่อนทำรายการ
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                onClick={() => {
                  setClearModalAction('merits');
                  setClearStep(1);
                }}
                className="p-3.5 bg-white hover:bg-[#FFE8EF] border border-[#FFBFD3] rounded-[16px] text-left transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-[#881337]">ล้างบันทึกความดี</span>
                  <span className="text-[10px] text-[#9f1239] bg-[#FFE8EF] px-2 py-0.5 rounded-[8px] border border-[#FFBFD3]">ยืนยัน 3 ครั้ง</span>
                </div>
                <p className="text-[11px] text-slate-500">ลบบันทึกคะแนนความดีทั้งหมด คงรายชื่อนักเรียนไว้</p>
              </button>

              <button
                onClick={() => {
                  setClearModalAction('demerits');
                  setClearStep(1);
                }}
                className="p-3.5 bg-white hover:bg-[#FFE8EF] border border-[#FFBFD3] rounded-[16px] text-left transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-[#881337]">ล้างหักคะแนน</span>
                  <span className="text-[10px] text-[#9f1239] bg-[#FFE8EF] px-2 py-0.5 rounded-[8px] border border-[#FFBFD3]">ยืนยัน 3 ครั้ง</span>
                </div>
                <p className="text-[11px] text-slate-500">ลบรายการหักคะแนนทั้งหมด คงรายชื่อนักเรียนไว้</p>
              </button>

              <button
                onClick={() => {
                  setClearModalAction('all');
                  setClearStep(1);
                }}
                className="p-3.5 bg-[#f43f5e] hover:bg-[#e11d48] text-white rounded-[16px] text-left transition-all hover:-translate-y-0.5 shadow-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs">ล้างข้อมูลทั้งหมด</span>
                  <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-[8px]">ยืนยัน 3 ครั้ง</span>
                </div>
                <p className="text-[11px] text-rose-50">ลบทั้งนักเรียนและบันทึกคะแนนทั้งหมดในระบบ</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- TAB 4: THEME & CONTENT SETTINGS ---------------- */}
      {adminTab === 'theme' && (
        <form onSubmit={handleSaveThemeSettings} className="space-y-6">
          {/* Content Settings */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] space-y-4">
            <h2 className="text-base font-semibold text-[#334155] flex items-center gap-2">
              <Type className="w-5 h-5 text-[#0284c7]" />
              <span>ตั้งค่าข้อความระบบ (Content Settings)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อระบบ
                </label>
                <input
                  type="text"
                  value={systemName}
                  onChange={(e) => setSystemName(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อโรงเรียน
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#334155]">
                    ปีการศึกษาหลัก (ปัจจุบัน)
                  </label>
                  <button
                    type="button"
                    onClick={() => setAcademicYearModalOpen(true)}
                    className="text-[11px] font-medium text-[#0284c7] hover:text-[#0c4a6e] flex items-center gap-1 hover:underline"
                  >
                    <Calendar className="w-3 h-3" />
                    <span>จัดการรายการตัวกรองปีการศึกษา</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium text-[#334155]"
                  >
                    {academicYears.map((yr) => (
                      <option key={yr} value={yr}>
                        ปีการศึกษา {yr}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setAcademicYearModalOpen(true)}
                    className="px-3 py-2.5 text-xs font-medium text-[#0c4a6e] bg-[#E0F4FF] hover:bg-[#c7ebfe] border border-[#A7D8F5] rounded-[12px] transition-colors flex items-center gap-1 shrink-0"
                    title="เพิ่ม ลบ แก้ไขตัวกรองปีการศึกษา"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#0284c7]" />
                    <span>เพิ่ม/ลบ/แก้ไขปี</span>
                  </button>
                </div>
              </div>
            </div>

            {/* System Description / Footer Text */}
            <div className="pt-2 border-t border-[#A7D8F5]/30">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#334155]">
                  คำอธิบายระบบ / ข้อความท้ายเว็บ (Footer Text)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSystemDescription(
                      'ระบบสนับสนุนการพัฒนาคุณธรรม จริยธรรม และวินัยเชิงบวกตามหลักสูตรการศึกษาขั้นพื้นฐาน'
                    )
                  }
                  className="text-[11px] font-medium text-[#0284c7] hover:text-[#0c4a6e] hover:underline cursor-pointer"
                >
                  คืนค่าข้อความเริ่มต้น
                </button>
              </div>
              <textarea
                rows={2}
                value={systemDescription}
                onChange={(e) => setSystemDescription(e.target.value)}
                placeholder="เช่น ระบบสนับสนุนการพัฒนาคุณธรรม จริยธรรม และวินัยเชิงบวกตามหลักสูตรการศึกษาขั้นพื้นฐาน"
                className="w-full px-3 py-2.5 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] leading-relaxed text-[#334155]"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                ข้อความนี้จะแสดงที่ส่วนล่างสุดของทุกหน้า (Footer) และปรับเปลี่ยนได้ตามความต้องการของสถานศึกษา
              </p>
            </div>
          </div>

          {/* Top 3 Background Customization Section */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border-2 border-[#FFE69A] shadow-[0_8px_22px_-12px_rgba(255,230,154,0.35)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#334155] flex items-center gap-2">
                  <Palette className="w-5 h-5 text-amber-500" />
                  <span>สีพื้นหลังสุดยอดคนดีประจำชั้น (Top 3 Background Color)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  ปรับแต่งโทนสีพื้นหลังการ์ด Top 3 บนหน้ากระดานสรุปคะแนน (Dashboard)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTop3ColorModalOpen(true)}
                className="px-4 py-2.5 bg-[#FFF9E2] hover:bg-[#FFE69A]/70 text-[#78350f] border border-[#FFE69A] rounded-[14px] text-xs font-medium transition-all shadow-2xs flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Palette className="w-3.5 h-3.5 text-amber-600" />
                <span>เปิดตัวเลือกสีและปรับแต่งขั้นสูง</span>
              </button>
            </div>

            {/* Quick Presets Selector in Admin Tab 4 */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-medium text-slate-500">เลือกชุดสีด่วน (Quick Presets):</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {TOP3_COLOR_PRESETS.map((preset) => {
                  const isSelected = (settings.top3_bg_type === 'preset' || !settings.top3_bg_type) && settings.top3_bg_preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        updateSettings({
                          top3_bg_type: 'preset',
                          top3_bg_preset: preset.id,
                          top3_bg_color: preset.fromColor,
                          top3_bg_color_end: preset.toColor
                        });
                        showToast(`เปลี่ยนสีพื้นหลัง Top 3 เป็น "${preset.name}" แล้ว`, 'success');
                      }}
                      className={`p-2.5 rounded-[14px] border-2 text-left flex flex-col gap-2 transition-all hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-[#65C7F7] bg-[#E0F4FF]/60 ring-2 ring-[#65C7F7]/25 shadow-xs'
                          : 'border-[#A7D8F5]/60 hover:border-[#65C7F7] bg-white'
                      }`}
                    >
                      <div
                        style={{ background: `linear-gradient(135deg, ${preset.fromColor}, ${preset.toColor})` }}
                        className="w-full h-8 rounded-[10px] shadow-2xs flex items-center justify-center border border-white/60"
                      >
                        {isSelected && (
                          <Check className={`w-4 h-4 ${preset.isLight ? 'text-[#334155]' : 'text-white'}`} />
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-[#334155] truncate">{preset.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Color Picker & Font Settings */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#334155] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#0284c7]" />
                <span>ตั้งค่าสีและขนาดตัวอักษร (Color & Font Settings)</span>
              </h2>
              <button
                type="button"
                onClick={handleResetColors}
                className="text-xs font-medium text-[#0284c7] hover:text-[#0c4a6e] underline"
              >
                คืนค่าสีพาสเทลเริ่มต้น
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              {/* Bg Color */}
              <div className="p-3 rounded-[14px] border border-[#A7D8F5]/70 bg-[#FFFCF4]">
                <label className="block text-[11px] font-medium text-[#334155] mb-2">
                  สีพื้นหลัง (Background)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-8 rounded-[10px] cursor-pointer border-0 p-0"
                  />
                  <span className="font-mono text-xs text-[#334155]">{bgColor}</span>
                </div>
              </div>

              {/* Surface Color */}
              <div className="p-3 rounded-[14px] border border-[#A7D8F5]/70 bg-[#FFFCF4]">
                <label className="block text-[11px] font-medium text-[#334155] mb-2">
                  สีพื้นผิว (Surface)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={surfaceColor}
                    onChange={(e) => setSurfaceColor(e.target.value)}
                    className="w-8 h-8 rounded-[10px] cursor-pointer border-0 p-0"
                  />
                  <span className="font-mono text-xs text-[#334155]">{surfaceColor}</span>
                </div>
              </div>

              {/* Text Color */}
              <div className="p-3 rounded-[14px] border border-[#A7D8F5]/70 bg-[#FFFCF4]">
                <label className="block text-[11px] font-medium text-[#334155] mb-2">
                  สีข้อความ (Text)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-8 h-8 rounded-[10px] cursor-pointer border-0 p-0"
                  />
                  <span className="font-mono text-xs text-[#334155]">{textColor}</span>
                </div>
              </div>

              {/* Primary Color */}
              <div className="p-3 rounded-[14px] border border-[#A7D8F5]/70 bg-[#FFFCF4]">
                <label className="block text-[11px] font-medium text-[#334155] mb-2">
                  สีหลัก (Primary)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-8 h-8 rounded-[10px] cursor-pointer border-0 p-0"
                  />
                  <span className="font-mono text-xs text-[#334155]">{primaryColor}</span>
                </div>
              </div>

              {/* Secondary Color */}
              <div className="p-3 rounded-[14px] border border-[#A7D8F5]/70 bg-[#FFFCF4]">
                <label className="block text-[11px] font-medium text-[#334155] mb-2">
                  สีรอง (Secondary)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-8 h-8 rounded-[10px] cursor-pointer border-0 p-0"
                  />
                  <span className="font-mono text-xs text-[#334155]">{secondaryColor}</span>
                </div>
              </div>
            </div>

            {/* Font Config */}
            <div className="pt-4 border-t border-[#A7D8F5]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#334155] block">รูปแบบตัวอักษร: Kanit (มาตรฐาน)</span>
                <span className="text-[11px] text-slate-400">แบบอักษรภาษาไทยที่อ่านง่ายและเหมาะกับเด็กประถม</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">ขนาดตัวอักษรพื้นฐาน:</span>
                {[14, 15, 16, 18].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontSize(size)}
                    className={`px-3 py-1.5 text-xs rounded-[12px] font-mono font-semibold border transition-all ${
                      fontSize === size
                        ? 'bg-[#65C7F7] text-[#0c4a6e] border-[#65C7F7] shadow-2xs'
                        : 'bg-[#FFFCF4] text-[#334155] border-[#A7D8F5] hover:bg-[#E0F4FF]/60'
                    }`}
                  >
                    {size}px
                  </button>
                ))}
              </div>
            </div>

            {/* Report Signatures Settings Section */}
            <div className="pt-6 border-t border-[#A7D8F5]/40 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-[#334155] flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-[#0284c7]" />
                    <span>ผู้ลงนามในกระดาษรายงาน (3 ตำแหน่ง)</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    กำหนดตำแหน่งและชื่อ-นามสกุลสำหรับพิมพ์ท้ายกระดาษรายงาน (หากเว้นว่างชื่อ จะแสดงเป็นเส้นประ)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Signatory 1 */}
                <div className="p-4 rounded-[18px] border-2 border-[#B8E8CE] bg-[#E9F9F0]/60 space-y-2.5">
                  <div className="text-xs font-semibold text-[#166534] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#16a34a]" />
                    <span>ผู้ลงนาม 1: ครูประจำชั้น</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ตำแหน่ง</label>
                    <input
                      type="text"
                      value={sig1Title}
                      onChange={(e) => setSig1Title(e.target.value)}
                      placeholder="เช่น ครูประจำชั้น ป.5/1"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ชื่อ - นามสกุล</label>
                    <input
                      type="text"
                      value={sig1Name}
                      onChange={(e) => setSig1Name(e.target.value)}
                      placeholder="เว้นว่าง = เส้นประ"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                  </div>
                </div>

                {/* Signatory 2 */}
                <div className="p-4 rounded-[18px] border-2 border-[#D8C9FF] bg-[#EDE8FF]/55 space-y-2.5">
                  <div className="text-xs font-semibold text-[#5b21b6] flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#6d28d9]" />
                    <span>ผู้ลงนาม 2: กิจการนักเรียน</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ตำแหน่ง</label>
                    <input
                      type="text"
                      value={sig2Title}
                      onChange={(e) => setSig2Title(e.target.value)}
                      placeholder="เช่น หัวหน้ากลุ่มงานกิจการนักเรียน"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ชื่อ - นามสกุล</label>
                    <input
                      type="text"
                      value={sig2Name}
                      onChange={(e) => setSig2Name(e.target.value)}
                      placeholder="เว้นว่าง = เส้นประ"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                  </div>
                </div>

                {/* Signatory 3 */}
                <div className="p-4 rounded-[18px] border-2 border-[#FFE69A] bg-[#FFF9E2]/65 space-y-2.5">
                  <div className="text-xs font-semibold text-[#92400e] flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-amber-600" />
                    <span>ผู้ลงนาม 3: ผู้อำนวยการ</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ตำแหน่ง</label>
                    <input
                      type="text"
                      value={sig3Title}
                      onChange={(e) => setSig3Title(e.target.value)}
                      placeholder="เช่น ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#FFE69A] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">ชื่อ - นามสกุล</label>
                    <input
                      type="text"
                      value={sig3Name}
                      onChange={(e) => setSig3Name(e.target.value)}
                      placeholder="เว้นว่าง = เส้นประ"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#FFE69A] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#A7D8F5]/30 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] font-medium text-xs sm:text-sm rounded-[14px] shadow-xs transition-all hover:-translate-y-0.5"
              >
                บันทึกการตั้งค่าทั้งหมด
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ---------------- TAB 5: STANDARD BEHAVIOR MANAGEMENT (21 PRESETS) ---------------- */}
      {adminTab === 'behaviors' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-5 border-2 border-[#A7D8F5]/70 shadow-[0_8px_22px_-12px_rgba(101,199,247,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#334155] flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>จัดการรายการพฤติกรรมมาตรฐาน (21 รายการ)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                คุณสามารถเพิ่ม ลบ หรือแก้ไขข้อความรายการมาตรฐานได้ ทั้งพฤติกรรมความดี และพฤติกรรมหักคะแนน
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (behaviorSubTab === 'merit') resetMeritBehaviors();
                  else resetDemeritBehaviors();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-[#FFFCF4] hover:bg-[#E0F4FF] border border-[#A7D8F5] rounded-[14px] transition-colors shadow-2xs"
                title="รีเซ็ตกลับเป็น 21 รายการมาตรฐานดั้งเดิม"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#0284c7]" />
                <span>คืนค่า 21 รายการมาตรฐานเดิม</span>
              </button>
            </div>
          </div>

          {/* Sub-toggle: Merit vs Demerit */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setBehaviorSubTab('merit');
                setEditingBehaviorIdx(null);
                setNewAdminBehavior('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
                behaviorSubTab === 'merit'
                  ? 'bg-[#FFE69A] text-[#78350f] border-2 border-[#f5d061] shadow-xs'
                  : 'bg-white text-[#334155] hover:bg-[#FFF9E2] border-2 border-[#A7D8F5]/60'
              }`}
            >
              <Star className={`w-4 h-4 ${behaviorSubTab === 'merit' ? 'text-amber-600 fill-amber-500' : 'text-slate-400'}`} />
              <span>พฤติกรรมความดี ({meritBehaviors.length} รายการ)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBehaviorSubTab('demerit');
                setEditingBehaviorIdx(null);
                setNewAdminBehavior('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
                behaviorSubTab === 'demerit'
                  ? 'bg-[#FFBFD3] text-[#881337] border-2 border-[#fda4af] shadow-xs'
                  : 'bg-white text-[#334155] hover:bg-[#FFE8EF] border-2 border-[#A7D8F5]/60'
              }`}
            >
              <AlertTriangle className={`w-4 h-4 ${behaviorSubTab === 'demerit' ? 'text-[#be123c]' : 'text-slate-400'}`} />
              <span>พฤติกรรมหักคะแนน ({demeritBehaviors.length} รายการ)</span>
            </button>
          </div>

          {/* Add New Item Box */}
          <div className="bg-white rounded-[20px] p-5 border-2 border-[#A7D8F5]/70 shadow-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAdminBehavior.trim()) return;
                if (behaviorSubTab === 'merit') {
                  const res = addMeritBehavior(newAdminBehavior.trim());
                  if (res.success) setNewAdminBehavior('');
                } else {
                  const res = addDemeritBehavior(newAdminBehavior.trim());
                  if (res.success) setNewAdminBehavior('');
                }
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={newAdminBehavior}
                onChange={(e) => setNewAdminBehavior(e.target.value)}
                placeholder={behaviorSubTab === 'merit' ? 'พิมพ์พฤติกรรมความดีใหม่ที่ต้องการเพิ่มในรายการมาตรฐาน...' : 'พิมพ์พฤติกรรมหักคะแนนใหม่ที่ต้องการเพิ่มในรายการมาตรฐาน...'}
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
              />
              <button
                type="submit"
                disabled={!newAdminBehavior.trim()}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium rounded-[14px] shadow-xs transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed ${
                  behaviorSubTab === 'merit'
                    ? 'bg-[#B8E8CE] hover:bg-[#9ee0bd] text-[#14532d] border border-[#8fd6b1]'
                    : 'bg-[#FFBFD3] hover:bg-[#fda4af] text-[#881337] border border-[#fda4af]'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มเข้ารายการมาตรฐาน</span>
              </button>
            </form>
          </div>

          {/* Items Grid */}
          <div className="bg-white rounded-[20px] p-5 border-2 border-[#A7D8F5]/70 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(behaviorSubTab === 'merit' ? meritBehaviors : demeritBehaviors).map((item, idx) => {
                const isEditing = editingBehaviorIdx === idx;
                const isMerit = behaviorSubTab === 'merit';

                return (
                  <div
                    key={`${item}-${idx}`}
                    className={`p-3 rounded-[16px] border-2 flex items-center justify-between gap-2.5 transition-all ${
                      isEditing
                        ? 'border-[#65C7F7] bg-[#E0F4FF]/40 ring-2 ring-[#65C7F7]/30'
                        : isMerit
                          ? 'border-[#FFE69A]/70 bg-[#FFFCF4] hover:bg-[#FFF9E2]/60 hover:border-[#FFE69A]'
                          : 'border-[#FFBFD3]/70 bg-[#FFFCF4] hover:bg-[#FFE8EF]/60 hover:border-[#FFBFD3]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span className={`w-6 h-6 rounded-[8px] flex items-center justify-center text-[11px] font-mono font-semibold shrink-0 border ${
                        isMerit
                          ? 'bg-[#FFF9E2] text-[#78350f] border-[#FFE69A]'
                          : 'bg-[#FFE8EF] text-[#9f1239] border-[#FFBFD3]'
                      }`}>
                        {idx + 1}
                      </span>

                      {isEditing ? (
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <input
                            type="text"
                            value={editingBehaviorVal}
                            onChange={(e) => setEditingBehaviorVal(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                if (editingBehaviorVal.trim()) {
                                  if (isMerit) updateMeritBehavior(item, editingBehaviorVal.trim());
                                  else updateDemeritBehavior(item, editingBehaviorVal.trim());
                                  setEditingBehaviorIdx(null);
                                }
                              }
                              if (e.key === 'Escape') setEditingBehaviorIdx(null);
                            }}
                            autoFocus
                            className="flex-1 px-2.5 py-1 text-xs bg-white border border-[#65C7F7] rounded-[10px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingBehaviorVal.trim()) {
                                if (isMerit) updateMeritBehavior(item, editingBehaviorVal.trim());
                                else updateDemeritBehavior(item, editingBehaviorVal.trim());
                                setEditingBehaviorIdx(null);
                              }
                            }}
                            className="p-1.5 bg-[#65C7F7] text-[#0c4a6e] rounded-[10px] hover:bg-[#4db8ee]"
                            title="บันทึก"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBehaviorIdx(null)}
                            className="p-1.5 bg-slate-200 text-slate-700 rounded-[10px] hover:bg-slate-300"
                            title="ยกเลิก"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs sm:text-sm font-medium text-[#334155] truncate">
                          {item}
                        </span>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBehaviorIdx(idx);
                            setEditingBehaviorVal(item);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#0284c7] hover:bg-[#E0F4FF] rounded-[10px] transition-colors"
                          title="แก้ไขข้อความ"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isMerit) deleteMeritBehavior(item);
                            else deleteDemeritBehavior(item);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#be123c] hover:bg-[#FFE8EF] rounded-[10px] transition-colors"
                          title="ลบรายการนี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3-Step Confirmation Modal for Destructive Data Deletion */}
      {clearModalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-[20px] shadow-2xl border-2 border-[#FFBFD3] overflow-hidden">
            <div className="bg-gradient-to-r from-[#FFE8EF] to-[#FFD2B5] px-6 py-4 text-[#881337] border-b border-[#FFBFD3] flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <AlertTriangle className="w-5 h-5 text-[#be123c]" />
                <span>ยืนยันการล้างข้อมูล (ขั้นตอนที่ {clearStep}/3)</span>
              </div>
              <button
                onClick={() => setClearModalAction(null)}
                className="p-1.5 rounded-[12px] text-[#881337]/75 hover:text-[#881337] hover:bg-white/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-[#FFE8EF]/70 border border-[#FFBFD3] rounded-[14px] text-xs sm:text-sm text-[#881337]">
                {clearStep === 1 && (
                  <div>
                    <strong>ขั้นที่ 1:</strong> คุณกำลังจะ
                    {clearModalAction === 'merits' && ' "ล้างบันทึกความดีทั้งหมด" '}
                    {clearModalAction === 'demerits' && ' "ล้างบันทึกหักคะแนนทั้งหมด" '}
                    {clearModalAction === 'all' && ' "ล้างข้อมูลนักเรียนและคะแนนทั้งหมด" '}
                    คุณแน่ใจหรือไม่?
                  </div>
                )}
                {clearStep === 2 && (
                  <div>
                    <strong>ขั้นที่ 2 (คำเตือน):</strong> ข้อมูลที่ถูกลบจะไม่สามารถกู้คืนได้เว้นแต่คุณจะดาวน์โหลดสำรองข้อมูลไว้แล้ว คุณยังต้องการดำเนินการต่อหรือไม่?
                  </div>
                )}
                {clearStep === 3 && (
                  <div className="font-semibold text-[#be123c]">
                    <strong>ขั้นที่ 3 (ยืนยันครั้งสุดท้าย):</strong> ยืนยันการลบอย่างถาวรทันที!
                  </div>
                )}
              </div>

              {/* Progress indicators */}
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs border ${
                      step <= clearStep
                        ? 'bg-[#f43f5e] text-white border-[#f43f5e]'
                        : 'bg-[#FFFCF4] text-slate-400 border-slate-200'
                    }`}
                  >
                    {step}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#A7D8F5]/30">
                <button
                  type="button"
                  onClick={() => setClearModalAction(null)}
                  className="px-4 py-2 text-xs font-medium text-[#334155] hover:bg-slate-100 rounded-[14px]"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleClearModalNext}
                  className="px-4 py-2 text-xs font-medium bg-[#f43f5e] hover:bg-[#e11d48] text-white rounded-[14px] shadow-xs"
                >
                  {clearStep < 3 ? `ดำเนินการต่อ (ขั้นที่ ${clearStep + 1})` : 'ยืนยันล้างข้อมูลทันที'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Profile (Name / Username) Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-[20px] shadow-xl border-2 border-[#A7D8F5] overflow-hidden">
            <div className="bg-gradient-to-r from-[#E0F4FF] to-[#E9F9F0] px-6 py-4 text-[#334155] border-b border-[#A7D8F5]/70 flex items-center justify-between">
              <h3 className="font-semibold text-sm">แก้ไขข้อมูลผู้ใช้งาน</h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-[12px] text-slate-500 hover:text-[#334155] hover:bg-white/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อ - นามสกุล / ตำแหน่ง
                </label>
                <input
                  type="text"
                  required
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                  placeholder="เช่น ครูสมชาย สว่างจิตต์ หรือ ผู้ดูแลระบบ"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อผู้ใช้ (Username)
                </label>
                <input
                  type="text"
                  required
                  value={editUserUsername}
                  onChange={(e) => setEditUserUsername(e.target.value)}
                  placeholder="ชื่อผู้ใช้สำหรับเข้าสู่ระบบ"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#A7D8F5]/30">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-xs font-medium text-[#334155] hover:bg-slate-100 rounded-[14px]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] rounded-[14px] shadow-xs"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password for User Modal */}
      {changingPassUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-[20px] shadow-xl border-2 border-[#D8C9FF] overflow-hidden">
            <div className="bg-gradient-to-r from-[#EDE8FF] to-[#E0F4FF] px-6 py-4 text-[#334155] border-b border-[#D8C9FF]/70 flex items-center justify-between">
              <h3 className="font-semibold text-sm">เปลี่ยนรหัสผ่าน: {changingPassUser.name}</h3>
              <button
                type="button"
                onClick={() => setChangingPassUser(null)}
                className="p-1.5 rounded-[12px] text-slate-500 hover:text-[#334155] hover:bg-white/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserPassword} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  รหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  required
                  value={targetNewPass}
                  onChange={(e) => setTargetNewPass(e.target.value)}
                  placeholder="กรอกรหัสผ่านใหม่"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  required
                  value={targetConfirmPass}
                  onChange={(e) => setTargetConfirmPass(e.target.value)}
                  placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  className="w-full px-3 py-2.5 text-sm bg-[#FFFCF4] border border-[#D8C9FF] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#D8C9FF]/30">
                <button
                  type="button"
                  onClick={() => setChangingPassUser(null)}
                  className="px-4 py-2 text-xs font-medium text-[#334155] hover:bg-slate-100 rounded-[14px]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4db8ee] text-[#0c4a6e] rounded-[14px] shadow-xs"
                >
                  บันทึกรหัสผ่านใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
