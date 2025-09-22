
import React from 'react';

const SpeakerIcon: React.FC<{ className?: string; isPlaying: boolean }> = ({ className, isPlaying }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    {isPlaying ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    ) : (
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.536 8.464a5 5 0 010 7.072M12 6.012A8.967 8.967 0 006.012 12H4c0-4.418 3.582-8 8-8v2.012zM12 12c0 4.418-3.582 8-8 8v-2.012A8.967 8.967 0 0012 17.988V12zM12 12v-2.012A8.967 8.967 0 0117.988 12H20c0-4.418-3.582-8-8-8v2.012zM12 12h2.012A8.967 8.967 0 0112 17.988V20c4.418 0 8-3.582 8-8h-2.012A8.967 8.967 0 0112 6.012V12zM5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
        />
    )}
  </svg>
);

export default SpeakerIcon;
