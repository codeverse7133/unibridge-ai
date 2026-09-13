import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { profile } from "@/data/unibridge";
import { useAuth } from "@/auth/AuthContext";
import { cn } from "@/lib/utils";

type NavEntry = { label: string; to: string; icon: LucideIcon; badge?: string };
type WorkspaceMode = "student" | "university" | "enterprise" | "admin";

const studentNav: NavEntry[] = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Discover jobs", to: "/jobs", icon: Search },
  {
    label: "My applications",
    to: "/applications",
    icon: BriefcaseBusiness,
    badge: "3",
  },
  { label: "Career events", to: "/events", icon: CalendarDays },
];

const studentSpace: NavEntry[] = [
  { label: "My profile", to: "/profile", icon: UserRound },
  { label: "University workspace", to: "/university", icon: GraduationCap },
];

const universityNav: NavEntry[] = [
  { label: "Overview", to: "/university", icon: LayoutDashboard },
  {
    label: "Student verification",
    to: "/university/students",
    icon: ClipboardCheck,
    badge: "24",
  },
  { label: "Employer partners", to: "/university/employers", icon: Building2 },
  { label: "Career events", to: "/university/events", icon: CalendarDays },
  { label: "Placement analytics", to: "/university/analytics", icon: Activity },
];

const enterpriseNav: NavEntry[] = [
  { label: "Overview", to: "/enterprise", icon: LayoutDashboard },
  {
    label: "Roles & campaigns",
    to: "/enterprise/jobs",
    icon: BriefcaseBusiness,
    badge: "8",
  },
  {
    label: "Candidate pipeline",
    to: "/enterprise/candidates",
    icon: UsersRound,
  },
  {
    label: "Interviews",
    to: "/enterprise/interviews",
    icon: CalendarDays,
    badge: "12",
  },
  { label: "Company profile", to: "/enterprise/settings", icon: Building2 },
];

const adminNav: NavEntry[] = [
  { label: "Control room", to: "/admin", icon: LayoutDashboard },
  {
    label: "Moderation queue",
    to: "/admin/moderation",
    icon: ShieldCheck,
    badge: "22",
  },
  {
    label: "Company verification",
    to: "/admin/companies",
    icon: FileCheck2,
    badge: "8",
  },
  { label: "Job quality", to: "/admin/jobs", icon: BriefcaseBusiness },
  { label: "Audit activity", to: "/admin/audit", icon: Activity },
];

const modeConfig: Record<
  WorkspaceMode,
  {
    label: string;
    section: string;
    home: string;
    name: string;
    initials: string;
    account: string;
    avatar: string;
    nav: NavEntry[];
    secondary?: NavEntry[];
    guide: string;
    guideLink: string;
  }
> = {
  student: {
    label: "Student workspace",
    section: "Workspace",
    home: "/",
    name: profile.name,
    initials: profile.initials,
    account: "Student account",
    avatar: "#f4b8a7",
    nav: studentNav,
    secondary: studentSpace,
    guide: "Your profile is a strong match for 12 new roles.",
    guideLink: "/jobs",
  },
  university: {
    label: "University workspace",
    section: "Career center",
    home: "/university",
    name: "RMIT Career Center",
    initials: "RC",
    account: "University staff",
    avatar: "#b8d86b",
    nav: universityNav,
    guide: "24 student profiles are waiting for verification.",
    guideLink: "/university/students",
  },
  enterprise: {
    label: "Enterprise workspace",
    section: "Hiring team",
    home: "/enterprise",
    name: "VNG Corporation",
    initials: "VN",
    account: "Hiring team",
    avatar: "#f3a54a",
    nav: enterpriseNav,
    guide: "12 high-fit candidates are ready for your next review.",
    guideLink: "/enterprise/candidates",
  },
  admin: {
    label: "Platform admin",
    section: "Operations",
    home: "/admin",
    name: "Platform Operations",
    initials: "PO",
    account: "Admin account",
    avatar: "#c5d7f0",
    nav: adminNav,
    guide: "22 items need a human review today.",
    guideLink: "/admin/moderation",
  },
};

function getMode(pathname: string): WorkspaceMode {
  if (pathname.startsWith("/university")) return "university";
  if (pathname.startsWith("/enterprise")) return "enterprise";
  if (pathname.startsWith("/admin")) return "admin";
  return "student";
}

