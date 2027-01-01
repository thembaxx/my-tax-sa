import { Component, type ErrorInfo, type ReactNode } from "react";
import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { Button } from "./Button";

export function ChartSkeleton({ label = "Loading chart" }: { label?: string }) {
  return (
    <div className="chart-skeleton" role="status" aria-label={label}>
      <span className="skeleton-ring" aria-hidden />
      <div className="skeleton-bars" aria-hidden>
        <i />
        <i />
        <i />
      </div>
    </div>
  );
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
        <Button variant="outline" size="sm" icon={<ArrowClockwise size={15} />} onClick={onRetry}>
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
