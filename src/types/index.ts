export type RecordType = 'student' | 'merit' | 'demerit' | 'user' | 'attendance';
export type UserRole = 'admin' | 'user';
export type BehaviorCategory = 'merit' | 'demerit';
export type AttendanceStatus = 'present' | 'late' | 'personal_leave' | 'sick' | 'absent';

export interface AttendanceRecord {
  id: string; // `${date}_${student_id}`
  date: string; // YYYY-MM-DD
  student_id: string;
  student_no: number;
  student_name: string;
  student_class: string;
  status: AttendanceStatus;
  note?: string;
  recorded_by: string;
  created_at: number;
  updated_at: number;
}

export interface AttendanceStatusConfig {
  status: AttendanceStatus;
  label: string;
  shortLabel: string;
  badgeClass: string;
  bgLight: string;
  borderClass: string;
  textClass: string;
  activeButtonClass: string;
  inactiveButtonClass: string;
}

export const ATTENDANCE_STATUS_MAP: Record<AttendanceStatus, AttendanceStatusConfig> = {
  present: {
    status: 'present',
    label: 'มาเรียน',
    shortLabel: 'มา',
    badgeClass: 'bg-[#B8E8CE]/60 text-emerald-900 border-[#8ad6ae]',
    bgLight: 'bg-[#B8E8CE]/30',
    borderClass: 'border-[#B8E8CE]',
    textClass: 'text-emerald-800',
    activeButtonClass: 'bg-emerald-500 text-white border-emerald-600 shadow-xs ring-2 ring-[#B8E8CE] font-semibold',
    inactiveButtonClass: 'bg-white text-[#334155] border-[#A7D8F5]/60 hover:bg-[#B8E8CE]/35 hover:border-emerald-300'
  },
  late: {
    status: 'late',
    label: 'มาสาย',
    shortLabel: 'สาย',
    badgeClass: 'bg-[#FFE69A]/70 text-amber-900 border-amber-300',
    bgLight: 'bg-[#FFE69A]/35',
    borderClass: 'border-[#FFE69A]',
    textClass: 'text-amber-800',
    activeButtonClass: 'bg-amber-500 text-white border-amber-600 shadow-xs ring-2 ring-[#FFE69A] font-semibold',
    inactiveButtonClass: 'bg-white text-[#334155] border-[#A7D8F5]/60 hover:bg-[#FFE69A]/40 hover:border-amber-300'
  },
  personal_leave: {
    status: 'personal_leave',
    label: 'ลากิจ',
    shortLabel: 'ลากิจ',
    badgeClass: 'bg-[#A7D8F5]/60 text-sky-900 border-[#65C7F7]',
    bgLight: 'bg-[#A7D8F5]/25',
    borderClass: 'border-[#A7D8F5]',
    textClass: 'text-sky-800',
    activeButtonClass: 'bg-[#38AEE6] text-white border-sky-600 shadow-xs ring-2 ring-[#A7D8F5] font-semibold',
    inactiveButtonClass: 'bg-white text-[#334155] border-[#A7D8F5]/60 hover:bg-[#A7D8F5]/35 hover:border-[#65C7F7]'
  },
  sick: {
    status: 'sick',
    label: 'ป่วย',
    shortLabel: 'ป่วย',
    badgeClass: 'bg-[#D8C9FF]/60 text-purple-900 border-purple-300',
    bgLight: 'bg-[#D8C9FF]/30',
    borderClass: 'border-[#D8C9FF]',
    textClass: 'text-purple-800',
    activeButtonClass: 'bg-purple-500 text-white border-purple-600 shadow-xs ring-2 ring-[#D8C9FF] font-semibold',
    inactiveButtonClass: 'bg-white text-[#334155] border-[#A7D8F5]/60 hover:bg-[#D8C9FF]/35 hover:border-purple-300'
  },
  absent: {
    status: 'absent',
    label: 'ขาดเรียน',
    shortLabel: 'ขาด',
    badgeClass: 'bg-[#FFBFD3]/70 text-rose-900 border-rose-300',
    bgLight: 'bg-[#FFBFD3]/30',
    borderClass: 'border-[#FFBFD3]',
    textClass: 'text-rose-800',
    activeButtonClass: 'bg-rose-500 text-white border-rose-600 shadow-xs ring-2 ring-[#FFBFD3] font-semibold',
    inactiveButtonClass: 'bg-white text-[#334155] border-[#A7D8F5]/60 hover:bg-[#FFBFD3]/35 hover:border-rose-300'
  }
};

export interface Student {
  id: string;
  student_no: number;
  student_name: string;
  student_class: string;
  created_at: number;
}

export interface BehaviorRecord {
  id: string;
  type: 'merit' | 'demerit';
  category: BehaviorCategory;
  student_id: string;
  student_no: number;
  student_name: string;
  student_class: string;
  behavior: string;
  score: number; // 1-100
  record_date: string; // YYYY-MM-DD
  record_time: string; // HH:MM
  recorded_by: string; // Teacher or Admin name
  created_at: number;
}

