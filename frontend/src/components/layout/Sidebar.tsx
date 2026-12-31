import { NavLink } from "react-router-dom";
import {
  ChartColumn,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  TrendingUp,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import pakairIcon from "../../assets/pakair-icon.jpg";
import { cn } from "../../lib/utils";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", to: "/", icon: LayoutDashboard, end: true },
  { label: "Air Quality", to: "/air-quality", icon: Wind },
  { label: "Analytics", to: "/analytics", icon: ChartColumn },
  { label: "Forecasts", to: "/forecasts", icon: TrendingUp },
  { label: "PakAir Insight", to: "/assistant", icon: Sparkles },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  isCompact,
  showCollapseControl,
  onToggleCollapse,
  onNavigate,
  showMobileClose,
  onCloseMobile,
}: {
  isCompact: boolean;
  showCollapseControl: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  showMobileClose?: boolean;
  onCloseMobile?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-[var(--sidebar-border)]",
          isCompact ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <NavLink
          to="/"
          onClick={onNavigate}
          aria-label="PakAir Overview"
          className={cn(
            "flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded-lg",
            isCompact ? "justify-center" : "min-w-0 flex-1"
          )}
        >
          {isCompact ? (
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-sm">
              <img
                src={pakairIcon}
                alt="PakAir"
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-sm">
                <img
                  src={pakairIcon}
                  alt="PakAir logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate font-heading text-base font-bold tracking-tight text-white">
                  PakAir
                </p>
                <p className="truncate text-[11px] font-medium text-[var(--sidebar-muted)]">
                  Air Quality Intelligence
                </p>
              </div>
            </div>
          )}
        </NavLink>

        {showMobileClose && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--sidebar-muted)] transition-colors hover:bg-[var(--sidebar-hover)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={isCompact ? label : undefined}
            aria-label={isCompact ? label : undefined}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
                isCompact
                  ? "h-10 w-full justify-center px-0"
                  : "h-10 gap-3 px-3",
                isActive
                  ? "bg-[var(--sidebar-active)] text-white"
                  : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-white"
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[var(--primary)]"
                  />
                )}
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0",
                    isActive
                      ? "text-[var(--primary)]"
                      : "text-[var(--sidebar-muted)] group-hover:text-white"
                  )}
                  aria-hidden="true"
                />
                {!isCompact && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer brand tagline & desktop collapse toggle */}
      <div className="shrink-0 border-t border-[var(--sidebar-border)] p-3">
        {!isCompact && (
          <div className="mb-2 px-2">
            <p className="text-[11px] font-semibold tracking-wide text-[var(--primary)] uppercase">
              PakAir
            </p>
            <p className="mt-0.5 text-xs leading-snug text-[var(--sidebar-muted)]">
              See the Air. Understand the Future.
            </p>
          </div>
        )}

        {showCollapseControl && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex h-9 w-full items-center rounded-lg text-xs font-medium text-[var(--sidebar-muted)] transition-colors hover:bg-[var(--sidebar-hover)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
              isCompact ? "justify-center px-0" : "gap-2 px-2"
            )}
          >
            {isCompact ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Tablet icon rail (768px - 1023px) */}
      <aside className="hidden md:flex lg:hidden w-[72px] shrink-0 flex-col border-r border-[var(--sidebar-border)]">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            isCompact={true}
            showCollapseControl={false}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {/* Desktop expandable/collapsible sidebar (>= 1024px) */}
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col border-r border-[var(--sidebar-border)] transition-[width] duration-200",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            isCompact={collapsed}
            showCollapseControl={true}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {/* Mobile drawer (< 768px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl"
          >
            <SidebarContent
              isCompact={false}
              showCollapseControl={false}
              onToggleCollapse={onToggleCollapse}
              onNavigate={onCloseMobile}
              showMobileClose={true}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  );
}
