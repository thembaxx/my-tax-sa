import { lazy, Suspense } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, CaretLeft } from "@phosphor-icons/react";
import { useRoute } from "./lib/router";
import { useTheme } from "./lib/theme";
import { ThemeToggle } from "./ui/ThemeToggle";
import { Button, IconButton } from "./ui/Button";
import { ChartBoundary, ChartSkeleton, InlineError } from "./ui/States";
import { Dock } from "./components/Dock";
import { Landing } from "./views/Landing";

const Spending = lazy(() => import("./views/Spending").then((m) => ({ default: m.Spending })));
const PlacesView = lazy(() =>
  import("./views/PlacesView").then((m) => ({ default: m.PlacesView })),
);
const Collected = lazy(() => import("./views/Collected").then((m) => ({ default: m.Collected })));
const MyTax = lazy(() => import("./views/MyTax").then((m) => ({ default: m.MyTax })));

const ALIASES: Record<string, string> = { tax: "my-tax", revenue: "collected" };

function Brand({ go }: { go: (to: string) => void }) {
  return (
    <button type="button" className="brand" onClick={() => go("home")} aria-label="My Tax SA home">
      <span className="brand-mark" aria-hidden>
        R100
      </span>
      <span className="brand-name">My Tax SA</span>
    </button>
  );
}

export function App() {
  const { dark, toggle } = useTheme();
  const { route: raw, go } = useRoute();
  const route = ALIASES[raw] ?? raw;
  const onLanding = route === "home";
  const appRoutes = ["spending", "places", "collected", "my-tax"];
  const inApp = appRoutes.includes(route);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app" data-theme={dark ? "dark" : "light"} data-testid="app">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="topbar" role="banner">
          <div className="topbar-inner wrap">
            {inApp ? (
              <IconButton label="Back to overview" onClick={() => go("home")}>
                <CaretLeft size={20} weight="bold" />
              </IconButton>
            ) : (
              <Brand go={go} />
            )}
            <div className="topbar-actions">
              <ThemeToggle dark={dark} onToggle={toggle} />
              {onLanding && (
                <Button
                  size="sm"
                  icon={<ArrowRight size={15} weight="bold" aria-hidden />}
                  onClick={() => go("spending")}
                >
                  Open app
                </Button>
              )}
            </div>
          </div>
        </header>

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
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={route}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {onLanding && <Landing go={go} dark={dark} />}
                  {route === "spending" && <Spending />}
                  {route === "places" && <PlacesView />}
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
              </AnimatePresence>
            </Suspense>
          </ChartBoundary>
        </main>

        {inApp && <Dock route={route} go={go} />}
      </div>
    </MotionConfig>
  );
}
