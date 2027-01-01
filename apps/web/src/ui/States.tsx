import { Component, type ErrorInfo, type ReactNode } from "react";
import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { Button } from "./Button";

export function FieldSkeleton({ label = "Preparing the R100 Split Field" }: { label?: string }) {
  return (
    <div className="field-skeleton" role="status" aria-label={label}>
      <span className="field-skeleton-grid" aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ViewSkeleton({ label = "Opening view" }: { label?: string }) {
  return (
    <div className="view-skeleton" role="status" aria-label={label}>
      <span className="skeleton-line is-short" aria-hidden />
      <span className="skeleton-line is-title" aria-hidden />
      <span className="skeleton-block" aria-hidden />
      <span className="skeleton-block is-tall" aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ChartSkeleton({ label = "Loading view" }: { label?: string }) {
  return <ViewSkeleton label={label} />;
}

export function InlineError({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail: string;
  onRetry?: () => void;
}) {
  return (
    <div className="inline-error" role="alert">
      <WarningCircle size={22} weight="bold" aria-hidden />
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          icon={<ArrowClockwise size={15} weight="bold" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}

type BoundaryProps = { fallback: ReactNode; children: ReactNode };
type BoundaryState = { failed: boolean };

export class ChartBoundary extends Component<BoundaryProps, BoundaryState> {
  state = { failed: false };
  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Chart fallback engaged", error.message, info.componentStack);
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
