import { ReportStatus } from "./Reports";
import { salaryText } from "../../../packages/finance";
import { Offline } from "./Offline";
import { Playground } from "./Playground";
import { Comparison, Contracts } from "./Evidence";
import { Infrastructure } from "./Reports";
import { Projects, Programmes, MunicipalDetails } from "./Details";
import { flushSync } from "react-dom";
import { Downloads, run, useModel, stopAudio } from "./intelligence";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Calculator,
  Moon,
  Sun,
  Menu,
  ChevronRight,
  X,
  BookOpen,
  ArrowLeft,
  Layers,
  Map,
  Landmark,
  MessageCircle,
  Volume2,
  Square,
  Send,
  Bookmark,
  WifiOff,
  Share2,
  Check,
  Download,
  ShieldCheck,
} from "./icons";
import { motion, MotionConfig } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "./button";
import { Viewer, icons } from "./Viewer";
import { Places, province } from "./Places";
import { Columns, ProvincialTax } from "./Compare";
import { Answer } from "./Recovery";
import { useStatus, sync, useRelease } from "./release";
import { Wheel } from "./Wheel";
import { Select, Switch } from "./controls";
import "@fontsource-variable/figtree/index.css";
import {
  budget,
  treasury,
  sars,
  rates,
  years,
  revenue as labels,
  provinces,
  money,
  payroll,
} from "../../../packages/finance";

import "@fontsource-variable/geist-mono/index.css";
import "./style.css";

