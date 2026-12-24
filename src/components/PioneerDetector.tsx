// Side view through the beam axis. Angles are measured from the right in SVG coordinates.
function point(radius: number, angle: number) {
  const a = (angle * Math.PI) / 180;
  return [radius * Math.cos(a), radius * Math.sin(a)].join(" ");
}

function ring(inner: number, outer: number, from: number, to: number) {
  const large = Number(to - from > 180);
  return `M${point(inner, from)} L${point(outer, from)}
    A${outer} ${outer} 0 ${large} 1 ${point(outer, to)}
    L${point(inner, to)} A${inner} ${inner} 0 ${large} 0 ${point(inner, from)}Z`;
}

export default function PioneerDetector() {
  const amber = "#ee9b32";
  return (
    <svg
      className="detector"
      viewBox="-336 -150 560 300"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="beam">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".23" />
        </linearGradient>
      </defs>
      {/* Construction marks */}
      <g opacity=".42" strokeWidth=".85">
        {[137, 168, 213].map((r) => (
          <circle key={r} r={r} strokeDasharray="3 6" />
        ))}
        <path
          d="M-310 0H225 M0 -150V150 M-218 -153L215 151 M-218 153L215 -151"
          strokeDasharray="8 5 2 5"
        />
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 5})`}
            d={i % 3 ? "M131 0h3" : "M129 0h8"}
          />
        ))}
      </g>
      {/* Calorimeter cutaway and inner timing layer */}
      <path
        d={ring(63, 123, -145, 145)}
        fill="currentColor"
        fillOpacity=".07"
        strokeWidth="1.5"
      />
      {Array.from({ length: 29 }, (_, i) => (
        <path
          key={i}
          d={ring(67, 119, -144 + i * 10, -136 + i * 10)}
          fill="currentColor"
          fillOpacity={i % 3 === 0 ? 0.12 : 0.045}
          strokeOpacity=".56"
          strokeWidth=".85"
        />
      ))}
      <path d={ring(59, 62, -118, 118)} fill="currentColor" fillOpacity=".38" />
      <path d="M-51 -36H0A36 36 0 0 1 0 36H-51" strokeWidth="2.8" />
      {/* Focused pion beam and active target */}
      <path d="M-333 -53L0 0L-333 53Z" fill="url(#beam)" stroke="none" />
      {[-53, -33, -14, 14, 33, 53].map((y) => (
        <path key={y} d={`M-333 ${y}L0 0`} opacity=".5" strokeWidth=".9" />
      ))}
      <path d="M-310 0H0" strokeWidth="2.1" />
      <path d="M-123 -5L-112 0L-123 5Z" fill="currentColor" />
      <rect
        x="-7"
        y="-14"
        width="13"
        height="28"
        rx="1"
        fill="var(--hero)"
        strokeWidth="1.7"
      />
      <path d="M-4 -13V13M0 -13V13M3 -13V13" strokeWidth="1.6" />
      {/* Positron and shower in the calorimeter */}
      <g stroke={amber} strokeWidth="2">
        <path d="M0 0L35 -54" strokeDasharray="4 4" />
        <path d="M35 -54L44 -67L46 -83L43 -95M46 -83L57 -98M44 -67L59 -78L75 -82M59 -78L66 -94" />
        <g fill={amber}>
          <circle r="4" />
          <circle cx="35" cy="-54" r="2.6" />
          <circle cx="57" cy="-98" r="2" />
          <circle cx="75" cy="-82" r="2" />
        </g>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fontSize="19"
      >
        <text x="-165" y="-30">
          π⁺
        </text>
        <text x="37" y="-23">
          e⁺
        </text>
        {[-145, 145, 0, 90, -90].map((a) => (
          <circle key={a} transform={`rotate(${a})`} cx="137" r="3" />
        ))}
        <circle cx="-213" r="3.5" />
        <circle cx="168" r="3.5" />
      </g>
    </svg>
  );
}