function NavItem({ label, to, icon: Icon, badge }: NavEntry) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all",
          isActive
            ? "bg-[#dcebb1] text-[#132238] shadow-sm"
            : "text-[#a7b4c8] hover:bg-white/10 hover:text-white",
        )
      }
    >
      <Icon size={17} strokeWidth={1.8} />
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="rounded-full bg-[#ef6f67] px-2 py-0.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      )}
    </NavLink>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const mode = getMode(location.pathname);
  const config = modeConfig[mode];
  const pageName =
    location.pathname === config.home
      ? "Overview"
      : (config.nav
          .filter((item) => item.to !== config.home)
          .sort((a, b) => b.to.length - a.to.length)
          .find((item) => location.pathname.startsWith(item.to))?.label ??
        config.label);
  const permittedModes: Record<WorkspaceMode, WorkspaceMode[]> = {
    student: ["student"],
    university: ["university"],
    enterprise: ["enterprise"],
    admin: ["admin"],
  };
  const otherWorkspaces = (Object.keys(modeConfig) as WorkspaceMode[]).filter(
    (key) => key !== mode && permittedModes[mode].includes(key),
  );
  const identityName = user?.displayName ?? config.name;
  const identityInitials = identityName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f7f8f4] text-[#132238]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[#132238] px-4 py-5 transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-2 pb-8">
          <NavLink
            to={config.home}
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#dcebb1] text-[#132238] shadow-[0_0_0_5px_rgba(220,235,177,0.08)]">
              <Sparkles size={18} strokeWidth={2.5} />
            </span>
            <span className="text-[17px] font-extrabold tracking-[-0.04em] text-white">
              unibridge<span className="text-[#dcebb1]">.</span>
            </span>
          </NavLink>
          <button
            className="rounded-lg p-2 text-[#a7b4c8] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6e7e95]">
          {config.section}
        </div>
        <nav className="space-y-1">
          {config.nav.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </nav>
        {config.secondary && (
          <>
            <div className="mt-8 px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6e7e95]">
              Your space
            </div>
            <nav className="space-y-1">
              {config.secondary.map((item) => (
                <NavItem key={item.label} {...item} />
              ))}
            </nav>
          </>
        )}
        {otherWorkspaces.length > 0 && (
          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6e7e95]">
              Switch workspace
            </div>
            <nav className="space-y-1">
              {otherWorkspaces.map((key) => {
                const item = modeConfig[key];
                const Icon =
                  key === "university"
                    ? GraduationCap
                    : key === "enterprise"
                      ? Building2
                      : key === "admin"
                        ? ShieldCheck
                        : UserRound;
                return (
                  <NavLink
                    key={key}
                    to={item.home}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[11px] font-semibold text-[#8190a4] transition hover:bg-white/10 hover:text-white"
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
        <div className="mt-auto">
          <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <div className="mb-3 flex items-start justify-between">
              <Sparkles size={16} className="text-[#dcebb1]" />
              <span className="rounded-full bg-[#dcebb1]/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#dcebb1]">
                AI guide
              </span>
            </div>
            <p className="text-[12px] font-semibold leading-5 text-white">
              {config.guide}
            </p>
            <NavLink
              to={config.guideLink}
              className="mt-3 inline-flex text-[11px] font-bold text-[#dcebb1] hover:underline"
            >
              Open queue <span className="ml-1">→</span>
            </NavLink>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 px-2 pt-4">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-extrabold text-[#132238]"
              style={{ backgroundColor: config.avatar }}
            >
              {identityInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-white">
                {identityName}
              </p>
              <p className="truncate text-[10px] text-[#8d9bb0]">
                {config.account}
              </p>
            </div>
            <button
              onClick={() => void logout()}
              className="text-[#8d9bb0] hover:text-white"
              aria-label="Sign out"
            >
              <ChevronDown size={15} />
            </button>
          </div>
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-30 bg-[#132238]/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu overlay"
        />
      )}
      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[73px] items-center justify-between border-b border-[#e5e9df] bg-[#f7f8f4]/90 px-5 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-[#e2e7dc] bg-white p-2.5 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="hidden items-center gap-2 text-[12px] font-semibold text-[#8995a4] sm:flex">
              <span>{config.label}</span>
              <span>/</span>
              <span className="text-[#39495b]">{pageName}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button className="hidden items-center gap-2 rounded-xl border border-[#e2e7dc] bg-white px-3 py-2 text-[11px] font-bold text-[#39495b] transition hover:border-[#bdcd98] sm:flex">
              <CircleHelp size={15} /> Help center
            </button>
            <button
              className="relative rounded-xl border border-[#e2e7dc] bg-white p-2.5 text-[#617083] transition hover:text-[#132238]"
              aria-label="Notifications"
            >
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ef6f67] ring-2 ring-white" />
            </button>
            <div className="hidden h-7 w-px bg-[#e2e7dc] sm:block" />
            <button className="flex items-center gap-2 text-left">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-extrabold text-[#132238]"
                style={{ backgroundColor: config.avatar }}
              >
                {identityInitials}
              </div>
              <span className="hidden max-w-[140px] truncate text-[12px] font-bold text-[#39495b] md:block">
                {identityName}
              </span>
              <ChevronDown
                size={14}
                className="hidden text-[#8995a4] md:block"
              />
            </button>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
