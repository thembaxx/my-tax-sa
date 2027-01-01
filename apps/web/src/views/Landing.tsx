import { useMemo, useState } from "react";
import { motion, type Variants } from "motion/react";
import { ArrowRight, Calculator, ChartPieSlice, Coins, MapPin } from "@phosphor-icons/react";
import { budgetRows } from "../data";
import { R100DialHost } from "../components/R100DialHost";

const staggger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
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
    copy: "See where the money comes from — and how much each tax adds.",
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
  const rows = useMemo(() => budgetRows(1), []);
  const [active, setActive] = useState(0);

  return (
    <div className="landing wrap">
      <section className="hero" aria-labelledby="hero-title">
        <motion.div variants={staggger} initial="hidden" animate="show" className="hero-copy">
          <motion.p variants={rise} className="eyebrow">
            South Africa · 2026/27 budget
          </motion.p>
          <motion.h1 id="hero-title" variants={rise}>
            Where does your <span className="hero-r">R100</span> go?
          </motion.h1>
          <motion.p variants={rise} className="hero-lede">
            See how every rand of national spending is divided. Then follow it down to your
            province, your municipality and your own payslip.
          </motion.p>
        </motion.div>

        <motion.div
          className="hero-dial"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 180, damping: 26, delay: 0.12 }}
        >
          <R100DialHost rows={rows} active={active} onChange={setActive} dark={dark} />
        </motion.div>
      </section>

      <section className="landing-links" aria-label="Explore the app">
        {features.map(({ route, title, copy, Icon }, index) => (
          <motion.button
            key={route}
            type="button"
            className="feature-card"
            onClick={() => go(route)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: "spring", stiffness: 240, damping: 26, delay: index * 0.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="feature-icon" aria-hidden>
              <Icon size={22} weight="duotone" />
            </span>
            <span className="feature-copy">
              <strong>{title}</strong>
              <span>{copy}</span>
            </span>
            <ArrowRight size={18} weight="bold" className="feature-arrow" aria-hidden />
          </motion.button>
        ))}
      </section>

      <p className="landing-foot">
        Sources: National Treasury · vulekamali · eTenders OCDS · SARS · Stats SA
      </p>
    </div>
  );
}
