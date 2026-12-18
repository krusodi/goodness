import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  ScheduleDayKey,
  TeachingPeriodTimes,
  TeachingSchedule,
  TeachingScheduleCell
} from '../types';
import {
  DEFAULT_TEACHING_PERIOD_TIMES,
  DEFAULT_TEACHING_SCHEDULE
} from '../data/initialData';
import {
  Clock,
  Printer,
  FileText,
  Edit3,
  RotateCcw,
  Save,
  X,
  Utensils,
  BookOpen,
  Trash2,
  CalendarDays
} from 'lucide-react';
import { exportElementToWord } from '../utils/exportWord';

interface DayConfig {
  key: ScheduleDayKey;
  label: string;
  shortLabel: string;
  rowBg: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

const DAYS_OF_WEEK: DayConfig[] = [
  {
    key: 'mon',
    label: 'วันจันทร์',
    shortLabel: 'จ.',
    rowBg: 'bg-[#FFFDF2]',
    badgeBg: 'bg-[#FFE69A]',
    badgeText: 'text-amber-950',
    badgeBorder: 'border-amber-300'
  },
  {
    key: 'tue',
    label: 'วันอังคาร',
    shortLabel: 'อ.',
    rowBg: 'bg-[#FFF5F8]',
    badgeBg: 'bg-[#FFBFD3]',
    badgeText: 'text-rose-950',
    badgeBorder: 'border-pink-300'
  },
  {
    key: 'wed',
    label: 'วันพุธ',
    shortLabel: 'พ.',
    rowBg: 'bg-[#F2FBF6]',
    badgeBg: 'bg-[#B8E8CE]',
    badgeText: 'text-emerald-950',
    badgeBorder: 'border-emerald-300'
  },
  {
    key: 'thu',
    label: 'วันพฤหัสบดี',
    shortLabel: 'พฤ.',
    rowBg: 'bg-[#FFF7F0]',
    badgeBg: 'bg-[#FFD2B5]',
    badgeText: 'text-orange-950',
    badgeBorder: 'border-orange-300'
  },
  {
    key: 'fri',
    label: 'วันศุกร์',
    shortLabel: 'ศ.',
    rowBg: 'bg-[#F0F9FF]',
    badgeBg: 'bg-[#A7D8F5]',
    badgeText: 'text-[#0c4a6e]',
    badgeBorder: 'border-sky-300'
  }
];

const SUBJECT_PRESETS = [
  'ภาษาไทย',
  'คณิตศาสตร์',
  'วิทยาศาสตร์ฯ',
  'ภาษาอังกฤษ',
  'สังคมศึกษาฯ',
  'ประวัติศาสตร์',
  'สุขศึกษาและพลศึกษา',
  'ศิลปะ',
  'การงานอาชีพ',
  'วิทยาการคำนวณ',
  'หน้าที่พลเมือง',
  'ลูกเสือ - เนตรนารี',
  'ชุมนุม',
  'แนะแนว / โฮมรูม',
  'ซ่อมเสริม / คุณธรรม',
  'กิจกรรมพัฒนาผู้เรียน'
];

const COLOR_OPTIONS: Array<{
  id: string;
  label: string;
  cellClass: string;
  dotClass: string;
}> = [
  { id: 'emerald', label: 'เขียวมิ้นต์', cellClass: 'bg-[#E9F9F0] border-[#B8E8CE] text-emerald-950', dotClass: 'bg-[#B8E8CE]' },
  { id: 'sky', label: 'ฟ้าสดใส', cellClass: 'bg-[#E8F6FE] border-[#A7D8F5] text-[#0c4a6e]', dotClass: 'bg-[#65C7F7]' },
  { id: 'amber', label: 'เหลืองพาสเทล', cellClass: 'bg-[#FFF9E2] border-[#FFE69A] text-amber-950', dotClass: 'bg-[#FFE69A]' },
  { id: 'rose', label: 'ชมพูอ่อน', cellClass: 'bg-[#FFE8EF] border-[#FFBFD3] text-rose-950', dotClass: 'bg-[#FFBFD3]' },
  { id: 'purple', label: 'ม่วงลาเวนเดอร์', cellClass: 'bg-[#F4EEFF] border-[#D8C9FF] text-purple-950', dotClass: 'bg-[#D8C9FF]' },
  { id: 'indigo', label: 'ส้มพีช', cellClass: 'bg-[#FFF2EA] border-[#FFD2B5] text-orange-950', dotClass: 'bg-[#FFD2B5]' },
  { id: 'teal', label: 'ฟ้าน้ำทะเล', cellClass: 'bg-[#E6F8F9] border-[#A7D8F5] text-teal-950', dotClass: 'bg-teal-300' },
  { id: 'slate', label: 'ครีม/ขาว', cellClass: 'bg-[#FFFCF4] border-slate-200 text-[#334155]', dotClass: 'bg-slate-300' }
];

const getColorMeta = (colorId?: string) => {
  return COLOR_OPTIONS.find((c) => c.id === colorId) || COLOR_OPTIONS[0];
};

type PeriodSlotItem =
  | { kind: 'period'; periodNum: 1 | 2 | 3 | 4 | 5 | 6; timeKey: 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6'; label: string }
  | { kind: 'lunch'; label: string };

export const TeachingSchedulePanel: React.FC = () => {
  const { settings, updateSettings, showToast } = useApp();

  const schedule: TeachingSchedule = useMemo(() => {
    const saved = settings.teaching_schedule;
    const isUneditedV1Default =
      saved &&
      (!saved.layoutVersion || saved.layoutVersion < 2) &&
      saved.periodTimes?.lunchPosition === 'after_3' &&
      saved.periodTimes?.lunch === '11:30 - 12:30' &&
      saved.periodTimes?.p4 === '12:30 - 13:30';

    return {
      title: saved?.title || DEFAULT_TEACHING_SCHEDULE.title,
      layoutVersion: 2,
      periodTimes: isUneditedV1Default
        ? { ...DEFAULT_TEACHING_PERIOD_TIMES }
        : {
            ...DEFAULT_TEACHING_PERIOD_TIMES,
            ...(saved?.periodTimes || {})
          },
      cells: saved?.cells ? { ...saved.cells } : { ...DEFAULT_TEACHING_SCHEDULE.cells }
    };
  }, [settings.teaching_schedule]);

  const columns: PeriodSlotItem[] = useMemo(() => {
    const p1: PeriodSlotItem = { kind: 'period', periodNum: 1, timeKey: 'p1', label: 'คาบที่ 1' };
    const p2: PeriodSlotItem = { kind: 'period', periodNum: 2, timeKey: 'p2', label: 'คาบที่ 2' };
    const p3: PeriodSlotItem = { kind: 'period', periodNum: 3, timeKey: 'p3', label: 'คาบที่ 3' };
    const p4: PeriodSlotItem = { kind: 'period', periodNum: 4, timeKey: 'p4', label: 'คาบที่ 4' };
    const p5: PeriodSlotItem = { kind: 'period', periodNum: 5, timeKey: 'p5', label: 'คาบที่ 5' };
    const p6: PeriodSlotItem = { kind: 'period', periodNum: 6, timeKey: 'p6', label: 'คาบที่ 6' };
    const lunch: PeriodSlotItem = {
      kind: 'lunch',
      label: schedule.periodTimes.lunchLabel || 'พักกลางวัน'
    };

    if (schedule.periodTimes.lunchPosition === 'after_4') {
      return [p1, p2, p3, p4, lunch, p5, p6];
    }
    return [p1, p2, p3, lunch, p4, p5, p6];
  }, [schedule.periodTimes.lunchLabel, schedule.periodTimes.lunchPosition]);

  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTimes, setDraftTimes] = useState<TeachingPeriodTimes>(DEFAULT_TEACHING_PERIOD_TIMES);

  const openTimeModal = () => {
    setDraftTitle(schedule.title || DEFAULT_TEACHING_SCHEDULE.title || '');
    setDraftTimes({ ...schedule.periodTimes });
    setTimeModalOpen(true);
  };

  const handleSaveTimes = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: TeachingSchedule = {
      ...schedule,
      title: draftTitle.trim() || DEFAULT_TEACHING_SCHEDULE.title,
      layoutVersion: 2,
      periodTimes: {
        p1: draftTimes.p1.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p1,
        p2: draftTimes.p2.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p2,
        p3: draftTimes.p3.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p3,
        p4: draftTimes.p4.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p4,
        lunch: draftTimes.lunch.trim() || DEFAULT_TEACHING_PERIOD_TIMES.lunch,
        p5: draftTimes.p5.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p5,
        p6: draftTimes.p6.trim() || DEFAULT_TEACHING_PERIOD_TIMES.p6,
        lunchLabel: draftTimes.lunchLabel.trim() || 'พักกลางวัน',
        lunchPosition: draftTimes.lunchPosition === 'after_3' ? 'after_3' : 'after_4'
      }
    };
    updateSettings({ teaching_schedule: updated });
    setTimeModalOpen(false);
    showToast('บันทึกเวลาคาบที่ 1-6 และพักกลางวันเรียบร้อยแล้ว', 'success');
  };

