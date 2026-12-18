import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Student } from '../types';
import { getStudentGender, getGenderStyles } from '../utils/gender';
import {
  UserPlus,
  FileSpreadsheet,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  ArrowUpDown,
  Download
} from 'lucide-react';
import { KawaiiIllustration } from './KawaiiMascot';

export const StudentManagementView: React.FC = () => {
  const {
    students,
    addStudent,
    updateStudent,
    deleteStudent,
    bulkAddStudents,
    showToast
  } = useApp();

  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');

  const [newNo, setNewNo] = useState<string>((students.length + 1).toString());
  const [newName, setNewName] = useState<string>('');
  const [newClass, setNewClass] = useState<string>('ป.5/1');
  const [addFormOpen, setAddFormOpen] = useState(false);

  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editNo, setEditNo] = useState<number>(0);
  const [editName, setEditName] = useState<string>('');
  const [editClass, setEditClass] = useState<string>('');

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [rawBulkText, setRawBulkText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<
    Array<{ student_no: number; student_name: string; student_class: string }>
  >([]);

  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'no' | 'name'>('no');
  const [sortAsc, setSortAsc] = useState(true);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const res = addStudent({
      student_no: parseInt(newNo, 10) || students.length + 1,
      student_name: newName,
      student_class: newClass || 'ป.5/1'
    });

    if (res.success) {
      setNewName('');
      setNewNo((students.length + 2).toString());
      setAddFormOpen(false);
    }
  };

  const startEdit = (student: Student) => {
    setEditingStudent(student);
    setEditNo(student.student_no);
    setEditName(student.student_name);
    setEditClass(student.student_class);
  };

  const saveEdit = () => {
    if (!editingStudent || !editName.trim()) return;
    updateStudent(editingStudent.id, {
      student_no: editNo,
      student_name: editName,
      student_class: editClass
    });
    setEditingStudent(null);
  };

  const handleDeleteClick = (studentId: string) => {
    if (deleteConfirmId === studentId) {
      deleteStudent(studentId);
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(studentId);
      showToast('คลิกปุ่มลบอีกครั้งเพื่อยืนยันจ้า', 'info');
      setTimeout(() => {
        setDeleteConfirmId((prev) => (prev === studentId ? null : prev));
      }, 4000);
    }
  };

  const handleParseBulk = (text: string) => {
    setRawBulkText(text);
    if (!text.trim()) {
      setParsedPreview([]);
      return;
    }

    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const parsed: Array<{ student_no: number; student_name: string; student_class: string }> = [];

    lines.forEach((line, idx) => {
      let parts = line.includes('\t') ? line.split('\t') : line.split(',');
      parts = parts.map((p) => p.trim());

      let sNo = idx + 1;
      let sName = '';
      let sClass = 'ป.5/1';

      if (parts.length >= 3) {
        sNo = parseInt(parts[0], 10) || idx + 1;
        sName = parts[1];
        sClass = parts[2] || 'ป.5/1';
      } else if (parts.length === 2) {
        if (!isNaN(parseInt(parts[0], 10))) {
          sNo = parseInt(parts[0], 10);
          sName = parts[1];
        } else {
          sName = parts[0];
          sClass = parts[1];
        }
      } else if (parts.length === 1) {
        sName = parts[0];
      }

      if (sName) {
        parsed.push({ student_no: sNo, student_name: sName, student_class: sClass });
      }
    });

    setParsedPreview(parsed);
  };

  const handleConfirmBulk = () => {
    if (parsedPreview.length === 0) return;
    bulkAddStudents(parsedPreview);
    setRawBulkText('');
    setParsedPreview([]);
    setBulkModalOpen(false);
  };

  const handleExportCSV = () => {
    const csvContent =
      'เลขที่,ชื่อ-สกุล,ชั้น\n' +
      students.map((s) => `${s.student_no},"${s.student_name}",${s.student_class}`).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student_list_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลดรายชื่อนักเรียน (CSV) สำเร็จ', 'success');
  };

  const maleCount = students.filter((s) => getStudentGender(s.student_name) === 'male').length;
  const femaleCount = students.filter((s) => getStudentGender(s.student_name) === 'female').length;

  const filteredStudents = students
    .filter((s) => {
      if (genderFilter !== 'all') {
        if (getStudentGender(s.student_name) !== genderFilter) return false;
      }
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        s.student_name.toLowerCase().includes(q) ||
        s.student_no.toString().includes(q) ||
        s.student_class.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortField === 'no') {
        return sortAsc ? a.student_no - b.student_no : b.student_no - a.student_no;
      } else {
        return sortAsc
          ? a.student_name.localeCompare(b.student_name, 'th')
          : b.student_name.localeCompare(a.student_name, 'th');
      }
    });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-white via-[#FFFCF4] to-[#E8F6FE] rounded-[20px] p-5 sm:p-6 shadow-xs border-2 border-[#A7D8F5]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="hidden sm:block w-14 h-14 rounded-[16px] bg-white p-0.5 border-2 border-[#A7D8F5] shadow-xs shrink-0">
            <KawaiiIllustration variant="boy" alt="นักเรียน ป.5" className="w-full h-full rounded-[13px]" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-sky-700 mb-1">
              <span>จัดการข้อมูลห้องเรียนของเรา</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#334155] tracking-tight">
              รายชื่อนักเรียน (ทั้งหมด {students.length} คน)
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-[12px] bg-[#A7D8F5]/40 text-[#1e4976] border border-[#A7D8F5]">
                นักเรียนชาย {maleCount} คน
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-[12px] bg-[#FFBFD3]/40 text-[#9d2b53] border border-[#FFBFD3]">
                นักเรียนหญิง {femaleCount} คน
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setAddFormOpen(!addFormOpen)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] border border-[#38BDF8] rounded-[14px] shadow-xs transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>{addFormOpen ? 'ปิดฟอร์ม' : 'เพิ่มนักเรียน'}</span>
          </button>

          <button
            onClick={() => setBulkModalOpen(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-950 bg-[#E9F9F0] hover:bg-[#B8E8CE]/60 border border-[#B8E8CE] rounded-[14px] transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>นำเข้า CSV / Excel</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-[#FFF9E2] hover:bg-[#FFE69A]/70 border border-[#FFE69A] rounded-[14px] transition-all cursor-pointer hover:-translate-y-0.5"
            title="ดาวน์โหลดเป็นไฟล์ CSV"
          >
            <Download className="w-3.5 h-3.5 text-amber-700" />
            <span className="hidden sm:inline">ส่งออก CSV</span>
          </button>
        </div>
      </div>

      {/* Add Student Collapsible Panel */}
      {addFormOpen && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#E9F9F0]/70 border-2 border-[#B8E8CE] rounded-[20px] p-5 shadow-xs transition-all space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-emerald-950 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-700" />
              เพิ่มนักเรียนใหม่เข้าห้องเรียน
            </h3>
            <span className="text-xs text-emerald-800">กรอกข้อมูลด้านล่างได้เลยจ้า</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#334155] mb-1">เลขที่</label>
              <input
                type="number"
                required
                min={1}
                value={newNo}
                onChange={(e) => setNewNo(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:ring-2 focus:ring-[#65C7F7] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-7">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-[#334155]">ชื่อ - นามสกุล</label>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-500">คำนำหน้า:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setNewName((prev) =>
                        prev.startsWith('ด.ญ. ')
                          ? prev.replace('ด.ญ. ', 'ด.ช. ')
                          : prev.startsWith('ด.ช. ')
                          ? prev
                          : 'ด.ช. ' + prev
                      )
                    }
                    className="px-2.5 py-0.5 rounded-[10px] bg-[#A7D8F5]/60 hover:bg-[#A7D8F5] text-[#1e4976] font-semibold cursor-pointer"
                  >
                    ด.ช.
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNewName((prev) =>
                        prev.startsWith('ด.ช. ')
                          ? prev.replace('ด.ช. ', 'ด.ญ. ')
                          : prev.startsWith('ด.ญ. ')
                          ? prev
                          : 'ด.ญ. ' + prev
                      )
                    }
                    className="px-2.5 py-0.5 rounded-[10px] bg-[#FFBFD3]/60 hover:bg-[#FFBFD3] text-[#9d2b53] font-semibold cursor-pointer"
                  >
                    ด.ญ.
                  </button>
                </div>
              </div>
              <input
                type="text"
                required
                placeholder="เช่น ด.ช. สมชาย สดใส หรือ ด.ญ. มาลี สุขใจ"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:ring-2 focus:ring-[#65C7F7] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-[#334155] mb-1">ชั้นเรียน</label>
              <input
                type="text"
                required
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#B8E8CE] rounded-[12px] text-[#334155] focus:ring-2 focus:ring-[#65C7F7] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddFormOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 rounded-[14px] border border-slate-200 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4cb9f2] text-[#0c4a6e] border border-[#38BDF8] rounded-[14px] shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>บันทึกนักเรียน</span>
            </button>
          </div>
        </form>
      )}

      {/* Toolbar: Search, Gender Filter & Sort */}
      <div className="bg-white rounded-[20px] p-4 border-2 border-[#A7D8F5]/60 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-sky-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อ หรือ เลขที่..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#FFFCF4] p-1 rounded-[14px] border border-[#A7D8F5]/60 shrink-0">
            <button
              type="button"
              onClick={() => setGenderFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all cursor-pointer ${
                genderFilter === 'all'
                  ? 'bg-[#FFE69A] text-amber-950 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-[#334155]'
              }`}
            >
              ทั้งหมด ({students.length})
            </button>
            <button
              type="button"
              onClick={() => setGenderFilter('male')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all flex items-center gap-1 cursor-pointer ${
                genderFilter === 'male'
                  ? 'bg-[#A7D8F5] text-[#0c4a6e] font-semibold shadow-2xs'
                  : 'text-sky-700 hover:bg-[#E8F6FE]'
              }`}
            >
              <span>ชาย</span>
              <span className="text-[10px] opacity-90">({maleCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setGenderFilter('female')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[12px] transition-all flex items-center gap-1 cursor-pointer ${
                genderFilter === 'female'
                  ? 'bg-[#FFBFD3] text-rose-950 font-semibold shadow-2xs'
                  : 'text-rose-700 hover:bg-[#FFE8EF]'
              }`}
            >
              <span>หญิง</span>
              <span className="text-[10px] opacity-90">({femaleCount})</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            onClick={() => {
              if (sortField === 'no') {
                setSortAsc(!sortAsc);
              } else {
                setSortField('no');
                setSortAsc(true);
              }
            }}
            className={`inline-flex items-center gap-1 px-3 py-2 text-xs rounded-[14px] border transition-all cursor-pointer ${
              sortField === 'no'
                ? 'bg-[#E8F6FE] text-[#0c4a6e] border-[#A7D8F5] font-semibold'
                : 'text-slate-600 border-slate-200 hover:bg-[#FFFCF4]'
            }`}
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>เรียงตามเลขที่ {sortField === 'no' && (sortAsc ? '▲' : '▼')}</span>
          </button>

          <button
            onClick={() => {
              if (sortField === 'name') {
                setSortAsc(!sortAsc);
              } else {
                setSortField('name');
                setSortAsc(true);
              }
            }}
            className={`inline-flex items-center gap-1 px-3 py-2 text-xs rounded-[14px] border transition-all cursor-pointer ${
              sortField === 'name'
                ? 'bg-[#E8F6FE] text-[#0c4a6e] border-[#A7D8F5] font-semibold'
                : 'text-slate-600 border-slate-200 hover:bg-[#FFFCF4]'
            }`}
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>เรียงตามชื่อ {sortField === 'name' && (sortAsc ? '▲' : '▼')}</span>
          </button>
        </div>
      </div>

      {/* Mobile Student Cards */}
      <div className="md:hidden space-y-3">
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border-2 border-[#A7D8F5]/50 text-sm text-slate-500">
            ไม่พบข้อมูลนักเรียนจ้า
          </div>
        ) : (
          filteredStudents.map((st) => {
            const gs = getGenderStyles(getStudentGender(st.student_name));
            return (
              <div
                key={st.id}
                className="bg-white rounded-[20px] p-4 border-2 border-[#A7D8F5]/50 shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`inline-flex items-center justify-center w-9 h-9 rounded-[12px] font-mono text-sm font-semibold shrink-0 ${gs.noBadgeClass}`}>
                    {st.student_no}
                  </span>
                  <div className="min-w-0">
                    <div className={`font-semibold text-sm truncate ${gs.textClass}`}>{st.student_name}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-[10px] text-[10px] font-semibold border ${gs.badgeClass}`}>
                        {gs.label}
                      </span>
                      <span className="text-xs text-slate-500">ชั้น {st.student_class}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => startEdit(st)}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-sky-700 bg-[#E8F6FE] hover:bg-[#A7D8F5]/60 rounded-[14px] border border-[#A7D8F5]"
                    title="แก้ไขข้อมูล"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(st.id)}
                    className={`min-w-[40px] min-h-[40px] flex items-center justify-center gap-1 px-2.5 rounded-[14px] border text-xs transition-all ${
                      deleteConfirmId === st.id
                        ? 'bg-rose-600 text-white border-rose-600 font-semibold'
                        : 'text-rose-700 bg-[#FFE8EF] hover:bg-[#FFBFD3] border-[#FFBFD3]'
                    }`}
                    title="ลบนักเรียน"
                  >
                    <Trash2 className="w-4 h-4" />
                    {deleteConfirmId === st.id && <span>ยืนยัน?</span>}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Student List Table */}
      <div className="hidden md:block bg-white rounded-[20px] border-2 border-[#A7D8F5]/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
            <thead className="bg-[#FFFCF4] text-[#334155] border-b border-[#A7D8F5]/50 font-semibold">
              <tr>
                <th className="py-3 px-4 w-20 text-center whitespace-nowrap">เลขที่</th>
                <th className="py-3 px-4 min-w-[220px] whitespace-nowrap">ชื่อ - นามสกุล</th>
                <th className="py-3 px-4 w-28 text-center whitespace-nowrap">ชั้นเรียน</th>
                <th className="py-3 px-4 w-32 text-right whitespace-nowrap">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A7D8F5]/25">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    ไม่พบข้อมูลนักเรียนจ้า
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => {
                  const gender = getStudentGender(st.student_name);
                  const gs = getGenderStyles(gender);

                  return (
                    <tr key={st.id} className={`${gs.rowClass} transition-colors`}>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-[10px] font-mono text-xs ${gs.noBadgeClass}`}
                        >
                          {st.student_no}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-[10px] text-[11px] font-semibold border shrink-0 ${gs.badgeClass}`}
                          >
                            {gs.label}
                          </span>
                          <span className={gs.textClass}>{st.student_name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 whitespace-nowrap">
                        {st.student_class}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => startEdit(st)}
                            className="p-2 text-sky-700 hover:bg-[#E8F6FE] rounded-[12px] transition-colors cursor-pointer"
                            title="แก้ไขข้อมูล"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteClick(st.id)}
                            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-[12px] text-xs transition-all cursor-pointer ${
                              deleteConfirmId === st.id
                                ? 'bg-rose-600 text-white font-semibold'
                                : 'text-rose-600 hover:bg-[#FFE8EF]'
                            }`}
                            title={deleteConfirmId === st.id ? 'คลิกอีกครั้งเพื่อยืนยันการลบ' : 'ลบนักเรียน'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deleteConfirmId === st.id && (
                              <span className="text-[10px] whitespace-nowrap">ยืนยันลบ?</span>
                            )}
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

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#334155]/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-[20px] shadow-xl border-2 border-[#A7D8F5] overflow-hidden">
            <div className="bg-gradient-to-r from-[#A7D8F5] to-[#FFE69A] px-6 py-4 text-[#334155] flex items-center justify-between border-b border-[#A7D8F5]">
              <h3 className="font-semibold text-sm">แก้ไขข้อมูลนักเรียน</h3>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1 text-[#334155]/80 hover:text-[#334155] hover:bg-white/60 rounded-[12px] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">เลขที่</label>
                <input
                  type="number"
                  value={editNo}
                  onChange={(e) => setEditNo(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">ชื่อ - สกุล</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">ชั้น</label>
                <input
                  type="text"
                  value={editClass}
                  onChange={(e) => setEditClass(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-[14px] cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={saveEdit}
                  className="px-4 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4cb9f2] text-[#0c4a6e] border border-[#38BDF8] rounded-[14px] cursor-pointer"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import CSV/Excel Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#334155]/45 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-[20px] shadow-2xl border-2 border-[#A7D8F5] overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-gradient-to-r from-[#A7D8F5] via-[#C9EAFA] to-[#B8E8CE] px-6 py-4 text-[#334155] flex items-center justify-between border-b border-[#A7D8F5]">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-sky-800" />
                <h3 className="font-semibold text-base">นำเข้าข้อมูลนักเรียนจาก Excel / CSV</h3>
              </div>
              <button
                onClick={() => setBulkModalOpen(false)}
                className="p-1 text-[#334155]/80 hover:text-[#334155] hover:bg-white/60 rounded-[12px] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="p-3.5 bg-[#FFF9E2] border border-[#FFE69A] rounded-[16px] text-xs text-amber-950 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">วิธีนำเข้า: </span>
                  คัดลอก (Copy) ข้อมูลจาก Excel หรือ Google Sheets แล้ววาง (Paste) ลงในช่องด้านล่าง โดยสามารถวางรูปแบบ{' '}
                  <strong>เลขที่ &nbsp; ชื่อ-สกุล &nbsp; ชั้น</strong> หรือเฉพาะชื่อ-สกุลบรรทัดละ 1 คน
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  วางข้อความจาก Excel หรือ CSV ที่นี่:
                </label>
                <textarea
                  rows={6}
                  value={rawBulkText}
                  onChange={(e) => handleParseBulk(e.target.value)}
                  placeholder={`ตัวอย่าง:\n1\tด.ช. กิตติศักดิ์ มณีโชติ\tป.5/1\n2\tด.ช. ณัฐวุฒิ สิทธิชัย\tป.5/1\nหรือ\nด.ช. สมศักดิ์ รักเรียน\nด.ญ. มาลี มีสุข`}
                  className="w-full p-3 text-xs font-mono bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                />
              </div>

              {parsedPreview.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#334155]">
                      ตัวอย่างข้อมูลที่ตรวจพบ ({parsedPreview.length} คน):
                    </span>
                    <span className="text-[11px] text-sky-700">ตรวจสอบความถูกต้องก่อนกดนำเข้า</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-[#A7D8F5] rounded-[16px]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFFCF4] sticky top-0 text-[#334155] font-semibold">
                        <tr>
                          <th className="py-2 px-3 w-16 text-center">เลขที่</th>
                          <th className="py-2 px-3">ชื่อ - สกุล</th>
                          <th className="py-2 px-3 w-20 text-center">ชั้น</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedPreview.map((item, idx) => (
                          <tr key={idx} className="hover:bg-[#E8F6FE]/40">
                            <td className="py-1.5 px-3 text-center font-mono">{item.student_no}</td>
                            <td className="py-1.5 px-3 font-medium text-[#334155]">{item.student_name}</td>
                            <td className="py-1.5 px-3 text-center text-slate-600">{item.student_class}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#FFFCF4] border-t border-[#A7D8F5]/40 flex items-center justify-end gap-2">
              <button
                onClick={() => setBulkModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-[14px] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                disabled={parsedPreview.length === 0}
                onClick={handleConfirmBulk}
                className="px-5 py-2 text-xs font-medium bg-[#65C7F7] hover:bg-[#4cb9f2] text-[#0c4a6e] border border-[#38BDF8] rounded-[14px] shadow-sm disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>ยืนยันการนำเข้า ({parsedPreview.length} คน)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
