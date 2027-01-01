import { Component, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "./button";
export class ChartBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <>
        {this.props.fallback}
        <div className="recovery" role="status">
          Simple view · 3D couldn’t load.{" "}
          <Button size="sm" onClick={() => this.setState({ failed: false })}>
            Retry
          </Button>
        </div>
      </>
    ) : (
      this.props.children
    );
  }
}
export function Answer({ text }: { text: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <p>{text}</p>;
  return (
    <p>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((word, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.08, delay: Math.min(0.7, i * 0.012) }}
          >
            {word}
          </motion.span>
        ))}
      </span>
    </p>
  );
}
