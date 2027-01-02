import { useMemo, useState, type CSSProperties } from "react";
import { REPACK_BUCKETS, REPACK_DEFAULT, repackShares, type RepackKey } from "../lib/repack";
import { Slider } from "../ui/Slider";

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
        <p className="eyebrow">Try a different mix · simulation</p>
        <h2 id="repack-title">Repack your R100</h2>
        <p className="repack-lede">
          Change the mix of taxes in an imaginary R100. Your pay estimate stays the same.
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
                <span className="repack-value" data-testid={`repack-value-${bucket.key}`}>
                  R{count}
                </span>
              </div>
              <Slider
                className="repack-slider"
                style={{ "--range": bucket.color } as CSSProperties}
                label={`${bucket.name} weight`}
                valueText={`${count} rand of every R100, ${share} percent`}
                value={weights[bucket.key]}
                min={MIN}
                max={MAX}
                step={1}
                testId={`repack-slider-${bucket.key}`}
                onValueChange={(value) => adjust(bucket.key, value)}
              />
              <span className="repack-sub muted">
                {share}% share · weight {weights[bucket.key]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="repack-foot">
        <span className="muted">Every tile is one rand</span>
        <span className="repack-total" data-testid="repack-total">
          {shares.tiles.length} × R1 = R100
        </span>
      </div>
    </section>
  );
}
