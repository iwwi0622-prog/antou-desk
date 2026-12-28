import React from 'react';

// Minimal industrial architectural corner crosshairs & grid watermark
export const CuttingMatDecor: React.FC = () => {
  return (
    <div className="industrial-canvas-decor" aria-hidden="true">
      <span className="canvas-crosshair tl" />
      <span className="canvas-crosshair tr" />
      <span className="canvas-crosshair bl" />
      <span className="canvas-crosshair br" />
      <div className="canvas-spec-label">ANTOU STUDIO · 22PX GRID</div>
    </div>
  );
};
