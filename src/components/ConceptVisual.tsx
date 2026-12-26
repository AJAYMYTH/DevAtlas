import { useRef, useState } from 'react';

export type ConceptKind = 'branches' | 'mcp' | 'pr-checks';

interface ConceptVisualProps {
  kind: ConceptKind;
  title: string;
  caption: string;
}

/**
 * Lightweight, pointer-reactive isometric SVG line figure (zero WebGL overhead).
 * Styled to match DESIGN.md monochrome hairlines with emerald (#3ecf8e) focal accents.
 * Respects prefers-reduced-motion automatically via CSS custom properties.
 */
export function ConceptVisual({ kind, title, caption }: ConceptVisualProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px, y: py });
  };

  const reset = () => setTilt({ x: 0, y: 0 });

  const dx = tilt.x * 14;
  const dy = tilt.y * 10;

  return (
    <figure
      ref={ref}
      className="da-concept-card"
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onBlur={reset}
      style={
        {
          '--iso-x': `${dx.toFixed(1)}px`,
          '--iso-y': `${dy.toFixed(1)}px`,
          '--tilt-rx': `${(-tilt.y * 7).toFixed(2)}deg`,
          '--tilt-ry': `${(tilt.x * 7).toFixed(2)}deg`,
        } as React.CSSProperties
      }
    >
      <div className="da-concept-stage" aria-hidden="true">
        {kind === 'branches' && (
          <svg viewBox="0 0 260 150" className="da-iso-svg">
            {/* Base isometric plane: main branch */}
            <g className="da-iso-layer-0">
              <polygon
                points="130,28 228,74 130,120 32,74"
                fill="var(--da-surface)"
                stroke="var(--da-border-strong)"
                strokeWidth="1.25"
              />
              <line x1="60" y1="87" x2="200" y2="61" stroke="var(--da-text)" strokeWidth="1.75" />
              <circle cx="80" cy="83" r="4.5" fill="var(--da-bg)" stroke="var(--da-text)" strokeWidth="1.75" />
              <circle cx="130" cy="74" r="4.5" fill="var(--da-bg)" stroke="var(--da-text)" strokeWidth="1.75" />
              <circle cx="182" cy="64" r="4.5" fill="var(--da-text)" />
            </g>
            {/* Floating isometric plane: change branch */}
            <g className="da-iso-layer-1">
              <path
                d="M130 74 Q142 50 162 42 L202 34"
                fill="none"
                stroke="#3ecf8e"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <polygon
                points="150,18 232,48 182,72 100,42"
                fill="var(--da-bg)"
                stroke="#3ecf8e"
                strokeWidth="1.5"
              />
              <circle cx="152" cy="45" r="4.5" fill="#3ecf8e" stroke="#171717" strokeWidth="1.25" />
              <text
                x="164"
                y="48"
                fontSize="8.5"
                fontFamily="ui-monospace, monospace"
                fill="var(--da-text)"
              >
                feat/pr
              </text>
            </g>
          </svg>
        )}

        {kind === 'mcp' && (
          <svg viewBox="0 0 260 150" className="da-iso-svg">
            {/* Layer 0: Lesson Index */}
            <g className="da-iso-layer-0">
              <polygon
                points="130,88 230,114 130,140 30,114"
                fill="var(--da-surface)"
                stroke="var(--da-border-strong)"
                strokeWidth="1.2"
              />
              <text x="130" y="117" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill="var(--da-text-muted)">
                lessons.json (20)
              </text>
            </g>
            {/* Layer 1: Read-only MCP Gate */}
            <g className="da-iso-layer-1">
              <polygon
                points="130,54 230,80 130,106 30,80"
                fill="var(--da-canvas-night)"
                stroke="#3ecf8e"
                strokeWidth="1.5"
              />
              <text x="130" y="83" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill="#3ecf8e">
                MCP: get_lesson
              </text>
            </g>
            {/* Layer 2: Sarvam 105B */}
            <g className="da-iso-layer-2">
              <polygon
                points="130,20 230,46 130,72 30,46"
                fill="var(--da-bg)"
                stroke="var(--da-text)"
                strokeWidth="1.25"
              />
              <text x="130" y="49" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill="var(--da-text)">
                sarvam-105b
              </text>
            </g>
            <line x1="130" y1="70" x2="130" y2="88" stroke="#3ecf8e" strokeWidth="1.5" strokeDasharray="2 2" />
          </svg>
        )}

        {kind === 'pr-checks' && (
          <svg viewBox="0 0 260 150" className="da-iso-svg">
            {/* Three stacked review planes: Diff, Impact, Verify */}
            <g className="da-iso-layer-0">
              <polygon
                points="94,58 178,86 118,128 34,100"
                fill="var(--da-surface)"
                stroke="var(--da-border-strong)"
                strokeWidth="1.2"
              />
              <text x="90" y="101" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill="var(--da-text-muted)">
                diff
              </text>
            </g>
            <g className="da-iso-layer-1">
              <polygon
                points="134,38 218,66 158,108 74,80"
                fill="var(--da-bg)"
                stroke="var(--da-text)"
                strokeWidth="1.25"
              />
              <text x="130" y="81" textAnchor="middle" fontSize="8" fontFamily="ui-monospace, monospace" fill="var(--da-text)">
                impact
              </text>
            </g>
            <g className="da-iso-layer-2">
              <polygon
                points="174,18 250,44 194,84 118,58"
                fill="#3ecf8e"
                stroke="#171717"
                strokeWidth="1.25"
              />
              <text x="184" y="54" textAnchor="middle" fontSize="8.5" fontWeight="600" fontFamily="ui-monospace, monospace" fill="#171717">
                3. verify
              </text>
            </g>
          </svg>
        )}
      </div>

      <figcaption className="da-concept-meta">
        <strong>{title}</strong>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