  const handleResetDefaultTimes = () => {
    setDraftTimes({ ...DEFAULT_TEACHING_PERIOD_TIMES });
  };

  const [editingCell, setEditingCell] = useState<{
    day: DayConfig;
    periodNum: 1 | 2 | 3 | 4 | 5 | 6;
    timeText: string;
  } | null>(null);
  const [cellSubject, setCellSubject] = useState('');
  const [cellRoom, setCellRoom] = useState('');
  const [cellTeacher, setCellTeacher] = useState('');
  const [cellColor, setCellColor] = useState('emerald');

  const openCellModal = (day: DayConfig, periodNum: 1 | 2 | 3 | 4 | 5 | 6, timeText: string) => {
    const key = `${day.key}_${periodNum}`;
    const existing = schedule.cells[key];
    setEditingCell({ day, periodNum, timeText });
    setCellSubject(existing?.subject || '');
    setCellRoom(existing?.room || '');
    setCellTeacher(existing?.teacher || '');
    setCellColor(existing?.color || 'emerald');
  };

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    const key = `${editingCell.day.key}_${editingCell.periodNum}`;
    const nextCells = { ...schedule.cells };

    if (!cellSubject.trim()) {
      delete nextCells[key];
    } else {
      const nextCell: TeachingScheduleCell = {
        subject: cellSubject.trim(),
        color: cellColor
      };
      if (cellRoom.trim()) nextCell.room = cellRoom.trim();
      if (cellTeacher.trim()) nextCell.teacher = cellTeacher.trim();
      nextCells[key] = nextCell;
    }

