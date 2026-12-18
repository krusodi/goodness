import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { THAI_MONTHS, BehaviorRecord } from '../types';
import { getStudentGender, getGenderStyles } from '../utils/gender';
import {
  FileText,
  User,
  Calendar,
  CalendarDays,
  Trophy,
  Printer,
  PlusCircle,
  MinusCircle,
  Star,
  AlertTriangle,
  Clock,
  TrendingUp,
  Download,
  Filter,
  PenTool,
  Edit2
} from 'lucide-react';
import { SignatureSettingsModal } from './SignatureSettingsModal';
import { exportElementToWord } from '../utils/exportWord';
import { KawaiiIllustration } from './KawaiiMascot';

interface ReportsViewProps {
  initialStudentId?: string | null;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ initialStudentId }) => {
  const {
    students,
    records,
    settings,
    currentUser,
    addMeritBatch,
    addDemeritBatch,
    getSummaries,
    showToast,
    academicYears,
    setAcademicYearModalOpen
  } = useApp();

  // Active Report Sub-tab:
  // 1: individual (1. ราย(บุคคล))
  // 2: daily (2. ราย(วัน))
  // 3: monthly (3. ราย(เดือน))
  // 4: monthly_summary (4. สรุปจัด(อันดับ))
  // 5: cumulative_range (5.คะแนนรวม ตั้งแต่เดือน จนถึง เดือน)
  const [reportType, setReportType] = useState<'individual' | 'daily' | 'monthly' | 'monthly_summary' | 'cumulative_range'>('individual');

  // Signature Settings Modal State
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);

  // Individual Report State
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialStudentId || (students.length > 0 ? students[0].id : '')
  );

  // Quick Inline Merit / Demerit Modal State for Individual Report
  const [quickActionModal, setQuickActionModal] = useState<'merit' | 'demerit' | null>(null);
  const [quickBehavior, setQuickBehavior] = useState('');
  const [quickScore, setQuickScore] = useState(5);

  // Daily Report State
  const [dailyDate, setDailyDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dailyStudentFilter, setDailyStudentFilter] = useState<string>('all');

  // Monthly Report State
  const [monthlyYear, setMonthlyYear] = useState<string>(settings.academic_year || '2569');
  const [monthlyMonth, setMonthlyMonth] = useState<string>('10');
  const [monthlyStudentFilter, setMonthlyStudentFilter] = useState<string>('all');

  // Monthly Summary Leaderboard State
  const [summaryYear, setSummaryYear] = useState<string>(settings.academic_year || '2569');
  const [summaryMonth, setSummaryMonth] = useState<string>('10');

  // Cumulative Range Summary State (5.คะแนนรวม: ตั้งแต่เดือน - จนถึงเดือน)
  const defaultRangeYear = settings.academic_year || (new Date().getFullYear() + 543).toString();
  const defaultEndMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const [rangeStartMonth, setRangeStartMonth] = useState<string>('01');
  const [rangeStartYear, setRangeStartYear] = useState<string>(defaultRangeYear);
  const [rangeEndMonth, setRangeEndMonth] = useState<string>(defaultEndMonth);
  const [rangeEndYear, setRangeEndYear] = useState<string>(defaultRangeYear);
  const [rangeSortBy, setRangeSortBy] = useState<'rank' | 'student_no'>('rank');

  // Current selected student
  const currentStudent = students.find((s) => s.id === selectedStudentId);
  const csStyles = currentStudent ? getGenderStyles(getStudentGender(currentStudent.student_name)) : null;

  // Individual records
  const studentRecords = records.filter(
    (r) => r.student_id === selectedStudentId || (currentStudent && r.student_no === currentStudent.student_no)
  );
  const studentMerits = studentRecords.filter((r) => r.category === 'merit');
  const studentDemerits = studentRecords.filter((r) => r.category === 'demerit');
  const studentMeritScore = studentMerits.reduce((acc, r) => acc + r.score, 0);
  const studentDemeritScore = studentDemerits.reduce((acc, r) => acc + r.score, 0);
  const studentNetScore = studentMeritScore - studentDemeritScore;

  // Daily records
  const dailyRecords = records.filter((r) => {
    if (r.record_date !== dailyDate) return false;
    if (dailyStudentFilter !== 'all' && r.student_id !== dailyStudentFilter) return false;
    return true;
  });

  // Monthly records
  const monthlyRecords = records.filter((r) => {
    const parts = r.record_date.split('-');
    if (parts.length < 2) return false;
    const recYear = parts[0];
    const recBuddhistYear = (parseInt(recYear, 10) + 543).toString();
    const recMonth = parts[1];

    if (recBuddhistYear !== monthlyYear && recYear !== monthlyYear) return false;
    if (recMonth !== monthlyMonth) return false;
    if (monthlyStudentFilter !== 'all' && r.student_id !== monthlyStudentFilter) return false;
    return true;
  });

  // Monthly Summaries (Leaderboard)
  const monthlySummaries = getSummaries(summaryMonth, summaryYear);

  // Cumulative Month-Range Summaries (5.คะแนนรวม)
  const toCeYear = (yrStr: string) => {
    const num = parseInt(yrStr, 10);
    if (isNaN(num)) return new Date().getFullYear();
    return num > 2400 ? num - 543 : num;
  };
  const startYmKey = toCeYear(rangeStartYear) * 100 + (parseInt(rangeStartMonth, 10) || 1);
  const endYmKey = toCeYear(rangeEndYear) * 100 + (parseInt(rangeEndMonth, 10) || 12);
  const isRangeReversed = startYmKey > endYmKey;
  const minYmKey = Math.min(startYmKey, endYmKey);
  const maxYmKey = Math.max(startYmKey, endYmKey);

  const rangeFilteredRecords = records.filter((rec) => {
    const parts = (rec.record_date || '').split('-');
    if (parts.length < 2) return false;
    const recYearNum = parseInt(parts[0], 10);
    const recMonthNum = parseInt(parts[1], 10);
    if (isNaN(recYearNum) || isNaN(recMonthNum)) return false;
    const recCeYear = recYearNum > 2400 ? recYearNum - 543 : recYearNum;
    const recYmKey = recCeYear * 100 + recMonthNum;
    return recYmKey >= minYmKey && recYmKey <= maxYmKey;
  });

  const rangeRankedSummaries = students
    .map((student) => {
      const studentRecs = rangeFilteredRecords.filter(
        (rec) => rec.student_id === student.id || rec.student_no === student.student_no
      );
      const meritRecs = studentRecs.filter((r) => r.category === 'merit');
      const demeritRecs = studentRecs.filter((r) => r.category === 'demerit');
      const merit_score = meritRecs.reduce((sum, r) => sum + r.score, 0);
      const demerit_score = demeritRecs.reduce((sum, r) => sum + r.score, 0);
      const net_score = merit_score - demerit_score;

      return {
        student,
        merit_score,
        demerit_score,
        net_score,
        merit_count: meritRecs.length,
        demerit_count: demeritRecs.length,
        total_records: studentRecs.length,
        rank: 1
      };
    })
    .sort((a, b) => {
      if (b.net_score !== a.net_score) return b.net_score - a.net_score;
      if (b.merit_score !== a.merit_score) return b.merit_score - a.merit_score;
      return a.student.student_no - b.student.student_no;
    })
    .map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));

  const rangeSummaries =
    rangeSortBy === 'student_no'
      ? [...rangeRankedSummaries].sort((a, b) => a.student.student_no - b.student.student_no)
      : rangeRankedSummaries;

  const rangeTotalMerit = rangeRankedSummaries.reduce((acc, s) => acc + s.merit_score, 0);
  const rangeTotalDemerit = rangeRankedSummaries.reduce((acc, s) => acc + s.demerit_score, 0);
  const rangeTotalNet = rangeRankedSummaries.reduce((acc, s) => acc + s.net_score, 0);
  const rangeStartLabel = `${THAI_MONTHS.find((m) => m.value === rangeStartMonth)?.label || rangeStartMonth} ${rangeStartYear}`;
  const rangeEndLabel = `${THAI_MONTHS.find((m) => m.value === rangeEndMonth)?.label || rangeEndMonth} ${rangeEndYear}`;

  // Daily score totals
  const dailyMeritScore = dailyRecords.filter((r) => r.category === 'merit').reduce((acc, r) => acc + r.score, 0);
  const dailyDemeritScore = dailyRecords.filter((r) => r.category === 'demerit').reduce((acc, r) => acc + r.score, 0);
  const dailyNetScore = dailyMeritScore - dailyDemeritScore;

  // Monthly score totals
  const monthlyMeritScore = monthlyRecords.filter((r) => r.category === 'merit').reduce((acc, r) => acc + r.score, 0);
  const monthlyDemeritScore = monthlyRecords.filter((r) => r.category === 'demerit').reduce((acc, r) => acc + r.score, 0);
  const monthlyNetScore = monthlyMeritScore - monthlyDemeritScore;

  // Monthly Summaries totals
  const summaryTotalMerit = monthlySummaries.reduce((acc, s) => acc + s.merit_score, 0);
  const summaryTotalDemerit = monthlySummaries.reduce((acc, s) => acc + s.demerit_score, 0);
  const summaryTotalNet = monthlySummaries.reduce((acc, s) => acc + s.net_score, 0);

  const getThaiFormattedDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const day = parseInt(parts[2], 10);
    const month = THAI_MONTHS.find((m) => m.value === parts[1])?.label || parts[1];
    const year = parseInt(parts[0], 10) + 543;
    return `วันที่ ${day} ${month} พ.ศ. ${year}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = () => {
    let filename = 'รายงานผลคะแนนความดี';
    if (reportType === 'individual') {
      filename = `รายงานพฤติกรรมรายบุคคล_${currentStudent?.student_name || 'นักเรียน'}`;
    } else if (reportType === 'daily') {
      filename = `รายงานพฤติกรรมประจำวัน_${dailyDate}`;
    } else if (reportType === 'monthly') {
      filename = `รายงานพฤติกรรมประจำเดือน_${monthlyMonth}_${monthlyYear}`;
    } else if (reportType === 'monthly_summary') {
      filename = `รายงานสรุปอันดับคะแนนประจำเดือน_${summaryMonth}_${summaryYear}`;
    } else if (reportType === 'cumulative_range') {
      filename = `รายงานคะแนนรวม_${rangeStartMonth}_${rangeStartYear}_ถึง_${rangeEndMonth}_${rangeEndYear}`;
    }
    exportElementToWord('reports-printable-area', filename, {
      title: filename,
      isLandscape:
        reportType === 'monthly_summary' ||
        reportType === 'monthly' ||
        reportType === 'cumulative_range'
    });
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent || !quickBehavior.trim()) return;

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);

    if (quickActionModal === 'merit') {
      addMeritBatch([currentStudent.id], quickBehavior, quickScore, dateStr, timeStr);
    } else {
      addDemeritBatch([currentStudent.id], quickBehavior, quickScore, dateStr, timeStr);
    }

    setQuickActionModal(null);
    setQuickBehavior('');
    setQuickScore(5);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-white via-[#F6F3FF] to-[#EBF8FF] rounded-[20px] p-5 sm:p-6 shadow-[0_6px_22px_rgba(216,201,255,0.22)] border border-[#D8C9FF] flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <KawaiiIllustration
            variant="kit"
            alt="อุปกรณ์การเรียนและสมุดรายงานความดี"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-[18px] border-2 border-[#D8C9FF] shadow-sm shrink-0 bg-white"
          />
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 mb-1">
              <FileText className="w-4 h-4 text-sky-500" />
              <span>ระบบออกรายงานและสถิติ</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#334155] tracking-tight">
              รายงานผลคะแนนความดีและความประพฤติ 📊
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              ดูและพิมพ์รายงานรายบุคคล, รายวัน, รายเดือน และสรุปตารางอันดับประจำเดือนได้เลยนะ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
          <button
            onClick={() => setSignatureModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-medium text-[#334155] bg-[#EDE8FF] hover:bg-[#D8C9FF]/70 border border-[#D8C9FF] rounded-[14px] shadow-2xs transition-all hover:-translate-y-0.5"
            title="กำหนดและแก้ไขชื่อผู้ลงนามท้ายกระดาษรายงาน"
          >
            <PenTool className="w-4 h-4 text-indigo-600" />
            <span>กำหนดชื่อผู้ลงนาม</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-medium text-[#334155] bg-[#FFFCF4] hover:bg-[#FFE69A]/60 rounded-[14px] border border-[#FFE69A] transition-all cursor-pointer shadow-2xs hover:-translate-y-0.5"
            title="พิมพ์หน้านี้ / บันทึกเป็น PDF"
          >
            <Printer className="w-4 h-4 text-amber-600" />
            <span>พิมพ์</span>
          </button>

          <button
            onClick={handleExportWord}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-semibold text-[#0c4a6e] bg-[#E8F6FE] hover:bg-[#A7D8F5]/70 border border-[#A7D8F5] rounded-[14px] transition-all cursor-pointer shadow-2xs hover:-translate-y-0.5"
            title="ส่งออกเอกสารและเปิดด้วย Microsoft Word (.doc)"
          >
            <FileText className="w-4 h-4 text-sky-600" />
            <span>Word</span>
          </button>
        </div>
      </div>

      {/* Report Sub-Tabs (No-Print) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#A7D8F5]/60 pb-3 no-print">
        <button
          onClick={() => setReportType('individual')}
          className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            reportType === 'individual'
              ? 'bg-[#65C7F7] text-[#0c4a6e] border border-sky-400 shadow-xs font-semibold'
              : 'bg-white text-[#334155] hover:bg-[#E8F6FE] border border-[#A7D8F5]/80'
          }`}
        >
          <User className="w-4 h-4" />
          <span>1. ราย(บุคคล)</span>
        </button>

        <button
          onClick={() => setReportType('daily')}
          className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            reportType === 'daily'
              ? 'bg-[#65C7F7] text-[#0c4a6e] border border-sky-400 shadow-xs font-semibold'
              : 'bg-white text-[#334155] hover:bg-[#E8F6FE] border border-[#A7D8F5]/80'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>2. ราย(วัน)</span>
        </button>

        <button
          onClick={() => setReportType('monthly')}
          className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            reportType === 'monthly'
              ? 'bg-[#65C7F7] text-[#0c4a6e] border border-sky-400 shadow-xs font-semibold'
              : 'bg-white text-[#334155] hover:bg-[#E8F6FE] border border-[#A7D8F5]/80'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>3. ราย(เดือน)</span>
        </button>

        <button
          onClick={() => setReportType('monthly_summary')}
          className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            reportType === 'monthly_summary'
              ? 'bg-[#65C7F7] text-[#0c4a6e] border border-sky-400 shadow-xs font-semibold'
              : 'bg-white text-[#334155] hover:bg-[#E8F6FE] border border-[#A7D8F5]/80'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>4. สรุปจัด(อันดับ)</span>
        </button>

        <button
          onClick={() => setReportType('cumulative_range')}
          className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-[14px] text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
            reportType === 'cumulative_range'
              ? 'bg-[#65C7F7] text-[#0c4a6e] border border-sky-400 shadow-xs font-semibold'
              : 'bg-white text-[#334155] hover:bg-[#E8F6FE] border border-[#A7D8F5]/80'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>5.คะแนนรวม</span>
        </button>
      </div>

      {/* Printable Report Wrapper Container */}
      <div id="reports-printable-area" className="space-y-6">
        {/* Formal Header Printed on Page (A4 Paper Standard) */}
      <div className="hidden print:block text-center border-b-2 border-slate-900 pb-3 mb-5">
        <div className="text-xl font-bold tracking-tight text-slate-900">{settings.school_name}</div>
        <div className="text-xs text-slate-600 font-medium">สำนักงานเขตพื้นที่การศึกษาประถมศึกษา · {settings.system_name}</div>
        <div className="text-base font-bold mt-1 text-slate-900">
          {reportType === 'individual' && `แบบรายงานผลคะแนนความดีและความประพฤติรายบุคคล (ชั้น ${currentStudent?.student_class || 'ป.5/1'})`}
          {reportType === 'daily' && `รายงานบันทึกพฤติกรรมความดีและความประพฤติ ประจำ${getThaiFormattedDate(dailyDate)} (${dailyDate})`}
          {reportType === 'monthly' && `รายงานบันทึกพฤติกรรมความดี ประจำเดือน ${THAI_MONTHS.find(m => m.value === monthlyMonth)?.label} ปี พ.ศ. ${monthlyYear}`}
          {reportType === 'monthly_summary' && `รายงานสรุปผลคะแนนและอันดับความดี ประจำเดือน ${THAI_MONTHS.find(m => m.value === summaryMonth)?.label} ปี พ.ศ. ${summaryYear}`}
          {reportType === 'cumulative_range' && `รายงานสรุปคะแนนรวมสะสม ตั้งแต่เดือน ${rangeStartLabel} จนถึงเดือน ${rangeEndLabel}`}
        </div>
        <div className="text-[11px] text-slate-500 mt-0.5">
          ปีการศึกษา {settings.academic_year} · ออกรายงานเมื่อวันที่ {new Date().toLocaleDateString('th-TH')} เวลา {new Date().toTimeString().slice(0, 5)} น.
        </div>
      </div>

      {/* ----------------- SUB-TAB 1: INDIVIDUAL REPORT ----------------- */}
      {reportType === 'individual' && (
        <div className="space-y-6">
          {/* Student Selector Toolbar */}
          <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3">
              <label className="text-xs sm:text-sm font-semibold text-[#334155] whitespace-nowrap">
                เลือกนักเรียน:
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="text-xs sm:text-sm px-3 py-2 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] font-medium focus:outline-none focus:ring-2 focus:ring-[#65C7F7] max-w-xs"
              >
                {students.length === 0 ? (
                  <option value="">-- ยังไม่มีรายชื่อนักเรียน --</option>
                ) : (
                  students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {getGenderStyles(getStudentGender(st.student_name)).icon} เลขที่ {st.student_no} - {st.student_name} ({st.student_class})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Inline Quick Action Buttons for Logged-In Teachers */}
            {currentUser && currentStudent && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setQuickActionModal('merit');
                    setQuickBehavior('ช่วยเหลือเพื่อน');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#1e5c3a] bg-[#E9F9F0] hover:bg-[#B8E8CE]/60 border border-[#B8E8CE] rounded-[14px] transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>➕ เพิ่มความดีได้เลย</span>
                </button>

                <button
                  onClick={() => {
                    setQuickActionModal('demerit');
                    setQuickBehavior('คุยในห้องเรียน');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#881337] bg-[#FFE8EF] hover:bg-[#FFBFD3]/60 border border-[#FFBFD3] rounded-[14px] transition-colors"
                >
                  <MinusCircle className="w-3.5 h-3.5 text-rose-500" />
                  <span>➖ หักคะแนนได้เลย</span>
                </button>
              </div>
            )}
          </div>

          {currentStudent && csStyles ? (
            <div className="space-y-6">
              {/* Individual Profile & Score Summary Cards */}
              <div className={`bg-white rounded-[20px] p-5 border shadow-[0_6px_22px_rgba(167,216,245,0.16)] ${csStyles.borderClass} print:rounded-none print:shadow-none`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#A7D8F5]/40">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-[14px] flex items-center justify-center font-bold text-lg border ${csStyles.avatarClass}`}>
                      {currentStudent.student_no}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-[8px] text-xs font-semibold border ${csStyles.badgeClass}`}>
                          {csStyles.label}
                        </span>
                        <h2 className={`text-xl font-semibold ${csStyles.textClass}`}>
                          {currentStudent.student_name}
                        </h2>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        เลขที่ {currentStudent.student_no} · ชั้นเรียน {currentStudent.student_class} · {settings.school_name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <div className="text-[11px] text-slate-500 font-medium">ผลคะแนนรวมสุทธิ</div>
                      <div className="text-3xl font-extrabold tabular-nums">
                        <span className={studentNetScore >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {studentNetScore}
                        </span>
                        <span className="text-xs font-normal text-slate-500 ml-1">คะแนน</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                  <div className="p-3.5 bg-[#FFF9E2] border border-[#FFE69A] rounded-[16px] text-center">
                    <div className="text-xs font-semibold text-amber-900 whitespace-nowrap">✅ คะแนนความดี (+)</div>
                    <div className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                      +{studentMeritScore}
                    </div>
                    <div className="text-[11px] text-slate-600 whitespace-nowrap">จาก {studentMerits.length} รายการ</div>
                  </div>

                  <div className="p-3.5 bg-[#FFE8EF] border border-[#FFBFD3] rounded-[16px] text-center">
                    <div className="text-xs font-semibold text-[#881337] whitespace-nowrap">❌ คะแนนที่ถูกหัก (-)</div>
                    <div className="text-xl font-bold text-rose-700 mt-1 tabular-nums">
                      -{studentDemeritScore}
                    </div>
                    <div className="text-[11px] text-slate-600 whitespace-nowrap">จาก {studentDemerits.length} รายการ</div>
                  </div>

                  <div className="p-3.5 bg-[#E9F9F0] border border-[#B8E8CE] rounded-[16px] text-center">
                    <div className="text-xs font-semibold text-[#1e5c3a] whitespace-nowrap">📈 คะแนนสุทธิ</div>
                    <div className="text-xl font-bold text-[#1e5c3a] mt-1 tabular-nums">
                      {studentNetScore}
                    </div>
                    <div className="text-[11px] text-slate-600 whitespace-nowrap">
                      {studentNetScore >= 20 ? 'ระดับดีเยี่ยม' : studentNetScore >= 10 ? 'ระดับดีมาก' : 'ระดับปกติ'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Two Detailed Tables: All Merits & All Demerits */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Merit Records Table */}
                <div className="bg-white rounded-[20px] border border-[#FFE69A] shadow-[0_6px_22px_rgba(255,230,154,0.16)] overflow-hidden print:rounded-none print:shadow-none print:border-slate-300">
                  <div className="px-4 py-3 bg-[#FFF9E2] border-b border-[#FFE69A] flex items-center justify-between">
                    <h3 className="font-semibold text-xs sm:text-sm text-[#334155] flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                      <span>รายการความดีทั้งหมด ({studentMerits.length})</span>
                    </h3>
                    <span className="text-xs font-bold text-emerald-700">+{studentMeritScore} คะแนน</span>
                  </div>

                  <div className="overflow-x-auto max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#FFE69A]/70 sticky top-0 font-semibold">
                        <tr>
                          <th className="py-2 px-3 w-32 min-w-[125px] whitespace-nowrap">วันที่ / เวลา</th>
                          <th className="py-2 px-3">พฤติกรรมความดี</th>
                          <th className="py-2 px-2 text-right">คะแนน</th>
                          <th className="py-2 px-3">ผู้บันทึก</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {studentMerits.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-400">
                              ยังไม่มีรายการความดี
                            </td>
                          </tr>
                        ) : (
                          studentMerits.map((m) => (
                            <tr key={m.id} className="hover:bg-slate-50">
                              <td className="py-2 px-3 text-slate-500 whitespace-nowrap min-w-[125px]">
                                <div className="font-mono whitespace-nowrap text-xs">{m.record_date}</div>
                                <div className="text-[10px] text-slate-400 whitespace-nowrap">{m.record_time} น.</div>
                              </td>
                              <td className="py-2 px-3 font-medium text-slate-800">
                                {m.behavior}
                              </td>
                              <td className="py-2 px-2 text-right font-bold text-emerald-600 tabular-nums">
                                +{m.score}
                              </td>
                              <td className="py-2 px-3 text-slate-500 text-[11px]">
                                {m.recorded_by}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Demerit Records Table */}
                <div className="bg-white rounded-[20px] border border-[#FFBFD3] shadow-[0_6px_22px_rgba(255,191,211,0.16)] overflow-hidden print:rounded-none print:shadow-none print:border-slate-300">
                  <div className="px-4 py-3 bg-[#FFE8EF] border-b border-[#FFBFD3] flex items-center justify-between">
                    <h3 className="font-semibold text-xs sm:text-sm text-[#881337] flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-500" />
                      <span>รายการหักคะแนนทั้งหมด ({studentDemerits.length})</span>
                    </h3>
                    <span className="text-xs font-bold text-rose-700">-{studentDemeritScore} คะแนน</span>
                  </div>

                  <div className="overflow-x-auto max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#FFBFD3]/70 sticky top-0 font-semibold">
                        <tr>
                          <th className="py-2 px-3 w-32 min-w-[125px] whitespace-nowrap">วันที่ / เวลา</th>
                          <th className="py-2 px-3">พฤติกรรมที่หักคะแนน</th>
                          <th className="py-2 px-2 text-right">คะแนน</th>
                          <th className="py-2 px-3">ผู้บันทึก</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {studentDemerits.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-400">
                              ไม่มีรายการถูกหักคะแนน
                            </td>
                          </tr>
                        ) : (
                          studentDemerits.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-50">
                              <td className="py-2 px-3 text-slate-500 whitespace-nowrap min-w-[125px]">
                                <div className="font-mono whitespace-nowrap text-xs">{d.record_date}</div>
                                <div className="text-[10px] text-slate-400 whitespace-nowrap">{d.record_time} น.</div>
                              </td>
                              <td className="py-2 px-3 font-medium text-slate-800">
                                {d.behavior}
                              </td>
                              <td className="py-2 px-2 text-right font-bold text-rose-600 tabular-nums">
                                -{d.score}
                              </td>
                              <td className="py-2 px-3 text-slate-500 text-[11px]">
                                {d.recorded_by}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100">
              {students.length === 0 ? (
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-600">ยังไม่มีรายชื่อนักเรียนในระบบ</div>
                  <div className="text-xs text-slate-400">กรุณาเพิ่มรายชื่อนักเรียนที่เมนู &ldquo;จัดการรายชื่อ&rdquo; ก่อนดูรายงานรายบุคคล</div>
                </div>
              ) : (
                'กรุณาเลือกนักเรียน'
              )}
            </div>
          )}
        </div>
      )}

      {/* ----------------- SUB-TAB 2: DAILY REPORT ----------------- */}
      {reportType === 'daily' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-sky-500" />
                <label className="text-xs font-semibold text-[#334155]">เลือกวันที่:</label>
                <input
                  type="date"
                  value={dailyDate}
                  onChange={(e) => setDailyDate(e.target.value)}
                  className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] min-w-[145px] font-mono whitespace-nowrap"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-sky-500" />
                <label className="text-xs font-semibold text-[#334155]">กรองตามนักเรียน:</label>
                <select
                  value={dailyStudentFilter}
                  onChange={(e) => setDailyStudentFilter(e.target.value)}
                  className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                >
                  <option value="all">นักเรียนทุกคน</option>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {getGenderStyles(getStudentGender(st.student_name)).icon} เลขที่ {st.student_no} - {st.student_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-[#334155] bg-[#E8F6FE] px-3 py-1.5 rounded-[12px] border border-[#A7D8F5]">
              พบบันทึกทั้งหมด <strong>{dailyRecords.length}</strong> รายการ
            </div>
          </div>

          {/* Daily Table (A4 Print Optimized) */}
          <div className="bg-white rounded-[20px] border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] overflow-hidden print:border-none print:shadow-none print:rounded-none">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[700px] print:min-w-0 print:w-full print:table-fixed text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/60 font-semibold print:bg-slate-100 print:text-black">
                  <tr>
                    <th className="py-2.5 px-3 w-20 whitespace-nowrap text-center print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">เวลา</th>
                    <th className="py-2.5 px-3 w-16 text-center whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">เลขที่</th>
                    <th className="py-2.5 px-4 whitespace-nowrap print:w-[26%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชื่อ - นามสกุล</th>
                    <th className="py-2.5 px-3 text-center w-24 whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ประเภท</th>
                    <th className="py-2.5 px-4 min-w-[180px] print:w-[26%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">พฤติกรรม</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">คะแนน</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-center print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ผู้บันทึก</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-none">
                  {dailyRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 print:border print:border-slate-400 print:py-6">
                        ไม่มีบันทึกพฤติกรรมในวันที่ {dailyDate}
                      </td>
                    </tr>
                  ) : (
                    dailyRecords.map((r) => {
                      const gs = getGenderStyles(getStudentGender(r.student_name));
                      return (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono text-slate-500 text-center whitespace-nowrap print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.record_time} น.
                          </td>
                          <td className="py-2.5 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono font-bold text-xs ${gs.noBadgeClass} print:bg-transparent print:border-none print:text-black`}>
                              {r.student_no}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${gs.badgeClass} print:bg-transparent print:border-none print:text-black print:p-0`}>
                                [{gs.label}]
                              </span>
                              <span className={`font-semibold ${gs.textClass} print:text-black print:font-semibold`}>
                                {r.student_name}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold print:bg-transparent print:border print:border-slate-400 print:text-black print:rounded-none print:px-1.5 print:py-0.5 ${
                              r.category === 'merit'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              <span className="print:hidden">{r.category === 'merit' ? 'ความดี ⭐' : 'หักคะแนน ⚠️'}</span>
                              <span className="hidden print:inline">{r.category === 'merit' ? 'ความดี (+)' : 'หักคะแนน (-)'}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-700 print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black break-words">
                            {r.behavior}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.category === 'merit' ? (
                              <span className="text-emerald-600 print:text-emerald-800">+{r.score}</span>
                            ) : (
                              <span className="text-rose-600 print:text-rose-800">-{r.score}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-500 text-center print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.recorded_by}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {dailyRecords.length > 0 && (
                  <tfoot className="border-t-2 border-slate-300 font-semibold bg-slate-50/70 print:bg-slate-100 text-xs print:text-[10pt]">
                    <tr>
                      <td colSpan={5} className="py-2 px-3 text-right print:border print:border-slate-400 font-bold">
                        รวมคะแนนสุทธิประจำวัน ({dailyRecords.length} รายการ):
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums print:border print:border-slate-400 font-bold">
                        <span className={dailyNetScore >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {dailyNetScore >= 0 ? `+${dailyNetScore}` : dailyNetScore}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center text-[11px] text-slate-500 print:text-black print:border print:border-slate-400 font-bold">
                        คะแนน
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- SUB-TAB 3: MONTHLY REPORT ----------------- */}
      {reportType === 'monthly' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-sky-500" />
                <label className="text-xs font-semibold text-[#334155]">ปีการศึกษา:</label>
                <div className="flex items-center gap-1">
                  <select
                    value={monthlyYear}
                    onChange={(e) => {
                      if (e.target.value === '__manage__') {
                        setAcademicYearModalOpen(true);
                      } else {
                        setMonthlyYear(e.target.value);
                      }
                    }}
                    className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
                  >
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
                    className="p-2 text-sky-600 hover:bg-[#E8F6FE] border border-[#A7D8F5] rounded-[12px] transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-sky-600" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-[#334155]">เดือน:</label>
                <select
                  value={monthlyMonth}
                  onChange={(e) => setMonthlyMonth(e.target.value)}
                  className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                >
                  {THAI_MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-[#334155]">กรองนักเรียน:</label>
                <select
                  value={monthlyStudentFilter}
                  onChange={(e) => setMonthlyStudentFilter(e.target.value)}
                  className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                >
                  <option value="all">ทุกคน</option>
                  {students.map((st) => {
                    const g = getStudentGender(st.student_name);
                    const tag = g === 'male' ? '[ชาย]' : g === 'female' ? '[หญิง]' : '';
                    return (
                      <option key={st.id} value={st.id}>
                        {tag} เลขที่ {st.student_no} - {st.student_name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="text-xs text-[#334155] bg-[#E8F6FE] px-3 py-1.5 rounded-[12px] border border-[#A7D8F5]">
              พบบันทึกทั้งหมด <strong>{monthlyRecords.length}</strong> รายการ
            </div>
          </div>

          {/* Monthly Table (A4 Print Optimized) */}
          <div className="bg-white rounded-[20px] border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] overflow-hidden print:border-none print:shadow-none print:rounded-none">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[700px] print:min-w-0 print:w-full print:table-fixed text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/60 font-semibold print:bg-slate-100 print:text-black">
                  <tr>
                    <th className="py-2.5 px-3 w-32 min-w-[125px] whitespace-nowrap text-center print:w-[14%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">วันที่</th>
                    <th className="py-2.5 px-3 w-16 text-center whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">เลขที่</th>
                    <th className="py-2.5 px-4 whitespace-nowrap print:w-[26%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชื่อ - นามสกุล</th>
                    <th className="py-2.5 px-3 text-center w-24 whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ประเภท</th>
                    <th className="py-2.5 px-4 min-w-[180px] print:w-[24%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">พฤติกรรม</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">คะแนน</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-center print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ผู้บันทึก</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-none">
                  {monthlyRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 print:border print:border-slate-400 print:py-6">
                        ไม่มีบันทึกพฤติกรรมในเดือน {THAI_MONTHS.find(m => m.value === monthlyMonth)?.label} {monthlyYear}
                      </td>
                    </tr>
                  ) : (
                    monthlyRecords.map((r) => {
                      const gs = getGenderStyles(getStudentGender(r.student_name));
                      return (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono text-slate-600 text-center whitespace-nowrap min-w-[125px] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.record_date}
                          </td>
                          <td className="py-2.5 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono font-bold text-xs ${gs.noBadgeClass} print:bg-transparent print:border-none print:text-black`}>
                              {r.student_no}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${gs.badgeClass} print:bg-transparent print:border-none print:text-black print:p-0`}>
                                [{gs.label}]
                              </span>
                              <span className={`font-semibold ${gs.textClass} print:text-black print:font-semibold`}>
                                {r.student_name}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold print:bg-transparent print:border print:border-slate-400 print:text-black print:rounded-none print:px-1.5 print:py-0.5 ${
                              r.category === 'merit'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              <span className="print:hidden">{r.category === 'merit' ? 'ความดี ⭐' : 'หักคะแนน ⚠️'}</span>
                              <span className="hidden print:inline">{r.category === 'merit' ? 'ความดี (+)' : 'หักคะแนน (-)'}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-700 print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black break-words">
                            {r.behavior}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.category === 'merit' ? (
                              <span className="text-emerald-600 print:text-emerald-800">+{r.score}</span>
                            ) : (
                              <span className="text-rose-600 print:text-rose-800">-{r.score}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-500 text-center print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            {r.recorded_by}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {monthlyRecords.length > 0 && (
                  <tfoot className="border-t-2 border-slate-300 font-semibold bg-slate-50/70 print:bg-slate-100 text-xs print:text-[10pt]">
                    <tr>
                      <td colSpan={5} className="py-2 px-3 text-right print:border print:border-slate-400 font-bold">
                        รวมคะแนนสุทธิประจำเดือน ({monthlyRecords.length} รายการ):
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums print:border print:border-slate-400 font-bold">
                        <span className={monthlyNetScore >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {monthlyNetScore >= 0 ? `+${monthlyNetScore}` : monthlyNetScore}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center text-[11px] text-slate-500 print:text-black print:border print:border-slate-400 font-bold">
                        คะแนน
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- SUB-TAB 4: MONTHLY SCORE SUMMARY (LEADERBOARD) ----------------- */}
      {reportType === 'monthly_summary' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <label className="text-xs font-semibold text-[#334155]">ปีการศึกษา:</label>
                <div className="flex items-center gap-1">
                  <select
                    value={summaryYear}
                    onChange={(e) => {
                      if (e.target.value === '__manage__') {
                        setAcademicYearModalOpen(true);
                      } else {
                        setSummaryYear(e.target.value);
                      }
                    }}
                    className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
                  >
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
                    className="p-2 text-sky-600 hover:bg-[#E8F6FE] border border-[#A7D8F5] rounded-[12px] transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-sky-600" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-[#334155]">เดือน:</label>
                <select
                  value={summaryMonth}
                  onChange={(e) => setSummaryMonth(e.target.value)}
                  className="text-xs px-3 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                >
                  {THAI_MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-[#334155] bg-[#FFF9E2] px-3 py-1.5 rounded-[12px] border border-[#FFE69A] font-semibold">
              ตารางอันดับคะแนนประจำเดือน {THAI_MONTHS.find(m => m.value === summaryMonth)?.label}
            </div>
          </div>

          {/* Monthly Leaderboard Table (A4 Print Optimized) */}
          <div className="bg-white rounded-[20px] border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] overflow-hidden print:border-none print:shadow-none print:rounded-none">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[780px] print:min-w-0 print:w-full print:table-fixed text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/60 font-semibold print:bg-slate-100 print:text-black">
                  <tr>
                    <th className="py-3 px-4 text-center w-24 whitespace-nowrap print:w-[10%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">อันดับ</th>
                    <th className="py-3 px-3 text-center w-16 whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">เลขที่</th>
                    <th className="py-3 px-4 min-w-[200px] whitespace-nowrap print:w-[26%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชื่อ - นามสกุล</th>
                    <th className="py-3 px-3 text-center w-16 whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชั้น</th>
                    <th className="py-3 px-3 text-right text-emerald-700 whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt] print:text-emerald-800">ความดี (+)</th>
                    <th className="py-3 px-3 text-right text-rose-700 whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt] print:text-rose-800">หักคะแนน (-)</th>
                    <th className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">คะแนนสุทธิ</th>
                    <th className="py-3 px-4 text-center whitespace-nowrap print:w-[12%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ระดับผลการประเมิน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-none">
                  {monthlySummaries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 print:border print:border-slate-400 print:py-6">
                        ยังไม่มีข้อมูลคะแนนในเดือนนี้
                      </td>
                    </tr>
                  ) : (
                    monthlySummaries.map((item) => {
                      const gs = getGenderStyles(getStudentGender(item.student.student_name));
                      return (
                        <tr key={item.student.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 text-center font-bold print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            <span className="print:hidden">
                              {item.rank === 1 ? '🥇 1' : item.rank === 2 ? '🥈 2' : item.rank === 3 ? '🥉 3' : item.rank}
                            </span>
                            <span className="hidden print:inline font-bold">
                              อันดับ {item.rank}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono font-bold text-xs ${gs.noBadgeClass} print:bg-transparent print:border-none print:text-black`}>
                              {item.student.student_no}
                            </span>
                          </td>
                          <td className="py-3 px-4 print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${gs.badgeClass} print:bg-transparent print:border-none print:text-black print:p-0`}>
                                [{gs.label}]
                              </span>
                              <span className={`font-semibold ${gs.textClass} print:text-black print:font-semibold`}>
                                {item.student.student_name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center text-slate-500 print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black font-medium">
                            {item.student.student_class}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-600 tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-emerald-800">
                            +{item.merit_score}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-rose-600 tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-rose-800">
                            {item.demerit_score > 0 ? `-${item.demerit_score}` : '0'}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-base tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10.5pt]">
                            <span className={item.net_score >= 0 ? 'text-emerald-700 print:text-emerald-800' : 'text-rose-700 print:text-rose-800'}>
                              {item.net_score}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 print:bg-transparent print:border print:border-slate-400 print:text-black print:rounded-none print:px-1.5 print:py-0.5">
                              {item.net_score >= 20 ? 'ดีเยี่ยม' : item.net_score >= 10 ? 'ดีมาก' : 'ปกติ'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {monthlySummaries.length > 0 && (
                  <tfoot className="border-t-2 border-slate-300 font-semibold bg-slate-50/70 print:bg-slate-100 text-xs print:text-[10pt]">
                    <tr>
                      <td colSpan={4} className="py-2.5 px-3 text-right print:border print:border-slate-400 font-bold">
                        สรุปรวมทั้งห้อง ({monthlySummaries.length} คน):
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums print:border print:border-slate-400 print:text-emerald-800">
                        +{summaryTotalMerit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-700 tabular-nums print:border print:border-slate-400 print:text-rose-800">
                        -{summaryTotalDemerit}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900 tabular-nums print:border print:border-slate-400">
                        {summaryTotalNet >= 0 ? `+${summaryTotalNet}` : summaryTotalNet}
                      </td>
                      <td className="py-2.5 px-4 text-center text-[11px] text-slate-600 print:border print:border-slate-400 font-medium">
                        เฉลี่ย {(summaryTotalNet / (monthlySummaries.length || 1)).toFixed(1)} คะแนน
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- SUB-TAB 5: CUMULATIVE RANGE SUMMARY (ตั้งแต่เดือน - จนถึงเดือน) ----------------- */}
      {reportType === 'cumulative_range' && (
        <div className="space-y-6">
          {/* Range Picker Toolbar */}
          <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                {/* Start Month + Year */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#E9F9F0] border border-[#B8E8CE] px-3 py-1.5 rounded-[14px]">
                  <CalendarDays className="w-4 h-4 text-emerald-600" />
                  <label className="text-xs font-semibold text-[#1e5c3a]">ตั้งแต่เดือน:</label>
                  <select
                    value={rangeStartMonth}
                    onChange={(e) => setRangeStartMonth(e.target.value)}
                    className="text-xs px-2.5 py-1.5 bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] font-semibold focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  >
                    {THAI_MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rangeStartYear}
                    onChange={(e) => {
                      if (e.target.value === '__manage__') {
                        setAcademicYearModalOpen(true);
                      } else {
                        setRangeStartYear(e.target.value);
                      }
                    }}
                    className="text-xs px-2.5 py-1.5 bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] font-semibold focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  >
                    {academicYears.map((yr) => (
                      <option key={yr} value={yr}>
                        พ.ศ. {yr}
                      </option>
                    ))}
                    <option value="__manage__">⚙️ + จัดการปี...</option>
                  </select>
                </div>

                <span className="text-xs font-semibold text-slate-500">จนถึง</span>

                {/* End Month + Year */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#E8F6FE] border border-[#A7D8F5] px-3 py-1.5 rounded-[14px]">
                  <CalendarDays className="w-4 h-4 text-sky-600" />
                  <label className="text-xs font-semibold text-[#0c4a6e]">จนถึงเดือน:</label>
                  <select
                    value={rangeEndMonth}
                    onChange={(e) => setRangeEndMonth(e.target.value)}
                    className="text-xs px-2.5 py-1.5 bg-white border border-[#A7D8F5] rounded-[12px] text-[#334155] font-semibold focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  >
                    {THAI_MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rangeEndYear}
                    onChange={(e) => {
                      if (e.target.value === '__manage__') {
                        setAcademicYearModalOpen(true);
                      } else {
                        setRangeEndYear(e.target.value);
                      }
                    }}
                    className="text-xs px-2.5 py-1.5 bg-white border border-[#A7D8F5] rounded-[12px] text-[#334155] font-semibold focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                  >
                    {academicYears.map((yr) => (
                      <option key={yr} value={yr}>
                        พ.ศ. {yr}
                      </option>
                    ))}
                    <option value="__manage__">⚙️ + จัดการปี...</option>
                  </select>
                </div>
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-sky-500" />
                <label className="text-xs font-semibold text-[#334155]">เรียงตาม:</label>
                <select
                  value={rangeSortBy}
                  onChange={(e) => setRangeSortBy(e.target.value === 'student_no' ? 'student_no' : 'rank')}
                  className="text-xs px-2.5 py-1.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] font-semibold focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                >
                  <option value="rank">อันดับคะแนนรวม (มาก → น้อย)</option>
                  <option value="student_no">เลขที่นักเรียน (1 → N)</option>
                </select>
              </div>
            </div>

            {/* Quick Presets & Selected Period Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#A7D8F5]/40">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-500 mr-1">ช่วงเวลาด่วน:</span>
                <button
                  type="button"
                  onClick={() => {
                    const yr = settings.academic_year || defaultRangeYear;
                    setRangeStartMonth('05');
                    setRangeStartYear(yr);
                    setRangeEndMonth('10');
                    setRangeEndYear(yr);
                  }}
                  className="px-3 py-1.5 rounded-[14px] bg-[#FFFCF4] hover:bg-[#E9F9F0] border border-[#A7D8F5] hover:border-[#B8E8CE] text-[#334155] font-medium transition-colors cursor-pointer"
                >
                  เทอม 1 (พ.ค. - ต.ค.)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const yrNum = parseInt(settings.academic_year || defaultRangeYear, 10) || 2569;
                    setRangeStartMonth('11');
                    setRangeStartYear(yrNum.toString());
                    setRangeEndMonth('03');
                    setRangeEndYear((yrNum + 1).toString());
                  }}
                  className="px-3 py-1.5 rounded-[14px] bg-[#FFFCF4] hover:bg-[#E9F9F0] border border-[#A7D8F5] hover:border-[#B8E8CE] text-[#334155] font-medium transition-colors cursor-pointer"
                >
                  เทอม 2 (พ.ย. - มี.ค.)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const yr = settings.academic_year || defaultRangeYear;
                    setRangeStartMonth('01');
                    setRangeStartYear(yr);
                    setRangeEndMonth('12');
                    setRangeEndYear(yr);
                  }}
                  className="px-3 py-1.5 rounded-[14px] bg-[#FFFCF4] hover:bg-[#E9F9F0] border border-[#A7D8F5] hover:border-[#B8E8CE] text-[#334155] font-medium transition-colors cursor-pointer"
                >
                  ทั้งปี (ม.ค. - ธ.ค.)
                </button>
              </div>

              <div className="text-xs font-semibold text-[#1e5c3a]">
                {isRangeReversed ? (
                  <span className="text-amber-800">
                    หมายเหตุ: ระบบคำนวณช่วง {rangeEndLabel} ถึง {rangeStartLabel} ({rangeFilteredRecords.length} รายการ)
                  </span>
                ) : (
                  <span>
                    ช่วงเวลา: {rangeStartLabel} – {rangeEndLabel} (พบ {rangeFilteredRecords.length} รายการ)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-[20px] p-4 border border-[#A7D8F5]/80 shadow-xs">
              <div className="text-xs text-slate-500">ช่วงเดือนที่สรุป</div>
              <div className="text-sm sm:text-base font-bold text-[#334155] mt-1">
                {isRangeReversed ? `${rangeEndLabel} – ${rangeStartLabel}` : `${rangeStartLabel} – ${rangeEndLabel}`}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{rangeFilteredRecords.length} รายการบันทึก</div>
            </div>
            <div className="bg-[#E9F9F0] rounded-[20px] p-4 border border-[#B8E8CE] shadow-xs">
              <div className="text-xs text-[#1e5c3a] font-semibold">รวมคะแนนความดี (+)</div>
              <div className="text-2xl font-bold text-[#1e5c3a] mt-1">+{rangeTotalMerit}</div>
            </div>
            <div className="bg-[#FFE8EF] rounded-[20px] p-4 border border-[#FFBFD3] shadow-xs">
              <div className="text-xs text-[#881337] font-semibold">รวมหักคะแนน (-)</div>
              <div className="text-2xl font-bold text-rose-700 mt-1">-{rangeTotalDemerit}</div>
            </div>
            <div className="bg-[#FFF9E2] rounded-[20px] p-4 border border-[#FFE69A] shadow-xs">
              <div className="text-xs text-amber-900 font-semibold">คะแนนรวมสุทธิทั้งห้อง</div>
              <div className={`text-2xl font-bold mt-1 ${rangeTotalNet >= 0 ? 'text-[#1e5c3a]' : 'text-rose-700'}`}>
                {rangeTotalNet >= 0 ? `+${rangeTotalNet}` : rangeTotalNet}
              </div>
            </div>
          </div>

          {/* Cumulative Score Table (A4 Print & Word Export Optimized) */}
          <div className="bg-white rounded-[20px] border border-[#A7D8F5]/80 shadow-[0_6px_22px_rgba(167,216,245,0.16)] overflow-hidden print:border-none print:shadow-none print:rounded-none">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[820px] print:min-w-0 print:w-full print:table-fixed text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/60 font-semibold print:bg-slate-100 print:text-black">
                  <tr>
                    <th className="py-3 px-4 text-center w-20 whitespace-nowrap print:w-[9%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">อันดับ</th>
                    <th className="py-3 px-3 text-center w-16 whitespace-nowrap print:w-[7%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">เลขที่</th>
                    <th className="py-3 px-4 min-w-[200px] whitespace-nowrap print:w-[25%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชื่อ - นามสกุล</th>
                    <th className="py-3 px-3 text-center w-16 whitespace-nowrap print:w-[8%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">ชั้น</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap print:w-[9%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">จำนวนครั้ง</th>
                    <th className="py-3 px-3 text-right text-emerald-700 whitespace-nowrap print:w-[13%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt] print:text-emerald-800">ความดีรวม (+)</th>
                    <th className="py-3 px-3 text-right text-rose-700 whitespace-nowrap print:w-[13%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt] print:text-rose-800">หักรวม (-)</th>
                    <th className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap print:w-[16%] print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10pt]">คะแนนรวมสุทธิ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-none">
                  {rangeSummaries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 print:border print:border-slate-400 print:py-6">
                        ยังไม่มีรายชื่อนักเรียนในระบบ
                      </td>
                    </tr>
                  ) : (
                    rangeSummaries.map((item) => {
                      const gs = getGenderStyles(getStudentGender(item.student.student_name));
                      return (
                        <tr key={item.student.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 text-center font-bold print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black">
                            <span className="print:hidden">
                              {item.rank === 1 ? '🥇 1' : item.rank === 2 ? '🥈 2' : item.rank === 3 ? '🥉 3' : item.rank}
                            </span>
                            <span className="hidden print:inline font-bold">
                              อันดับ {item.rank}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono font-bold text-xs ${gs.noBadgeClass} print:bg-transparent print:border-none print:text-black`}>
                              {item.student.student_no}
                            </span>
                          </td>
                          <td className="py-3 px-4 print:py-1.5 print:px-2 print:border print:border-slate-400">
                            <div className="flex items-center gap-1.5">
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${gs.badgeClass} print:bg-transparent print:border-none print:text-black print:p-0`}>
                                [{gs.label}]
                              </span>
                              <span className={`font-semibold ${gs.textClass} print:text-black print:font-semibold`}>
                                {item.student.student_name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center text-slate-500 print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black font-medium">
                            {item.student.student_class}
                          </td>
                          <td className="py-3 px-3 text-center text-slate-600 tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-black font-medium">
                            {item.total_records}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-600 tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-emerald-800">
                            +{item.merit_score}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-rose-600 tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-rose-800">
                            {item.demerit_score > 0 ? `-${item.demerit_score}` : '0'}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-base tabular-nums print:py-1.5 print:px-2 print:border print:border-slate-400 print:text-[10.5pt]">
                            <span className={item.net_score >= 0 ? 'text-emerald-700 print:text-emerald-800' : 'text-rose-700 print:text-rose-800'}>
                              {item.net_score >= 0 ? `+${item.net_score}` : item.net_score}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {rangeSummaries.length > 0 && (
                  <tfoot className="border-t-2 border-slate-300 font-semibold bg-slate-50/70 print:bg-slate-100 text-xs print:text-[10pt]">
                    <tr>
                      <td colSpan={4} className="py-2.5 px-3 text-right print:border print:border-slate-400 font-bold">
                        รวมคะแนนสะสมทั้งห้อง ({rangeSummaries.length} คน):
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums print:border print:border-slate-400">
                        {rangeFilteredRecords.length}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums print:border print:border-slate-400 print:text-emerald-800">
                        +{rangeTotalMerit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-700 tabular-nums print:border print:border-slate-400 print:text-rose-800">
                        -{rangeTotalDemerit}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900 tabular-nums print:border print:border-slate-400">
                        {rangeTotalNet >= 0 ? `+${rangeTotalNet}` : rangeTotalNet}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Official Signatures Section (Preview on screen and printed on paper) */}
      <div className="pt-8 mt-10 border-t border-slate-200/80 page-break-avoid print:mt-6 print:pt-4 print:border-t print:border-slate-300">
        {/* On-screen control bar over signatures */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#A7D8F5]/50">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#334155]">
            <PenTool className="w-3.5 h-3.5 text-indigo-500" />
            <span>ส่วนลงนามท้ายเอกสารรายงาน (พิมพ์ท้ายกระดาษทุกรายงาน)</span>
          </div>
          <button
            type="button"
            onClick={() => setSignatureModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#334155] bg-[#EDE8FF] hover:bg-[#D8C9FF]/70 border border-[#D8C9FF] rounded-[14px] transition-colors shadow-2xs"
          >
            <Edit2 className="w-3 h-3 text-indigo-600" />
            <span>แก้ไขชื่อและตำแหน่งผู้ลงนาม</span>
          </button>
        </div>

        {/* 3 Signatures Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-xs print:grid-cols-3 print:gap-4">
          {/* Signatory 1: ครูประจำชั้น */}
          <div className="p-4 rounded-[20px] border border-dashed border-[#A7D8F5] bg-[#FFFCF4] print:rounded-none print:border-none print:bg-transparent print:p-0">
            <div className="mb-6 font-medium text-[#334155] print:text-black">
              ลงชื่อ ......................................................
            </div>
            <div className="font-bold text-slate-900 mb-1 print:text-black">
              ( {settings.signatory1_name?.trim() ? settings.signatory1_name.trim() : '......................................................'} )
            </div>
            <div className="text-slate-600 font-medium print:text-black">
              ตำแหน่ง {settings.signatory1_title?.trim() || 'ครูประจำชั้น ป.5/1'}
            </div>
            <div className="text-[11px] text-slate-500 mt-2 font-light print:text-black">
              วันที่ ...... เดือน ...................... พ.ศ. ............
            </div>
          </div>

          {/* Signatory 2: หัวหน้ากลุ่มงานกิจการนักเรียน */}
          <div className="p-4 rounded-[20px] border border-dashed border-[#A7D8F5] bg-[#FFFCF4] print:rounded-none print:border-none print:bg-transparent print:p-0">
            <div className="mb-6 font-medium text-[#334155] print:text-black">
              ลงชื่อ ......................................................
            </div>
            <div className="font-bold text-slate-900 mb-1 print:text-black">
              ( {settings.signatory2_name?.trim() ? settings.signatory2_name.trim() : '......................................................'} )
            </div>
            <div className="text-slate-600 font-medium print:text-black">
              ตำแหน่ง {settings.signatory2_title?.trim() || 'หัวหน้ากลุ่มงานกิจการนักเรียน'}
            </div>
            <div className="text-[11px] text-slate-500 mt-2 font-light print:text-black">
              วันที่ ...... เดือน ...................... พ.ศ. ............
            </div>
          </div>

          {/* Signatory 3: ผู้อำนวยการโรงเรียน */}
          <div className="p-4 rounded-[20px] border border-dashed border-[#A7D8F5] bg-[#FFFCF4] print:rounded-none print:border-none print:bg-transparent print:p-0">
            <div className="mb-6 font-medium text-[#334155] print:text-black">
              ลงชื่อ ......................................................
            </div>
            <div className="font-bold text-slate-900 mb-1 print:text-black">
              ( {settings.signatory3_name?.trim() ? settings.signatory3_name.trim() : '......................................................'} )
            </div>
            <div className="text-slate-600 font-medium print:text-black">
              ตำแหน่ง {settings.signatory3_title?.trim() || 'ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)'}
            </div>
            <div className="text-[11px] text-slate-500 mt-2 font-light print:text-black">
              วันที่ ...... เดือน ...................... พ.ศ. ............
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Quick Action Modal for Individual View (➕ เพิ่มความดีได้เลย / ➖ หักคะแนนได้เลย) */}
      {quickActionModal && currentStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-[20px] shadow-xl border border-[#A7D8F5] overflow-hidden">
            <div
              className={`px-6 py-4 flex items-center justify-between border-b ${
                quickActionModal === 'merit'
                  ? 'bg-gradient-to-r from-[#B8E8CE] to-[#FFE69A] text-[#334155] border-[#B8E8CE]'
                  : 'bg-gradient-to-r from-[#FFBFD3] to-[#FFD2B5] text-[#881337] border-[#FFBFD3]'
              }`}
            >
              <h3 className="font-semibold text-sm sm:text-base">
                {quickActionModal === 'merit' ? '⭐ บันทึกความดีทันที' : '⚠️ บันทึกการหักคะแนนทันที'}
              </h3>
              <button
                onClick={() => setQuickActionModal(null)}
                className="p-1 rounded-[10px] opacity-80 hover:opacity-100 hover:bg-white/60 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-[#FFFCF4] border border-[#A7D8F5]/70 rounded-[12px] text-xs text-[#334155]">
                นักเรียน: <strong>{currentStudent.student_name}</strong> (เลขที่ {currentStudent.student_no})
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {quickActionModal === 'merit' ? 'พฤติกรรมความดี' : 'พฤติกรรมที่หักคะแนน'}
                </label>
                <input
                  type="text"
                  required
                  value={quickBehavior}
                  onChange={(e) => setQuickBehavior(e.target.value)}
                  placeholder="เช่น ช่วยเหลือเพื่อน, มาเรียนสาย"
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  คะแนน (1 - 100)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quickScore}
                  onChange={(e) => setQuickScore(parseInt(e.target.value, 10) || 5)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQuickActionModal(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] min-h-[38px]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-semibold rounded-[14px] shadow-xs border min-h-[38px] ${
                    quickActionModal === 'merit'
                      ? 'bg-[#B8E8CE] hover:bg-emerald-300 text-[#1e5c3a] border-emerald-300'
                      : 'bg-[#FFBFD3] hover:bg-pink-300 text-[#881337] border-rose-300'
                  }`}
                >
                  บันทึกคะแนน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Signature Settings Modal */}
      <SignatureSettingsModal
        isOpen={signatureModalOpen}
        onClose={() => setSignatureModalOpen(false)}
      />
    </div>
  );
};
