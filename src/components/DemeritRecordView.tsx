import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BehaviorRecord } from '../types';
import { getStudentGender, getGenderStyles } from '../utils/gender';
import {
  AlertTriangle,
  CheckSquare,
  Square,
  Search,
  Check,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  X
} from 'lucide-react';
import { KawaiiIllustration } from './KawaiiMascot';

export const DemeritRecordView: React.FC = () => {
  const {
    students,
    records,
    addDemeritBatch,
    updateRecord,
    deleteRecord,
    showToast,
    demeritBehaviors,
    setBehaviorModalOpen,
    setBehaviorModalTab
  } = useApp();

  // Current date & time defaults
  const now = new Date();
  const defaultDate = now.toISOString().split('T')[0];
  const defaultTime = now.toTimeString().slice(0, 5);

  // Form State
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedBehavior, setSelectedBehavior] = useState<string>(demeritBehaviors[0] || 'มาเรียนสาย');
  const [customBehavior, setCustomBehavior] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [score, setScore] = useState<number>(5);
  const [recordDate, setRecordDate] = useState<string>(defaultDate);
  const [recordTime, setRecordTime] = useState<string>(defaultTime);
  const [studentSearch, setStudentSearch] = useState<string>('');

  useEffect(() => {
    if (demeritBehaviors.length > 0 && !demeritBehaviors.includes(selectedBehavior)) {
      setSelectedBehavior(demeritBehaviors[0]);
    }
  }, [demeritBehaviors, selectedBehavior]);

  // Editing record state
  const [editingRecord, setEditingRecord] = useState<BehaviorRecord | null>(null);
  const [editBehavior, setEditBehavior] = useState('');
  const [editScore, setEditScore] = useState(5);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');

  // History search
  const [historySearch, setHistorySearch] = useState('');

  // Recent 50 demerits
  const demeritRecords = records
    .filter((r) => r.category === 'demerit')
    .slice(0, 50);

  const filteredHistory = demeritRecords.filter((r) => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.student_name.toLowerCase().includes(q) ||
      r.student_no.toString().includes(q) ||
      r.behavior.toLowerCase().includes(q) ||
      r.record_date.includes(q)
    );
  });

  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');

  const maleCount = students.filter((s) => getStudentGender(s.student_name) === 'male').length;
  const femaleCount = students.filter((s) => getStudentGender(s.student_name) === 'female').length;

  // Toggle student selection
  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllStudents = () => {
    if (genderFilter === 'male') {
      const maleIds = students.filter(s => getStudentGender(s.student_name) === 'male').map(s => s.id);
      setSelectedStudentIds(Array.from(new Set([...selectedStudentIds, ...maleIds])));
    } else if (genderFilter === 'female') {
      const femaleIds = students.filter(s => getStudentGender(s.student_name) === 'female').map(s => s.id);
      setSelectedStudentIds(Array.from(new Set([...selectedStudentIds, ...femaleIds])));
    } else {
      setSelectedStudentIds(students.map((s) => s.id));
    }
  };

  const selectOnlyBoys = () => {
    const maleIds = students.filter(s => getStudentGender(s.student_name) === 'male').map(s => s.id);
    setSelectedStudentIds(maleIds);
  };

  const selectOnlyGirls = () => {
    const femaleIds = students.filter(s => getStudentGender(s.student_name) === 'female').map(s => s.id);
    setSelectedStudentIds(femaleIds);
  };

  const clearSelectedStudents = () => {
    setSelectedStudentIds([]);
  };

  // Submit batch
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudentIds.length === 0) {
      showToast('กรุณาเลือกนักเรียนอย่างน้อย 1 คน', 'error');
      return;
    }

    const finalBehavior = isCustom ? customBehavior.trim() : selectedBehavior.trim();
    if (!finalBehavior) {
      showToast('กรุณาระบุพฤติกรรมที่หักคะแนน', 'error');
      return;
    }

    const success = addDemeritBatch(
      selectedStudentIds,
      finalBehavior,
      score,
      recordDate,
      recordTime
    );

    if (success) {
      setSelectedStudentIds([]);
      if (isCustom) {
        setCustomBehavior('');
      }
    }
  };

  // Edit record
  const startEdit = (rec: BehaviorRecord) => {
    setEditingRecord(rec);
    setEditBehavior(rec.behavior);
    setEditScore(rec.score);
    setEditDate(rec.record_date);
    setEditTime(rec.record_time);
  };

  const saveEdit = () => {
    if (!editingRecord || !editBehavior.trim()) return;
    updateRecord(editingRecord.id, {
      behavior: editBehavior.trim(),
      score: Math.max(1, Math.min(100, editScore)),
      record_date: editDate,
      record_time: editTime
    });
    setEditingRecord(null);
  };

  // Filter students for picker
  const filteredStudents = students.filter((s) => {
    if (genderFilter !== 'all') {
      if (getStudentGender(s.student_name) !== genderFilter) return false;
    }
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return s.student_name.toLowerCase().includes(q) || s.student_no.toString().includes(q);
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-[#FFF5F8] to-[#FFF2EA] rounded-[20px] p-5 sm:p-6 shadow-[0_6px_22px_rgba(255,191,211,0.22)] border border-[#FFBFD3] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <KawaiiIllustration
            variant="boy"
            alt="นักเรียนชายดูแลระเบียบวินัย"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-[18px] border-2 border-[#FFBFD3] shadow-sm shrink-0 bg-white"
          />
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 mb-1">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <span>ช่วยกันเตือนสติและดูแลวินัย (-คะแนน)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#334155] tracking-tight">
              บันทึกการหักคะแนนพฤติกรรม ⚠️
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              เลือกนักเรียนหนึ่งหรือหลายคน แล้วเลือกพฤติกรรมจากรายการมาตรฐานหรือพิมพ์เอง
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#881337] bg-[#FFE8EF] px-4 py-2.5 rounded-[14px] border border-[#FFBFD3] self-start md:self-center shadow-2xs">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>บันทึกหักคะแนนสะสม {records.filter((r) => r.category === 'demerit').length} รายการ</span>
        </div>
      </div>

      {/* Main Demerit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[20px] border border-[#FFBFD3]/90 shadow-[0_6px_22px_rgba(255,191,211,0.16)] p-5 sm:p-6 space-y-6"
      >
        {/* Step 1: Select Students (Single or Batch) with Gender Distinction */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <label className="text-sm sm:text-base font-semibold text-[#334155] flex flex-wrap items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFBFD3]/70 text-[#881337] text-xs flex items-center justify-center font-semibold border border-[#FFBFD3]">
                1
              </span>
              <span>เลือกนักเรียนที่ถูกหักคะแนน</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-[12px] bg-[#FFE8EF] text-[#881337] border border-[#FFBFD3]">
                เลือกแล้ว {selectedStudentIds.length} คน
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectAllStudents}
                className="px-2.5 py-1.5 rounded-[12px] text-xs font-medium text-[#881337] bg-[#FFE8EF] hover:bg-[#FFBFD3]/60 border border-[#FFBFD3] flex items-center gap-1 transition-colors"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>เลือกทั้งหมด</span>
              </button>
              <button
                type="button"
                onClick={selectOnlyBoys}
                className="px-2.5 py-1.5 rounded-[12px] text-xs font-medium text-[#1e4976] bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 border border-[#A7D8F5] transition-colors"
              >
                เฉพาะชาย ({maleCount})
              </button>
              <button
                type="button"
                onClick={selectOnlyGirls}
                className="px-2.5 py-1.5 rounded-[12px] text-xs font-medium text-[#9d2b53] bg-[#FFF0F5] hover:bg-[#FFBFD3]/50 border border-[#FFBFD3] transition-colors"
              >
                เฉพาะหญิง ({femaleCount})
              </button>
              <button
                type="button"
                onClick={clearSelectedStudents}
                className="px-2.5 py-1.5 rounded-[12px] text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1 transition-colors"
              >
                <Square className="w-3.5 h-3.5" />
                <span>ล้าง</span>
              </button>
            </div>
          </div>

          {/* Quick search & Gender Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 mb-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="ค้นหาชื่อหรือเลขที่นักเรียน..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3]"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#FFFCF4] p-1 rounded-[14px] border border-[#FFBFD3]/80 shrink-0">
              <button
                type="button"
                onClick={() => setGenderFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[10px] transition-all ${
                  genderFilter === 'all'
                    ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-2xs font-semibold'
                    : 'text-[#334155] hover:bg-[#E8F6FE]'
                }`}
              >
                ทุกคน ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('male')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[10px] transition-all flex items-center gap-1 ${
                  genderFilter === 'male'
                    ? 'bg-[#A7D8F5] text-[#1e4976] shadow-2xs font-semibold'
                    : 'text-[#1e4976] hover:bg-[#E8F6FE]'
                }`}
              >
                <span>ชาย</span>
                <span className="text-[10px] opacity-85">({maleCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('female')}
                className={`px-3 py-1.5 text-xs font-medium rounded-[10px] transition-all flex items-center gap-1 ${
                  genderFilter === 'female'
                    ? 'bg-[#FFBFD3] text-[#9d2b53] shadow-2xs font-semibold'
                    : 'text-[#9d2b53] hover:bg-[#FFF0F5]'
                }`}
              >
                <span>หญิง</span>
                <span className="text-[10px] opacity-85">({femaleCount})</span>
              </button>
            </div>
          </div>

          {/* Student Grid / Gender-Colored Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 max-h-64 overflow-y-auto p-2.5 border border-[#FFBFD3]/60 rounded-[16px] bg-[#FFFCF4]">
            {filteredStudents.length === 0 ? (
              <div className="col-span-full py-8 text-center text-xs text-slate-500">
                ยังไม่มีรายชื่อนักเรียนในระบบ กรุณาเพิ่มรายชื่อนักเรียนที่เมนู &ldquo;เพิ่มชื่อ&rdquo;
              </div>
            ) : (
              filteredStudents.map((st) => {
                const isSelected = selectedStudentIds.includes(st.id);
                const gender = getStudentGender(st.student_name);
                const gs = getGenderStyles(gender);

                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleStudent(st.id)}
                    title={st.student_name}
                    className={`p-2.5 rounded-[14px] text-left border text-xs transition-all flex items-start gap-2 min-h-[52px] hover:-translate-y-0.5 ${
                      isSelected
                        ? 'bg-[#FFBFD3] border-rose-400 text-[#881337] font-semibold shadow-sm ring-2 ring-[#FFBFD3]/70'
                        : gs.chipInactive
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-[8px] flex items-center justify-center shrink-0 text-[11px] font-mono font-bold mt-0.5 ${
                        isSelected
                          ? 'bg-white text-[#881337] border border-rose-300'
                          : gs.avatarClass
                      }`}
                    >
                      {isSelected ? '✓' : st.student_no}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-xs leading-snug font-semibold truncate ${
                          isSelected ? 'text-[#881337]' : gs.textClass
                        }`}
                      >
                        {st.student_name}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          isSelected ? 'text-rose-900' : 'text-slate-500'
                        } flex items-center gap-1`}
                      >
                        <span>เลขที่ {st.student_no}</span>
                        <span>·</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-[6px] font-medium ${
                            isSelected ? 'bg-white/80 text-[#881337] border border-rose-300' : gs.badgeClass
                          }`}
                        >
                          {gs.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Step 2: Select Demerit Behavior (Preset Items + Custom) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <label className="text-sm sm:text-base font-semibold text-[#334155] flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFBFD3]/70 text-[#881337] text-xs flex items-center justify-center font-semibold border border-[#FFBFD3]">
                2
              </span>
              <span>เลือกพฤติกรรมที่หักคะแนน ({demeritBehaviors.length} รายการมาตรฐาน)</span>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBehaviorModalTab('demerit');
                  setBehaviorModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#881337] bg-[#FFE8EF] hover:bg-[#FFBFD3]/60 border border-[#FFBFD3] rounded-[14px] transition-colors shadow-2xs"
                title="เพิ่ม ลบ หรือแก้ไขรายการมาตรฐาน"
              >
                <span>⚙️ จัดการรายการมาตรฐาน</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCustom(!isCustom)}
                className="px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#FFF2EA] hover:bg-[#FFD2B5]/60 border border-[#FFD2B5] rounded-[14px] transition-colors"
              >
                {isCustom ? '← เลือกจากรายการ' : '✏️ พิมพ์พฤติกรรมเอง'}
              </button>
            </div>
          </div>

          {!isCustom ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
              {demeritBehaviors.map((beh) => {
                const isChosen = selectedBehavior === beh;
                return (
                  <button
                    key={beh}
                    type="button"
                    onClick={() => setSelectedBehavior(beh)}
                    className={`p-3 rounded-[14px] text-xs font-medium text-left transition-all border flex items-center gap-2 leading-snug break-words min-h-[48px] hover:-translate-y-0.5 ${
                      isChosen
                        ? 'bg-[#FFBFD3] text-[#881337] border-rose-400 shadow-xs font-semibold ring-2 ring-[#FFBFD3]/70'
                        : 'bg-white text-[#334155] border-[#FFD2B5] hover:bg-[#FFF5F8] hover:border-[#FFBFD3]'
                    }`}
                  >
                    <span className="shrink-0">⚠️</span>
                    <span className="break-words leading-snug flex-1">{beh}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="text"
                value={customBehavior}
                onChange={(e) => setCustomBehavior(e.target.value)}
                placeholder="พิมพ์พฤติกรรมที่ต้องการหักคะแนน..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3]"
              />
              <p className="text-[11px] text-slate-500">
                หากพฤติกรรมไม่มีใน 21 รายการ สามารถพิมพ์ระบุได้อิสระ
              </p>
            </div>
          )}
        </div>

        {/* Step 3: Score & Date/Time */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-4 border-t border-[#FFBFD3]/50">
          {/* Score Selector */}
          <div className="sm:col-span-5">
            <label className="text-sm font-semibold text-[#334155] flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-full bg-[#FFBFD3]/70 text-[#881337] text-xs flex items-center justify-center font-semibold border border-[#FFBFD3]">
                3
              </span>
              <span>คะแนนที่หัก (1 - 100)</span>
            </label>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              {[5, 10, 15, 20].map((quickScore) => (
                <button
                  key={quickScore}
                  type="button"
                  onClick={() => setScore(quickScore)}
                  className={`px-3 py-2 text-xs rounded-[14px] font-semibold border transition-all min-h-[42px] ${
                    score === quickScore
                      ? 'bg-[#FFBFD3] text-[#881337] border-rose-400 shadow-xs'
                      : 'bg-[#FFFCF4] text-[#334155] border-[#FFBFD3] hover:bg-[#FFF5F8]'
                  }`}
                >
                  -{quickScore}
                </button>
              ))}

              <div className="relative flex-1 min-w-[90px]">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={score}
                  onChange={(e) => setScore(parseInt(e.target.value, 10) || 5)}
                  className="w-full pl-3 pr-11 py-2 text-sm font-bold text-center bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3] min-h-[42px]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none font-medium">
                  แต้ม
                </span>
              </div>
            </div>
          </div>

          {/* Date Picker */}
          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#334155] mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-rose-400" />
              <span>วันที่บันทึก</span>
            </label>
            <input
              type="date"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              className="w-full min-w-[145px] px-3 py-2 text-xs sm:text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3] font-mono whitespace-nowrap min-h-[42px]"
            />
          </div>

          {/* Time Picker */}
          <div className="sm:col-span-3">
            <label className="text-xs font-semibold text-[#334155] mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-400" />
              <span>เวลาที่บันทึก</span>
            </label>
            <input
              type="time"
              value={recordTime}
              onChange={(e) => setRecordTime(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3] min-h-[42px]"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-3 border-t border-[#FFBFD3]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-600">
            {selectedStudentIds.length > 0 ? (
              <span>
                กำลังจะหักคะแนนนักเรียน <strong className="text-[#334155]">{selectedStudentIds.length}</strong> คน คนละ <strong className="text-rose-700">-{score}</strong> คะแนน
              </span>
            ) : (
              <span>กรุณาคลิกเลือกนักเรียนด้านบนได้เลยนะ</span>
            )}
          </div>

          <button
            type="submit"
            disabled={selectedStudentIds.length === 0}
            className="px-6 py-2.5 min-h-[46px] bg-gradient-to-r from-[#FFBFD3] to-[#FFD2B5] hover:from-pink-300 hover:to-orange-200 text-[#881337] border border-rose-300 font-semibold text-sm rounded-[14px] shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>หักคะแนน ({selectedStudentIds.length} คน)</span>
          </button>
        </div>
      </form>

      {/* History 50 Recent Demerits (Edit / Delete) */}
      <div className="bg-white rounded-[20px] border border-[#FFBFD3]/80 shadow-[0_6px_22px_rgba(255,191,211,0.16)] overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#FFFCF4] to-[#FFE8EF]/60 border-b border-[#FFBFD3]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#334155] text-sm sm:text-base">
              ประวัติการหักคะแนน 50 รายการล่าสุด ⚠️
            </h2>
            <p className="text-xs text-slate-500">สามารถแก้ไขหรือลบรายการที่บันทึกผิดพลาดได้</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="ค้นหาในประวัติ..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3]"
            />
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden p-3 space-y-2.5 max-h-[28rem] overflow-y-auto">
          {filteredHistory.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              ไม่พบรายการประวัติการหักคะแนน
            </div>
          ) : (
            filteredHistory.map((rec) => {
              const gs = getGenderStyles(getStudentGender(rec.student_name));
              return (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-[16px] bg-[#FFFCF4] border border-[#FFBFD3] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-[10px] font-mono font-bold text-xs shrink-0 ${gs.noBadgeClass}`}
                      >
                        {rec.student_no}
                      </span>
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold truncate ${gs.textClass}`}>
                          {rec.student_name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {rec.record_date} · {rec.record_time} น.
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#FFE8EF] text-[#881337] border border-[#FFBFD3] font-bold text-xs shrink-0">
                      -{rec.score}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#FFBFD3]/50">
                    <div className="text-xs font-medium text-[#334155] flex items-center gap-1.5 min-w-0">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{rec.behavior}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(rec)}
                        className="p-2 text-sky-700 bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 rounded-[10px]"
                        title="แก้ไข"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecord(rec.id)}
                        className="p-2 text-rose-700 bg-[#FFF0F5] hover:bg-[#FFBFD3]/60 rounded-[10px]"
                        title="ลบรายการ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
            <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#FFBFD3]/60 sticky top-0 font-semibold">
              <tr>
                <th className="py-3 px-4 w-36 min-w-[130px] whitespace-nowrap">วันที่ / เวลา</th>
                <th className="py-3 px-3 w-16 text-center whitespace-nowrap">เลขที่</th>
                <th className="py-3 px-4 whitespace-nowrap">ชื่อ - นามสกุล</th>
                <th className="py-3 px-4 min-w-[160px]">พฤติกรรมที่หักคะแนน</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">คะแนน</th>
                <th className="py-3 px-4 whitespace-nowrap">ผู้บันทึก</th>
                <th className="py-3 px-3 w-24 text-center whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFBFD3]/30">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    ไม่พบรายการประวัติการหักคะแนน
                  </td>
                </tr>
              ) : (
                filteredHistory.map((rec) => {
                  const gs = getGenderStyles(getStudentGender(rec.student_name));
                  return (
                    <tr key={rec.id} className="hover:bg-[#FFE8EF]/30 transition-colors">
                      <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap text-xs min-w-[130px]">
                        <div className="font-mono whitespace-nowrap text-xs">{rec.record_date}</div>
                        <div className="text-[11px] text-slate-400 whitespace-nowrap">{rec.record_time} น.</div>
                      </td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-[8px] font-mono font-bold text-xs ${gs.noBadgeClass}`}
                        >
                          {rec.student_no}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded-[8px] text-[10px] font-semibold border ${gs.badgeClass}`}
                          >
                            {gs.label}
                          </span>
                          <span className={`font-semibold ${gs.textClass}`}>{rec.student_name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#881337] break-words leading-snug">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>{rec.behavior}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-700 tabular-nums whitespace-nowrap">
                        -{rec.score}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {rec.recorded_by}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(rec)}
                            className="p-1.5 text-sky-700 hover:bg-[#E8F6FE] rounded-[10px] transition-colors"
                            title="แก้ไข"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRecord(rec.id)}
                            className="p-1.5 text-rose-600 hover:bg-[#FFF0F5] rounded-[10px] transition-colors"
                            title="ลบรายการ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Record Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-[20px] shadow-xl border border-[#FFBFD3] overflow-hidden">
            <div className="bg-gradient-to-r from-[#FFBFD3] to-[#FFD2B5] px-6 py-4 text-[#881337] flex items-center justify-between border-b border-[#FFBFD3]">
              <h3 className="font-semibold text-sm sm:text-base">แก้ไขรายการหักคะแนน ⚠️</h3>
              <button
                onClick={() => setEditingRecord(null)}
                className="p-1 rounded-[10px] text-[#881337]/80 hover:text-[#881337] hover:bg-white/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-xs text-[#334155] bg-[#FFFCF4] px-3 py-2 rounded-[12px] border border-[#FFBFD3]">
                นักเรียน: <strong>{editingRecord.student_name}</strong> (เลขที่ {editingRecord.student_no})
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  พฤติกรรมที่หักคะแนน
                </label>
                <input
                  type="text"
                  value={editBehavior}
                  onChange={(e) => setEditBehavior(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  คะแนนที่หัก (1 - 100)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={editScore}
                  onChange={(e) => setEditScore(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#FFBFD3]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    วันที่
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full min-w-[145px] px-3 py-2 text-xs bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155] font-mono whitespace-nowrap"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    เวลา
                  </label>
                  <input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFFCF4] border border-[#FFBFD3] rounded-[12px] text-[#334155]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setEditingRecord(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] min-h-[38px]"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={saveEdit}
                  className="px-4 py-2 text-xs font-semibold bg-[#FFBFD3] hover:bg-pink-300 text-[#881337] border border-rose-300 rounded-[14px] flex items-center gap-1 min-h-[38px]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>บันทึกการแก้ไข</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
