import { useEffect, useRef } from "react";
export function useCategoryStrip(active: number) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = strip.current;
    const chip = node?.children[active];
    if (!node || !chip || node.scrollWidth <= node.clientWidth) return;
    const a = node.getBoundingClientRect(),
      b = chip.getBoundingClientRect();
    if (b.left < a.left || b.right > a.right)
      node.scrollBy({
        left: b.left - a.left + (b.width - a.width) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
  }, [active]);
  return strip;
}
