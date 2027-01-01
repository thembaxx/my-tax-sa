import { useState } from "react";
import { DATA_COLORS } from "../data";
import { ALL_SPENDING, COMPARISON } from "../lib/series";
import { CapsuleColumns, millions } from "./CapsuleColumns";
import { Money } from "../ui/Money";

export function CapsuleCompare() {
  const [compareName, setCompareName] = useState("Health");
  const compared = COMPARISON.find((row) => row.name === compareName) ?? COMPARISON[0];
  const delta = compared.actual - compared.plan;
  const deltaCopy =
    Math.abs(delta) < 0.05
      ? "on plan"
      : `${millions(Math.abs(delta))} ${delta > 0 ? "over" : "under"} plan`;
  const colorIndex = Math.max(0, COMPARISON.indexOf(compared));

  return (
    <div className="compare">
      <div className="delta-pill" role="status">
        <span
          className="delta-dot"
          style={{ background: DATA_COLORS[colorIndex % DATA_COLORS.length] }}
          aria-hidden
        />
        <strong>{compared.name}</strong>
        <span className="delta-values">
          <Money value={compared.actual} decimals={1} unit="m" /> actual
        </span>
        <span className="delta-chip">{deltaCopy}</span>
      </div>

      <CapsuleColumns rows={COMPARISON} selected={compared.name} onSelect={setCompareName} />
      <p className="compare-note">
        Sleeves show the budget allocation; inner capsules show actual spend. Spending past the
        sleeve breaks its lip in amber. All spending:{" "}
        <span className="compare-money">
          <Money value={ALL_SPENDING.actual} decimals={1} unit="m" />
        </span>{" "}
        actual against{" "}
        <span className="compare-money">
          <Money value={ALL_SPENDING.plan} decimals={1} unit="m" />
        </span>{" "}
        budget.
      </p>
    </div>
  );
}
