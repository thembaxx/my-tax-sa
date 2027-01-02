import { useEffect, useMemo, useRef, useState } from "react";
import { payroll, salaryText } from "../../../../packages/finance";
import { Sculpture } from "./Sculpture";
import { PaySplit } from "./PaySplit";
import { Segmented } from "../ui/Segmented";
import { budgetRows, years } from "../data";
import { usePrefs } from "../lib/prefs";
import { Money } from "../ui/Money";
import { Select } from "../ui/Select";
import { percent } from "../lib/format";
import { useMemoryState } from "../lib/memory";

const AGE_OPTIONS = [
  { value: "0", label: "Under 65" },
  { value: "1", label: "65 to 74" },
  { value: "2", label: "75 and older" },
];

export function TaxSalary() {
  const { fiscalYear } = usePrefs();
  const rows = useMemo(() => budgetRows(fiscalYear), [fiscalYear]);
  const [layer, choose] = useState(0);
  const [personal, setPersonal] = useState(true);
  const [salary, setSalary] = useMemoryState("tax-salary", "");
  const [retirement, setRetirement] = useMemoryState("tax-retirement", "");
  const [age, setAge] = useMemoryState("tax-age", 0);
  const [members, setMembers] = useMemoryState("tax-members", "0");
  const cardRef = useRef<HTMLElement>(null);
  // A salary restored from this session is already on screen; do not scroll on return.
  const revealed = useRef(salary.trim().length >= 3);

  const parsedSalary = salaryText(salary);
  const parsedRetirement = retirement.trim() ? salaryText(retirement) : "0";
  const gross = parsedSalary ? Number(parsedSalary) : 0;
  const retire = parsedRetirement ? Number(parsedRetirement) : 0;
  const memberCount = Math.max(0, Math.min(15, Number.parseInt(members, 10) || 0));
  const invalidSalary = parsedSalary === null;
  const invalidRetirement = parsedRetirement === null || retire > gross;

  const result = useMemo(() => {
    if (invalidSalary || invalidRetirement || !Number.isFinite(gross) || gross <= 0) return null;
    try {
      return payroll(gross, age, retire, memberCount, false);
    } catch {
      return null;
    }
  }, [age, gross, invalidRetirement, invalidSalary, memberCount, retire]);

  // Bring the estimate out from under the fixed bars once there is enough typed.
  useEffect(() => {
    if (!result || revealed.current || salary.trim().length < 3) return;
    revealed.current = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }, [result, salary]);

  function updateMembers(raw: string) {
    if (raw.trim() === "") return setMembers("");
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return;
    setMembers(String(Math.max(0, Math.min(15, parsed))));
  }

  return (
    <>
      <div className="tax-grid">
        <section className="tax-form" aria-label="Your salary details">
          <label className="field" htmlFor="salary">
            <span>Monthly salary</span>
            <span className="input-wrap">
              <span className="input-prefix" aria-hidden>
                R
              </span>
              <input
                id="salary"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 25,000"
                value={salary}
                aria-invalid={invalidSalary || undefined}
                aria-describedby={invalidSalary ? "salary-error" : undefined}
                onChange={(event) => setSalary(event.target.value)}
              />
            </span>
          </label>
          {invalidSalary && (
            <p className="field-error" id="salary-error" role="alert">
              Enter a salary like 25,000.
            </p>
          )}

          <div className="field">
            <span id="age-label">Age</span>
            <Select
              label="Age"
              value={String(age)}
              onValueChange={(next) => setAge(Number(next))}
              options={AGE_OPTIONS}
            />
          </div>

          <label className="field" htmlFor="retirement">
            <span>Monthly retirement contribution</span>
            <span className="input-wrap">
              <span className="input-prefix" aria-hidden>
                R
              </span>
              <input
                id="retirement"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={retirement}
                aria-invalid={invalidRetirement || undefined}
                aria-describedby={invalidRetirement ? "retirement-error" : undefined}
                onChange={(event) => setRetirement(event.target.value)}
              />
            </span>
          </label>
          {invalidRetirement && (
            <p className="field-error" id="retirement-error" role="alert">
              Contribution must be a number up to your salary.
            </p>
          )}

          <div className="field">
            <label htmlFor="members">Medical aid members</label>
            <input
              id="members"
              type="number"
              min={0}
              max={15}
              step={1}
              inputMode="numeric"
              value={members}
              aria-describedby="members-hint"
              onChange={(event) => updateMembers(event.target.value)}
            />
            <small className="field-hint" id="members-hint">
              Between 0 and 15 members is used in the estimate.
            </small>
          </div>
        </section>

        <section
          className="tax-card"
          ref={cardRef}
          aria-label="Estimated monthly tax"
          aria-live="polite"
        >
          {result ? (
            <>
              <PaySplit
                gross={result.gross}
                parts={[
                  { name: "Take-home", value: result.net, color: "var(--text)" },
                  { name: "PAYE", value: result.paye, color: "var(--accent-bright)" },
                  { name: "UIF", value: result.uif, color: "var(--violet)" },
                  { name: "Retirement", value: retire, color: "var(--cyan)" },
                ]}
              />
              <dl className="tax-results">
                <div className="tax-row">
                  <dt>PAYE</dt>
                  <dd data-testid="paye">
                    <Money value={result.paye} decimals={2} />
                  </dd>
                </div>
                <div className="tax-row">
                  <dt>UIF</dt>
                  <dd data-testid="uif">
                    <Money value={result.uif} decimals={2} />
                  </dd>
                </div>
                <div className="tax-row tax-takehome">
                  <dt>Take-home</dt>
                  <dd data-testid="takehome">
                    <Money value={result.net} decimals={2} />
                  </dd>
                </div>
                <div className="tax-row tax-meta">
                  <dt>PAYE rate</dt>
                  <dd>{percent(result.paye / result.gross, 1)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="tax-empty muted">
              Enter your monthly salary to see a private estimate. Try R25,000 a month.
            </p>
          )}
        </section>
      </div>
      {result && result.paye > 0 && (
        <section className="personal-stack">
          <p className="eyebrow">Monthly income tax · illustration</p>
          <h2>Where could your tax go?</h2>
          <Segmented
            label="Show amounts for"
            value={personal ? "paye" : "hundred"}
            onChange={(next) => setPersonal(next === "paye")}
            options={[
              { value: "hundred", label: "Every R100" },
              { value: "paye", label: "My PAYE" },
            ]}
          />
          <Sculpture
            rows={rows}
            active={layer}
            choose={choose}
            base={personal ? result.paye : 100}
          />
          <p className="muted">
            Illustration based on the {years[fiscalYear]}. Taxes go into a shared pool. Government
            also borrows to pay for services. We can't trace your individual payment.
          </p>
        </section>
      )}
    </>
  );
}
