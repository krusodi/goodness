import { AppSettings, TOP3_COLOR_PRESETS } from '../types';

export interface Top3StyleConfig {
  backgroundStyle: React.CSSProperties;
  glowColor: string;
  badgeClass: string;
  isLight: boolean;
}

function isHexLight(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

export function getTop3Style(settings: AppSettings): Top3StyleConfig {
  const bgType = settings.top3_bg_type || 'preset';

  if (bgType === 'solid') {
    const color = settings.top3_bg_color || '#A7D8F5';
    const isLight = isHexLight(color);
    return {
      backgroundStyle: { backgroundColor: color },
      glowColor: isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.12)',
      badgeClass: isLight
        ? 'bg-white/80 text-[#334155] border-white/90'
        : 'bg-white/15 text-white border-white/20',
      isLight
    };
  }

  if (bgType === 'gradient') {
    const fromColor = settings.top3_bg_color || '#E0F4FF';
    const toColor = settings.top3_bg_color_end || '#A7D8F5';
    const isLight = isHexLight(fromColor) && isHexLight(toColor);
    return {
      backgroundStyle: {
        background: `linear-gradient(135deg, ${fromColor} 0%, ${toColor} 100%)`
      },
      glowColor: isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.15)',
      badgeClass: isLight
        ? 'bg-white/80 text-[#334155] border-white/90'
        : 'bg-white/15 text-white border-white/20',
      isLight
    };
  }

  // Preset
  const presetId = settings.top3_bg_preset || 'sky_pastel';
  const found = TOP3_COLOR_PRESETS.find((p) => p.id === presetId) || TOP3_COLOR_PRESETS[0];
  const isLight = found.isLight ?? (isHexLight(found.fromColor) && isHexLight(found.toColor));

  return {
    backgroundStyle: {
      background: `linear-gradient(135deg, ${found.fromColor} 0%, ${found.toColor} 100%)`
    },
    glowColor: found.glowColor,
    badgeClass: found.badgeClass,
    isLight
  };
}
