import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

const SIDEBAR_STORAGE_KEY = "pakair-sidebar-collapsed";

function readCollapsedPreference(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    readCollapsedPreference()
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  // The assistant page needs the full height and starts with a narrow menu.
  const isAssistant = useLocation().pathname === "/assistant";
  const [expandedHere, setExpandedHere] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors.
    }
  }, [collapsed]);

  return (
    <div className={`flex ${isAssistant ? "h-dvh overflow-hidden" : "min-h-screen"} w-full bg-[var(--background)] text-[var(--foreground)]`}>
      <Sidebar
        collapsed={isAssistant ? !expandedHere : collapsed}
        onToggleCollapse={() =>
          isAssistant ? setExpandedHere((prev) => !prev) : setCollapsed((prev) => !prev)
        }
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />

        {isAssistant ? (
          <main className="min-h-0 flex-1">{children}</main>
        ) : (
          <>
          <main className="flex-1 px-4 py-6 md:px-6 md:py-7 lg:px-8">
            <div className="mx-auto w-full max-w-[1280px]">{children}</div>
          </main>

          <footer className="border-t border-[var(--border-subtle)] px-4 py-4 md:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-1 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-semibold text-[var(--foreground)]">PakAir</span>{" "}
                &mdash; See the Air. Understand the Future.
              </p>
              <p>Historical daily dataset &amp; model forecasts. Not a live sensor feed.</p>
            </div>
          </footer>
          </>
        )}
      </div>
    </div>
  );
}
