import { ArrowUpRight, LinkSimple } from "@phosphor-icons/react";
import { PROVENANCE } from "../data";
import { APP_VERSION } from "../lib/version";
import { Dialog } from "../ui/Dialog";

const SOURCES = [
  { label: "National Treasury", href: PROVENANCE.review },
  { label: "vulekamali", href: PROVENANCE.vulekamali },
  { label: "eTenders OCDS", href: PROVENANCE.etenders },
  { label: "SARS", href: PROVENANCE.sars },
  { label: "Stats SA", href: PROVENANCE.statsSa },
];

export function AboutDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="About ourRand"
      description="Independent, account-free guide to public money."
    >
      <p className="settings-note">
        Explore South Africa’s national budget R100 at a time. Compare plans with outcomes, look up
        your municipality or estimate your income tax privately.
      </p>
      <p className="settings-note">
        No accounts, no advertising and no third-party tracking. Salary inputs and questions stay in
        memory on this device. Version {APP_VERSION}.
      </p>
      <div className="settings-source-links">
        {SOURCES.map((source) => (
          <a key={source.href} href={source.href} target="_blank" rel="noreferrer">
            <LinkSimple size={13} weight="bold" aria-hidden />
            {source.label}
            <ArrowUpRight size={12} weight="bold" aria-hidden />
          </a>
        ))}
      </div>
    </Dialog>
  );
}