const tabs = [
  ["spending", "Spending", Layers],
  ["places", "Places", Map],
  ["revenue", "Tax collected", Landmark],
  ["tax", "My tax", Calculator],
] as const;
const path = () => location.hash.slice(1) || "home";
function read(key: string, defaultValue = "") {
  try {
    return localStorage.getItem(key) ?? defaultValue;
  } catch {
    return defaultValue;
  }
}
function save(key: string, v: string) {
  try {
    localStorage.setItem(key, v);
  } catch {}
}
function External({ url, title }: { url: string; title: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="row">
      {title}
      <ArrowUpRight size={17} />
    </a>
  );
}
function Listen({ text }: { text: string }) {
  const m = useModel();
  const [playing, play] = useState(false),
    [error, setError] = useState("");
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [text],
  );
  function click() {
    const synth = window.speechSynthesis;
    if (m.speech) {
      if (m.playing) stopAudio();
      else run("speak", text.replace(/R([0-9, ]+)\.(\d\d)\b/g, "$1 rand and $2 cents"));
      return;
    }
    if (!synth) return setError("Speech is unavailable.");
    synth.cancel();
    if (playing) {
      play(false);
      return;
    }
    const voices = synth.getVoices().filter((v) => v.localService && v.lang.startsWith("en"));
    const v = voices.find((v) => v.lang === "en-ZA") ?? voices[0];
    if (!v) return setError("No local English voice available. Check your device speech settings.");
    const u = new SpeechSynthesisUtterance(
      text.replace(/R([0-9, ]+)\.(\d\d)\b/g, "$1 rand and $2 cents").replace(/R(\d+)/g, "$1 rand"),
    );
    u.voice = v;
    u.onend = () => play(false);
    u.onerror = () => play(false);
    play(true);
    synth.speak(u);
  }
  return (
    <>
      <Button variant="outline" size="sm" onClick={click}>
        {playing ? <Square size={14} /> : <Volume2 size={16} />}
        {playing || m.playing ? "Stop" : m.busy === "speak" ? "Preparing…" : "Listen"}
      </Button>
      {error && <small>{error}</small>}
    </>
  );
}
function App() {
  const { municipal, check, national } = useRelease();
  const { totals } = national.budget;
  const [collectionYear, setCollectionYear] = useState(4);
  const history = national.tax.history;
  const collected = history[collectionYear];
  const revenue = labels.map(([name], i) => [name, collected.values[i]] as const);
  const latest = history[4];
  const status = useStatus();
  const ai = useModel();
  const [route, navigate] = useState(path()),
    [modal, show] = useState(""),
    [sourceData, info] = useState(["", "", ""]),
    [year, Y] = useState(1),
    [angle, setAngle] = useState(-0.61),
    [mode, view] = useState("Every R100"),
    [query, Q] = useState(""),
    [area, setArea] = useState(-1),
    [theme, setTheme] = useState(read("theme", "dark")),
    [darkSystem, setDarkSystem] = useState(matchMedia("(prefers-color-scheme:dark)").matches),
    [offline, setOffline] = useState(!navigator.onLine),
    [saved, setSaved] = useState<string[]>(JSON.parse(read("saved", "[]"))),
    [copied, copy] = useState(false),
    [listOnly, simple] = useState(read("simple") === "yes");
  const [salary, S] = useState(""),
    [annual, A] = useState(false),
    [age, G] = useState(0),
    [retire, R] = useState(""),
    [members, M] = useState(0),
    [employer, E] = useState(false),
    [liable, L] = useState(false);
  const [peek, peekAt] = useState(0);
  const [prompt, type] = useState(""),
    [thread, chat] = useState<{ q: string; a: string; link: string; to: string }[]>([]);
  const [page, id] = route.split("/"),
    home = page === "home",
    data = budget(year, national.budget),
    cat = page === "category" ? data[Number(id)] : undefined,
    place = page === "place" ? municipal.rows.find((r) => r.id === id) : undefined;
  const gross = Number(salary) / (annual ? 12 : 1),
    invalid =
      gross < 0 ||
      gross > 1e9 ||
      (!employer && (+retire > gross || +retire < 0)) ||
      !Number.isFinite(gross);
  const pay = payroll(
    invalid ? 0 : gross,
    age,
    invalid || employer ? 0 : +retire,
    employer ? 0 : members,
    liable,
  );
  useEffect(() => {
    if (mode === "My tax" && (!salary || invalid)) view("Every R100");
  }, [mode, salary, invalid]);
  const personal = mode === "My tax" && !!salary && !invalid,
    base = personal ? pay.paye : 100;
  const dark = theme === "system" ? darkSystem : theme === "dark";
  const scrolls = useRef<Record<string, number>>({});
  const previousTabs = useRef<Record<string, string>>({});
  const activeTab = cat ? "spending" : place ? "places" : page;
  useEffect(() => {
    previousTabs.current[activeTab] = route;
  }, [activeTab, route]);
  useEffect(() => {
    const change = () => {
      scrolls.current[route] = scrollY;
      const apply = () => {
        flushSync(() => {
          show("");
          navigate(path());
        });
        window.scrollTo(0, scrolls.current[path()] || 0);
      };
      if (
        document.startViewTransition &&
        home &&
        path() === "spending" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        document.startViewTransition(apply);
      else apply();
    };
    const network = () => setOffline(!navigator.onLine),
      media = matchMedia("(prefers-color-scheme: dark)"),
      system = () => setDarkSystem(media.matches);
    window.addEventListener("hashchange", change);
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    media.addEventListener("change", system);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
      media.removeEventListener("change", system);
    };
  }, [route]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    save("theme", theme);
    save("simple", listOnly ? "yes" : "no");
  }, [dark, theme, listOnly]);
  function go(to: string) {
    show("");
    if (route === to) window.scrollTo(0, 0);
    else location.hash = to;
  }
  function source(name: string, desc: string, url: string) {
    info([name, desc, url]);
    show("Source");
  }
  const pick = (n: number) => {
    if (page === "spending") {
      peekAt(n);
      show(data[n].name);
    } else go("category/" + n);
  };
  const toggle = () => {
    const next = saved.includes(route) ? saved.filter((x) => x !== route) : [...saved, route];
    setSaved(next);
    save("saved", JSON.stringify(next));
  };
  const setSalary = (input: string) => {
    const v = salaryText(input);
    if (v !== null) S(v);
  };
  const field = (
    <label className="salary">
      <span>R</span>
      <input
        inputMode="decimal"
        aria-label="Gross salary"
        placeholder="25,000"
        value={salary}
        onChange={(e) => setSalary(e.target.value)}
      />
    </label>
  );
  const themeButton = (
    <Button
      size="icon"
      variant="ghost"
      aria-label={dark ? "Light theme" : "Dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
  const logo = (
    <button className="brand" onClick={() => go("home")}>
      <img src="/logo.svg" alt="" />
      My Tax SA
    </button>
  );
  const ask = (
    <Button size="icon" aria-label="Ask" variant="ghost" onClick={() => show("Ask My Tax SA")}>
      <MessageCircle size={23} />
    </Button>
  );
  const menu = (
    <Button size="icon" variant="ghost" aria-label="Explore menu" onClick={() => show("Explore")}>
      <Menu />
    </Button>
  );
  const viewerProps = { pick, angle, setAngle };
  const period = (
    <Select aria-label="Budget period" value={year} onChange={(e) => Y(+e.target.value)}>
      {years.map((y, i) => (
        <option key={y} value={i}>
          {y}
        </option>
      ))}
    </Select>
  );
  const amt = (i: number) =>
    mode === "Total" ? money(data[i].value, 1) + " bn" : money(data[i].fraction * base);
  const financialInfo = () =>
    source(
      "National spending",
      "National Treasury · 2026 Budget Highlights, consolidated expenditure by function. Each amount uses the selected function divided by the published total. Rounding can cause small differences. Plans and estimates are not actual expenditure.",
      treasury,
    );
  const breakdown = (
    <div className="box">
      {data.map((d, i) => {
        const I = icons[i];
        return (
          <button className="row" key={i} onClick={() => pick(i)}>
            <i style={{ background: d.color }}>
              <I size={17} />
            </i>
            <span className="rowData">
              {d.name}
              <motion.span
                className="stripe"
                initial={{ scaleX: 0.75 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.48, delay: i * 0.035 }}
                style={{
                  background: d.color,
                  width: (d.fraction / Math.max(...data.map((r) => r.fraction))) * 100 + "%",
                }}
              />
            </span>
            <b>{amt(i)}</b>
            <ChevronRight />
          </button>
        );
      })}
    </div>
  );
  const titles: Record<string, string> = {
    spending: "Spending",
    places: "Places",
    tax: "My tax",
    revenue: "Tax collected",
    category: cat?.name || "Category",
    place: place?.name || "Municipality",
    projects: "Infrastructure",
    comparison: "Budget vs actual",
    contracts: "eTenders contracts",
    saved: "Saved",
    about: "About My Tax SA",
    sources: "Data sources",
    ...(import.meta.env.DEV ? { playground: "Design playground" } : {}),
  };
  const tabsBar = (
    <nav aria-label="Main">
      {(cat || place) && (
        <motion.button
          className="upLevel"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          aria-label={cat ? "Back to spending" : "Back to places"}
          onClick={() => go(cat ? "spending" : "places")}
        >
          <ArrowLeft size={22} />
        </motion.button>
      )}
      {tabs.map(([key, label, I]) => (
        <button
          key={key}
          aria-label={label}
          aria-current={activeTab === key ? "page" : undefined}
          className={(cat ? "spending" : place ? "places" : page) === key ? "active" : ""}
          onClick={() => go(activeTab === key ? key : previousTabs.current[key] || key)}
        >
          {activeTab === key && (
            <motion.span
              className="focusTab"
              layoutId="tab"
              transition={{ type: "spring", stiffness: 520, damping: 40 }}
            />
          )}
          <I weight={activeTab === key ? "fill" : "regular"} size={24} />
          <span className="navName">{label}</span>
        </button>
      ))}
    </nav>
  );
  function askQuestion(q: string) {
    if (!q.trim()) return;
    const t = q.toLowerCase();
    let a = "",
      link = treasury,
      to = "spending";
    let idx = data.findIndex((d) => t.includes(d.name.toLowerCase().split(" ")[0]));
    if (/school|education|universit/.test(t)) idx = 0;
    if (/clinic|hospital/.test(t)) idx = 3;
    if (/grant/.test(t)) idx = 1;
    if (/debt|borrow/.test(t)) idx = 2;
    const previous = thread.at(-1)?.to;
    if (
      idx < 0 &&
      /last year|previous year|what about this|tell me more/.test(t) &&
      previous?.startsWith("category/")
    )
      idx = Number(previous.split("/")[1]);
    const r = municipal.rows.find((r) => t.includes(r.name.toLowerCase())) || place;
    if (/stolen|fraud|corrupt|irregular|theft/.test(t)) {
      a =
        "I cannot establish that from the published budget and tax snapshots. Spending figures alone cannot demonstrate wrongdoing.";
      link = "";
      to = "";
    } else if (/salary|take.home|my tax|paye|payslip/.test(t)) {
      a =
        "Enter your gross salary and age band in My tax to see your estimated income tax and take-home pay. Your figures stay on this device.";
      link = rates;
      to = "tax";
    } else if (/vat|collected|income tax/.test(t)) {
      a =
        "SARS collected " +
        money(latest.total / 1e6) +
        " trillion in 2025/26. Personal income tax contributed " +
        money(latest.values[0] / 1000) +
        " billion and VAT contributed " +
        money(latest.values[1] / 1000) +
        " billion.";
      to = "revenue";
      link = sars;
    } else if (r && /electricity|employee costs|contracted services|property rates/.test(t)) {
      a =
        "Open the municipal profile to inspect the 2023/24 audited costs and revenue lines. Missing figures are unavailable.";
      link = municipal.url;
      to = "place/" + r.id;
    } else if (r && /spend|total|expenditure/.test(t) && idx < 0) {
      a =
        r.name +
        " reported " +
        money(r.total, 0) +
        " in audited expenditure for July 2023 to June 2024. This covers the whole municipality.";
      link = municipal.url;
      to = "place/" + r.id;
    } else if (idx >= 0 || (cat && /this|last year|what|how much/.test(t))) {
      const n = idx >= 0 ? idx : Number(id);
      const y = /last year|previous/.test(t) ? year - 1 : year;
      const d = budget(Math.max(0, y), national.budget)[n];
      a =
        y < 0
          ? "The previous year is outside this release."
          : years[y] +
            " · " +
            d.name +
            " accounts for " +
            money(d.fraction * 100) +
            " per R100 of national planned or estimated spending. This does not measure actual expenditure. " +
            d.detail;
      to = "category/" + n;
    } else if (/r100|budget|national spending/.test(t))
      a =
        years[year] +
        " · Consolidated expenditure is " +
        money(totals[year], 1) +
        " billion. We divide each category by this total to show its share of R100.";
    else {
      if (ai.search) run("match", q);
      a =
        "I don’t have a verified answer for that yet. Try a spending category, a municipality’s total expenditure, VAT or PAYE.";
      link = "";
      to = "";
    }
    chat((v) => [...v, { q, a, link, to }]);
    type("");
  }
  return (
    <>
      {offline && (
        <div className="offline">
          <WifiOff size={13} /> Offline · saved data
        </div>
      )}
      {home ? (
        <main className="landing">
          <header className="wrap">
            {logo}
            <div className="actions">
              <button className="desktop" onClick={() => go("about")}>
                About
              </button>
              <button className="desktop" onClick={() => go("sources")}>
                Data sources
              </button>
              {themeButton}
              <Button
                size="sm"
                className="openApp"
                variant="secondary"
                onClick={() => go("spending")}
              >
                Open app <ArrowUpRight size={17} />
              </Button>
              <div className="mobile">{menu}</div>
            </div>
          </header>
          <section className="opening">
            <motion.div
              className="intro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 24, stiffness: 230 }}
            >
              <div className="region">
                <img src="/za.svg" alt="" />
                South Africa <span>·</span> 2026/27 budget
              </div>
              <h1>
                Where does{" "}
                <span>
                  your <em>R100</em> go?
                </span>
              </h1>
              <p>Explore every R100 of planned spending.</p>
            </motion.div>
            <Wheel
              simple={listOnly}
              pick={(i) => {
                Y(1);
                view("Every R100");
                pick(i);
              }}
            />
            <div className="launch flex items-center justify-center gap-3">
              <Button
                onClick={() => {
                  Y(1);
                  view("Every R100");
                  go("spending");
                }}
              >
                Explore spending <ArrowRight size={19} />
              </Button>
              <Button variant="outline" onClick={() => go("tax")}>
                <Calculator size={19} /> Calculate my tax
              </Button>
            </div>
            <button
              className="scrollHint"
              onClick={() =>
                document.getElementById("story")?.scrollIntoView({
                  behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              <ArrowDown size={17} />
              Explore more
            </button>
            <button className="byline" onClick={() => go("sources")}>
              <ShieldCheck size={18} />
              Official data
            </button>
          </section>
          <div id="story">
            <motion.section
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className="wrap chapters"
            >
              <div>
                <small>01 / Spending</small>
                <h2>
                  Schools, grants,
                  <br />
                  hospitals.
                </h2>
                <p>Choose a category to see what it pays for.</p>
                <Button onClick={() => go("spending")}>
                  See all categories <ArrowRight size={18} />
                </Button>
              </div>
              <div>
                {budget(1, national.budget)
                  .slice(0, 5)
                  .map((d, i) => (
                    <button
                      className="row"
                      key={i}
                      onClick={() => {
                        Y(1);
                        pick(i);
                      }}
                    >
                      <i style={{ background: d.color }} />
                      {d.name}
                      <b>{money(d.fraction * 100)}</b>
                      <ChevronRight />
                    </button>
                  ))}
              </div>
            </motion.section>
            <motion.section
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className="wrap chapters"
            >
              <div>
                <small>02 / My tax</small>
                <h2>
                  What about
                  <br />
                  your money?
                </h2>
                <p>Try a salary. Calculations stay on this device.</p>
              </div>
              <div className="box pad">
                Gross {annual ? "annual" : "monthly"} salary{field}
                <p>
                  {salary && !invalid
                    ? "Estimated monthly PAYE · " + money(pay.paye)
                    : "Use a real or example amount."}
                </p>
                <Button onClick={() => go("tax")}>
                  Review my estimate <ArrowRight size={17} />
                </Button>
              </div>
            </motion.section>
            <motion.section
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className="wrap chapters"
            >
              <div>
                <small>03 / Places</small>
                <h2>Closer to home.</h2>
                <p>Look up spending in {municipal.rows.length} municipalities.</p>
              </div>
              <div>
                <Button onClick={() => go("places")}>
                  <Map size={18} /> Explore places
                </Button>
              </div>
            </motion.section>
          </div>
        </main>
      ) : (
        <div className="app">
          <header className="wrap">
            {logo}
            <div className="actions">
              {ask}
              {themeButton}
              {menu}
            </div>
          </header>
          {tabsBar}
          <motion.main
            key={route}
            initial={{ opacity: 0.6, x: cat || place ? 25 : 0, y: cat || place ? 0 : 6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.22 }}
            className="screen"
          >
            {(cat || place || !tabs.some((t) => t[0] === page)) && (
              <div className="toolbar">
                <Button variant="ghost" size="sm" onClick={() => go(place ? "places" : "spending")}>
                  <ArrowLeft size={17} />
                  {place ? "Places" : "Spending"}
                </Button>
                {(cat || place) && (
                  <>
                    <Button size="icon" variant="ghost" aria-label="Save" onClick={toggle}>
                      <Bookmark weight={saved.includes(route) ? "fill" : "regular"} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Copy public link"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(location.href);
                        } catch {
                          show("Copy public link");
                          return;
                        }
                        copy(true);
                        setTimeout(() => copy(false), 1700);
                      }}
                    >
                      {copied ? <Check /> : <Share2 />}
                    </Button>
                  </>
                )}
              </div>
            )}
            <div className="heading">
              <h1>{titles[page] || "Page unavailable"}</h1>
              {(page === "spending" || cat) && period}
            </div>
            {page === "spending" && (
              <>
                <div className="seg">
                  {["Every R100", "My tax", "Total"].map((m) => (
                    <button
                      key={m}
                      aria-pressed={mode === m}
                      onClick={() => {
                        if (m === "My tax" && (!salary || invalid)) go("tax");
                        else view(m);
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className={"split spending " + (listOnly ? "single" : "")}>
                  <div>
                    <strong className="number">
                      {mode === "Total"
                        ? money(totals[year], 1) + " bn"
                        : money(base, personal ? 2 : 0)}
                    </strong>
                    <p>
                      {personal
                        ? "Illustrative split of your monthly income tax"
                        : "South Africa · Government spending"}
                    </p>
                    {!listOnly && (
                      <Viewer
                        {...viewerProps}
                        year={year}
                        selected={modal === data[peek].name ? peek : undefined}
                        totalMode={mode === "Total"}
                        base={mode === "Total" ? totals[year] : base}
                      />
                    )}
                    <Button size="sm" variant="outline" onClick={() => simple(!listOnly)}>
                      {listOnly ? "Show 3D chart" : "List only"}
                    </Button>
                  </div>
                  <div>
                    {breakdown}
                    <button className="row" onClick={() => go("comparison")}>
                      Budget vs actual <ChevronRight />
                    </button>
                    <button className="row" onClick={() => go("contracts")}>
                      eTenders contracts <ChevronRight />
                    </button>
                    <button className="row" onClick={() => go("projects")}>
                      Explore infrastructure projects <ChevronRight />
                    </button>
                    <p>Each amount is a share of the {years[year]}. Actual spending may differ.</p>
                    <Button variant="outline" size="sm" onClick={financialInfo}>
                      <BookOpen size={16} />
                      How we calculate this
                    </Button>
                  </div>
                </div>
              </>
            )}
            {cat && (
              <div className="split">
                <div>
                  <strong
                    className="number"
                    style={{
                      borderLeft: "6px solid " + cat.color,
                      paddingLeft: 14,
                    }}
                  >
                    {amt(+id)}
                  </strong>
                  <p>
                    {personal
                      ? "Of your monthly PAYE, by illustration"
                      : mode === "Total"
                        ? "Consolidated amount"
                        : "Of every R100 in the national breakdown"}
                  </p>
                  <h3>What this covers</h3>
                  <p>{cat.detail}</p>
                  <Listen text={cat.name + ". " + cat.detail} />
                  {year === 1 && <Programmes category={+id} />}
                  <Projects category={+id} />
                </div>
                <div>
                  <h3>How the plan changes</h3>
                  <Columns values={cat.values} color={cat.color} selected={year} choose={Y} />
                  <p>
                    {money(cat.value, 1)} billion ÷ {money(totals[year], 1)} billion ={" "}
                    {(cat.fraction * 100).toFixed(2)}% of consolidated expenditure. Nominal amounts.
                  </p>
                  <Button variant="outline" onClick={financialInfo}>
                    Inspect source <BookOpen size={17} />
                  </Button>
                </div>
              </div>
            )}
            {page === "places" && (
              <Places
                area={area}
                setArea={setArea}
                source={source}
                open={go}
                query={query}
                setQuery={Q}
              />
            )}
            {place && (
              <>
                <p>
                  {provinces[province(place.id)]?.[0]} · {place.id} ·{" "}
                  {place.id.startsWith("DC") ? "District" : "Municipal"} authority
                </p>
                <div className="box pad">
                  <small>Audited total expenditure · July 2023 – June 2024</small>
                  <strong className="number">{money(place.total, 0)}</strong>
                  <p>
                    All spending reported by this authority. This cannot be attributed to an
                    individual town or added to overlapping district totals.
                  </p>
                  <Listen
                    text={
                      place.name +
                      ". Audited expenditure was " +
                      money(place.total / 1e9) +
                      " billion rand."
                    }
                  />
                </div>
                <External
                  title="National Treasury · Municipal Money · item 4400"
                  url={municipal.url}
                />
                <Projects authority={place.id} />
                <MunicipalDetails id={place.id} total={place.total} />
              </>
            )}
            {page === "revenue" && (
              <div className="split">
                <div>
                  <strong className="number" aria-live="polite">
                    {collected.total >= 1e6
                      ? money(collected.total / 1e6) + " trillion"
                      : money(collected.total / 1000) + " billion"}
                  </strong>
                  <p>National collections · {collected.year}</p>
                  <div className="timeline" role="group" aria-label="Collection year">
                    {history.map((r, i) => (
                      <button
                        key={r.year}
                        aria-pressed={collectionYear === i}
                        onClick={() => setCollectionYear(i)}
                      >
                        {collectionYear === i && (
                          <motion.span
                            layoutId="taxYear"
                            className="focusTab"
                            transition={{ type: "spring", stiffness: 480, damping: 38 }}
                          />
                        )}
                        {r.year}
                      </button>
                    ))}
                  </div>
                  {!listOnly && (
                    <Wheel
                      collected
                      period={collectionYear}
                      pick={(i) =>
                        source(
                          revenue[i][0],
                          money(revenue[i][1], 0) +
                            " million collected in " +
                            collected.year +
                            ". SARS table 1.5.",
                          sars + "#page=32",
                        )
                      }
                    />
                  )}
                  <div className="box pad">
                    {revenue.map(([name, n], i) => (
                      <button
                        className="bar"
                        key={name}
                        onClick={() =>
                          source(
                            name,
                            money(n, 0) +
                              " million collected in " +
                              collected.year +
                              ". " +
                              ((n / collected.total) * 100).toFixed(2) +
                              "% of national tax collections. Other taxes are the remaining balance. Table 1.5.",
                            sars + "#page=32",
                          )
                        }
                      >
                        {name}
                        <b>{money(n / 1000, 2)} bn</b>
                        <div>
                          <span
                            style={{
                              background: data[[0, 2, 4, 6][i]].color,
                              width: (n / collected.total) * 100 + "%",
                            }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                  <p>
                    Selected years from SARS. Figures are in rands at the time. Personal income tax
                    includes PAYE.
                  </p>
                </div>
                <div>
                  <h3>Personal income tax by province</h3>
                  <p>
                    Assessed by residence, March 2024 – February 2025. These figures cover assessed
                    individuals only.
                  </p>
                  <ProvincialTax
                    source={(name, n) =>
                      source(
                        name,
                        money(n, 0) +
                          " million in assessed personal income tax by residence. SARS Tax Statistics 2026, table 2.10.",
                        sars + "#page=80",
                      )
                    }
                  />
                </div>
              </div>
            )}

            {page === "tax" && (
              <>
                <p>2027 tax year · 1 March 2026 – 28 February 2027</p>
                <div className="seg">
                  {["Employee", "Employer"].map((m, i) => (
                    <button
                      key={m}
                      aria-pressed={employer === !!i}
                      onClick={() => {
                        E(!!i);
                        view("Every R100");
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className="split">
                  <section className="box pad">
                    <label>
                      Gross pay before deductions{" "}
                      <Select
                        aria-label="Salary period"
                        value={+annual}
                        onChange={() => {
                          A(!annual);
                          if (salary) S(String(+(+salary * (annual ? 1 / 12 : 12)).toFixed(2)));
                        }}
                      >
                        <option value="0">Monthly</option>
                        <option value="1">Annually</option>
                      </Select>
                    </label>
                    {field}
                    {!salary && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => S(annual ? "300000" : "25000")}
                      >
                        Try R25,000 a month
                      </Button>
                    )}
                    {invalid && <p>Check the salary and retirement amount.</p>}
                    <label className="row">
                      Age at tax year end
                      <Select value={age} onChange={(e) => G(+e.target.value)}>
                        <option value={0}>Under 65</option>
                        <option value={1}>65–74</option>
                        <option value={2}>75+</option>
                      </Select>
                    </label>
                    {employer ? (
                      <label className="row">
                        Liable for skills levy
                        <Switch checked={liable} onCheckedChange={() => L(!liable)} />
                      </label>
                    ) : (
                      <>
                        <label className="row">
                          Monthly pension contribution
                          <input
                            type="number"
                            min={0}
                            placeholder="R0"
                            value={retire}
                            onChange={(e) => R(e.target.value)}
                          />
                        </label>
                        <label className="row">
                          Medical scheme members you pay for
                          <Select value={members} onChange={(e) => M(+e.target.value)}>
                            {Array.from({ length: 11 }, (_, i) => (
                              <option key={i}>{i}</option>
                            ))}
                          </Select>
                        </label>
                      </>
                    )}
                    <button
                      className="textBtn"
                      onClick={() => {
                        S("");
                        G(0);
                        R("");
                        M(0);
                        L(false);
                        view("Every R100");
                      }}
                    >
                      Clear details
                    </button>
                  </section>
                  <section>
                    <small>
                      Estimated {employer ? "employment cost" : "take-home pay"} per month
                    </small>
                    <strong className="number" aria-live="polite">
                      {salary && !invalid ? money(employer ? pay.cost : pay.net) : "—"}
                    </strong>
                    <div className="row">
                      {employer ? "Gross salary" : "PAYE"}
                      <b>{money(employer ? pay.gross : pay.paye)}</b>
                    </div>
                    <div className="row">
                      {employer ? "Employer" : "Employee"} UIF
                      <b>{money(pay.uif)}</b>
                    </div>
                    {employer ? (
                      <div className="row">
                        Skills Development Levy<b>{money(pay.sdl)}</b>
                      </div>
                    ) : (
                      <div className="row">
                        Pension<b>{money(+retire)}</b>
                      </div>
                    )}
                    {!employer && (
                      <Button
                        disabled={!salary || invalid}
                        onClick={() => {
                          view("My tax");
                          go("spending");
                        }}
                      >
                        See where my tax goes <ArrowRight size={17} />
                      </Button>
                    )}
                    <p>
                      {employer
                        ? "Select the levy for liable employers with expected payroll above R500,000 over 12 months. Assumes gross pay is leviable."
                        : "Assumes equal monthly pay, UIF coverage and full medical credits. Medical premiums and other deductions are excluded from take-home pay."}{" "}
                      For regular employment only. Figures stay on this device.
                    </p>
                    <External url={rates} title="SARS · Employer guide" />
                  </section>
                </div>
              </>
            )}
            {page === "comparison" && <Comparison simple={listOnly} />}
            {page === "contracts" && <Contracts />}
            {page === "projects" && (
              <>
                <Projects />
                <button className="row" onClick={() => go("contracts")}>
                  Browse eTenders contracts <ChevronRight />
                </button>
              </>
            )}
            {page === "about" && (
              <>
                <h2>Public money, explained.</h2>
                <p>
                  My Tax SA is an independent guide to South Africa’s public finances. Start with
                  R100, see what each category funds, then explore a place or try an income tax
                  estimate.
                </p>
                <p>
                  We show official figures alongside their reporting periods. Taxes are pooled.
                  Personal allocations illustrate spending priorities and cannot trace an individual
                  payment.
                </p>
                <p>
                  No account is required. Salary details stay in this session. Saved bookmarks and
                  preferences are stored in this browser.
                </p>
                <Button onClick={() => go("sources")}>
                  Data sources <ArrowRight size={17} />
                </Button>
              </>
            )}
            {import.meta.env.DEV && page === "playground" && <Playground />}
            {page === "sources" && (
              <>
                <p>
                  The 2026 budget shows planned spending. Actual spending can change. Municipalities
                  and assessed individuals follow different reporting periods.
                </p>
                <ReportStatus />
                <div className="box pad mb-5">
                  <strong>Municipal data</strong>
                  <p role="status">
                    {status === "loading"
                      ? "Checking for reviewed figures…"
                      : status === "failed"
                        ? "Can’t reach the data service. You can still explore the saved figures."
                        : status === "unsaved"
                          ? "Free up device space to keep these figures offline."
                          : check?.result === "matched"
                            ? "Municipal figures matched Treasury on " +
                              new Date(check.finished).toLocaleDateString("en-ZA")
                            : "Showing the last reviewed municipal figures."}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={status === "loading"}
                    onClick={() => void sync()}
                  >
                    {status === "failed" ? "Try again" : "Check for updates"}
                  </Button>
                </div>
                <div className="box">
                  <External title="Treasury · Budget Highlights 2026" url={treasury} />
                  <External title="SARS · Tax Statistics 2026, tables 1.5 and 2.10" url={sars} />
                  <External title="SARS · 2027 PAYE guide" url={rates} />
                  <External
                    title="Municipal Money · 2023/24 audited expenditure"
                    url={municipal.url}
                  />
                </div>
                <h3>Offline access</h3>
                <Offline />
                <p>
                  Open the installed app online once before going offline. In Chrome on iPhone,
                  choose Share → Add to Home Screen. On Android, choose Install from the menu.
                  External documents require a connection.
                </p>
                <a
                  download="municipal-expenditure.json"
                  className="row"
                  href={
                    "data:application/json;charset=utf-8," +
                    encodeURIComponent(JSON.stringify(municipal))
                  }
                >
                  <Download size={18} /> Download municipal snapshot
                </a>
              </>
            )}
            {page === "saved" && (
              <>
                <Infrastructure
                  url="https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf"
                  tracked
                />
                {!saved.length && (
                  <p>Use the bookmark on a category or municipality to save it here.</p>
                )}
                {saved.map((s) => (
                  <button key={s} className="row" onClick={() => go(s)}>
                    {s.startsWith("place/")
                      ? municipal.rows.find((r) => r.id === s.split("/")[1])?.name
                      : data[+s.split("/")[1]]?.name}
                    <ChevronRight />
                  </button>
                ))}
              </>
            )}
          </motion.main>
        </div>
      )}
      <Dialog.Root open={!!modal} onOpenChange={(open) => !open && show("")}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="sheet" aria-describedby={undefined}>
            <div className="toolbar">
              <Dialog.Title>{modal}</Dialog.Title>
              <Dialog.Close aria-label="Close">
                <X size={21} />
              </Dialog.Close>
            </div>
            {modal === data[peek].name && (
              <>
                <small>{years[year]}</small>
                <strong className="number">{amt(peek)}</strong>
                <p>{data[peek].detail}</p>
                <div className="ctas">
                  <Button onClick={() => go("category/" + peek)}>
                    Explore details <ArrowRight size={16} />
                  </Button>
                  <Listen text={data[peek].detail} />
                </div>
              </>
            )}
            {modal === "Explore" && (
              <>
                {tabs.map(([key, name, I]) => (
                  <button className="row" key={key} onClick={() => go(key)}>
                    <I size={18} />
                    {name}
                    <ChevronRight />
                  </button>
                ))}
                <button className="row" onClick={() => show("Ask My Tax SA")}>
                  Ask My Tax SA
                  <ChevronRight />
                </button>
                <button className="row" onClick={() => go("comparison")}>
                  Budget vs actual <ChevronRight />
                </button>
                <button className="row" onClick={() => go("contracts")}>
                  eTenders contracts <ChevronRight />
                </button>
                <button className="row" onClick={() => go("projects")}>
                  Project reports
                  <ChevronRight />
                </button>
                {["saved", "sources", "about"].map((s) => (
                  <button className="row" key={s} onClick={() => go(s)}>
                    {titles[s]}
                    <ChevronRight />
                  </button>
                ))}
                <button className="row" onClick={() => show("AI & voices")}>
                  AI & voices
                  <ChevronRight />
                </button>
                <label className="row">
                  Appearance
                  <Select value={theme} onChange={(e) => setTheme(e.target.value)}>
                    {["system", "light", "dark"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </Select>
                </label>
                <label className="row">
                  Use simpler charts
                  <Switch checked={listOnly} onCheckedChange={() => simple(!listOnly)} />
                </label>
              </>
            )}
            {modal === "AI & voices" && <Downloads />}
            {modal === "Copy public link" && (
              <input
                aria-label="Public link"
                className="search"
                readOnly
                value={location.href}
                onFocus={(e) => e.target.select()}
              />
            )}
            {modal === "Source" && (
              <>
                <h3>{sourceData[0]}</h3>
                <p>{sourceData[1]}</p>
                <External url={sourceData[2]} title="View original source" />
              </>
            )}
            {modal === "Ask My Tax SA" && (
              <>
                <small>Guided answers · On device · {titles[page] || "South Africa"}</small>
                <div
                  aria-live="polite"
                  className="convo"
                  ref={(el) => {
                    if (el) el.scrollTop = el.scrollHeight;
                  }}
                >
                  {thread.map(({ q, a, link, to }, i) => (
                    <div key={i}>
                      <div className="bubble">{q}</div>
                      <Answer text={a} />
                      {link && (
                        <div className="actions">
                          <Listen text={a} />
                          <a target="_blank" rel="noreferrer" href={link}>
                            Source ↗
                          </a>
                          <button onClick={() => go(to)}>Explore →</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="chips">
                  {[
                    cat
                      ? "What does this cover?"
                      : place
                        ? "Total expenditure?"
                        : "What is the budget?",
                    "Health spending",
                    "VAT collected",
                    "PAYE",
                  ].map((q) => (
                    <button key={q} onClick={() => askQuestion(q)}>
                      {q}
                    </button>
                  ))}
                </div>
                {ai.topic && (
                  <button className="row" onClick={() => askQuestion(ai.topic)}>
                    Suggested topic · {ai.topic}
                  </button>
                )}
                <form
                  className="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    askQuestion(prompt);
                  }}
                >
                  <input
                    aria-label="Question"
                    placeholder="Ask a question…"
                    value={prompt}
                    onChange={(e) => type(e.target.value)}
                  />
                  <Button size="icon" aria-label="Send">
                    <Send size={17} />
                  </Button>
                </form>
                <button className="textBtn" onClick={() => show("AI & voices")}>
                  AI & voices
                </button>
                　
                {thread.length > 0 && (
                  <button className="textBtn" onClick={() => chat([])}>
                    Clear conversation
                  </button>
                )}
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
