import { useMemo, useState } from "react";
import { payroll, rates, salaryText } from "../../../../packages/finance";
import { Money } from "../ui/Money";
import { formatMoney, percent } from "../lib/format";

export function MyTax() {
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
    <div className="view wrap page">
      <header className="view-head">
        <p className="eyebrow">Private estimate · 2026/27 tax year</p>
        <h2>My Tax</h2>
        <p className="view-lede">
          Estimate your monthly PAYE, UIF and take-home pay using the latest South African brackets
          and rebates.
        </p>
      </header>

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

          <label className="field" htmlFor="age">
            <span>Age</span>
            <select id="age" value={age} onChange={(event) => setAge(Number(event.target.value))}>
              <option value={0}>Under 65</option>
              <option value={1}>65 to 74</option>
              <option value={2}>75 and older</option>
            </select>
          </label>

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
                Estimated PAYE {formatMoney(result.paye)}, UIF {formatMoney(result.uif)}, take-home{" "}
                {formatMoney(result.net)}.
              </p>
            </dl>
          ) : (
            <p className="tax-empty muted">
              Enter your monthly salary to see a private estimate. Try R25,000 a month.
            </p>
          )}
        </section>
      </div>

      <p className="privacy-note">
        Private by default. This estimate runs only in your browser — no salary data is sent, saved
        or logged.
      </p>
      <p className="tax-version">
        Version: 2026/27 SARS brackets and rebates ·{" "}
        <a href={rates} target="_blank" rel="noreferrer">
          PAYE guide
        </a>
        . Estimate only, not a tax assessment.
      </p>
    </div>
  );
}
