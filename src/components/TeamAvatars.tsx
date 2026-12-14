import { TeamAvatarId } from '../game/types';

export function TeamAvatar({
  avatarId,
  size = 44,
}: {
  avatarId: TeamAvatarId;
  size?: number;
}) {
  if (avatarId === 'te_thien') {
    // Golden Monkey King Circlet Emblem
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#78350F" stroke="#FBBF24" strokeWidth="3" />
        <circle cx="32" cy="34" r="17" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
        <path d="M16 25C16 17 24 12 32 12C40 12 48 17 48 25" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M27 16C29 21 31 23 32 23C33 23 35 21 37 16" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="25.5" cy="33" r="2.8" fill="#451A03" />
        <circle cx="38.5" cy="33" r="2.8" fill="#451A03" />
        <path d="M26 41C29 44 35 44 38 41" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14 34C10 34 10 27 15 28" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 34C54 34 54 27 49 28" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatarId === 'thien_bong') {
    // Crimson Sky Marshal Rake / Lotus Emblem
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#881337" stroke="#FDA4AF" strokeWidth="3" />
        <path d="M32 12V48" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 22H46" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 22V14M26 22V13M32 22V12M38 22V13M44 22V14" stroke="#FECDD3" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="36" r="10" fill="#FB7185" stroke="#FFF1F2" strokeWidth="2.5" />
        <circle cx="28" cy="36" r="2" fill="#4C0519" />
        <circle cx="36" cy="36" r="2" fill="#4C0519" />
      </svg>
    );
  }

  if (avatarId === 'quyen_liem') {
    // Azure Sand Monk Crescent Staff & Rosary Emblem
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0C4A6E" stroke="#7DD3FC" strokeWidth="3" />
        <path d="M20 46C20 34 44 34 44 46" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
        <circle cx="23" cy="38" r="3.5" fill="#FDE68A" />
        <circle cx="32" cy="35" r="4" fill="#FDE68A" />
        <circle cx="41" cy="38" r="3.5" fill="#FDE68A" />
        <path d="M32 11C22 14 21 26 32 29C27 24 27 17 32 11Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
        <path d="M32 29V50" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Kim Thiền — Violet Golden Cicada Lotus Emblem
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#3B0764" stroke="#C4B5FD" strokeWidth="3" />
      <path d="M32 14C39 24 39 36 32 45C25 36 25 24 32 14Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
      <path d="M32 45C21 43 14 35 16 25C23 29 28 36 32 45Z" fill="#C4B5FD" stroke="#EDE9FE" strokeWidth="2" />
      <path d="M32 45C43 43 50 35 48 25C41 29 36 36 32 45Z" fill="#C4B5FD" stroke="#EDE9FE" strokeWidth="2" />
      <path d="M18 49H46" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function HopeStarIcon({ size = 24, active = true }: { size?: number; active?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.95 8.5L22 9.2L16.7 13.9L18.2 21L12 17.3L5.8 21L7.3 13.9L2 9.2L9.05 8.5L12 2Z"
        fill={active ? '#FBBF24' : '#475569'}
        stroke={active ? '#FEF3C7' : '#94A3B8'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CrownIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 18L5 7L9.5 11.5L12 5L14.5 11.5L19 7L21 18H3Z"
        fill="#FBBF24"
        stroke="#FEF3C7"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="4" y="18.5" width="16" height="2.5" rx="1" fill="#D97706" />
    </svg>
  );
}
