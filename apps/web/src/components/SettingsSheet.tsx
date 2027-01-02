import { CalendarBlank, CircleHalf, Hash } from "@phosphor-icons/react";
import type { Theme } from "../lib/theme";
import { usePrefs, type NumberFormat } from "../lib/prefs";
import { years } from "../data";
import { Sheet } from "../ui/Sheet";
import { SegmentedTabs } from "../ui/Tabs";
import { Select } from "../ui/Select";
import { SettingsSources } from "./SettingsSources";
import { SettingsPrivacy } from "./SettingsPrivacy";

const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "dark", label: "Ink Dark" },
  { value: "light", label: "Paper Light" },
];

const FORMAT_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "exact", label: "Exact" },
];

const YEAR_OPTIONS = years.map((label, index) => ({
  value: String(index),
  label: label.split(" ")[0],
}));

export function SettingsSheet({
  open,
  onOpenChange,
  theme,
  setTheme,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}) {
  const { fiscalYear, setFiscalYear, numberFormat, setNumberFormat } = usePrefs();
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Settings" eyebrow="My Tax SA">
      <section className="settings-group" aria-labelledby="settings-prefs">
        <h3 className="settings-group-title" id="settings-prefs">
          Preferences
        </h3>
        <div className="settings-card">
          <div className="settings-row is-stacked">
            <div className="settings-lead">
              <CircleHalf className="settings-glyph" size={21} aria-hidden />
              <div className="settings-copy">
                <span className="settings-label" id="appearance-label">
                  Appearance
                </span>
                <small>System follows your device theme</small>
              </div>
            </div>
            <SegmentedTabs
              label="Appearance"
              value={theme}
              onValueChange={(next) => setTheme(next as Theme)}
              options={THEME_OPTIONS}
            />
          </div>
          <div className="settings-row">
            <CalendarBlank className="settings-glyph" size={21} aria-hidden />
            <span className="settings-copy">
              <span className="settings-label">Default Fiscal Year</span>
              <small>Used by the R100 split and Spending</small>
            </span>
            <Select
              label="Default Fiscal Year"
              value={String(fiscalYear)}
              onValueChange={(next) => setFiscalYear(Number(next))}
              options={YEAR_OPTIONS}
            />
          </div>
          <div className="settings-row">
            <Hash className="settings-glyph" size={21} aria-hidden />
            <span className="settings-copy">
              <span className="settings-label">Number Format</span>
              <small>Compact uses millions; Exact shows every rand</small>
            </span>
            <Select
              label="Number Format"
              value={numberFormat}
              onValueChange={(next) => setNumberFormat(next as NumberFormat)}
              options={FORMAT_OPTIONS}
            />
          </div>
        </div>
      </section>
      <SettingsSources />
      <SettingsPrivacy />
    </Sheet>
  );
}
