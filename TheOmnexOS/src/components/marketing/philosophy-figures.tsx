/**
 * Linear-inspired monochrome isometric wireframe diagrams (FIG 0.1 - FIG 0.3).
 * Pure Server Component SVGs: hairline strokes, neutral graphite ramp, single indigo highlight.
 */

export function FigIsolationWireframe() {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      aria-hidden="true"
      className="h-32 w-full text-foreground"
    >
      {/* Subtle isometric grid guides */}
      <path
        d="M36 96L140 128L244 96"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="1"
      />
      {/* Bottom tenant plane (ws_3333) */}
      <path
        d="M64 90L140 114L216 90L140 66L64 90Z"
        fill="currentColor"
        fillOpacity="0.02"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      {/* Middle tenant plane (ws_2222) */}
      <path
        d="M64 68L140 92L216 68L140 44L64 68Z"
        fill="currentColor"
        fillOpacity="0.03"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      {/* Active top tenant plane (ws_1111) */}
      <path
        d="M64 44L140 68L216 44L140 20L64 44Z"
        fill="#7c6bf0"
        fillOpacity="0.12"
        stroke="#7c6bf0"
        strokeOpacity="0.85"
        strokeWidth="1.2"
      />
      {/* Vertical isolation lock axis */}
      <line
        x1="140"
        y1="20"
        x2="140"
        y2="114"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeDasharray="2 3"
        strokeWidth="1"
      />
      {/* Active lock node */}
      <circle cx="140" cy="44" r="4" fill="#7c6bf0" />
      <circle
        cx="140"
        cy="44"
        r="9"
        stroke="#7c6bf0"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
    </svg>
  );
}

export function FigGhostTaskWireframe() {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      aria-hidden="true"
      className="h-32 w-full text-foreground"
    >
      {/* Unstructured message lines on left */}
      <rect
        x="24"
        y="30"
        width="84"
        height="80"
        rx="6"
        fill="currentColor"
        fillOpacity="0.02"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <line
        x1="36"
        y1="48"
        x2="92"
        y2="48"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <line
        x1="36"
        y1="62"
        x2="86"
        y2="62"
        stroke="#7c6bf0"
        strokeOpacity="0.85"
        strokeWidth="1.5"
      />
      <line
        x1="36"
        y1="76"
        x2="96"
        y2="76"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <line
        x1="36"
        y1="90"
        x2="74"
        y2="90"
        stroke="#7c6bf0"
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />

      {/* Precision signal routing lines */}
      <path
        d="M108 62H138L152 50H168"
        stroke="#7c6bf0"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <path
        d="M108 90H138L152 88H168"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      {/* Structured task cards on right */}
      <rect
        x="168"
        y="34"
        width="88"
        height="32"
        rx="6"
        fill="#7c6bf0"
        fillOpacity="0.1"
        stroke="#7c6bf0"
        strokeOpacity="0.75"
        strokeWidth="1.2"
      />
      <circle cx="182" cy="50" r="3" fill="#7c6bf0" />
      <line
        x1="192"
        y1="47"
        x2="242"
        y2="47"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.5"
      />
      <line
        x1="192"
        y1="55"
        x2="224"
        y2="55"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      <rect
        x="168"
        y="74"
        width="88"
        height="32"
        rx="6"
        fill="currentColor"
        fillOpacity="0.03"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="1"
      />
      <circle
        cx="182"
        cy="90"
        r="3"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      <line
        x1="192"
        y1="87"
        x2="236"
        y2="87"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <line
        x1="192"
        y1="95"
        x2="218"
        y2="95"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function FigSelfHostWireframe() {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      aria-hidden="true"
      className="h-32 w-full text-foreground"
    >
      {/* Left node (VPS) */}
      <rect
        x="26"
        y="52"
        width="54"
        height="36"
        rx="6"
        fill="currentColor"
        fillOpacity="0.02"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="1"
      />
      <circle cx="38" cy="70" r="2.5" fill="currentColor" fillOpacity="0.35" />
      <line
        x1="46"
        y1="70"
        x2="68"
        y2="70"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      {/* Connector lines */}
      <line
        x1="80"
        y1="70"
        x2="108"
        y2="70"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeDasharray="2 3"
        strokeWidth="1"
      />
      <line
        x1="172"
        y1="70"
        x2="200"
        y2="70"
        stroke="#7c6bf0"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />

      {/* Center isometric Docker standalone cube */}
      <path
        d="M140 34L172 52V88L140 106L108 88V52L140 34Z"
        fill="#7c6bf0"
        fillOpacity="0.1"
        stroke="#7c6bf0"
        strokeOpacity="0.85"
        strokeWidth="1.2"
      />
      <path
        d="M108 52L140 70L172 52"
        stroke="#7c6bf0"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <line
        x1="140"
        y1="70"
        x2="140"
        y2="106"
        stroke="#7c6bf0"
        strokeOpacity="0.55"
        strokeWidth="1"
      />

      {/* Right node (Postgres / VPC) */}
      <rect
        x="200"
        y="52"
        width="54"
        height="36"
        rx="6"
        fill="currentColor"
        fillOpacity="0.03"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      <circle cx="212" cy="70" r="2.5" fill="#4cc38a" />
      <line
        x1="220"
        y1="70"
        x2="242"
        y2="70"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
    </svg>
  );
}