export interface UserAccount {
  id: string;
  type: 'user';
  username: string;
  password: string;
  role: UserRole;
  name: string;
  created_at: number;
  is_default_admin?: boolean;
}

export type ScheduleDayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface TeachingPeriodTimes {
  p1: string;
  p2: string;
  p3: string;
  lunch: string;
  p4: string;
  p5: string;
  p6: string;
  lunchLabel: string;
  lunchPosition: 'after_3' | 'after_4';
}

export interface TeachingScheduleCell {
  subject: string;
  room?: string;
  teacher?: string;
  color?: string;
}

export interface TeachingSchedule {
  title?: string;
  layoutVersion?: number;
  periodTimes: TeachingPeriodTimes;
  cells: Record<string, TeachingScheduleCell>;
}

export interface AppSettings {
  system_name: string;
  system_description?: string;
  school_name: string;
  academic_year: string;
  academic_years?: string[];
  academic_term: string;
  bg_color: string;
  surface_color: string;
  text_color: string;
  primary_color: string;
  secondary_color: string;
  font_size: number;
  top3_bg_type?: 'preset' | 'gradient' | 'solid';
  top3_bg_preset?: string;
  top3_bg_color?: string;
  top3_bg_color_end?: string;
  signatory1_title?: string;
  signatory1_name?: string;
  signatory2_title?: string;
  signatory2_name?: string;
  signatory3_title?: string;
  signatory3_name?: string;
  merit_behaviors?: string[];
  demerit_behaviors?: string[];
  teaching_schedule?: TeachingSchedule;
}

export interface Top3ColorPreset {
  id: string;
  name: string;
  fromColor: string;
  toColor: string;
  glowColor: string;
  badgeClass: string;
  isLight?: boolean;
}

export const TOP3_COLOR_PRESETS: Top3ColorPreset[] = [
  {
    id: 'sky_pastel',
    name: 'ฟ้าพาสเทลสดใส (ค่าเริ่มต้น)',
    fromColor: '#E0F4FF',
    toColor: '#A7D8F5',
    glowColor: 'rgba(101, 199, 247, 0.35)',
    badgeClass: 'bg-white/80 text-[#334155] border-[#65C7F7]/60',
    isLight: true
  },
  {
    id: 'pastel_rainbow',
    name: 'ฟ้าชมพูแสนน่ารัก (Kawaii)',
    fromColor: '#A7D8F5',
    toColor: '#FFBFD3',
    glowColor: 'rgba(255, 230, 154, 0.45)',
    badgeClass: 'bg-white/80 text-[#334155] border-white',
    isLight: true
  },
  {
    id: 'pastel_sunshine',
    name: 'เหลืองพีชอบอุ่น (Sunshine)',
    fromColor: '#FFE69A',
    toColor: '#FFD2B5',
    glowColor: 'rgba(255, 255, 255, 0.5)',
    badgeClass: 'bg-white/80 text-[#334155] border-amber-300/70',
    isLight: true
  },
  {
    id: 'pastel_mint',
    name: 'เขียวมิ้นต์สดชื่น (Mint)',
    fromColor: '#B8E8CE',
    toColor: '#A7D8F5',
    glowColor: 'rgba(255, 255, 255, 0.4)',
    badgeClass: 'bg-white/80 text-[#334155] border-emerald-300/70',
    isLight: true
  },
  {
    id: 'pastel_lavender',
    name: 'ลาเวนเดอร์พาสเทล (Lavender)',
    fromColor: '#D8C9FF',
    toColor: '#FFBFD3',
    glowColor: 'rgba(255, 255, 255, 0.45)',
    badgeClass: 'bg-white/80 text-[#334155] border-purple-300/70',
    isLight: true
  },
  {
    id: 'emerald',
    name: 'เขียวมรกต (คลาสสิก)',
    fromColor: '#064e3b', // emerald-900
    toColor: '#022c22', // emerald-950
    glowColor: 'rgba(16, 185, 129, 0.15)',
    badgeClass: 'bg-emerald-800/60 text-emerald-200 border-emerald-700/50',
    isLight: false
  },
  {
    id: 'indigo',
    name: 'น้ำเงินครามสง่างาม (Royal Indigo)',
    fromColor: '#1e1b4b', // indigo-950
    toColor: '#0f172a', // slate-900
    glowColor: 'rgba(99, 102, 241, 0.2)',
    badgeClass: 'bg-indigo-800/60 text-indigo-200 border-indigo-700/50',
    isLight: false
  },
  {
    id: 'ocean',
    name: 'น้ำเงินมหาสมุทร (Ocean Blue)',
    fromColor: '#0c4a6e', // sky-900
    toColor: '#172554', // blue-950
    glowColor: 'rgba(14, 165, 233, 0.2)',
    badgeClass: 'bg-sky-800/60 text-sky-200 border-sky-700/50',
    isLight: false
  },
  {
    id: 'purple',
    name: 'ม่วงราชาพรีเมียม (Royal Purple)',
    fromColor: '#3b0764', // purple-950
    toColor: '#1e1b4b', // indigo-950
    glowColor: 'rgba(168, 85, 247, 0.2)',
    badgeClass: 'bg-purple-800/60 text-purple-200 border-purple-700/50',
    isLight: false
  },
  {
    id: 'rose',
    name: 'แดงทับทิมหรูหรา (Ruby Crimson)',
    fromColor: '#4c0519', // rose-950
    toColor: '#1c1917', // stone-900
    glowColor: 'rgba(244, 63, 94, 0.2)',
    badgeClass: 'bg-rose-800/60 text-rose-200 border-rose-700/50',
    isLight: false
  },
  {
    id: 'amber',
    name: 'ทองอำพันประกาย (Golden Amber)',
    fromColor: '#451a03', // amber-950
    toColor: '#1c1917', // stone-900
    glowColor: 'rgba(245, 158, 11, 0.2)',
    badgeClass: 'bg-amber-800/60 text-amber-200 border-amber-700/50',
    isLight: false
  },
  {
    id: 'dark',
    name: 'ดำคาร์บอนโมเดิร์น (Midnight Black)',
    fromColor: '#0f172a', // slate-900
    toColor: '#000000', // black
    glowColor: 'rgba(255, 255, 255, 0.1)',
    badgeClass: 'bg-slate-800/80 text-slate-200 border-slate-700/50',
    isLight: false
  },
  {
    id: 'teal',
    name: 'เขียวน้ำทะเลลึก (Deep Teal)',
    fromColor: '#134e4a', // teal-900
    toColor: '#022c22', // emerald-950
    glowColor: 'rgba(20, 184, 166, 0.2)',
    badgeClass: 'bg-teal-800/60 text-teal-200 border-teal-700/50',
    isLight: false
  },
  {
    id: 'sunset',
    name: 'อาทิตย์อัสดง (Sunset Twilight)',
    fromColor: '#581c87', // purple-900
    toColor: '#831843', // pink-900
    glowColor: 'rgba(236, 72, 153, 0.2)',
    badgeClass: 'bg-pink-800/60 text-pink-200 border-pink-700/50',
    isLight: false
  }
];