    updateSettings({
      teaching_schedule: {
        ...schedule,
        cells: nextCells
      }
    });
    setEditingCell(null);
    showToast(`อัปเดตตาราง ${editingCell.day.label} คาบที่ ${editingCell.periodNum} แล้ว`, 'success');
  };

  const handleClearCell = () => {
    if (!editingCell) return;
    const key = `${editingCell.day.key}_${editingCell.periodNum}`;
    const nextCells = { ...schedule.cells };
    delete nextCells[key];
    updateSettings({
      teaching_schedule: {
        ...schedule,
        cells: nextCells
      }
    });
    setEditingCell(null);
    showToast(`ล้างข้อมูล ${editingCell.day.label} คาบที่ ${editingCell.periodNum} แล้ว`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Control Toolbar Card */}
      <div className="no-print bg-white rounded-[20px] p-4 sm:p-5 border-2 border-[#A7D8F5]/70 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-11 h-11 rounded-[14px] bg-[#FFF9E2] border border-[#FFE69A] text-amber-700 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[#334155]">
              ตารางคาบสอน (วันจันทร์ - วันศุกร์ จำนวน 6 คาบ)
            </h2>
            <p className="text-xs text-slate-500">
              แตะที่ช่องรายวิชาเพื่อแก้ไขวิชา หรือกดปุ่ม &ldquo;แก้ไขเวลา คาบที่ 1-6 และพักกลางวัน&rdquo;
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openTimeModal}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] border border-[#38BDF8] rounded-[14px] shadow-xs transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <Clock className="w-4 h-4" />
            <span>แก้ไขเวลา คาบที่ 1-6 และพักกลางวัน</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#334155] bg-[#FFF9E2] hover:bg-[#FFE69A]/70 rounded-[14px] border border-[#FFE69A] transition-colors cursor-pointer"
            title="พิมพ์ตารางคาบสอน / บันทึกเป็น PDF"
          >
            <Printer className="w-4 h-4 text-amber-700" />
            <span>พิมพ์</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportElementToWord(
                'attendance-teaching-schedule',
                `ตารางคาบสอน_จันทร์-ศุกร์_ปีการศึกษา_${settings.academic_year || '2569'}`,
                { isLandscape: true }
              )
            }
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-purple-950 bg-[#EDE8FF] hover:bg-[#D8C9FF]/70 rounded-[14px] border border-[#D8C9FF] transition-colors cursor-pointer shadow-2xs"
            title="ส่งออกและเปิดเอกสารด้วย Microsoft Word (.doc)"
          >
            <FileText className="w-4 h-4 text-purple-700" />
            <span>Word</span>
          </button>
        </div>
      </div>

      {/* Printable & Word-Exportable Schedule Card */}
      <div
        id="attendance-teaching-schedule"
        className="bg-white rounded-[20px] border-2 border-[#A7D8F5]/70 shadow-xs overflow-hidden"
      >
        {/* Schedule Document Header */}
        <div className="p-4 sm:p-6 border-b border-[#A7D8F5]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#E8F6FE]/70 via-white to-[#FFF9E2]/60">
          <div>
            <h3 className="text-base sm:text-xl font-semibold text-[#334155]">
              {schedule.title || 'ตารางคาบสอน ประจำสัปดาห์ ชั้น ป.5/1'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
              {settings.school_name} · ภาคเรียนที่ {settings.academic_term || '1'} ปีการศึกษา {settings.academic_year || '2569'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#E8F6FE] text-[#0c4a6e] font-medium border border-[#A7D8F5]">
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              <span>วันจันทร์ - วันศุกร์ · 6 คาบเรียน</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#FFF9E2] text-amber-950 font-medium border border-[#FFE69A]">
              <Utensils className="w-3.5 h-3.5 text-amber-700" />
              <span>
                {schedule.periodTimes.lunchLabel || 'พักกลางวัน'}: {schedule.periodTimes.lunch}
              </span>
            </span>
          </div>
        </div>

        {/* Responsive Schedule Table */}
        <div className="overflow-x-auto p-3 sm:p-5">
          <table className="w-full min-w-[920px] border-collapse border border-[#A7D8F5] text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#E8F6FE]/80 text-[#334155]">
                <th
                  scope="col"
                  className="border border-[#A7D8F5] py-3 px-3 text-center font-semibold w-28 sm:w-32 bg-[#E8F6FE]"
                >
                  <div className="text-xs sm:text-sm text-[#334155]">วัน / คาบ</div>
                  <div className="text-[11px] font-normal text-sky-700 mt-0.5">เวลาเรียน</div>
                </th>

                {columns.map((col, idx) => {
                  if (col.kind === 'lunch') {
                    return (
                      <th
                        key={`col_lunch_${idx}`}
                        scope="col"
                        onClick={openTimeModal}
                        title="คลิกเพื่อแก้ไขเวลาพักกลางวัน"
                        className="border border-[#A7D8F5] py-3 px-2 text-center bg-[#FFF9E2] hover:bg-[#FFE69A]/70 transition-colors cursor-pointer w-28 sm:w-32"
                      >
                        <div className="flex items-center justify-center gap-1 font-semibold text-amber-950 text-xs sm:text-sm">
                          <Utensils className="w-3.5 h-3.5 text-amber-600 no-print" />
                          <span>{col.label}</span>
                        </div>
                        <div className="text-[11px] font-medium text-amber-800 mt-1 whitespace-nowrap">
                          {schedule.periodTimes.lunch}
                        </div>
                      </th>
                    );
                  }

                  const timeText = schedule.periodTimes[col.timeKey];
                  return (
                    <th
                      key={`col_p_${col.periodNum}`}
                      scope="col"
                      onClick={openTimeModal}
                      title={`คลิกเพื่อแก้ไขเวลา ${col.label}`}
                      className="border border-[#A7D8F5] py-3 px-2 text-center bg-[#FFFCF4] hover:bg-[#E8F6FE] transition-colors cursor-pointer min-w-[115px]"
                    >
                      <div className="font-semibold text-[#334155] text-xs sm:text-sm">{col.label}</div>
                      <div className="text-[11px] font-medium text-sky-700 mt-1 whitespace-nowrap">{timeText}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {DAYS_OF_WEEK.map((day, dayIndex) => (
                <tr key={day.key} className="hover:bg-[#FFFCF4]/60 transition-colors">
                  {/* Day Name Column */}
                  <td className={`border border-[#A7D8F5] py-3.5 px-3 text-center font-semibold ${day.rowBg}`}>
                    <span
                      className={`inline-block px-3 py-1 rounded-[12px] text-xs sm:text-sm font-semibold border ${day.badgeBg} ${day.badgeText} ${day.badgeBorder}`}
                    >
                      {day.label}
                    </span>
                  </td>

                  {/* Periods & Lunch Break */}
                  {columns.map((col, colIdx) => {
                    if (col.kind === 'lunch') {
                      if (dayIndex !== 0) return null;
                      return (
                        <td
                          key={`lunch_cell_${colIdx}`}
                          rowSpan={DAYS_OF_WEEK.length}
                          onClick={openTimeModal}
                          title="คลิกเพื่อแก้ไขเวลาพักกลางวัน"
                          className="border border-[#A7D8F5] bg-[#FFF9E2]/80 hover:bg-[#FFE69A]/50 transition-colors text-center align-middle px-2 py-4 cursor-pointer"
                        >
                          <div className="flex flex-col items-center justify-center gap-1.5 text-amber-950">
                            <Utensils className="w-5 h-5 text-amber-600 no-print" />
                            <span className="font-semibold text-xs sm:text-sm">
                              {schedule.periodTimes.lunchLabel || 'พักกลางวัน'}
                            </span>
                            <span className="text-[11px] font-medium text-amber-800 whitespace-nowrap">
                              {schedule.periodTimes.lunch}
                            </span>
                          </div>
                        </td>
                      );
                    }

                    const cellKey = `${day.key}_${col.periodNum}`;
                    const cell = schedule.cells[cellKey];
                    const colorMeta = getColorMeta(cell?.color);
                    const timeText = schedule.periodTimes[col.timeKey];

                    return (
                      <td
                        key={cellKey}
                        onClick={() => openCellModal(day, col.periodNum, timeText)}
                        title={`คลิกเพื่อแก้ไขรายวิชา ${day.label} คาบที่ ${col.periodNum}`}
                        className="border border-[#A7D8F5] p-1.5 sm:p-2 align-middle text-center cursor-pointer group hover:bg-[#E8F6FE]/50 transition-colors"
                      >
                        {cell && cell.subject ? (
                          <div
                            className={`rounded-[14px] border px-2 py-2.5 min-h-[68px] flex flex-col items-center justify-center gap-0.5 transition-all group-hover:shadow-xs ${colorMeta.cellClass}`}
                          >
                            <div className="font-semibold text-xs sm:text-sm leading-snug break-words">
                              {cell.subject}
                            </div>
                            {cell.room && (
                              <div className="text-[11px] opacity-85 font-medium">ห้อง {cell.room}</div>
                            )}
                            {cell.teacher && (
                              <div className="text-[10px] opacity-80 font-normal">{cell.teacher}</div>
                            )}
                            <span className="no-print mt-1 inline-flex items-center gap-1 text-[10px] font-medium opacity-0 group-hover:opacity-85 transition-opacity">
                              <Edit3 className="w-2.5 h-2.5" />
                              แก้ไข
                            </span>
                          </div>
                        ) : (
                          <div className="rounded-[14px] border border-dashed border-[#A7D8F5] px-2 py-2.5 min-h-[68px] flex flex-col items-center justify-center text-slate-400 group-hover:border-[#65C7F7] group-hover:text-sky-700 transition-colors">
                            <span className="text-xs font-medium">-</span>
                            <span className="no-print text-[10px] font-medium mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              + เพิ่มวิชา
                            </span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sign-off Footer for Print & Word */}
        <div className="p-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-xs mt-2">
          <div className="space-y-1">
            <p className="text-slate-500">ลงชื่อ..................................................</p>
            <p className="font-semibold text-[#334155]">({settings.signatory1_name || 'ครูประจำชั้น'})</p>
            <p className="text-slate-500">{settings.signatory1_title || 'ครูประจำชั้น ป.5/1'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500">ลงชื่อ..................................................</p>
            <p className="font-semibold text-[#334155]">({settings.signatory2_name || 'หัวหน้ากลุ่มงาน'})</p>
            <p className="text-slate-500">{settings.signatory2_title || 'หัวหน้ากลุ่มงานกิจการนักเรียน'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500">ลงชื่อ..................................................</p>
            <p className="font-semibold text-[#334155]">({settings.signatory3_name || 'ผู้อำนวยการโรงเรียน'})</p>
            <p className="text-slate-500">{settings.signatory3_title || 'ผู้อำนวยการโรงเรียนบ้านยะบะ(อุปการวิทยา)'}</p>
          </div>
        </div>
      </div>

      {/* MODAL 1: แก้ไขเวลา คาบที่ 1-6 และ พักกลางวัน */}
      {timeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#334155]/45 backdrop-blur-xs p-4"
          onClick={() => setTimeModalOpen(false)}
        >
          <div
            className="bg-white rounded-[20px] shadow-xl border-2 border-[#A7D8F5] w-full max-w-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#A7D8F5]/50 flex items-center justify-between sticky top-0 bg-gradient-to-r from-[#E8F6FE] to-[#FFF9E2] z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[14px] bg-white border border-[#A7D8F5] text-sky-700 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-[#334155]">
                    แก้ไขเวลา คาบที่ 1-6 และพักกลางวัน
                  </h3>
                  <p className="text-xs text-slate-600">
                    กำหนดช่วงเวลาเรียนแต่ละคาบและตำแหน่งเวลาพักกลางวัน
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTimeModalOpen(false)}
                className="p-2 rounded-[14px] text-slate-500 hover:text-[#334155] hover:bg-white/70 transition-colors cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTimes} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  ชื่อหัวตารางคาบสอน
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="เช่น ตารางคาบสอน ประจำสัปดาห์ ชั้น ป.5/1"
                  className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3.5 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-sky-800">
                  {draftTimes.lunchPosition === 'after_3'
                    ? 'ช่วงเช้า (คาบที่ 1 - 3)'
                    : 'ช่วงเช้า (คาบที่ 1 - 4)'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 1</label>
                    <input
                      type="text"
                      value={draftTimes.p1}
                      onChange={(e) => setDraftTimes({ ...draftTimes, p1: e.target.value })}
                      placeholder="08:30 - 09:30"
                      className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 2</label>
                    <input
                      type="text"
                      value={draftTimes.p2}
                      onChange={(e) => setDraftTimes({ ...draftTimes, p2: e.target.value })}
                      placeholder="09:30 - 10:30"
                      className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 3</label>
                    <input
                      type="text"
                      value={draftTimes.p3}
                      onChange={(e) => setDraftTimes({ ...draftTimes, p3: e.target.value })}
                      placeholder="10:30 - 11:30"
                      className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                    />
                  </div>
                  {draftTimes.lunchPosition !== 'after_3' && (
                    <div>
                      <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 4</label>
                      <input
                        type="text"
                        value={draftTimes.p4}
                        onChange={(e) => setDraftTimes({ ...draftTimes, p4: e.target.value })}
                        placeholder="11:30 - 12:30"
                        className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#FFF9E2] border border-[#FFE69A] rounded-[16px] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
                  <Utensils className="w-4 h-4 text-amber-600" />
                  <span>ตั้งค่าเวลาพักกลางวัน</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-950 mb-1">ข้อความช่วงพัก</label>
                    <input
                      type="text"
                      value={draftTimes.lunchLabel}
                      onChange={(e) => setDraftTimes({ ...draftTimes, lunchLabel: e.target.value })}
                      placeholder="พักกลางวัน"
                      className="w-full bg-white border border-[#FFE69A] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-950 mb-1">เวลาพักกลางวัน</label>
                    <input
                      type="text"
                      value={draftTimes.lunch}
                      onChange={(e) => setDraftTimes({ ...draftTimes, lunch: e.target.value })}
                      placeholder="12:30 - 13:30"
                      className="w-full bg-white border border-[#FFE69A] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-950 mb-1">ตำแหน่งพักกลางวัน</label>
                    <select
                      value={draftTimes.lunchPosition}
                      onChange={(e) =>
                        setDraftTimes({
                          ...draftTimes,
                          lunchPosition: e.target.value === 'after_3' ? 'after_3' : 'after_4'
                        })
                      }
                      className="w-full bg-white border border-[#FFE69A] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
                    >
                      <option value="after_4">หลังคาบที่ 4 (คาบ 1-4 พัก คาบ 5-6)</option>
                      <option value="after_3">หลังคาบที่ 3 (คาบ 1-3 พัก คาบ 4-6)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-purple-900">
                  {draftTimes.lunchPosition === 'after_3'
                    ? 'ช่วงบ่าย (คาบที่ 4 - 6)'
                    : 'ช่วงบ่าย (คาบที่ 5 - 6)'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {draftTimes.lunchPosition === 'after_3' && (
                    <div>
                      <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 4</label>
                      <input
                        type="text"
                        value={draftTimes.p4}
                        onChange={(e) => setDraftTimes({ ...draftTimes, p4: e.target.value })}
                        placeholder="12:30 - 13:30"
                        className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 5</label>
                    <input
                      type="text"
                      value={draftTimes.p5}
                      onChange={(e) => setDraftTimes({ ...draftTimes, p5: e.target.value })}
                      placeholder="13:30 - 14:30"
                      className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">เวลา คาบที่ 6</label>
                    <input
                      type="text"
                      value={draftTimes.p6}
                      onChange={(e) => setDraftTimes({ ...draftTimes, p6: e.target.value })}
                      placeholder="14:30 - 15:30"
                      className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaultTimes}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] bg-[#FFFCF4] hover:bg-[#FFF9E2] border border-[#FFE69A] rounded-[14px] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>คืนค่าเวลาเริ่มต้น</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimeModalOpen(false)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] transition-colors cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] border border-[#38BDF8] rounded-[14px] shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>บันทึกเวลา</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: แก้ไขรายวิชาในคาบสอน */}
      {editingCell && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#334155]/45 backdrop-blur-xs p-4"
          onClick={() => setEditingCell(null)}
        >
          <div
            className="bg-white rounded-[20px] shadow-xl border-2 border-[#A7D8F5] w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#A7D8F5]/50 flex items-center justify-between sticky top-0 bg-gradient-to-r from-[#E8F6FE] to-[#FFE8EF]/60 z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[14px] bg-white border border-[#A7D8F5] text-sky-700 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-[#334155]">
                    แก้ไขวิชาสอน · {editingCell.day.label} คาบที่ {editingCell.periodNum}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium">เวลา {editingCell.timeText}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="p-2 rounded-[14px] text-slate-500 hover:text-[#334155] hover:bg-white/70 transition-colors cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCell} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  เลือกวิชาด่วน (หรือพิมพ์ชื่อวิชาด้านล่าง)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_PRESETS.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setCellSubject(subj)}
                      className={`px-2.5 py-1 rounded-[12px] text-xs font-medium border transition-all cursor-pointer ${
                        cellSubject === subj
                          ? 'bg-[#65C7F7] text-[#0c4a6e] font-semibold border-[#38BDF8] shadow-2xs'
                          : 'bg-[#FFFCF4] text-[#334155] border-[#A7D8F5]/60 hover:bg-[#E8F6FE]'
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">ชื่อวิชา / กิจกรรม</label>
                <input
                  type="text"
                  value={cellSubject}
                  onChange={(e) => setCellSubject(e.target.value)}
                  placeholder="ระบุชื่อรายวิชา หรือกิจกรรม..."
                  className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3.5 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    ห้องเรียน / ระดับชั้น (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={cellRoom}
                    onChange={(e) => setCellRoom(e.target.value)}
                    placeholder="เช่น ป.5/1, ห้องวิทย์"
                    className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    ครูผู้สอน (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={cellTeacher}
                    onChange={(e) => setCellTeacher(e.target.value)}
                    placeholder="เช่น ครูสมชาย"
                    className="w-full bg-[#FFFCF4] border border-[#A7D8F5] rounded-[12px] px-3 py-2 text-sm text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">สีแถบรายวิชา</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCellColor(opt.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[12px] text-xs font-medium border transition-all cursor-pointer ${
                        cellColor === opt.id
                          ? 'ring-2 ring-[#65C7F7] border-[#38BDF8] bg-white shadow-2xs'
                          : 'border-slate-200 bg-[#FFFCF4] hover:bg-white'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${opt.dotClass}`} />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleClearCell}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-900 bg-[#FFE8EF] hover:bg-[#FFBFD3] border border-[#FFBFD3] rounded-[14px] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ล้างช่องนี้</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCell(null)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-[14px] transition-colors cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-medium text-[#0c4a6e] bg-[#65C7F7] hover:bg-[#4cb9f2] border border-[#38BDF8] rounded-[14px] shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>บันทึกรายวิชา</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
