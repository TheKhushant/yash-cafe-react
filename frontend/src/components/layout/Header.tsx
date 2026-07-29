import { useQuery } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { LogOut, Menu, Search, Sun, Moon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { NAV_SECTIONS } from "@/lib/nav";
import { venuesService } from "@/lib/api/services/venues";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useSuperAdminScopeStore } from "@/stores/super-admin-scope-store";

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  super_admin: "Super Admin",
  user: "User",
};

function titleFor(pathname: string): string {
  const all = NAV_SECTIONS.flatMap((s) => s.items);
  const match = all.find(
    (i) => pathname === i.to || pathname.startsWith(i.to + "/")
  );

  return match?.label ?? "Dashboard";
}

export function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const setMobileOpen = useUiStore((s) => s.setMobileOpen);
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  const selectedVenueId = useSuperAdminScopeStore(
    (s) => s.selectedVenueId
  );
  const fromDate = useSuperAdminScopeStore((s) => s.fromDate);
  const toDate = useSuperAdminScopeStore((s) => s.toDate);

  const setSelectedVenueId = useSuperAdminScopeStore(
    (s) => s.setSelectedVenueId
  );
  const setDateRange = useSuperAdminScopeStore(
    (s) => s.setDateRange
  );

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isSuperAdmin = user?.role === "super_admin";

  const { data: venues = [] } = useQuery({
    queryKey: ["super-admin-venues"],
    queryFn: () => venuesService.list(),
    enabled: isSuperAdmin,
  });

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const initials = (user?.name ?? "A")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="flex min-h-16 items-center gap-3 px-4 sm:px-6">
        <button
          onClick={() => setMobileOpen(true)}
          className="grid size-9 place-items-center rounded-lg border text-muted-foreground hover:bg-accent lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <h2 className="truncate text-lg font-semibold text-foreground">
          {titleFor(pathname)}
        </h2>

        <div className="relative ml-auto hidden w-full max-w-xs md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search…" className="pl-9" />
        </div>

        <button
          onClick={toggleTheme}
          className="ml-2 grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
          title="Toggle theme"
        >
          {theme === "light" ? (
            <Moon className="size-5" />
          ) : (
            <Sun className="size-5" />
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="ml-2 flex items-center gap-2.5 rounded-full p-1 pr-3 transition-colors hover:bg-accent">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-foreground">
                {user?.name}
              </p>

              <p className="text-xs leading-tight text-muted-foreground">
                {ROLE_LABEL[user?.role ?? "user"]}
              </p>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-medium">{user?.name}</p>

              <p className="text-xs font-normal text-muted-foreground">
                {user?.email}
              </p>

              {user?.venueName && (
                <p className="mt-1 text-xs font-normal text-muted-foreground">
                  {user.venueName}
                </p>
              )}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* SUPER ADMIN GLOBAL FILTERS */}
      {isSuperAdmin && (
        <div className="flex flex-wrap items-center gap-3 border-t px-4 py-3 sm:px-6">
          <div className="min-w-[200px]">
            <Select
              value={selectedVenueId ?? "all"}
              onValueChange={(value) =>
                setSelectedVenueId(value === "all" ? null : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Admin / Branch" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Admins / Branches</SelectItem>

                {venues.map((venue) => (
                  <SelectItem key={venue.id} value={venue.id}>
                    {venue.name} - {venue.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Input
            type="date"
            value={fromDate}
            className="w-[160px]"
            onChange={(e) =>
              setDateRange(e.target.value, toDate)
            }
          />

          <Input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            className="w-[160px]"
            onChange={(e) =>
              setDateRange(fromDate, e.target.value)
            }
          />
        </div>
      )}
    </header>
  );
}