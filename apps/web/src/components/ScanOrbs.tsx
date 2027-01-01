import { DATA_COLORS, municipalitiesInProvince } from "../data";

/** A miniature proportional cluster of glossy orbs sized by municipal allocations. */
export function ScanOrbs({ province }: { province: number }) {
  const rows = municipalitiesInProvince(province)
    .slice()
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);
  const max = Math.max(...rows.map((row) => row.total), 1);
  const golden = Math.PI * (3 - Math.sqrt(5));

  return (
    <div className="orb-cluster" aria-hidden>
      <span className="orb-halo" />
      {rows.map((row, index) => {
        const ratio = row.total / max;
        const size = 18 + Math.sqrt(ratio) * 30;
        const angle = index * golden + 0.5;
        const distance = index === 0 ? 0 : 17 + 8 * Math.sqrt(index);
        const x = 50 + Math.cos(angle) * distance;
        const y = 50 + Math.sin(angle) * distance;
        const color = DATA_COLORS[index % DATA_COLORS.length];
        return (
          <span
            key={row.id}
            className="orb"
            style={{
              width: `${size}%`,
              height: `${size}%`,
              left: `${x}%`,
              top: `${y}%`,
              background: `radial-gradient(circle at 32% 26%, #fff 0%, ${color} 38%, ${color} 66%, color-mix(in srgb, ${color} 52%, #000) 100%)`,
              ["--orb-delay" as string]: `${index * -1.1}s`,
            }}
          />
        );
      })}
    </div>
  );
}
