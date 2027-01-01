import { useMemo, useState } from "react";
import { REPACK_BUCKETS, REPACK_DEFAULT, repackShares, type RepackKey } from "../lib/repack";

const MIN = 5;
const MAX = 80;

export function TaxRepack() {
  const [weights, setWeights] = useState<Record<RepackKey, number>>(REPACK_DEFAULT);
  const shares = useMemo(() => repackShares(weights), [weights]);

  function adjust(key: RepackKey, value: number) {
    const next = Math.min(MAX, Math.max(MIN, Math.round(value)));
    setWeights((prev) => ({ ...prev, [key]: next }));
  }

  return (
    <section className="repack" data-testid="my-tax-repack" aria-labelledby="repack-title">
      <div className="repack-head">
        <p className="eyebrow">Tactile repack</p>
        <h3 id="repack-title">Repack your R100</h3>
        <p className="repack-lede">
          Move the amber sliders to reallocate every rand between income tax, VAT and fuel or other
          levies. Changes happen as you drag and nothing leaves this device.
        </p>
      </div>

      <div className="repack-tiles" data-testid="repack-tiles" aria-hidden>
        {shares.tiles.map((bucket, index) => (
          <span
            key={index}
            className="repack-tile"
            data-bucket={REPACK_BUCKETS[bucket].key}
            style={{ background: REPACK_BUCKETS[bucket].color }}
          />
        ))}
      </div>

      <div className="repack-buckets">
        {REPACK_BUCKETS.map((bucket, index) => {
          const count = shares.counts[index];
          const share = Math.round(shares.shares[index] * 100);
          return (
            <div key={bucket.key} className="repack-bucket">
              <div className="repack-row">
                <span className="repack-name">
                  <span className="repack-dot" style={{ background: bucket.color }} aria-hidden />
                  {bucket.name}
                </span>
                <span className="repack-value mono" data-testid={`repack-value-${bucket.key}`}>
                  R{count}
                </span>
              </div>
              <input
                className="repack-slider"
                type="range"
                min={MIN}
                max={MAX}
                step={1}
                value={weights[bucket.key]}
                aria-label={`${bucket.name} weight`}
                aria-valuetext={`${count} rand of every R100, ${share} percent`}
                data-testid={`repack-slider-${bucket.key}`}
                style={{ "--pct": `${count}%` } as React.CSSProperties}
                onChange={(event) => adjust(bucket.key, Number(event.target.value))}
              />
              <span className="repack-sub muted mono">
                {share}% share · weight {weights[bucket.key]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="repack-foot">
        <span className="muted">Every tile is one rand</span>
        <span className="mono" data-testid="repack-total">
          {shares.tiles.length} × R1 = R100
        </span>
      </div>
    </section>
  );
}
