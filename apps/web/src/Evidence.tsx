import { lazy, Suspense, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useRelease } from "./release";
import { ChartBoundary } from "./Recovery";
import { CaretLeft, CaretRight, ArrowUpRight } from "./icons";
import { money } from "../../../packages/finance";
const Columns = lazy(() => import("./Columns"));
const bn = (n: number) => money(n / 1000, 2) + " bn";
const gap = (a: number, b: number) =>
  (((b - a) / a) * 100).toLocaleString("en-US", {
    signDisplay: "exceptZero",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + "%";
export function Comparison({ simple }: { simple: boolean }) {
  const {
    national: { comparison: rows },
  } = useRelease();
  const [index, select] = useState(0);
  const [precise, toggle] = useState(false);
  const reduced = useReducedMotion();
  const { name, plan, actual } = rows[index];
  const heights = [plan, actual].map((n) => n / Math.max(plan, actual));
  const peak = Math.max(...rows.map((r) => Math.abs(r.actual / r.plan - 1)), 0.0001);
  const move = (d: number) => select((i) => (i + d + rows.length) % rows.length);
  const fallback = (
    <div className="flatPair">
      {heights.map((h, i) => (
        <i key={i} style={{ height: 100 * h + "%" }} />
      ))}
    </div>
  );
  return (
    <section className="compare">
      <div>
        <div className="duel box">
          <small>South Africa · 2024/25</small>
          <div className="between">
            <button aria-label="Previous category" onClick={() => move(-1)}>
              <CaretLeft />
            </button>
            <strong aria-live="polite">{name}</strong>
            <button aria-label="Next category" onClick={() => move(1)}>
              <CaretRight />
            </button>
          </div>
          <motion.div
            className="coins"
            aria-hidden
            style={{ touchAction: "pan-y pinch-zoom" }}
            onPanEnd={(_, p) => {
              if (Math.abs(p.offset.x) > 36 && Math.abs(p.offset.y) < Math.abs(p.offset.x))
                move(p.offset.x < 0 ? 1 : -1);
            }}
          >
            {simple || reduced ? (
              fallback
            ) : (
              <ChartBoundary fallback={fallback}>
                <Suspense fallback={fallback}>
                  <Columns heights={heights} />
                </Suspense>
              </ChartBoundary>
            )}
          </motion.div>
          <button
            className="pairNumbers"
            onClick={() => toggle(!precise)}
            aria-label={
              name +
              ". Budget " +
              money(plan, 1) +
              " million. Actual " +
              money(actual, 1) +
              " million. Toggle units"
            }
            aria-pressed={precise}
          >
            {[plan, actual].map((n, i) => (
              <span key={i}>
                {i ? "Actual" : "Budget"}
                <b>{precise ? money(n, 1) + " m" : bn(n)}</b>
              </span>
            ))}
          </button>
          <motion.div
            key={name}
            initial={{ opacity: 0.5, y: reduced ? 0 : 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="difference"
          >
            {money(Math.abs(actual - plan), 1)} million{" "}
            {actual > plan ? "above" : actual < plan ? "below" : "from"} plan · {gap(plan, actual)}
          </motion.div>
        </div>
        <p>
          Swipe to compare categories. Tap the amounts to see millions. Each pair starts at zero and
          scales to the larger amount.
        </p>
      </div>
      <div>
        <div className="box">
          {rows.map((r, i) => (
            <button
              className="row"
              key={r.name}
              aria-pressed={index === i}
              onClick={() => {
                select(i);
                if (window.innerWidth < 800)
                  document
                    .querySelector(".duel")
                    ?.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" });
              }}
            >
              <span className="grow">{r.name}</span>
              <span className="deltaRail" aria-hidden>
                <motion.span
                  initial={{ scaleX: reduced ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 27,
                    delay: reduced ? 0 : i * 0.025,
                  }}
                  style={{
                    width: (Math.abs(r.actual / r.plan - 1) / peak) * 50 + "%",
                    ...(r.actual >= r.plan
                      ? { left: "50%", background: "#ffad39", transformOrigin: "left" }
                      : { right: "50%", background: "#ad94ff", transformOrigin: "right" }),
                  }}
                />
              </span>
              <b>{gap(r.plan, r.actual)}</b>
            </button>
          ))}
        </div>
        <details>
          <summary>How we compared spending</summary>
          <p>
            We compared the original budget with Treasury’s reported outcome for the same year. Some
            figures are estimates. Plans can change during the year. A difference alone can’t tell
            us why.
          </p>
          <p>
            These tables cover national and provincial government, social security funds and public
            entities. They group costs differently from the R100 view. General public services
            includes debt interest. The original total includes R5 billion set aside for unexpected
            costs.
          </p>
          {[2024, 2026].map((y, i) => (
            <a
              key={y}
              target="_blank"
              rel="noreferrer"
              className="row"
              href={
                "https://archive.treasury.gov.za/documents/national%20budget/" +
                y +
                "/review/FullBR.pdf#page=" +
                (i ? 259 : 266)
              }
            >
              {y} Budget Review · Table 8 <ArrowUpRight />
            </a>
          ))}
        </details>
      </div>
    </section>
  );
}
export function Contracts() {
  const {
    national: { contracts },
  } = useRelease();
  const [query, search] = useState("");
  const [month, setMonth] = useState("");
  const [opened, open] = useState("");
  const list = contracts.filter(
    (r) =>
      (!month || r.month === month) &&
      [r.description, r.supplier, r.buyer, r.ocid, r.id]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="infra tenders">
      <p>
        Selected June and July 2026 releases from National Treasury. Coverage is partial. A contract
        doesn’t show how much was paid.
      </p>
      <input
        type="search"
        aria-label="Search contracts"
        placeholder="Supplier, buyer, work or ID"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="chips stagePicker">
        {["", "2026-06", "2026-07"].map((m, i) => (
          <button key={m} aria-pressed={m === month} onClick={() => setMonth(m)}>
            {["Both months", "June", "July"][i]}
          </button>
        ))}
      </div>
      <p role="status">
        {list.length === 0
          ? "No contracts found"
          : list.length + " contract" + (list.length === 1 ? "" : "s")}
      </p>
      <div className="box">
        {!list.length && (
          <button
            className="row"
            onClick={() => {
              search("");
              setMonth("");
            }}
          >
            Clear search and filters
          </button>
        )}
        {list.map((r) => {
          const key = r.ocid + "/" + r.id;
          return (
            <div className="initiative" key={key}>
              <button
                className="w-full text-left py-4"
                aria-expanded={key === opened}
                onClick={() => open(key === opened ? "" : key)}
              >
                <small>{r.buyer || "Buyer unavailable"}</small>
                <span className="flex items-center justify-between gap-4">
                  <strong>{r.supplier || "Supplier unavailable"}</strong>
                  <CaretRight className="shrink-0" />
                </span>
              </button>
              {key === opened && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-4">
                  <div>{r.description}</div>
                  <p>
                    Released {r.date.slice(0, 10)} · Listed as {r.status || "unknown"}
                  </p>
                  <strong>
                    {r.amount
                      ? "Reported contract value · " + money(r.amount)
                      : "No reliable contract value"}
                  </strong>
                  {r.conflict && (
                    <p>
                      The linked award shows a different amount. Check the original documents before
                      relying on either figure.
                    </p>
                  )}
                  <small>
                    {r.ocid} · Contract {r.id}
                  </small>
                  <a
                    className="row"
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://data.etenders.gov.za/Home/DownloadFile/?fileName=01" +
                      r.month.slice(-2) +
                      "2026.json"
                    }
                  >
                    Source file · JSON <ArrowUpRight />
                  </a>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
      <a
        className="row"
        href="https://data.etenders.gov.za/Home/LearnMore"
        target="_blank"
        rel="noreferrer"
      >
        About eTenders data <ArrowUpRight />
      </a>
    </section>
  );
}
