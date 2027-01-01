import { useCallback, useEffect, useState } from "react";

export const routePath = () => location.hash.slice(1).split("?")[0] || "home";

export function useRoute() {
  const [route, setRoute] = useState(routePath);
  useEffect(() => {
    const update = () => setRoute(routePath());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const go = useCallback((to: string) => {
    const next = to.replace(/^#/, "");
    if (routePath() === next) window.scrollTo({ top: 0, behavior: "smooth" });
    else location.hash = next;
  }, []);
  return { route, go };
}
