import { useSyncExternalStore } from "react";

const query = window.matchMedia("(min-width: 850px)");

function subscribe(update: () => void) {
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** True once Spending switches to its two-column layout. */
export function useWide() {
  return useSyncExternalStore(subscribe, () => query.matches);
}
