import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  CircleUserRound,
  FileBarChart,
  FileSearch,
  FlaskConical,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Pill,
  ServerCog,
  ShieldCheck,
  Syringe,
  TriangleAlert,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/surveillance", label: "Disease Surveillance", icon: Activity },
  { to: "/admin/outbreaks", label: "Outbreaks", icon: MapIcon },
  { to: "/admin/risk-analysis", label: "AI Risk Analysis", icon: TriangleAlert },
  { to: "/admin/cases", label: "Cases", icon: FileSearch },
  { to: "/admin/laboratory", label: "Laboratory", icon: FlaskConical },
  { to: "/admin/drug-monitoring", label: "Drug & MRL Monitoring", icon: Pill },
  { to: "/admin/vaccination", label: "Vaccination", icon: Syringe },
  { to: "/admin/alerts", label: "Alerts", icon: Bell },
  { to: "/admin/reports", label: "Reports", icon: FileBarChart },
] as const;

export function JeevSarthiMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-navy-foreground/10 ring-1 ring-navy-foreground/25",
        className,
      )}
      aria-hidden="true"
    >
      <ShieldCheck className="size-6 text-saffron" />
    </span>
  );
}

function TopStrip() {
  return (
    <div className="bg-navy/95 text-navy-foreground/85 text-xs">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-2 px-4 py-1.5">
        <p>Government Digital Livestock Health Initiative</p>
        <nav aria-label="Utility" className="flex items-center gap-4">
          <button className="hover:text-saffron underline-offset-2 hover:underline">
            Accessibility
          </button>
          <button className="hover:text-saffron underline-offset-2 hover:underline">हिंदी</button>
          <button className="hover:text-saffron underline-offset-2 hover:underline">Help</button>
        </nav>
      </div>
    </div>
  );
}

function Header({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40">
      <TopStrip />
      <div className="bg-navy text-navy-foreground">
        <div className="mx-auto flex max-w-[1800px] items-center gap-3 px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-navy-foreground hover:bg-navy-foreground/10 lg:hidden"
            onClick={onMenu}
            aria-label="Open navigation menu"
          >
            <Menu className="size-5" />
          </Button>
          <JeevSarthiMark />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl leading-none font-bold tracking-wide">
                JEEVSARTHI
              </span>
              <span className="hidden text-xs opacity-80 sm:inline">
                Livestock Health &amp; Disease Monitoring
              </span>
            </div>
            <p className="mt-1 truncate text-xs opacity-75">
              AI-Enabled Livestock Health &amp; Drug Compliance Platform
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="border-saffron/60 text-saffron hidden rounded-sm border px-2 py-1 text-[11px] font-bold tracking-widest md:inline">
              ADMIN PORTAL
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hover:bg-navy-foreground/10 flex items-center gap-2 rounded-md px-2 py-1 text-left">
                  <CircleUserRound className="size-8" aria-hidden="true" />
                  <span className="hidden text-xs leading-tight sm:block">
                    <span className="block font-semibold">District Animal Husbandry Officer</span>
                    <span className="block opacity-75">Amravati Division</span>
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>District Animal Husbandry Officer</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Administrator Profile</DropdownMenuItem>
                <DropdownMenuItem>System Status</DropdownMenuItem>
                <DropdownMenuItem>Help &amp; Support</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate({ to: "/admin/login" })}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              size="sm"
              className="text-navy hidden bg-white md:inline-flex"
              onClick={() => navigate({ to: "/admin/login" })}
            >
              <LogOut className="size-4" /> Logout
            </Button>
          </div>
        </div>
      </div>
      <div className="tricolour-rule" />
    </header>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="flex h-full flex-col">
      <div className="border-sidebar-border border-b px-4 py-3">
        <p className="text-sidebar-foreground/70 text-[11px] font-bold tracking-[0.18em]">
          JEEVSARTHI ADMIN
        </p>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto py-2">
        <ul>
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className={cn(
                    "relative flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                      : "text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                  )}
                >
                  {active && (
                    <span className="bg-saffron absolute top-0 bottom-0 left-0 w-1" aria-hidden />
                  )}
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-sidebar-border text-sidebar-foreground/80 border-t py-2 text-sm">
        <div className="flex items-center gap-3 px-4 py-2">
          <ServerCog className="size-4" aria-hidden="true" />
          <span>System Status</span>
          <span className="bg-india-green ml-auto size-2 rounded-full" aria-hidden />
          <span className="text-[11px]">Online</span>
        </div>
        <button className="hover:bg-sidebar-accent/60 flex w-full items-center gap-3 px-4 py-2">
          <HelpCircle className="size-4" aria-hidden="true" />
          Help &amp; Support
        </button>
        <button className="hover:bg-sidebar-accent/60 flex w-full items-center gap-3 px-4 py-2">
          <CircleUserRound className="size-4" aria-hidden="true" />
          Administrator Profile
        </button>
      </div>
    </div>
  );
}

// function Footer() {
//   return (
//     <footer className="border-border bg-navy text-navy-foreground mt-8 border-t">
//       <div className="tricolour-rule" />
//       <div className="mx-auto grid max-w-[1800px] gap-6 px-4 py-6 md:grid-cols-2">
//         <div className="flex items-start gap-3">
//           <JeevSarthiMark />
//           <div>
//             <p className="font-display text-base font-bold">JeevSarthi</p>
//             <p className="text-xs opacity-80">Livestock Health &amp; Disease Monitoring</p>
//           </div>
//         </div>
//         <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:justify-end">
//           {["About JeevSarthi", "Accessibility", "Privacy", "Terms", "Help", "Contact"].map((l) => (
//             <button key={l} className="hover:text-saffron underline-offset-2 hover:underline">
//               {l}
//             </button>
//           ))}
//         </nav>
//       </div>
//       <div className="border-navy-foreground/15 border-t">
//         <div className="mx-auto max-w-[1800px] px-4 py-3 text-xs opacity-80">
//           <p>Smart India Hackathon 2026 Prototype</p>
//           <p>Demonstration interface — not an official government service.</p>
//         </div>
//       </div>
//     </footer>
//   );
// }

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}

export function PrototypeNote({ label = "Prototype interface • Demonstration data" }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="bg-warning-soft text-warning border-warning/30 inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-semibold">
          <TriangleAlert className="size-3.5" aria-hidden="true" />
          {label}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        All figures shown are demonstration data for a hackathon prototype.
      </TooltipContent>
    </Tooltip>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <Header onMenu={() => setMobileOpen(true)} />

      <div className="mx-auto flex w-full max-w-[1800px] flex-1">
        <aside className="bg-sidebar sticky top-[104px] hidden h-[calc(100vh-104px)] w-64 shrink-0 lg:block">
          <SidebarNav />
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              className="bg-navy/50 absolute inset-0"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
            <div className="bg-sidebar absolute top-0 bottom-0 left-0 w-72 shadow-xl">
              <div className="flex justify-end p-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-sidebar-foreground"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="size-5" />
                </Button>
              </div>
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-5 lg:px-6">{children}</main>
      </div>

      {/* <Footer /> */}
    </div>
  );
}
