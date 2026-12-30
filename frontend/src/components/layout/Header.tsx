import { Menu, Moon, Sun } from "lucide-react";
import { useLocation } from "react-router-dom";
import pakairIcon from "../../assets/pakair-icon.jpg";
import { useTheme } from "../../contexts/ThemeContext";
import { Button } from "../ui/button";
import { NAV_ITEMS } from "./Sidebar";

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) ?? NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--card)]/95 px-4 backdrop-blur-sm md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden shrink-0"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>

        <div className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--border)] bg-white p-0.5">
          <img
            src={pakairIcon}
            alt="PakAir"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-semibold text-[var(--foreground)]">
            {currentNav.label}
          </p>
          <p className="hidden sm:block truncate text-xs text-[var(--muted-foreground)]">
            PakAir &middot; Pakistan&apos;s Air Quality Intelligence Platform
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleTheme}
          aria-label={
            theme === "light" ? "Switch to dark theme" : "Switch to light theme"
          }
          className="gap-2"
        >
          {theme === "light" ? (
            <>
              <Moon className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
              <span className="hidden sm:inline">Dark</span>
            </>
          ) : (
            <>
              <Sun className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
              <span className="hidden sm:inline">Light</span>
            </>
          )}
        </Button>
      </div>
    </header>
  );
}
