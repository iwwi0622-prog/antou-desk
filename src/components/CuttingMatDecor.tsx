import React from 'react';

// Subtle printed cutting-mat ruler ticks & physical desk craft accents (red pencil)
export const CuttingMatDecor: React.FC = () => {
  const verticalMarks = [0, 5, 10, 15, 20, 25, 30];
  const horizontalMarks = [5, 10, 15, 20, 25, 30, 35, 40];

  return (
    <div className="cutting-mat-decor" aria-hidden="true">
      {/* Printed cutting-mat left vertical cm ruler */}
      <div className="mat-ruler-left">
        {verticalMarks.map((cm) => (
          <div key={cm} className="mat-ruler-tick-y">
            <span>{cm}</span>
          </div>
        ))}
      </div>

      {/* Printed cutting-mat bottom horizontal cm ruler */}
      <div className="mat-ruler-bottom">
        {horizontalMarks.map((cm) => (
          <div key={cm} className="mat-ruler-tick-x">
            <span>{cm}</span>
          </div>
        ))}
      </div>

      {/* Subtle corner mat spec print */}
      <div className="mat-spec-stamp">
        SELF-HEALING CUTTING MAT · A2 · 10mm GRID
      </div>

      {/* Coral-red wooden studio pencil resting near bottom edge */}
      <svg
        className="desk-red-pencil"
        viewBox="0 0 240 24"
        width="210"
        height="22"
      >
        {/* Pencil cast shadow */}
        <rect x="18" y="13" width="210" height="9" rx="4" fill="rgba(5, 22, 16, 0.42)" filter="blur(2px)" />
        {/* Wood tip */}
        <polygon points="2,10 26,3 26,17" fill="#E8C79B" />
        {/* Graphite lead */}
        <polygon points="2,10 9,7.9 9,12.1" fill="#2A2B29" />
        {/* Hexagonal coral-red barrel */}
        <rect x="26" y="3" width="182" height="14" fill="#D9483B" />
        <rect x="26" y="3" width="182" height="4.2" fill="#EC685A" />
        <rect x="26" y="12.8" width="182" height="4.2" fill="#B53328" />
        {/* Gold imprint */}
        <text
          x="104"
          y="12.2"
          fontSize="6.2"
          letterSpacing="1.6"
          fill="#F5D993"
          fontFamily="monospace"
          opacity="0.88"
        >
          ANTOU · HB
        </text>
        {/* Brass ferrule */}
        <rect x="208" y="3" width="14" height="14" fill="#D4B26A" />
        <line x1="212" y1="3" x2="212" y2="17" stroke="#9C7C38" strokeWidth="1.2" />
        <line x1="218" y1="3" x2="218" y2="17" stroke="#9C7C38" strokeWidth="1.2" />
        {/* Soft pink eraser */}
        <path
          d="M222,3 H233 C236,3 238,5.5 238,10 C238,14.5 236,17 233,17 H222 Z"
          fill="#F0A5B1"
        />
      </svg>
    </div>
  );
};
