import { lazy, Suspense, useState, useLayoutEffect } from "react";
import { MotionConfig, motion } from "motion/react";
import { useRoute } from "./lib/router";
import { useTheme } from "./lib/theme";
import { ChartBoundary, ChartSkeleton, InlineError } from "./ui/States";
import { Dock } from "./components/Dock";
import { TopBar } from "./components/TopBar";
import { SettingsSheet } from "./components/SettingsSheet";
import { ChatHost } from "./components/ChatHost";
import { Landing } from "./views/Landing";

const Spending = lazy(() => import("./views/Spending").then((m) => ({ default: m.Spending })));
const PlacesView = lazy(() =>
  import("./views/PlacesView").then((m) => ({ default: m.PlacesView })),
);
const Collected = lazy(() => import("./views/Collected").then((m) => ({ default: m.Collected })));
const MyTax = lazy(() => import("./views/MyTax").then((m) => ({ default: m.MyTax })));

const ALIASES: Record<string, string> = { tax: "my-tax", revenue: "collected" };
const APP_ROUTES = ["spending", "places", "collected", "my-tax"];

/** Which way the new view enters, following the order of the dock. */
function useDirection(position: number) {
  const [state, setState] = useState({ position, direction: 0 });
  if (state.position === position) return state.direction;
  const direction = Math.sign(position - state.position);
  setState({ position, direction });
  return direction;
}

function ResetScroll() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return null;
}
export function App() {
  const { dark, theme, setTheme } = useTheme();
  const { route: raw, go } = useRoute();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [placesActive, setPlacesActive] = useState(0);
  const [placeJump, setPlaceJump] = useState(0);
  const route = ALIASES[raw] ?? raw;
  const onLanding = route === "home";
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
                <ResetScroll />
                {onLanding && <Landing go={go} dark={dark} />}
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
                {!onLanding && !inApp && (
                  <div className="wrap page">
                    <InlineError
                      title="Page not found"
                      detail="That link does not match a view in this app."
                      onRetry={() => go("home")}
                    />
                  </div>
                )}
              </motion.div>
            </Suspense>
          </ChartBoundary>
        </main>

        {inApp && (
          <>
            <ChatHost />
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
