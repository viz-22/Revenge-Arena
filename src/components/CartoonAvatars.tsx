import type { OpponentId } from '../game/types';

export function CartoonAvatar({
  character,
  className = 'w-20 h-20',
}: {
  character: 'rajani' | OpponentId;
  className?: string;
}) {
  if (character === 'rajani') {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill="#1b0e36" stroke="#ec4899" strokeWidth="4" />
        {/* Ponytail */}
        <path d="M28 52 Q12 36 18 76 Q26 70 34 62 Z" fill="#18122b" />
        {/* Head */}
        <circle cx="62" cy="62" r="28" fill="#f5cfa8" stroke="#090514" strokeWidth="3" />
        {/* Hair + pink headband */}
        <path d="M35 55 A28 28 0 0 1 89 55 Z" fill="#18122b" />
        <rect x="35" y="42" width="54" height="9" rx="4.5" fill="#ec4899" />
        {/* Fierce eyes */}
        <ellipse cx="52" cy="63" rx="4" ry="5" fill="#090514" />
        <ellipse cx="72" cy="63" rx="4" ry="5" fill="#090514" />
        <circle cx="53.5" cy="61" r="1.5" fill="#ffffff" />
        <circle cx="73.5" cy="61" r="1.5" fill="#ffffff" />
        {/* Confident brows & smirk */}
        <path d="M44 55 L57 57 M80 55 L67 57" stroke="#18122b" strokeWidth="3" strokeLinecap="round" />
        <path d="M54 76 Q64 79 71 73" fill="none" stroke="#9f1239" strokeWidth="3" strokeLinecap="round" />
        {/* Pink glove salute */}
        <ellipse cx="92" cy="86" rx="16" ry="13" fill="#ec4899" stroke="#090514" strokeWidth="3" transform="rotate(-18 92 86)" />
        <ellipse cx="94" cy="81" rx="6" ry="3" fill="rgba(255,255,255,0.35)" transform="rotate(-18 94 81)" />
      </svg>
    );
  }

  if (character === 'dk') {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill="#181238" stroke="#818cf8" strokeWidth="4" />
        {/* Spiky goofy hair */}
        <path
          d="M34 50 L40 26 L53 38 L62 22 L73 39 L84 28 L86 50 Z"
          fill="#27272a"
        />
        {/* Head */}
        <circle cx="60" cy="65" r="27" fill="#f3caa6" stroke="#090514" strokeWidth="3" />
        {/* Crooked purple sweatband */}
        <rect
          x="33"
          y="44"
          width="54"
          height="9"
          rx="4"
          fill="#a855f7"
          transform="rotate(-8 60 48)"
        />
        {/* Goofy wide eyes */}
        <circle cx="50" cy="64" r="6.5" fill="#ffffff" stroke="#090514" strokeWidth="2" />
        <circle cx="71" cy="64" r="7" fill="#ffffff" stroke="#090514" strokeWidth="2" />
        <circle cx="52" cy="65" r="2.8" fill="#090514" />
        <circle cx="70" cy="63" r="2.8" fill="#090514" />
        {/* Drama eyebrows & mouth */}
        <path d="M42 54 L56 56 M65 55 L79 52" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
        <path d="M51 79 Q60 85 70 77" fill="none" stroke="#7f1d1d" strokeWidth="3" strokeLinecap="round" />
        {/* Blue glove */}
        <ellipse cx="90" cy="88" rx="14" ry="11" fill="#38bdf8" stroke="#090514" strokeWidth="3" />
      </svg>
    );
  }

  // SK cartoon portrait
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#0f232c" stroke="#2dd4bf" strokeWidth="4" />
      {/* Tousled hair */}
      <path d="M33 56 A28 28 0 0 1 87 56 Z" fill="#3f2e21" />
      {/* Head */}
      <circle cx="60" cy="65" r="27" fill="#f3caa6" stroke="#090514" strokeWidth="3" />
      {/* Yellow headband */}
      <rect x="34" y="45" width="52" height="8" rx="4" fill="#facc15" />
      {/* Nervous wide eyes */}
      <circle cx="49" cy="65" r="7" fill="#ffffff" stroke="#090514" strokeWidth="2" />
      <circle cx="71" cy="65" r="7" fill="#ffffff" stroke="#090514" strokeWidth="2" />
      <circle cx="51" cy="65" r="2.5" fill="#090514" />
      <circle cx="69" cy="65" r="2.5" fill="#090514" />
      {/* Sweat drop */}
      <path d="M84 54 Q89 62 84 66 Q79 62 84 54 Z" fill="#38bdf8" />
      {/* Anxious brows & wavy grin */}
      <path d="M42 56 L55 52 M78 56 L65 52" stroke="#27272a" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M50 79 Q55 75 60 79 Q65 83 70 78" fill="none" stroke="#7f1d1d" strokeWidth="2.8" strokeLinecap="round" />
      {/* Teal glove */}
      <ellipse cx="90" cy="88" rx="14" ry="11" fill="#2dd4bf" stroke="#090514" strokeWidth="3" />
    </svg>
  );
}
