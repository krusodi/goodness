import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { THAI_MONTHS } from '../types';
import { getStudentGender, getGenderStyles } from '../utils/gender';
import {
  Trophy,
  Star,
  AlertTriangle,
  Search,
  Filter,
  Printer,
  ChevronRight,
  Calendar,
  Sparkles,
  Palette,
  FileText,
  Smile
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getTop3Style } from '../utils/top3Color';
import { exportElementToWord } from '../utils/exportWord';
import { KawaiiIllustration } from './KawaiiMascot';

interface DashboardViewProps {
  onSelectStudent?: (studentId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onSelectStudent }) => {
  const {
    settings,
    students,
    records,
    getSummaries,
    setActiveTab,
    academicYears,
    setAcademicYearModalOpen,
    setTop3ColorModalOpen
  } = useApp();

  const top3Style = getTop3Style(settings);
  const isLightTop3 = top3Style.isLight;

  const getCurrentMonthString = () => String(new Date().getMonth() + 1).padStart(2, '0');
  const currentMonthStr = getCurrentMonthString();

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [selectedGender, setSelectedGender] = useState<'all' | 'male' | 'female'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeRecentTab, setActiveRecentTab] = useState<'merit' | 'demerit'>('merit');
  const [displayLimit, setDisplayLimit] = useState<string>('10');
  const [customLimit, setCustomLimit] = useState<number>(10);

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const summaries = getSummaries(selectedMonth, selectedYear);

  const boyCount = students.filter((s) => getStudentGender(s.student_name) === 'male').length;
  const girlCount = students.filter((s) => getStudentGender(s.student_name) === 'female').length;

  const filteredSummaries = summaries.filter((s) => {
    if (selectedGender !== 'all') {
      const g = getStudentGender(s.student.student_name);
      if (g !== selectedGender) return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.student.student_name.toLowerCase().includes(q) ||
      s.student.student_no.toString().includes(q)
    );
  });

  const effectiveLimit =
    displayLimit === 'all'
      ? filteredSummaries.length
      : displayLimit === 'custom'
      ? Math.max(1, customLimit)
      : parseInt(displayLimit, 10) || filteredSummaries.length;

  const displayedSummaries = filteredSummaries.slice(0, effectiveLimit);

  const top1 = summaries.length > 0 ? summaries[0] : null;
  const top2 = summaries.length > 1 ? summaries[1] : null;
  const top3 = summaries.length > 2 ? summaries[2] : null;

  const recentMerits = records.filter((r) => r.category === 'merit').slice(0, 50);
  const recentDemerits = records.filter((r) => r.category === 'demerit').slice(0, 50);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
          <span className="text-xl">🥇</span> 1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
          <span className="text-xl">🥈</span> 2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
          <span className="text-xl">🥉</span> 3
        </span>
      );
    }
    return <span className="text-[#334155] font-semibold font-mono text-sm">{rank}</span>;
  };

  const getStatusText = (netScore: number) => {
    if (netScore >= 25) return { label: 'ดีเด่น ⭐⭐⭐', color: 'text-emerald-900 bg-[#B8E8CE]/70 border-[#B8E8CE]' };
    if (netScore >= 15) return { label: 'ดีมาก ⭐⭐', color: 'text-sky-900 bg-[#A7D8F5]/60 border-[#A7D8F5]' };
    if (netScore >= 5) return { label: 'ดี ⭐', color: 'text-amber-900 bg-[#FFE69A]/70 border-[#FFE69A]' };
    if (netScore >= 0) return { label: 'ปกติ', color: 'text-[#334155] bg-slate-100 border-slate-200' };
    return { label: 'ควรปรับปรุง ⚠️', color: 'text-rose-900 bg-[#FFBFD3]/70 border-[#FFBFD3]' };
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Banner / Friendly Primary School Welcome */}
      <div className="bg-gradient-to-br from-white via-[#FFFDF7] to-[#E8F6FE] rounded-[20px] p-5 sm:p-6 shadow-sm border-2 border-[#A7D8F5]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5 flex-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[14px] bg-[#FFF9E2] border border-[#FFE69A] text-xs font-medium text-amber-900">
            <Smile className="w-4 h-4 text-amber-600 shrink-0" />
            <span>สวัสดีนักเรียน! มาสะสมดาวความดีกันนะ · ปีการศึกษา {settings.academic_year}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#334155] tracking-tight">
            {settings.system_name}
          </h1>
          <p className="text-sm text-sky-800 font-medium">
            {settings.school_name} · ห้องเรียนแห่งรอยยิ้มและการเรียนรู้
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
            <button
              onClick={triggerCelebration}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-950 bg-[#FFE69A] hover:bg-[#ffdd77] border border-amber-300 rounded-[14px] transition-all shadow-2xs cursor-pointer hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>ฉลองคนเก่ง</span>
            </button>

            <button
              onClick={handlePrint}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 border border-[#A7D8F5] rounded-[14px] transition-all shadow-2xs cursor-pointer hover:-translate-y-0.5"
              title="พิมพ์หน้านี้ / บันทึกเป็น PDF"
            >
              <Printer className="w-4 h-4 text-sky-700" />
              <span>พิมพ์</span>
            </button>

            <button
              onClick={() =>
                exportElementToWord('dashboard-leaderboard-card', `ตารางสรุปคะแนนความดีและอันดับ_${settings.academic_year}`, {
                  isLandscape: true
                })
              }
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-purple-950 bg-[#EDE8FF] hover:bg-[#D8C9FF]/70 border border-[#D8C9FF] rounded-[14px] transition-all shadow-2xs cursor-pointer hover:-translate-y-0.5"
              title="ส่งออกและเปิดเอกสารด้วย Microsoft Word (.doc)"
            >
              <FileText className="w-4 h-4 text-purple-700" />
              <span>Word</span>
            </button>
          </div>
        </div>

        {/* Cute Chibi Mascots & Goodness Jar Banner */}
        <div className="no-print flex items-center gap-3 self-center lg:self-auto shrink-0">
          <div className="hidden sm:flex flex-col items-center gap-1.5">
            <div className="w-16 h-16 rounded-[18px] bg-[#E8F6FE] p-1 border-2 border-[#A7D8F5] shadow-sm kawaii-float">
              <KawaiiIllustration variant="boy" alt="นักเรียนชาย ป.5" className="w-full h-full rounded-[14px]" />
            </div>
            <span className="text-[11px] font-medium text-sky-800 bg-white/90 px-2 py-0.5 rounded-[12px] border border-[#A7D8F5]">
              น้องต้นกล้า
            </span>
          </div>

          <div className="w-44 sm:w-52 h-28 sm:h-32 rounded-[18px] bg-white p-1 border-2 border-[#FFE69A] shadow-sm">
            <KawaiiIllustration
              variant="hero"
              alt="ขวดโหลความดีและดาวพาสเทล"
              className="w-full h-full rounded-[14px]"
            />
          </div>

          <div className="hidden sm:flex flex-col items-center gap-1.5">
            <div className="w-16 h-16 rounded-[18px] bg-[#FFE8EF] p-1 border-2 border-[#FFBFD3] shadow-sm kawaii-float">
              <KawaiiIllustration variant="girl" alt="นักเรียนหญิง ป.5" className="w-full h-full rounded-[14px]" />
            </div>
            <span className="text-[11px] font-medium text-rose-800 bg-white/90 px-2 py-0.5 rounded-[12px] border border-[#FFBFD3]">
              น้องใบบัว
            </span>
          </div>
        </div>
      </div>

      {/* Top 3 Podium Highlights */}
      <div
        style={top3Style.backgroundStyle}
        className={`rounded-[20px] p-5 sm:p-6 shadow-md relative overflow-hidden transition-all duration-300 border-2 ${
          isLightTop3 ? 'text-[#334155] border-[#A7D8F5]/80' : 'text-white border-white/10'
        }`}
      >
        <div
          style={{ backgroundColor: top3Style.glowColor }}
          className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 relative z-10">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-[14px] flex items-center justify-center shadow-2xs ${
                isLightTop3 ? 'bg-[#FFE69A] text-amber-800 border border-amber-300' : 'bg-white/15 text-amber-300'
              }`}
            >
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">สุดยอดคนดีประจำชั้น (Top 3)</h2>
              <p className={`text-xs ${isLightTop3 ? 'text-slate-600' : 'text-white/75'}`}>
                ปรบมือให้เพื่อนคนเก่งที่ช่วยกันทำความดีนะ!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap no-print">
            <button
              type="button"
              onClick={() => setTop3ColorModalOpen(true)}
              title="ตั้งค่าเปลี่ยนสีพื้นหลัง Top 3"
              className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-[14px] border transition-all font-medium cursor-pointer shadow-2xs hover:-translate-y-0.5 ${
                isLightTop3
                  ? 'text-[#334155] bg-white/85 hover:bg-white border-[#A7D8F5]'
                  : 'text-white/95 hover:text-white bg-white/15 hover:bg-white/25 border-white/25 backdrop-blur-xs'
              }`}
            >
              <Palette className={`w-3.5 h-3.5 ${isLightTop3 ? 'text-sky-600' : 'text-amber-300'}`} />
              <span>เปลี่ยนสีพื้นหลัง</span>
            </button>
            <span className={`text-xs px-3 py-1.5 rounded-[14px] border font-medium ${top3Style.badgeClass}`}>
              {selectedMonth !== 'all'
                ? `คะแนนรวมเดือน${THAI_MONTHS.find((m) => m.value === selectedMonth)?.label}`
                : 'คะแนนรวมสะสม'}
            </span>
          </div>
        </div>

        {summaries.length === 0 ? (
          <div className={`py-8 text-center rounded-[16px] ${isLightTop3 ? 'bg-white/70 text-[#334155]' : 'bg-white/10 text-white/90'}`}>
            <Sparkles className={`w-8 h-8 mx-auto mb-2 ${isLightTop3 ? 'text-amber-500' : 'text-amber-300'}`} />
            <div className="text-sm font-semibold">ยังไม่มีข้อมูลนักเรียนและคะแนนความดีจ้า</div>
            <p className={`text-xs mt-1 ${isLightTop3 ? 'text-slate-600' : 'text-white/75'}`}>
              คุณครูสามารถเริ่มต้นเพิ่มรายชื่อนักเรียนได้ที่เมนู &ldquo;เพิ่มชื่อ&rdquo;
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2 relative z-10">
            {/* Rank 2 (Silver) */}
            {top2 ? (
              (() => {
                const gender2 = getStudentGender(top2.student.student_name);
                const gs2 = getGenderStyles(gender2);
                return (
                  <div
                    className={`order-2 sm:order-1 rounded-[20px] p-4 text-center relative group transition-all hover:-translate-y-0.5 ${
                      isLightTop3
                        ? 'bg-white/90 border-2 border-[#A7D8F5] shadow-sm'
                        : 'bg-white/10 backdrop-blur-sm border border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-11 h-11 rounded-[14px] bg-slate-100 text-slate-800 flex items-center justify-center text-2xl font-bold border border-slate-200 shadow-2xs">
                        🥈
                      </div>
                      <KawaiiIllustration
                        variant={gender2 === 'male' ? 'boy' : 'girl'}
                        alt={gs2.label}
                        className="w-11 h-11 rounded-[14px] border border-[#A7D8F5]"
                      />
                    </div>
                    <div
                      className={`flex items-center justify-center gap-1.5 text-xs font-medium ${
                        isLightTop3 ? 'text-slate-600' : 'text-slate-200'
                      }`}
                    >
                      <span>อันดับ 2</span>
                      <span>·</span>
                      <span className={`px-2 py-0.5 rounded-[10px] text-[10px] font-semibold border ${gs2.badgeClass}`}>
                        {gs2.label}
                      </span>
                    </div>
                    <div
                      className={`text-sm font-semibold mt-1 truncate ${isLightTop3 ? 'text-[#334155]' : 'text-white'}`}
                      title={top2.student.student_name}
                    >
                      {top2.student.student_name}
                    </div>
                    <div className={`text-xs ${isLightTop3 ? 'text-sky-700' : 'text-emerald-200'}`}>
                      เลขที่ {top2.student.student_no}
                    </div>
                    <div
                      className={`mt-3 py-1.5 px-3 rounded-[14px] font-mono text-base font-bold tabular-nums ${
                        isLightTop3
                          ? 'bg-[#E9F9F0] text-emerald-800 border border-[#B8E8CE]'
                          : 'bg-white/15 text-emerald-300'
                      }`}
                    >
                      {top2.net_score} คะแนน
                    </div>
                    <div className={`mt-1.5 text-[11px] ${isLightTop3 ? 'text-slate-500' : 'text-slate-300'}`}>
                      + {top2.merit_score} | - {top2.demerit_score}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div
                className={`order-2 sm:order-1 rounded-[20px] p-4 text-center text-xs ${
                  isLightTop3 ? 'bg-white/60 text-slate-500' : 'bg-white/5 text-white/40'
                }`}
              >
                ยังไม่มีอันดับ 2
              </div>
            )}

            {/* Rank 1 (Gold - Center taller) */}
            {top1 ? (
              (() => {
                const gender1 = getStudentGender(top1.student.student_name);
                const gs1 = getGenderStyles(gender1);
                return (
                  <div
                    className={`order-1 sm:order-2 rounded-[20px] p-5 text-center relative shadow-md transform sm:-translate-y-2 transition-all hover:-translate-y-2.5 ${
                      isLightTop3
                        ? 'bg-gradient-to-b from-[#FFF9E2] to-white border-2 border-amber-300'
                        : 'bg-gradient-to-b from-amber-500/20 to-white/10 backdrop-blur-sm border-2 border-amber-400/50'
                    }`}
                  >
                    <div className=" -mt-8 mb-2 inline-flex items-center gap-1 bg-[#FFE69A] text-amber-950 font-semibold text-[11px] px-3 py-1 rounded-[14px] border border-amber-300 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                      <span>ยอดเยี่ยมอันดับ 1</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-14 h-14 rounded-[16px] bg-[#FFE69A] text-amber-950 flex items-center justify-center text-3xl font-bold border-2 border-amber-300 shadow-xs">
                        🥇
                      </div>
                      <KawaiiIllustration
                        variant={gender1 === 'male' ? 'boy' : 'girl'}
                        alt={gs1.label}
                        className="w-14 h-14 rounded-[16px] border-2 border-amber-300 shadow-xs"
                      />
                    </div>
                    <div
                      className={`flex items-center justify-center gap-1.5 text-xs font-semibold ${
                        isLightTop3 ? 'text-amber-800' : 'text-amber-300'
                      }`}
                    >
                      <span>คะแนนสูงสุด</span>
                      <span>·</span>
                      <span className={`px-2 py-0.5 rounded-[10px] text-[10px] font-semibold border ${gs1.badgeClass}`}>
                        {gs1.label}
                      </span>
                    </div>
                    <div
                      className={`text-base font-semibold mt-1 truncate ${isLightTop3 ? 'text-[#334155]' : 'text-white'}`}
                      title={top1.student.student_name}
                    >
                      {top1.student.student_name}
                    </div>
                    <div className={`text-xs ${isLightTop3 ? 'text-sky-700' : 'text-emerald-200'}`}>
                      เลขที่ {top1.student.student_no} · ชั้น {top1.student.student_class}
                    </div>
                    <div
                      className={`mt-3 py-2 px-3 rounded-[14px] font-mono text-xl font-bold tabular-nums ${
                        isLightTop3
                          ? 'bg-[#FFE69A]/70 border border-amber-300 text-amber-950'
                          : 'bg-amber-400/20 border border-amber-400/30 text-amber-300'
                      }`}
                    >
                      {top1.net_score} คะแนน
                    </div>
                    <div className={`mt-1.5 text-xs ${isLightTop3 ? 'text-slate-600' : 'text-amber-100'}`}>
                      ความดี +{top1.merit_score} ({top1.merit_count} ครั้ง) · หัก -{top1.demerit_score}
                    </div>
                  </div>
                );
              })()
            ) : null}

            {/* Rank 3 (Bronze) */}
            {top3 ? (
              (() => {
                const gender3 = getStudentGender(top3.student.student_name);
                const gs3 = getGenderStyles(gender3);
                return (
                  <div
                    className={`order-3 rounded-[20px] p-4 text-center relative group transition-all hover:-translate-y-0.5 ${
                      isLightTop3
                        ? 'bg-white/90 border-2 border-[#FFD2B5] shadow-sm'
                        : 'bg-white/10 backdrop-blur-sm border border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-11 h-11 rounded-[14px] bg-[#FFD2B5]/70 text-amber-900 flex items-center justify-center text-2xl font-bold border border-[#FFD2B5] shadow-2xs">
                        🥉
                      </div>
                      <KawaiiIllustration
                        variant={gender3 === 'male' ? 'boy' : 'girl'}
                        alt={gs3.label}
                        className="w-11 h-11 rounded-[14px] border border-[#FFD2B5]"
                      />
                    </div>
                    <div
                      className={`flex items-center justify-center gap-1.5 text-xs font-medium ${
                        isLightTop3 ? 'text-amber-900' : 'text-amber-200'
                      }`}
                    >
                      <span>อันดับ 3</span>
                      <span>·</span>
                      <span className={`px-2 py-0.5 rounded-[10px] text-[10px] font-semibold border ${gs3.badgeClass}`}>
                        {gs3.label}
                      </span>
                    </div>
                    <div
                      className={`text-sm font-semibold mt-1 truncate ${isLightTop3 ? 'text-[#334155]' : 'text-white'}`}
                      title={top3.student.student_name}
                    >
                      {top3.student.student_name}
                    </div>
                    <div className={`text-xs ${isLightTop3 ? 'text-sky-700' : 'text-emerald-200'}`}>
                      เลขที่ {top3.student.student_no}
                    </div>
                    <div
                      className={`mt-3 py-1.5 px-3 rounded-[14px] font-mono text-base font-bold tabular-nums ${
                        isLightTop3
                          ? 'bg-[#FFF3E8] text-amber-900 border border-[#FFD2B5]'
                          : 'bg-white/15 text-amber-300'
                      }`}
                    >
                      {top3.net_score} คะแนน
                    </div>
                    <div className={`mt-1.5 text-[11px] ${isLightTop3 ? 'text-slate-500' : 'text-slate-300'}`}>
                      + {top3.merit_score} | - {top3.demerit_score}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div
                className={`order-3 rounded-[20px] p-4 text-center text-xs ${
                  isLightTop3 ? 'bg-white/60 text-slate-500' : 'bg-white/5 text-white/40'
                }`}
              >
                ยังไม่มีอันดับ 3
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-[20px] p-4 border-2 border-[#A7D8F5]/60 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#334155] mr-1">
            <Filter className="w-3.5 h-3.5 text-sky-600" />
            <span>เลือกดูข้อมูล:</span>
          </div>

          {/* Academic Year Filter */}
          <div className="flex items-center gap-1.5">
            <select
              value={selectedYear}
              onChange={(e) => {
                if (e.target.value === '__manage__') {
                  setAcademicYearModalOpen(true);
                } else {
                  setSelectedYear(e.target.value);
                }
              }}
              className="text-xs px-3 py-2 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
            >
              <option value="all">ปีการศึกษาทั้งหมด</option>
              {academicYears.map((yr) => (
                <option key={yr} value={yr}>
                  ปีการศึกษา {yr}
                </option>
              ))}
              <option value="__manage__">⚙️ + จัดการปีการศึกษา...</option>
            </select>
            <button
              type="button"
              onClick={() => setAcademicYearModalOpen(true)}
              title="จัดการตัวกรองปีการศึกษา"
              className="px-2.5 py-2 text-xs text-sky-900 bg-[#E8F6FE] hover:bg-[#A7D8F5]/50 border border-[#A7D8F5] rounded-[14px] transition-colors flex items-center gap-1 font-medium shadow-2xs cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline text-[11px]">จัดการปี</span>
            </button>
          </div>

          {/* Month Filter */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-xs px-3 py-2 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
          >
            <option value="all">ทุกเดือน (สะสม)</option>
            {THAI_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                เดือน{m.label} {m.value === currentMonthStr ? '(เดือนปัจจุบัน)' : ''}
              </option>
            ))}
          </select>

          {/* Gender Filter Segmented Control */}
          <div className="flex items-center gap-1 bg-[#FFFCF4] p-1 rounded-[14px] border border-[#A7D8F5]/60">
            <button
              type="button"
              onClick={() => setSelectedGender('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all cursor-pointer ${
                selectedGender === 'all'
                  ? 'bg-[#FFE69A] text-amber-950 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-[#334155]'
              }`}
            >
              ทั้งหมด ({students.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedGender('male')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all flex items-center gap-1 cursor-pointer ${
                selectedGender === 'male'
                  ? 'bg-[#A7D8F5] text-[#0c4a6e] font-semibold shadow-2xs'
                  : 'text-sky-700 hover:bg-[#E8F6FE]'
              }`}
            >
              <span>ชาย</span>
              <span className="text-[10px] opacity-90">({boyCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedGender('female')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all flex items-center gap-1 cursor-pointer ${
                selectedGender === 'female'
                  ? 'bg-[#FFBFD3] text-rose-950 font-semibold shadow-2xs'
                  : 'text-rose-700 hover:bg-[#FFE8EF]'
              }`}
            >
              <span>หญิง</span>
              <span className="text-[10px] opacity-90">({girlCount})</span>
            </button>
          </div>

          {(selectedYear !== 'all' || selectedMonth !== currentMonthStr || selectedGender !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedYear('all');
                setSelectedMonth(currentMonthStr);
                setSelectedGender('all');
                setSearchQuery('');
              }}
              className="text-xs text-rose-700 hover:text-rose-900 underline px-1 cursor-pointer"
            >
              กลับสู่เดือนปัจจุบัน
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-sky-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อ หรือ เลขที่..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
          />
        </div>
      </div>

      {/* Main Leaderboard */}
      <div id="dashboard-leaderboard-card" className="bg-white rounded-[20px] border-2 border-[#A7D8F5]/60 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#A7D8F5]/40 bg-gradient-to-r from-[#FFFCF4] to-[#E8F6FE]/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
            <h2 className="font-semibold text-[#334155] text-sm sm:text-base">
              ตารางสรุปคะแนนความดีและอันดับ{' '}
              {selectedMonth !== 'all'
                ? `ประจำเดือน${THAI_MONTHS.find((m) => m.value === selectedMonth)?.label || ''}`
                : '(สะสม)'}{' '}
              (ทั้งชั้น ป.5/1)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[#1e4976] font-medium bg-[#A7D8F5]/40 px-2.5 py-1 rounded-[12px] border border-[#A7D8F5]">
                ชาย {boyCount} คน
              </span>
              <span className="inline-flex items-center gap-1 text-[#9d2b53] font-medium bg-[#FFBFD3]/40 px-2.5 py-1 rounded-[12px] border border-[#FFBFD3]">
                หญิง {girlCount} คน
              </span>
            </div>

            {/* Display Limit Controller */}
            <div className="no-print flex items-center gap-1.5 bg-[#FFFCF4] border border-[#A7D8F5]/70 rounded-[14px] p-1">
              <span className="text-[11px] font-medium text-[#334155] pl-1.5 whitespace-nowrap">
                แสดงผล:
              </span>

              <div className="hidden sm:inline-flex items-center gap-0.5 bg-white rounded-[12px] border border-[#A7D8F5]/40 p-0.5">
                {(['5', '10', '20', 'all'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDisplayLimit(opt)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-[10px] transition-all cursor-pointer ${
                      displayLimit === opt
                        ? 'bg-[#65C7F7] text-[#0c4a6e] font-semibold shadow-2xs'
                        : 'text-slate-600 hover:text-[#334155] hover:bg-[#E8F6FE]'
                    }`}
                  >
                    {opt === 'all' ? 'ทั้งหมด' : `${opt} คน`}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setDisplayLimit('custom')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-[10px] transition-all cursor-pointer ${
                    displayLimit === 'custom'
                      ? 'bg-[#65C7F7] text-[#0c4a6e] font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-[#334155] hover:bg-[#E8F6FE]'
                  }`}
                >
                  กำหนดเอง
                </button>
              </div>

              <select
                value={displayLimit}
                onChange={(e) => setDisplayLimit(e.target.value)}
                className="sm:hidden text-xs bg-white border border-[#A7D8F5] rounded-[12px] px-2.5 py-1.5 font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] cursor-pointer"
              >
                <option value="all">ทั้งหมด ({filteredSummaries.length} คน)</option>
                <option value="5">5 คนแรก</option>
                <option value="10">10 คนแรก</option>
                <option value="15">15 คนแรก</option>
                <option value="20">20 คนแรก</option>
                <option value="25">25 คนแรก</option>
                <option value="custom">กำหนดเอง...</option>
              </select>

              {displayLimit === 'custom' && (
                <div className="flex items-center gap-1 bg-white border border-[#65C7F7] rounded-[12px] px-2 py-1">
                  <input
                    type="number"
                    min={1}
                    max={students.length || 100}
                    value={customLimit}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setCustomLimit(isNaN(val) ? 1 : Math.max(1, Math.min(val, 500)));
                    }}
                    className="w-12 text-xs font-semibold text-center text-[#334155] outline-none"
                    placeholder="จำนวน"
                  />
                  <span className="text-[11px] text-slate-500 font-medium">คน</span>
                </div>
              )}
            </div>

            <span className="font-medium text-[#334155] bg-[#FFF9E2] px-3 py-1.5 rounded-[14px] border border-[#FFE69A] whitespace-nowrap">
              แสดง <strong className="text-sky-800">{displayedSummaries.length}</strong> จาก {filteredSummaries.length} คน
            </span>
          </div>
        </div>

        {/* Mobile Student Cards (Friendly card layout on mobile) */}
        <div className="md:hidden no-print p-3 space-y-3 bg-[#FFFCF4]">
          {displayedSummaries.length === 0 ? (
            <div className="py-10 text-center bg-white rounded-[20px] border border-[#A7D8F5]/50 p-4">
              <p className="text-sm font-medium text-[#334155]">ไม่พบรายชื่อนักเรียนที่ค้นหาจ้า</p>
              <p className="text-xs text-slate-500 mt-1">ลองพิมพ์ชื่อเล่น ชื่อจริง หรือเลขที่ดูอีกครั้งนะ</p>
            </div>
          ) : (
            displayedSummaries.map((item) => {
              const status = getStatusText(item.net_score);
              const gender = getStudentGender(item.student.student_name);
              const gs = getGenderStyles(gender);

              return (
                <div
                  key={item.student.id}
                  className="bg-white rounded-[20px] p-4 border-2 border-[#A7D8F5]/50 shadow-xs space-y-3 transition-transform active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-[14px] bg-[#FFFCF4] border border-[#FFE69A] flex items-center justify-center shrink-0">
                        {getRankBadge(item.rank)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-[10px] font-mono font-semibold text-[11px] ${gs.noBadgeClass}`}>
                            เลขที่ {item.student.student_no}
                          </span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-[10px] text-[10px] font-semibold border ${gs.badgeClass}`}>
                            {gs.label}
                          </span>
                        </div>
                        <div className={`font-semibold text-sm mt-1 truncate ${gs.textClass}`}>
                          {item.student.student_name}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-lg font-bold tabular-nums ${item.net_score >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {item.net_score}
                      </div>
                      <div className="text-[10px] text-slate-500">คะแนนสุทธิ</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-[10px] bg-[#E9F9F0] text-emerald-800 font-medium border border-[#B8E8CE]">
                        +{item.merit_score} ({item.merit_count})
                      </span>
                      <span className="px-2 py-0.5 rounded-[10px] bg-[#FFE8EF] text-rose-800 font-medium border border-[#FFBFD3]">
                        {item.demerit_score > 0 ? `-${item.demerit_score}` : '0'} ({item.demerit_count})
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-[12px] text-[11px] font-medium border ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectStudent) onSelectStudent(item.student.id);
                      setActiveTab('reports');
                    }}
                    className="w-full min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 text-[#0c4a6e] text-xs font-medium rounded-[14px] border border-[#A7D8F5] transition-colors cursor-pointer"
                  >
                    <span>ดูสมุดรายงานความดี</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop & Print/Word Table */}
        <div className="hidden md:block print:block overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-xs sm:text-sm">
            <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/50 font-semibold">
              <tr>
                <th className="py-3 px-4 text-center w-20 whitespace-nowrap">อันดับ</th>
                <th className="py-3 px-3 text-center w-16 whitespace-nowrap">เลขที่</th>
                <th className="py-3 px-4 min-w-[200px] whitespace-nowrap">ชื่อ - นามสกุล</th>
                <th className="py-3 px-3 text-center w-16 whitespace-nowrap">ชั้น</th>
                <th className="py-3 px-3 text-right text-emerald-700 whitespace-nowrap">ความดี (+)</th>
                <th className="py-3 px-3 text-right text-rose-700 whitespace-nowrap">หักคะแนน (-)</th>
                <th className="py-3 px-4 text-right font-semibold text-[#334155] whitespace-nowrap">คะแนนสุทธิ</th>
                <th className="py-3 px-4 text-center min-w-[120px] whitespace-nowrap">ระดับพฤติกรรม</th>
                <th className="py-3 px-3 text-center w-20 whitespace-nowrap no-print">ดูประวัติ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A7D8F5]/25">
              {displayedSummaries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่ค้นหาจ้า
                  </td>
                </tr>
              ) : (
                displayedSummaries.map((item) => {
                  const status = getStatusText(item.net_score);
                  const gender = getStudentGender(item.student.student_name);
                  const gs = getGenderStyles(gender);

                  return (
                    <tr key={item.student.id} className={`${gs.rowClass} transition-colors group`}>
                      <td className="py-3 px-4 text-center font-semibold whitespace-nowrap">
                        {getRankBadge(item.rank)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-[10px] font-mono font-semibold text-xs ${gs.noBadgeClass}`}
                        >
                          {item.student.student_no}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-[10px] text-[11px] font-semibold border shrink-0 ${gs.badgeClass}`}
                          >
                            {gs.label}
                          </span>
                          <span className={`font-medium group-hover:underline ${gs.textClass}`}>
                            {item.student.student_name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center text-slate-600 whitespace-nowrap">
                        {item.student.student_class}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                        +{item.merit_score}
                        <span className="text-[10px] text-slate-400 ml-1">({item.merit_count})</span>
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums font-semibold text-rose-700 whitespace-nowrap">
                        {item.demerit_score > 0 ? `-${item.demerit_score}` : '0'}
                        <span className="text-[10px] text-slate-400 ml-1">({item.demerit_count})</span>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-bold text-base whitespace-nowrap">
                        <span className={item.net_score >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {item.net_score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-[12px] text-xs font-medium border whitespace-nowrap ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center no-print whitespace-nowrap">
                        <button
                          onClick={() => {
                            if (onSelectStudent) {
                              onSelectStudent(item.student.id);
                            }
                            setActiveTab('reports');
                          }}
                          className="p-1.5 text-sky-700 hover:text-sky-900 hover:bg-[#E8F6FE] rounded-[12px] transition-colors cursor-pointer"
                          title="ดูรายงานบุคคล"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer when limit is active */}
        {displayedSummaries.length < filteredSummaries.length && (
          <div className="no-print p-3.5 bg-[#FFFCF4] border-t border-[#A7D8F5]/40 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-600 px-5">
            <span className="text-center sm:text-left">
              กำลังแสดง <strong className="text-sky-800 font-semibold">{displayedSummaries.length}</strong> อันดับแรก (ซ่อนอีก{' '}
              {filteredSummaries.length - displayedSummaries.length} คน)
            </span>
            <div className="flex items-center gap-2">
              {effectiveLimit < filteredSummaries.length && (
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(filteredSummaries.length, effectiveLimit + 10);
                    setDisplayLimit('custom');
                    setCustomLimit(next);
                  }}
                  className="px-3 py-1.5 font-medium text-[#334155] bg-white hover:bg-[#E8F6FE] rounded-[14px] border border-[#A7D8F5] transition-colors shadow-2xs cursor-pointer"
                >
                  + เพิ่มอีก 10 คน
                </button>
              )}
              <button
                type="button"
                onClick={() => setDisplayLimit('all')}
                className="px-3.5 py-1.5 font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] rounded-[14px] border border-[#38BDF8] transition-colors shadow-2xs cursor-pointer"
              >
                แสดงทั้งหมด ({filteredSummaries.length} คน)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recent 50 Records Section */}
      <div className="bg-white rounded-[20px] border-2 border-[#A7D8F5]/60 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#A7D8F5]/40 bg-gradient-to-r from-[#FFFCF4] to-[#FFF9E2]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#334155] text-sm sm:text-base">
              ประวัติการบันทึกล่าสุด 50 รายการ
            </h2>
            <p className="text-xs text-slate-500">
              บันทึกคะแนนความดีและพฤติกรรมอัปเดตให้ทันทีเมื่อคุณครูบันทึก
            </p>
          </div>

          {/* Segmented Tab */}
          <div className="flex items-center gap-1 bg-[#FFFCF4] p-1 rounded-[14px] border border-[#A7D8F5]/60 self-start sm:self-center">
            <button
              onClick={() => setActiveRecentTab('merit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all cursor-pointer ${
                activeRecentTab === 'merit'
                  ? 'bg-[#FFE69A] text-amber-950 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-[#334155]'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
              <span>ความดีล่าสุด ({recentMerits.length})</span>
            </button>
            <button
              onClick={() => setActiveRecentTab('demerit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all cursor-pointer ${
                activeRecentTab === 'demerit'
                  ? 'bg-[#FFBFD3] text-rose-950 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-[#334155]'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>หักคะแนนล่าสุด ({recentDemerits.length})</span>
            </button>
          </div>
        </div>

        {/* Mobile Recent Records Cards */}
        <div className="md:hidden p-3 space-y-2.5 max-h-96 overflow-y-auto bg-[#FFFCF4]">
          {(activeRecentTab === 'merit' ? recentMerits : recentDemerits).length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 bg-white rounded-[16px] border border-[#A7D8F5]/40">
              {activeRecentTab === 'merit' ? 'ยังไม่มีรายการบันทึกความดีจ้า' : 'ยังไม่มีรายการหักคะแนนจ้า'}
            </div>
          ) : (
            (activeRecentTab === 'merit' ? recentMerits : recentDemerits).map((rec) => {
              const gs = getGenderStyles(getStudentGender(rec.student_name));
              const isMerit = activeRecentTab === 'merit';
              return (
                <div
                  key={rec.id}
                  className={`bg-white rounded-[16px] p-3.5 border ${
                    isMerit ? 'border-[#FFE69A]' : 'border-[#FFBFD3]'
                  } shadow-2xs space-y-1.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`px-2 py-0.5 rounded-[10px] font-mono text-[11px] font-semibold ${gs.noBadgeClass}`}>
                        {rec.student_no}
                      </span>
                      <span className={`text-xs font-semibold truncate ${gs.textClass}`}>{rec.student_name}</span>
                    </div>
                    <span className={`text-sm font-bold shrink-0 ${isMerit ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {isMerit ? `+${rec.score}` : `-${rec.score}`}
                    </span>
                  </div>
                  <div className="text-xs text-[#334155] flex items-start gap-1.5">
                    {isMerit ? (
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <span>{rec.behavior}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>
                      {rec.record_date} · {rec.record_time} น.
                    </span>
                    <span>ครูผู้บันทึก: {rec.recorded_by}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Recent Records Table */}
        <div className="hidden md:block overflow-x-auto max-h-96 overflow-y-auto">
          {activeRecentTab === 'merit' ? (
            <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
              <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/40 sticky top-0 font-semibold">
                <tr>
                  <th className="py-2.5 px-4 w-36 min-w-[130px] whitespace-nowrap">วันที่ / เวลา</th>
                  <th className="py-2.5 px-3 w-16 text-center whitespace-nowrap">เลขที่</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">ชื่อ - นามสกุล</th>
                  <th className="py-2.5 px-4 min-w-[180px]">พฤติกรรมความดี</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">คะแนน</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">ผู้บันทึก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A7D8F5]/20">
                {recentMerits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      ยังไม่มีรายการบันทึกความดี
                    </td>
                  </tr>
                ) : (
                  recentMerits.map((rec) => {
                    const gs = getGenderStyles(getStudentGender(rec.student_name));
                    return (
                      <tr key={rec.id} className="hover:bg-[#FFF9E2]/40 transition-colors">
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap text-xs min-w-[130px]">
                          <div className="flex items-center gap-1 font-mono">
                            <Calendar className="w-3 h-3 text-sky-500 shrink-0" />
                            <span className="whitespace-nowrap">{rec.record_date}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 whitespace-nowrap">{rec.record_time} น.</div>
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-[10px] font-mono font-semibold text-xs ${gs.noBadgeClass}`}
                          >
                            {rec.student_no}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded-[10px] text-[10px] font-semibold border shrink-0 ${gs.badgeClass}`}
                            >
                              {gs.label}
                            </span>
                            <span className={`font-medium ${gs.textClass}`}>{rec.student_name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-[#334155] font-medium break-words leading-snug">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                            <span>{rec.behavior}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                          +{rec.score}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500 whitespace-nowrap">{rec.recorded_by}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
              <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/40 sticky top-0 font-semibold">
                <tr>
                  <th className="py-2.5 px-4 w-36 min-w-[130px] whitespace-nowrap">วันที่ / เวลา</th>
                  <th className="py-2.5 px-3 w-16 text-center whitespace-nowrap">เลขที่</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">ชื่อ - นามสกุล</th>
                  <th className="py-2.5 px-4 min-w-[180px]">พฤติกรรมที่หักคะแนน</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">คะแนน</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">ผู้บันทึก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A7D8F5]/20">
                {recentDemerits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      ยังไม่มีรายการหักคะแนน
                    </td>
                  </tr>
                ) : (
                  recentDemerits.map((rec) => {
                    const gs = getGenderStyles(getStudentGender(rec.student_name));
                    return (
                      <tr key={rec.id} className="hover:bg-[#FFE8EF]/40 transition-colors">
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap text-xs min-w-[130px]">
                          <div className="flex items-center gap-1 font-mono">
                            <Calendar className="w-3 h-3 text-rose-400 shrink-0" />
                            <span className="whitespace-nowrap">{rec.record_date}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 whitespace-nowrap">{rec.record_time} น.</div>
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-[10px] font-mono font-semibold text-xs ${gs.noBadgeClass}`}
                          >
                            {rec.student_no}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded-[10px] text-[10px] font-semibold border shrink-0 ${gs.badgeClass}`}
                            >
                              {gs.label}
                            </span>
                            <span className={`font-medium ${gs.textClass}`}>{rec.student_name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-[#334155] font-medium break-words leading-snug">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>{rec.behavior}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-rose-700 tabular-nums whitespace-nowrap">
                          -{rec.score}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500 whitespace-nowrap">{rec.recorded_by}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
