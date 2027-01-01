import { MapPin, ChevronRight, Search } from "./icons";
import { Projects, review } from "./Details";
import { ProvinceDeck } from "./ProvinceDeck";
import { useRelease } from "./release";
import { provinces, money, sars } from "../../../packages/finance";
const equitableShare = [86599, 36761, 140952, 136378, 78951, 56019, 46867, 18242, 69553];
const prefixes = ["EC", "FS", "GT", "KZN", "LIM", "MP", "NW", "NC", "WC"];
const district = [
  [10, 12, 13, 14, 15, 44],
  [16, 18, 19, 20],
  [42, 48],
  [21, 22, 23, 24, 25, 26, 27, 28, 29, 43],
  [33, 35, 36, 47],
  [30, 31, 32],
  [37, 38, 39, 40],
  [6, 7, 8, 9, 45],
  [1, 2, 3, 4, 5],
];
const metro: Record<string, number> = {
  BUF: 0,
  NMA: 0,
  CPT: 8,
  ETH: 3,
  EKU: 2,
  JHB: 2,
  TSH: 2,
  MAN: 1,
};
const aliases: Record<string, string> = {
  CPT: "Khayelitsha · Simon’s Town · Macassar · Happy Valley",
  ETH: "Durban",
  TSH: "Pretoria",
  NMA: "Gqeberha · Port Elizabeth",
  BUF: "East London",
  WC024: "Franschhoek",
  EKU: "Benoni · Boksburg",
  MAN: "Bloemfontein",
  KZN225: "Pietermaritzburg",
};
export function province(id: string) {
  return (
    metro[id] ??
    (id.startsWith("DC")
      ? district.findIndex((list) => list.includes(Number(id.slice(2))))
      : prefixes.findIndex((p) => id.startsWith(p)))
  );
}
export function Places({
  source,
  open,
  query,
  setQuery,
  area,
  setArea,
}: {
  source: (name: string, desc: string, url: string) => void;
  open: (t: string) => void;
  query: string;
  area: number;
  setArea: (v: number) => void;
  setQuery: (v: string) => void;
}) {
  const { municipal, national } = useRelease();
  const list = municipal.rows.filter(
    (r) =>
      (area < 0 || province(r.id) === area) &&
      [r.name, r.id, aliases[r.id] || ""]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <label className="search">
        <Search size={19} />
        <input
          type="search"
          placeholder="Search towns and municipalities"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setArea(-1);
          }}
        />
      </label>
      {!query && <ProvinceDeck area={area} choose={setArea} />}
      <div className="chips provinceChoices">
        {["All provinces", ...provinces.map((d) => d[0])].map((n, i) => (
          <button
            key={n}
            ref={(el) => {
              if (el && area === i - 1) {
                const parent = el.parentElement!;
                parent.scrollLeft =
                  el.offsetLeft - parent.offsetLeft - (parent.clientWidth - el.clientWidth) / 2;
              }
            }}
            aria-pressed={area === i - 1}
            onClick={() => setArea(i - 1)}
          >
            {n}
          </button>
        ))}
      </div>
      {area >= 0 && (
        <>
          <button
            className="box stat"
            onClick={() =>
              source(
                provinces[area][0] + " · Equitable share",
                "National Treasury plans this transfer to the provincial government. It excludes conditional grants and provincial own revenue. It is not total spending within the province. Budget Review table 6.2.",
                review + "#page=88",
              )
            }
          >
            <small>National funding · equitable share · 2026/27 plan</small>
            <strong>{money(equitableShare[area] / 1000, 3)} bn</strong>View source ↗
          </button>
          <button
            className="box stat"
            onClick={() =>
              source(
                provinces[area][0],
                "Personal income tax assessed for residents, March 2024 to February 2025. This excludes other taxes and does not measure provincial cash receipts. SARS Tax Statistics 2026, table 2.10.",
                sars + "#page=80",
              )
            }
          >
            <small>Assessed personal income tax · 2024/25</small>
            <strong>{money(national.tax.assessed[area] / 1000, 3)} bn</strong>View source ↗
          </button>
          <Projects area={area} />
        </>
      )}
      <h3>{list.length} municipalities</h3>
      <p>
        Audited expenditure · July 2023 – June 2024. Town matches show the whole municipality.
        Districts can overlap local authorities.
      </p>
      {!list.length && (
        <p>
          Try the municipality’s name. Some towns are missing.{" "}
          <button
            className="textBtn"
            onClick={() => {
              setQuery("");
              setArea(-1);
            }}
          >
            Clear search
          </button>
        </p>
      )}
      <details className="mb-4">
        <summary>About these boundaries</summary>
        <small>
          Provincial shares show planned national transfers.{" "}
          <a
            className="underline"
            href="https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM1/"
          >
            2020 outlines
          </a>{" "}
          simplified from geoBoundaries, OCHA ROSEA and Municipal Demarcation Board ·{" "}
          <a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>
        </small>
      </details>
      <div className="box">
        {list.map((r) => (
          <button className="row" key={r.id} onClick={() => open("place/" + r.id)}>
            <MapPin size={19} />
            <span>
              {r.name}
              <small>
                {provinces[province(r.id)]?.[0]} · {r.id}
                {aliases[r.id] ? " · " + aliases[r.id] : ""}
              </small>
            </span>
            <b>{money(r.total / 1e9)} bn</b>
            <ChevronRight />
          </button>
        ))}
      </div>
    </>
  );
}
