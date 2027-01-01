import type { DialRow } from "./dial-types";

const CX = 130;
const CY = 130;
const RADIUS = 86;

function polar(angle: number, radius: number) {
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius] as const;
}

function arcPath(start: number, end: number) {
  const [sx, sy] = polar(start, RADIUS);
  const [ex, ey] = polar(end, RADIUS);
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${RADIUS} ${RADIUS} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

export function R100Dial2D({
  rows,
  active,
  label,
}: {
  rows: DialRow[];
  active: number;
  label: string;
}) {
  let cursor = -Math.PI / 2;
  const arcs = rows.map((row, index) => {
    const full = row.fraction * Math.PI * 2;
    const start = cursor + 0.022;
    const span = Math.max(full - 0.044, 0.035);
    cursor += full;
    return { row, index, path: arcPath(start, start + span) };
  });
  return (
    <svg className="dial-2d" viewBox="0 0 260 260" role="img" aria-label={label}>
      <circle
        cx={CX}
        cy={CY}
        r={RADIUS}
        fill="none"
        stroke="var(--hairline)"
        strokeWidth="30"
        opacity="0.55"
      />
      {arcs.map(({ row, index, path }) => (
        <path
          key={row.name}
          d={path}
          fill="none"
          stroke={row.color}
          strokeWidth={index === active ? 32 : 20}
          strokeLinecap="round"
          opacity={index === active ? 1 : 0.55}
          className={index === active ? "dial-2d-active" : undefined}
        />
      ))}
    </svg>
  );
}
