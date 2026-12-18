import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Edit2,
  Trash2,
  Check,
  RotateCcw,
  Star,
  AlertTriangle,
  Search,
  Sparkles
} from 'lucide-react';

interface BehaviorPresetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BehaviorPresetModal: React.FC<BehaviorPresetModalProps> = ({ isOpen, onClose }) => {
  const {
    meritBehaviors,
    demeritBehaviors,
    addMeritBehavior,
    updateMeritBehavior,
    deleteMeritBehavior,
    resetMeritBehaviors,
    addDemeritBehavior,
    updateDemeritBehavior,
    deleteDemeritBehavior,
    resetDemeritBehaviors,
    behaviorModalTab,
    setBehaviorModalTab
  } = useApp();

  const [newItemName, setNewItemName] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const currentList = behaviorModalTab === 'merit' ? meritBehaviors : demeritBehaviors;
  const isMerit = behaviorModalTab === 'merit';

  const filteredList = currentList.map((item, originalIndex) => ({
    name: item,
    originalIndex
  })).filter((entry) =>
    entry.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    if (isMerit) {
      const res = addMeritBehavior(newItemName.trim());
      if (res.success) setNewItemName('');
    } else {
      const res = addDemeritBehavior(newItemName.trim());
      if (res.success) setNewItemName('');
    }
  };

  const startEdit = (originalIndex: number, currentVal: string) => {
    setEditingIndex(originalIndex);
    setEditingValue(currentVal);
  };

  const saveEdit = (oldName: string) => {
    if (!editingValue.trim()) return;

    if (isMerit) {
      updateMeritBehavior(oldName, editingValue.trim());
    } else {
      updateDemeritBehavior(oldName, editingValue.trim());
    }
    setEditingIndex(null);
    setEditingValue('');
  };

  const handleDelete = (name: string) => {
    if (isMerit) {
      deleteMeritBehavior(name);
    } else {
      deleteDemeritBehavior(name);
    }
    if (editingIndex !== null) {
      setEditingIndex(null);
    }
  };

  const handleReset = () => {
    if (isMerit) {
      resetMeritBehaviors();
    } else {
      resetDemeritBehaviors();
    }
    setConfirmReset(false);
    setEditingIndex(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs no-print animate-in fade-in duration-150">
      <div className="bg-white rounded-[20px] shadow-2xl max-w-2xl w-full border border-[#A7D8F5] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between border-b ${
            isMerit
              ? 'bg-gradient-to-r from-[#FFE69A] to-[#B8E8CE] text-[#334155] border-[#FFE69A]'
              : 'bg-gradient-to-r from-[#FFBFD3] to-[#FFD2B5] text-[#881337] border-[#FFBFD3]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-white/80 flex items-center justify-center shadow-2xs">
              {isMerit ? (
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              )}
            </div>
            <div>
              <h2 className="font-semibold text-base sm:text-lg">
                จัดการรายการพฤติกรรมมาตรฐาน (21 รายการ)
              </h2>
              <p className="text-xs opacity-85">
                เพิ่ม ลบ หรือแก้ไขข้อความพฤติกรรมมาตรฐานสำหรับครูและผู้ดูแลระบบ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[10px] opacity-80 hover:opacity-100 hover:bg-white/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle: Merit vs Demerit */}
        <div className="p-3 bg-[#FFFCF4] border-b border-[#A7D8F5]/50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBehaviorModalTab('merit');
              setEditingIndex(null);
              setSearchTerm('');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-[14px] text-xs sm:text-sm font-medium transition-all ${
              isMerit
                ? 'bg-[#FFE69A] text-[#334155] border border-amber-300 shadow-xs font-semibold'
                : 'bg-white text-[#334155] hover:bg-[#FFF9E2] border border-[#A7D8F5]/70'
            }`}
          >
            <Star className={`w-4 h-4 ${isMerit ? 'text-amber-600 fill-amber-500' : 'text-slate-400'}`} />
            <span>พฤติกรรมความดี ({meritBehaviors.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBehaviorModalTab('demerit');
              setEditingIndex(null);
              setSearchTerm('');
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-[14px] text-xs sm:text-sm font-medium transition-all ${
              !isMerit
                ? 'bg-[#FFBFD3] text-[#881337] border border-rose-300 shadow-xs font-semibold'
                : 'bg-white text-[#334155] hover:bg-[#FFF5F8] border border-[#A7D8F5]/70'
            }`}
          >
            <AlertTriangle className={`w-4 h-4 ${!isMerit ? 'text-rose-600' : 'text-slate-400'}`} />
            <span>พฤติกรรมหักคะแนน ({demeritBehaviors.length})</span>
          </button>
        </div>

