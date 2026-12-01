/**
 * Definições SVG compartilhadas pela página (uma vez, no layout): a hachura
 * das empresas (.n-company usa fill: url(#hatch-company)). As cores vêm dos
 * tokens, então a hachura acompanha o tema.
 */
import React from 'react';

export default function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hatch-company" patternUnits="userSpaceOnUse" width="3.2" height="3.2" patternTransform="rotate(45)">
          <rect width="3.2" height="3.2" className="hatch-bg" />
          <line x1="0" y1="0" x2="0" y2="3.2" className="hatch-line" />
        </pattern>
      </defs>
    </svg>
  );
}
