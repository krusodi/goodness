import React, { useState } from 'react';
import mascotBoyImg from '../assets/images/mascot_thai_boy_1797596118999.jpg';
import mascotGirlImg from '../assets/images/mascot_thai_girl_1797596119095.jpg';
import heroBannerImg from '../assets/images/hero_goodness_banner_1797596119809.jpg';
import schoolItemsKitImg from '../assets/images/school_items_kit_1797596120095.jpg';
import { Sparkles, Award, BookOpen, Star } from 'lucide-react';

export type KawaiiArtworkVariant = 'boy' | 'girl' | 'hero' | 'kit';

interface KawaiiIllustrationProps {
  variant: KawaiiArtworkVariant;
  alt: string;
  className?: string;
  imgClassName?: string;
}

const IMAGE_MAP: Record<KawaiiArtworkVariant, string> = {
  boy: mascotBoyImg,
  girl: mascotGirlImg,
  hero: heroBannerImg,
  kit: schoolItemsKitImg
};

export const KawaiiIllustration: React.FC<KawaiiIllustrationProps> = ({
  variant,
  alt,
  className = '',
  imgClassName = ''
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#A7D8F5]/50 via-[#FFE69A]/40 to-[#FFBFD3]/40 text-[#334155] ${className}`}
        aria-label={alt}
      >
        {variant === 'boy' && <BookOpen className="w-6 h-6 text-sky-600" />}
        {variant === 'girl' && <Star className="w-6 h-6 text-pink-500 fill-amber-300" />}
        {variant === 'hero' && <Award className="w-8 h-8 text-sky-600" />}
        {variant === 'kit' && <Sparkles className="w-7 h-7 text-amber-500" />}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={IMAGE_MAP[variant]}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};

export const KawaiiSkyDecor: React.FC = () => (
  <div
    aria-hidden="true"
    className="no-print pointer-events-none fixed inset-0 overflow-hidden -z-10 select-none"
  >
    {/* Soft Pastel Sun top-right */}
    <svg
      className="absolute -top-6 right-8 w-28 h-28 sm:w-36 sm:h-36 opacity-50"
      viewBox="0 0 120 120"
      fill="none"
    >
      <circle cx="60" cy="60" r="32" fill="#FFE69A" />
      <circle cx="60" cy="60" r="44" stroke="#FFE69A" strokeWidth="4" strokeDasharray="8 10" />
    </svg>

    {/* Soft Pastel Cloud top-left */}
    <svg
      className="absolute top-20 -left-6 w-44 h-24 opacity-45"
      viewBox="0 0 180 90"
      fill="none"
    >
      <path
        d="M32 72C17.64 72 6 60.36 6 46C6 32.98 15.56 22.2 28.04 20.3C33.4 8.32 45.44 0 59.5 0C76.78 0 91.1 12.64 93.64 29.2C96.76 27.8 100.22 27 103.85 27C117.74 27 129 38.26 129 52.15C129 63.12 120.11 72 109.15 72H32Z"
        fill="#A7D8F5"
      />
    </svg>

    {/* Gentle Star & Mint Cloud bottom-right */}
    <svg
      className="hidden md:block absolute bottom-12 right-6 w-40 h-24 opacity-40"
      viewBox="0 0 160 90"
      fill="none"
    >
      <path
        d="M28 74C16 74 6 64 6 52C6 40.9 14.3 31.8 25.1 30.2C29.8 19.6 40.4 12 52.8 12C68.1 12 80.7 23.3 82.8 38.1C85.6 36.8 88.7 36 92 36C104.2 36 114 45.8 114 58C114 66.8 106.8 74 98 74H28Z"
        fill="#B8E8CE"
      />
      <path
        d="M136 16L139.5 23.5L147.8 24.6L141.7 30.4L143.2 38.6L136 34.7L128.8 38.6L130.3 30.4L124.2 24.6L132.5 23.5L136 16Z"
        fill="#FFE69A"
      />
    </svg>
  </div>
);