        {/* Add New Item Form & Search Bar */}
        <div className="p-4 bg-white border-b border-[#A7D8F5]/40 space-y-3">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={
                isMerit
                  ? 'พิมพ์พฤติกรรมความดีที่ต้องการเพิ่ม เช่น ช่วยเปิดปิดไฟ...'
                  : 'พิมพ์พฤติกรรมหักคะแนนที่ต้องการเพิ่ม เช่น นำของเล่นมา...'
              }
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
            />
            <button
              type="submit"
              disabled={!newItemName.trim()}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-[14px] shadow-xs border transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isMerit
                  ? 'bg-[#B8E8CE] hover:bg-emerald-300 text-[#1e5c3a] border-emerald-300'
                  : 'bg-[#FFBFD3] hover:bg-pink-300 text-[#881337] border-rose-300'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มรายการ</span>
            </button>
          </form>

          {/* Quick Filter Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-sky-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาข้อความพฤติกรรมในรายการ..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] text-[#334155]"
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 divide-y divide-[#A7D8F5]/30">
          {filteredList.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              {searchTerm ? 'ไม่พบรายการที่ตรงกับคำค้นหา' : 'ยังไม่มีรายการพฤติกรรม'}
            </div>
          ) : (
            filteredList.map((entry) => {
              const isEditing = editingIndex === entry.originalIndex;

              return (
                <div
                  key={`${entry.name}-${entry.originalIndex}`}
                  className="pt-2 first:pt-0 flex items-center justify-between gap-3 group hover:bg-[#FFFCF4] p-2 rounded-[14px] transition-colors"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-[8px] flex items-center justify-center text-[11px] font-mono font-bold shrink-0 ${
                        isMerit
                          ? 'bg-[#FFF9E2] text-amber-900 border border-[#FFE69A]'
                          : 'bg-[#FFE8EF] text-[#881337] border border-[#FFBFD3]'
                      }`}
                    >
                      {entry.originalIndex + 1}
                    </span>

                    {isEditing ? (
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(entry.name);
                            if (e.key === 'Escape') setEditingIndex(null);
                          }}
                          autoFocus
                          className="flex-1 px-2.5 py-1.5 text-xs sm:text-sm bg-[#FFFCF4] border border-[#65C7F7] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(entry.name)}
                          className="p-1.5 bg-[#B8E8CE] text-[#1e5c3a] rounded-[10px] hover:bg-emerald-300"
                          title="บันทึก"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingIndex(null)}
                          className="p-1.5 bg-slate-200 text-slate-700 rounded-[10px] hover:bg-slate-300"
                          title="ยกเลิก"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs sm:text-sm font-medium text-[#334155] truncate">
                        {entry.name}
                      </span>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(entry.originalIndex, entry.name)}
                        className="p-1.5 text-sky-700 bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 rounded-[10px] transition-colors"
                        title="แก้ไขชื่อพฤติกรรมนี้"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(entry.name)}
                        className="p-1.5 text-rose-600 bg-[#FFF0F5] hover:bg-[#FFBFD3]/60 rounded-[10px] transition-colors"
                        title="ลบรายการนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer with Reset to Default 21 items & Close */}
        <div className="p-4 bg-[#FFFCF4] border-t border-[#A7D8F5]/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-700 font-semibold">ยืนยันคืนค่า 21 รายการเดิม?</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-[12px] shadow-2xs"
                >
                  ยืนยัน
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-[12px]"
                >
                  ยกเลิก
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#334155] transition-colors"
                title="รีเซ็ตกลับเป็น 21 รายการมาตรฐานดั้งเดิม"
              >
                <RotateCcw className="w-3.5 h-3.5 text-sky-500" />
                <span>คืนค่าเริ่มต้น 21 รายการมาตรฐานเดิม</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 text-xs sm:text-sm font-semibold text-[#0c4a6e] bg-[#65C7F7] hover:bg-sky-400 border border-sky-400 rounded-[14px] transition-colors shadow-2xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
