import React from 'react';
import { NOTE_COLORS } from '../constants';
import { CrumpleFlight } from '../types';

interface CrumpleFlightLayerProps {
  flights: CrumpleFlight[];
}

export const CrumpleFlightLayer: React.FC<CrumpleFlightLayerProps> = ({ flights }) => {
  if (flights.length === 0) return null;

  return (
    <div className="crumple-flight-layer" aria-hidden="true">
      {flights.map((flight) => {
        const theme = NOTE_COLORS[flight.color] ?? NOTE_COLORS.yellow;
        const vars = {
          '--start-x': `${flight.startX}px`,
          '--start-y': `${flight.startY}px`,
          '--end-x': `${flight.endX}px`,
          '--end-y': `${flight.endY}px`,
          backgroundColor: theme.paper,
        } as React.CSSProperties;

        return (
          <div key={flight.id} className="crumple-ball-flight" style={vars}>
            {/* Crinkled origami fold lines SVG */}
            <svg viewBox="0 0 100 100" width="100%" height="100%" opacity="0.45">
              <path
                d="M12,24 L46,38 L88,18 M16,66 L52,52 L84,78 M46,38 L52,52 M36,10 L46,38 L22,88 M68,14 L52,52 L64,92"
                stroke="#5a4528"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
