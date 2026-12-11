"use client";

/**
 * Crisp high-detail miniature holiday icons for Food, Wine Glasses, Drinks,
 * Kids & Family Games, Dance Music, and Red & Green Sweaters/Dresses (zero AI people).
 */

export function WineGlassesMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Sparkle clink burst */}
      <path d="M24 4 L25.2 8.5 L29.5 9.5 L25.2 10.5 L24 15 L22.8 10.5 L18.5 9.5 L22.8 8.5 Z" fill="#fff2cc" />
      {/* Left tilted wine glass */}
      <g transform="rotate(-12 18 26)">
        <path d="M10 14 H24 L22.5 23 C22 26.8 19.5 29 17 29 C14.5 29 12 26.8 11.5 23 L10 14 Z" fill="#b81730" fillOpacity="0.88" stroke="#fff2cc" strokeWidth="1.6" />
        <path d="M11 19 H23" stroke="#ff7a92" strokeWidth="1.2" strokeOpacity="0.7" />
        <path d="M17 29 V40 M12.5 40 H21.5" stroke="#f3d78e" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Right tilted wine glass */}
      <g transform="rotate(12 30 26)">
        <path d="M24 14 H38 L36.5 23 C36 26.8 33.5 29 31 29 C28.5 29 26 26.8 25.5 23 L24 14 Z" fill="#d99a2e" fillOpacity="0.85" stroke="#fff2cc" strokeWidth="1.6" />
        <circle cx="30" cy="18" r="1.2" fill="#fff8dc" />
        <circle cx="33" cy="21" r="1" fill="#fff8dc" />
        <path d="M31 29 V40 M26.5 40 H35.5" stroke="#f3d78e" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function FestiveFeastMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Warm rising steam */}
      <path d="M18 13 Q16 9 19 6 M24 11 Q22 7 25 4 M30 13 Q28 9 31 6" stroke="#fff2cc" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      {/* Serving Cloche / Feast Platter */}
      <path d="M9 32 C9 21 15.5 16 24 16 C32.5 16 39 21 39 32 Z" fill="#8f1327" stroke="#f3d78e" strokeWidth="1.7" />
      <circle cx="24" cy="14" r="2.6" fill="#fff2cc" />
      {/* Garnish & Platter Base */}
      <path d="M6 34 H42 C41 38 35 40 24 40 C13 40 7 38 6 34 Z" fill="#f3d78e" />
      <circle cx="17" cy="26" r="2.2" fill="#238252" />
      <circle cx="24" cy="24" r="2.4" fill="#fff2cc" />
      <circle cx="31" cy="26" r="2.2" fill="#238252" />
    </svg>
  );
}

export function HolidayDrinkMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Cinnamon stick & garnish */}
      <path d="M30 8 L24 22" stroke="#d49b52" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="17" cy="16" r="4" fill="#238252" stroke="#fff2cc" strokeWidth="1.1" />
      <circle cx="15" cy="14" r="2" fill="#d91e3a" />
      {/* Spiced cocktail / mulled drink coupe */}
      <path d="M11 16 H37 L33 27 C31.5 30.5 28 32 24 32 C20 32 16.5 30.5 15 27 L11 16 Z" fill="#c81d38" fillOpacity="0.9" stroke="#fff2cc" strokeWidth="1.7" />
      <path d="M14 21 H34" stroke="#ff9aad" strokeWidth="1.3" strokeOpacity="0.7" />
      <path d="M24 32 V42 M17 42 H31" stroke="#f3d78e" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FamilyGamesMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Festive red & green dice + star */}
      <rect x="7" y="16" width="18" height="18" rx="4" transform="rotate(-10 16 25)" fill="#b81730" stroke="#fff2cc" strokeWidth="1.6" />
      <circle cx="12.5" cy="21.5" r="1.6" fill="#fff2cc" />
      <circle cx="19.5" cy="28" r="1.6" fill="#fff2cc" />
      <circle cx="16" cy="24.8" r="1.6" fill="#fff2cc" />
      <rect x="23" y="15" width="18" height="18" rx="4" transform="rotate(10 32 24)" fill="#15603d" stroke="#fff2cc" strokeWidth="1.6" />
      <circle cx="29" cy="20.5" r="1.5" fill="#fff2cc" />
      <circle cx="35.5" cy="21.5" r="1.5" fill="#fff2cc" />
      <circle cx="28.5" cy="26.5" r="1.5" fill="#fff2cc" />
      <circle cx="34.5" cy="27.5" r="1.5" fill="#fff2cc" />
      <path d="M24 4 L25.5 8 L29.5 9.5 L25.5 11 L24 15 L22.5 11 L18.5 9.5 L22.5 8 Z" fill="#f3d78e" />
    </svg>
  );
}

export function DanceMusicMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M19 34 V13 L37 9 V30" stroke="#fff2cc" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 19 L37 15" stroke="#f3d78e" strokeWidth="2" />
      <ellipse cx="14.5" cy="35" rx="5" ry="3.8" fill="#c81d38" stroke="#fff2cc" strokeWidth="1.4" />
      <ellipse cx="32.5" cy="31" rx="5" ry="3.8" fill="#1a754a" stroke="#fff2cc" strokeWidth="1.4" />
      <path d="M10 10 L11 13 L14 14 L11 15 L10 18 L9 15 L6 14 L9 13 Z" fill="#f3d78e" />
    </svg>
  );
}

export function RedGreenAttireMiniIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Cozy Crimson Red Sweater */}
      <path
        d="M8 15 L14 11 H22 L28 15 L25 22 L22 20 V38 H14 V20 L11 22 Z"
        fill="#b81730"
        stroke="#fff2cc"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M14 25 H22 M14 31 H22" stroke="#f3d78e" strokeWidth="1.4" strokeDasharray="2.5 2" />
      {/* Emerald Green Festive Dress */}
      <path
        d="M30 12 L34 14 L38 12 L40 20 L37 22 L41 38 H27 L31 22 L28 20 Z"
        fill="#135d3b"
        stroke="#fff2cc"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M31 22 H37" stroke="#f3d78e" strokeWidth="1.6" />
    </svg>
  );
}
