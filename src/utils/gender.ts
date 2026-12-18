export type Gender = 'male' | 'female' | 'other';

/**
 * Detects gender from Thai student name prefix or content
 * ด.ช. / เด็กชาย / นาย -> male
 * ด.ญ. / เด็กหญิง / นางสาว / น.ส. -> female
 */
export const getStudentGender = (name: string = ''): Gender => {
  const trimmed = name.trim();
  if (
    trimmed.startsWith('ด.ช.') ||
    trimmed.startsWith('ด.ช ') ||
    trimmed.startsWith('เด็กชาย') ||
    trimmed.startsWith('นาย')
  ) {
    return 'male';
  }
  if (
    trimmed.startsWith('ด.ญ.') ||
    trimmed.startsWith('ด.ญ ') ||
    trimmed.startsWith('เด็กหญิง') ||
    trimmed.startsWith('นางสาว') ||
    trimmed.startsWith('น.ส.') ||
    trimmed.startsWith('น.ส ')
  ) {
    return 'female';
  }
  return 'other';
};

export const getGenderStyles = (gender: Gender) => {
  if (gender === 'male') {
    return {
      label: 'ชาย',
      icon: '',
      textClass: 'text-[#1e4976] font-semibold',
      bgLight: 'bg-[#A7D8F5]/25',
      borderClass: 'border-[#A7D8F5]',
      badgeClass: 'bg-[#A7D8F5]/45 text-[#1e4976] border-[#65C7F7]/60',
      chipInactive: 'bg-[#A7D8F5]/25 text-[#334155] border-[#A7D8F5] hover:border-[#65C7F7] hover:bg-[#A7D8F5]/45 shadow-2xs',
      chipActive: 'bg-[#38AEE6] text-white border-[#0284c7] shadow-xs ring-2 ring-[#A7D8F5]',
      avatarClass: 'bg-[#A7D8F5]/55 text-[#1e4976] border border-[#65C7F7]/60',
      noBadgeClass: 'bg-[#A7D8F5]/60 text-[#1e4976] border border-[#65C7F7]/60 font-semibold',
      rowClass: 'hover:bg-[#A7D8F5]/20'
    };
  }
  if (gender === 'female') {
    return {
      label: 'หญิง',
      icon: '',
      textClass: 'text-[#9d2b53] font-semibold',
      bgLight: 'bg-[#FFBFD3]/25',
      borderClass: 'border-[#FFBFD3]',
      badgeClass: 'bg-[#FFBFD3]/45 text-[#9d2b53] border-pink-300',
      chipInactive: 'bg-[#FFBFD3]/25 text-[#334155] border-[#FFBFD3] hover:border-pink-400 hover:bg-[#FFBFD3]/45 shadow-2xs',
      chipActive: 'bg-rose-400 text-white border-rose-500 shadow-xs ring-2 ring-[#FFBFD3]',
      avatarClass: 'bg-[#FFBFD3]/55 text-[#9d2b53] border border-pink-300',
      noBadgeClass: 'bg-[#FFBFD3]/60 text-[#9d2b53] border border-pink-300 font-semibold',
      rowClass: 'hover:bg-[#FFBFD3]/20'
    };
  }
  return {
    label: 'ทั่วไป',
    icon: '',
    textClass: 'text-[#334155] font-semibold',
    bgLight: 'bg-[#FFFCF4]',
    borderClass: 'border-[#D8C9FF]',
    badgeClass: 'bg-[#D8C9FF]/40 text-[#334155] border-[#D8C9FF]',
    chipInactive: 'bg-white text-[#334155] border-[#A7D8F5]/70 hover:bg-[#FFFCF4] shadow-2xs',
    chipActive: 'bg-[#65C7F7] text-[#334155] border-sky-400 shadow-xs',
    avatarClass: 'bg-[#D8C9FF]/45 text-[#334155] border border-[#D8C9FF]',
    noBadgeClass: 'bg-[#D8C9FF]/50 text-[#334155] border border-[#D8C9FF]',
    rowClass: 'hover:bg-[#A7D8F5]/15'
  };
};
