import { useMemo, useState } from "react";
import { payroll, salaryText } from "../../../../packages/finance";
import { Sculpture } from "./Sculpture";
import { PaySplit } from "./PaySplit";
import { Segmented } from "../ui/Segmented";
import { budgetRows, years } from "../data";
import { usePrefs } from "../lib/prefs";
import { Money } from "../ui/Money";
import { Select } from "../ui/Select";
import { formatMoney, percent } from "../lib/format";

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
  const [salary, setSalary] = useState("");
  const [retirement, setRetirement] = useState("");
  const [age, setAge] = useState(0);
  const [members, setMembers] = useState("0");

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
                onChange={(event) => setSalary(event.target.value)}
              />
            </span>
          </label>
          {invalidSalary && <p className="field-error">Enter a salary like 25,000.</p>}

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
                onChange={(event) => setRetirement(event.target.value)}
              />
            </span>
          </label>
          {invalidRetirement && (
            <p className="field-error">Contribution must be a number up to your salary.</p>
          )}

          <label className="field" htmlFor="members">
            <span>Medical aid members</span>
            <input
              id="members"
              type="number"
              min={0}
              max={15}
              step={1}
              inputMode="numeric"
              value={members}
              onChange={(event) => setMembers(event.target.value)}
            />
          </label>
        </section>

        <section className="tax-card" aria-label="Estimated monthly tax">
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
              <dl className="tax-results" aria-live="polite">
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
                <p className="sr-only" aria-live="polite">
                  Estimated PAYE {formatMoney(result.paye)}, UIF {formatMoney(result.uif)},
                  take-home {formatMoney(result.net)}.
                </p>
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
          <h3>Where could your tax go?</h3>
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