export interface StudentScoreSummary {
  student: Student;
  merit_score: number;
  demerit_score: number;
  net_score: number;
  merit_count: number;
  demerit_count: number;
  rank: number;
}

// 21 Preset Merit Behaviors
export const PRESET_MERIT_BEHAVIORS: string[] = [
  'มาเรียนตรงเวลา',
  'แต่งกายเรียบร้อย',
  'ช่วยเหลือเพื่อน',
  'ตั้งใจเรียน',
  'ทำการบ้านครบ',
  'รักษาความสะอาด',
  'มีมารยาทดี',
  'เข้าแถวเคารพธงชาติ',
  'ร่วมกิจกรรม',
  'มีน้ำใจ',
  'ซื่อสัตย์สุจริต',
  'รับผิดชอบหน้าที่',
  'เก็บของหายได้คืน',
  'ดูแลทรัพย์สินโรงเรียน',
  'เป็นผู้นำที่ดี',
  'อ่านหนังสือ',
  'ช่วยงานครู',
  'ประหยัดอดออม',
  'กล้าแสดงออก',
  'มีวินัย',
  'เคารพกติกา'
];

// 21 Preset Demerit Behaviors
export const PRESET_DEMERIT_BEHAVIORS: string[] = [
  'มาเรียนสาย',
  'ไม่ส่งการบ้าน',
  'แต่งกายไม่เรียบร้อย',
  'คุยในห้องเรียน',
  'ไม่ตั้งใจเรียน',
  'ทะเลาะกับเพื่อน',
  'พูดจาไม่สุภาพ',
  'ไม่เข้าแถว',
  'ขาดเรียน',
  'ทิ้งขยะไม่เป็นที่',
  'ใช้โทรศัพท์ในห้องเรียน',
  'ไม่รับผิดชอบหน้าที่',
  'ทำลายทรัพย์สินโรงเรียน',
  'รังแกเพื่อน',
  'โกหก',
  'ลอกการบ้าน',
  'หนีเรียน',
  'เล่นรุนแรง',
  'ไม่เชื่อฟังครู',
  'กินขนมในห้องเรียน',
  'ส่งเสียงดัง'
];

export const THAI_MONTHS = [
  { value: '01', label: 'มกราคม' },
  { value: '02', label: 'กุมภาพันธ์' },
  { value: '03', label: 'มีนาคม' },
  { value: '04', label: 'เมษายน' },
  { value: '05', label: 'พฤษภาคม' },
  { value: '06', label: 'มิถุนายน' },
  { value: '07', label: 'กรกฎาคม' },
  { value: '08', label: 'สิงหาคม' },
  { value: '09', label: 'กันยายน' },
  { value: '10', label: 'ตุลาคม' },
  { value: '11', label: 'พฤศจิกายน' },
  { value: '12', label: 'ธันวาคม' }
];
