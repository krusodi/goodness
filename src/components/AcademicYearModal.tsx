import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Star,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface AcademicYearModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AcademicYearModal: React.FC<AcademicYearModalProps> = ({ isOpen, onClose }) => {
  const {
    settings,
    academicYears,
    addAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    updateSettings,
    showToast
  } = useApp();

  const [newYearInput, setNewYearInput] = useState('');
  const [editingYear, setEditingYear] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [deleteConfirmYear, setDeleteConfirmYear] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newYearInput.trim()) return;
    const res = addAcademicYear(newYearInput.trim());
    if (res.success) {
      setNewYearInput('');
    }
  };

  const handleStartEdit = (year: string) => {
    setEditingYear(year);
    setEditingValue(year);
    setDeleteConfirmYear(null);
  };

  const handleSaveEdit = (oldYear: string) => {
    if (!editingValue.trim()) return;
    const res = updateAcademicYear(oldYear, editingValue.trim());
    if (res.success) {
      setEditingYear(null);
      setEditingValue('');
    }
  };

  const handleCancelEdit = () => {
    setEditingYear(null);
    setEditingValue('');
  };

  const handleDeleteClick = (year: string) => {
    if (deleteConfirmYear === year) {
      deleteAcademicYear(year);
      setDeleteConfirmYear(null);
    } else {
      setDeleteConfirmYear(year);
      showToast(`คลิกลบอีกครั้งเพื่อยืนยันการลบปี ${year}`, 'info');
      setTimeout(() => {
        setDeleteConfirmYear((prev) => (prev === year ? null : prev));
      }, 4000);
    }
  };

  const handleSetPrimaryYear = (year: string) => {
    updateSettings({ academic_year: year });
    showToast(`ตั้งปีการศึกษา ${year} เป็นปีหลักของระบบแล้ว`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-white rounded-[20px] shadow-2xl border border-[#A7D8F5] overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#E0F4FF] to-[#E9F9F0] px-6 py-4 text-[#334155] border-b border-[#A7D8F5]/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-white border border-[#A7D8F5] flex items-center justify-center shadow-2xs shrink-0">
              <Calendar className="w-5 h-5 text-sky-500" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#334155]">จัดการตัวกรอง: ปีการศึกษา</h2>
              <p className="text-xs text-slate-600">เพิ่ม ลบ หรือแก้ไขปีการศึกษาในระบบได้ด้วยตนเอง</p>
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

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Add Year Form */}
          <form
            onSubmit={handleAddSubmit}
            className="bg-[#E9F9F0] border border-[#B8E8CE] rounded-[16px] p-3.5 space-y-2.5"
          >
            <label className="block text-xs font-semibold text-[#1e5c3a]">
              ➕ เพิ่มปีการศึกษาใหม่
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={newYearInput}
                onChange={(e) => setNewYearInput(e.target.value)}
                placeholder="เช่น 2570 หรือ 2568"
                className="flex-1 px-3 py-2 text-xs sm:text-sm bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-medium"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#65C7F7] hover:bg-sky-400 text-[#0c4a6e] border border-sky-400 rounded-[14px] shadow-xs transition-colors flex items-center gap-1.5 shrink-0 min-h-[38px]"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มปี</span>
              </button>
            </div>
            <p className="text-[11px] text-[#1e5c3a]">
              ปีที่เพิ่มจะแสดงในตัวกรองหน้าหลักและหน้ารายงานทันที
            </p>
          </form>

          {/* List of Academic Years */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-[#334155]">
                รายการปีการศึกษาทั้งหมด ({academicYears.length} ปี)
              </h3>
              <span className="text-[11px] text-slate-500">เรียงจากปีล่าสุด</span>
            </div>

            <div className="divide-y divide-[#A7D8F5]/40 border border-[#A7D8F5]/80 rounded-[16px] overflow-hidden bg-white shadow-xs">
              {academicYears.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  ไม่มีปีการศึกษาในระบบ
                </div>
              ) : (
                academicYears.map((year) => {
                  const isPrimary = settings.academic_year === year;
                  const isEditing = editingYear === year;

                  return (
                    <div
                      key={year}
                      className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                        isPrimary ? 'bg-[#FFF9E2]/60' : 'hover:bg-[#FFFCF4]'
                      }`}
                    >
                      {/* Year Label or Inline Edit */}
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 text-xs font-bold ${
                            isPrimary
                              ? 'bg-[#FFE69A] text-amber-900 border border-amber-300'
                              : 'bg-[#E8F6FE] text-sky-700 border border-[#A7D8F5]'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                        </div>

                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1 max-w-xs">
                            <input
                              type="text"
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              className="px-2.5 py-1.5 text-xs border border-[#65C7F7] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] font-semibold text-[#334155] w-full bg-[#FFFCF4]"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(year)}
                              className="p-1.5 bg-[#B8E8CE] hover:bg-emerald-300 text-[#1e5c3a] rounded-[10px] transition-colors"
                              title="บันทึก"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-[10px] transition-colors"
                              title="ยกเลิก"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-[#334155]">
                              ปีการศึกษา {year}
                            </span>
                            {isPrimary && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-900 bg-[#FFF9E2] px-2.5 py-0.5 rounded-[10px] border border-[#FFE69A]">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                                <span>ปีหลักของระบบ</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      {!isEditing && (
                        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                          {!isPrimary && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryYear(year)}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#1e5c3a] bg-[#E9F9F0] hover:bg-[#B8E8CE]/70 border border-[#B8E8CE] rounded-[12px] transition-colors flex items-center gap-1"
                              title="ตั้งปีนี้เป็นปีหลักของโรงเรียน"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span className="hidden sm:inline">ตั้งเป็นปีหลัก</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleStartEdit(year)}
                            className="p-1.5 text-sky-700 bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 border border-[#A7D8F5] rounded-[10px] transition-colors"
                            title="แก้ไขปีการศึกษา"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteClick(year)}
                            className={`p-1.5 rounded-[10px] border transition-all flex items-center gap-1 text-xs ${
                              deleteConfirmYear === year
                                ? 'bg-rose-500 text-white border-rose-500 font-bold animate-pulse px-2'
                                : 'text-rose-600 bg-[#FFF0F5] hover:bg-[#FFBFD3]/60 border-[#FFBFD3]'
                            }`}
                            title="ลบปีการศึกษา"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deleteConfirmYear === year && <span>ยืนยันลบ?</span>}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#FFFCF4] border-t border-[#A7D8F5]/60 flex items-center justify-between text-xs text-slate-600 shrink-0 gap-2">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>การลบปีการศึกษาจะลบเฉพาะตัวเลือกในตัวกรอง (ไม่ลบข้อมูลคะแนน)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#65C7F7] hover:bg-sky-400 text-[#0c4a6e] border border-sky-400 font-semibold rounded-[14px] shadow-xs transition-colors shrink-0"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
