import { useMemo, useRef, useState } from "react";
import {
  useSpring,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  ChartPieSlice,
  Coins,
  MapPin,
} from "@phosphor-icons/react";
import { budgetRows } from "../data";
import { R100SplitHost } from "../components/R100SplitHost";
import { StoryScroll } from "../components/StoryScroll";
import { SPRING } from "../lib/motion";
import { usePrefs } from "../lib/prefs";
import { Button } from "../ui/Button";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

const features = [
  {
    route: "spending",
    title: "Spending",
    copy: "Follow every rand from the national plan to what was actually spent.",
    Icon: ChartPieSlice,
  },
  {
    route: "places",
    title: "Places",
    copy: "Swipe through provinces, metros and municipalities near you.",
    Icon: MapPin,
  },
  {
    route: "collected",
    title: "Collected",
    copy: "See where the money comes from and how much each tax adds.",
    Icon: Coins,
  },
  {
    route: "my-tax",
    title: "My Tax",
    copy: "Estimate your PAYE and take-home pay. It stays on your device.",
    Icon: Calculator,
  },
] as const;

export function Landing({ go, dark }: { go: (route: string) => void; dark: boolean }) {
  const { fiscalYear, shortYear } = usePrefs();
  const rows = useMemo(() => budgetRows(fiscalYear), [fiscalYear]);
  const [active, setActive] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: scroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const scrollYProgress = useSpring(scroll, { stiffness: 240, damping: 32, restDelta: 0.001 });
  const tilt = useTransform(scrollYProgress, [0, 0.3], [0, 14]);
  const fieldScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.9]);
  const fieldY = useTransform(scrollYProgress, [0, 0.3], [0, -26]);
  const copyY = useTransform(scrollYProgress, [0, 0.3], [0, 34]);
  const titleScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.93]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.5]);

  function followTheRand() {
    document
      .querySelector('[data-testid="story"], [data-testid="story-static"]')
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <div className="landing">
      <div className="wrap">
        <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="hero-copy"
            style={reduce ? undefined : { y: copyY }}
          >
            <motion.p variants={rise} className="eyebrow hero-kicker">
              <span className="hero-kicker-dot" aria-hidden />
              South Africa · {shortYear()} budget
            </motion.p>
            <motion.h1
              id="hero-title"
              variants={rise}
              style={reduce ? undefined : { scale: titleScale, opacity: titleOpacity }}
            >
              Where does your <em className="hero-r">R100</em> go?
            </motion.h1>
            <motion.p variants={rise} className="hero-lede">
              Each tile is R1. A split tile funds more than one category. Tap a colour to explore.
            </motion.p>
            <motion.div variants={rise} className="hero-actions">
              <Button
                trailing={<ArrowRight size={17} weight="bold" aria-hidden />}
                onClick={() => go("spending")}
              >
                Open app
              </Button>
              <Button
                variant="outline"
                trailing={<ArrowDown size={16} weight="bold" aria-hidden />}
                onClick={followTheRand}
              >
                Follow the rand
              </Button>
            </motion.div>
            <motion.dl variants={rise} className="hero-facts">
              <div>
                <dt>R100</dt>
                <dd>100 tiles</dd>
              </div>
              <div>
                <dt>Categories</dt>
                <dd>{rows.length}</dd>
              </div>
              <div>
                <dt>Period</dt>
                <dd>{shortYear()}</dd>
              </div>
            </motion.dl>
          </motion.div>

          <motion.div
            className="hero-field"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING, delay: 0.12 }}
          >
            <motion.div
              className="hero-field-tilt"
              style={
                reduce
                  ? undefined
                  : { rotateX: tilt, scale: fieldScale, y: fieldY, transformPerspective: 1100 }
              }
            >
              <R100SplitHost
                rows={rows}
                active={active}
                onChange={setActive}
                dark={dark}
                showChips
              />
            </motion.div>
          </motion.div>
        </section>
      </div>

      <StoryScroll />

      <div className="wrap">
        <section className="landing-explore" aria-label="Explore the app">
          <div className="explore-head">
            <p className="eyebrow">Four ways in</p>
            <h2>Follow the rand your way.</h2>
          </div>
          <div className="landing-links">
            {features.map(({ route, title, copy, Icon }, index) => (
              <motion.button
                key={route}
                type="button"
                className="feature-card"
                onClick={() => go(route)}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ ...SPRING, delay: index * 0.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="feature-top">
                  <span className="feature-index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="feature-icon" aria-hidden>
                    <Icon size={21} weight="duotone" />
                  </span>
                </span>
                <span className="feature-copy">
                  <strong>{title}</strong>
                  <span>{copy}</span>
                </span>
                <span className="feature-foot" aria-hidden>
                  Open
                  <ArrowRight size={17} weight="bold" className="feature-arrow" />
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        <footer className="landing-foot">
          <span>My Tax SA · Independent public guide</span>
          <span>Sources: National Treasury · vulekamali · eTenders OCDS · SARS · Stats SA</span>
        </footer>
      </div>
    </div>
  );
}
