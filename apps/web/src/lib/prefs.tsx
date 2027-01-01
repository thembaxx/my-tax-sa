import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { years } from "../data";

export type NumberFormat = "compact" | "exact";

type Prefs = {
  fiscalYear: number;
  numberFormat: NumberFormat;
};

type PrefsContextValue = Prefs & {
  setFiscalYear: (index: number) => void;
  setNumberFormat: (format: NumberFormat) => void;
  shortYear: (index?: number) => string;
};

const KEY = "my-tax-sa-prefs";
const DEFAULTS: Prefs = { fiscalYear: 1, numberFormat: "compact" };

export function shortYear(index = DEFAULTS.fiscalYear) {
  return years[index]?.split(" ")[0] ?? years[DEFAULTS.fiscalYear].split(" ")[0];
}

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    const fiscalYear =
      Number.isInteger(parsed.fiscalYear) &&
      (parsed.fiscalYear as number) >= 0 &&
      (parsed.fiscalYear as number) < years.length
        ? (parsed.fiscalYear as number)
        : DEFAULTS.fiscalYear;
    const numberFormat = parsed.numberFormat === "exact" ? "exact" : "compact";
    return { fiscalYear, numberFormat };
  } catch {
    return DEFAULTS;
  }
}

const PrefsContext = createContext<PrefsContextValue>({
  ...DEFAULTS,
  setFiscalYear: () => undefined,
  setNumberFormat: () => undefined,
  shortYear,
});

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      /* preferences are optional */
    }
  }, [prefs]);

  const setFiscalYear = useCallback(
    (fiscalYear: number) =>
      setPrefs((prev) => ({
        ...prev,
        fiscalYear: Math.min(years.length - 1, Math.max(0, Math.round(fiscalYear))),
      })),
    [],
  );
  const setNumberFormat = useCallback(
    (numberFormat: NumberFormat) => setPrefs((prev) => ({ ...prev, numberFormat })),
    [],
  );
  const currentShortYear = useCallback(
    (index = prefs.fiscalYear) => shortYear(index),
    [prefs.fiscalYear],
  );

  return (
    <PrefsContext.Provider
      value={{ ...prefs, setFiscalYear, setNumberFormat, shortYear: currentShortYear }}
    >
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  return useContext(PrefsContext);
}
