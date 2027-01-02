import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { MotionConfig, motion } from "motion/react";
import { useRoute } from "./lib/router";
import { useTheme } from "./lib/theme";
import { ChartBoundary, ChartSkeleton, InlineError } from "./ui/States";
import { Dock } from "./components/Dock";
import { TopBar } from "./components/TopBar";
import { SettingsSheet } from "./components/SettingsSheet";
import { ChatHost } from "./components/ChatHost";
import { Landing } from "./views/Landing";
import { Button } from "./ui/Button";

const Spending = lazy(() => import("./views/Spending").then((m) => ({ default: m.Spending })));
const PlacesView = lazy(() =>
  import("./views/PlacesView").then((m) => ({ default: m.PlacesView })),
);
const Collected = lazy(() => import("./views/Collected").then((m) => ({ default: m.Collected })));
const MyTax = lazy(() => import("./views/MyTax").then((m) => ({ default: m.MyTax })));

const ALIASES: Record<string, string> = { tax: "my-tax", revenue: "collected" };
const APP_ROUTES = ["spending", "places", "collected", "my-tax"];
const TITLES: Record<string, string> = {
  home: "My Tax SA · Where does your R100 go?",
  spending: "Spending · My Tax SA",
  places: "Places · My Tax SA",
  collected: "Collected · My Tax SA",
  "my-tax": "My Tax · My Tax SA",
};
const NAMES: Record<string, string> = {
  home: "Where does your R100 go?",
  spending: "Spending",
  places: "Places",
  collected: "Collected",
  "my-tax": "My Tax",
};

/** Which way the new view enters, following the order of the dock. */
function useDirection(position: number) {
  const [state, setState] = useState({ position, direction: 0 });
  if (state.position === position) return state.direction;
  const direction = Math.sign(position - state.position);
  setState({ position, direction });
  return direction;
}

/** Window scroll per route, kept in memory so returning to a tab resumes where you were. */
const routeScroll = new Map<string, number>();
function ScrollMemory({ route }: { route: string }) {
  useLayoutEffect(() => {
    window.scrollTo({ top: routeScroll.get(route) ?? 0, behavior: "instant" });
    const save = () => routeScroll.set(route, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      save();
      window.removeEventListener("scroll", save);
    };
  }, [route]);
  return null;
}

/**
 * Names the page and moves focus to its title after navigation. Lazy views can
 * arrive a few frames late, so it keeps asking until the heading exists.
 */
function RouteAnnounce({
  route,
  first,
  announce,
}: {
  route: string;
  first: RefObject<boolean>;
  announce: (message: string) => void;
}) {
  useEffect(() => {
    document.title = TITLES[route] ?? "Page not found · My Tax SA";
    if (first.current) {
      first.current = false;
      return;
    }
    announce(`Showing ${NAMES[route] ?? "Page not found"}`);
    let frame = 0;
    let tries = 0;
    const aim = () => {
      const heading = document.querySelector<HTMLElement>("#main h1");
      if (heading) {
        heading.focus({ preventScroll: true });
        return;
      }
      if (tries++ < 90) frame = requestAnimationFrame(aim);
    };
    frame = requestAnimationFrame(aim);
    return () => cancelAnimationFrame(frame);
  }, [route, first, announce]);
  return null;
}

export function App() {
  const { dark, theme, setTheme } = useTheme();
  const { route: raw, go } = useRoute();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [placesActive, setPlacesActive] = useState(0);
  const [placeJump, setPlaceJump] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const firstRoute = useRef(true);
  const announce = useCallback((message: string) => setAnnouncement(message), []);
  const route = ALIASES[raw] ?? raw;
  const inApp = APP_ROUTES.includes(route);
  const direction = useDirection(APP_ROUTES.indexOf(route));

  function pickProvince(index: number) {
    setPlacesActive(index);
    setPlaceJump((value) => value + 1);
    if (route !== "places") go("places");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app" data-theme={dark ? "dark" : "light"} data-testid="app">
        <RouteAnnounce route={route} first={firstRoute} announce={announce} />
        {/* Announced by screen readers; no role, so a view's own status stays the only one. */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <TopBar
          route={route}
          inApp={inApp}
          go={go}
          onSettings={() => setSettingsOpen(true)}
          placesActive={placesActive}
          onPickProvince={pickProvince}
        />

        <main id="main" className={inApp ? "app-main" : "app-main is-landing"}>
          <ChartBoundary
            fallback={
              <div className="wrap page">
                <InlineError
                  title="This view could not load"
                  detail="Your browser may be blocking part of the app. Reload to try again."
                  onRetry={() => window.location.reload()}
                />
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="wrap page">
                  <ChartSkeleton label="Opening view" />
                </div>
              }
            >
              <motion.div
                key={route}
                initial={{ opacity: 0.35, x: direction * 28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScrollMemory route={route} />
                {route === "home" && <Landing go={go} dark={dark} />}
                {route === "spending" && <Spending />}
                {route === "places" && (
                  <PlacesView
                    active={placesActive}
                    onActive={setPlacesActive}
                    jumpSignal={placeJump}
                  />
                )}
                {route === "collected" && <Collected />}
                {route === "my-tax" && <MyTax />}
                {!inApp && route !== "home" && (
                  <div className="wrap page not-found">
                    <p className="eyebrow">404 · Unmatched link</p>
                    <h1 tabIndex={-1}>Page not found</h1>
                    <p className="view-lede">
                      That link does not match a view in this app. Open the R100 or use the dock
                      below.
                    </p>
                    <Button onClick={() => go("home")}>Open the R100</Button>
                  </div>
                )}
              </motion.div>
            </Suspense>
          </ChartBoundary>
        </main>

        {route !== "home" && (
          <>
            <aside className="ask-region" aria-label="Ask My Tax SA">
              <ChatHost />
            </aside>
            <Dock route={route} go={go} />
          </>
        )}
        <SettingsSheet
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          theme={theme}
          setTheme={setTheme}
        />
      </div>
    </MotionConfig>
  );
}
