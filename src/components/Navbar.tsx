"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import {
  Sprout,
  CalendarDays,
  PlusCircle,
  CalendarCheck,
  Users,
  ChevronDown,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import ThemeToggle from "@/components/ThemeToggle";
import { useToast } from "@/components/ui/toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const menuItems = [
  {
    name: "Create Event",
    href: "/create-event",
    icon: PlusCircle,
  },
  {
    name: "Manage Events",
    href: "/manage-events",
    icon: CalendarCheck,
  },
  {
    name: "Joined Events",
    href: "/joined-events",
    icon: Users,
  },
];

const Navbar = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const router = useRouter();
  const toast = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();

  // Active Route Detection
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Sign Out
  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setMobileOpen(false);
      toast.success("Signed out", "You have been logged out safely.");
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Sign out failed", "Please try again.");
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      {/* Navbar Container */}
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-4">
        {/* Logo - Left */}
        <Link
          href="/"
          className="relative z-10 flex shrink-0 items-center gap-2"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white">
            <Sprout size={27} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Social <span className="text-green-600">Rise</span>
            </h1>

            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              Together for a better tomorrow
            </p>
          </div>
        </Link>

        {/* Upcoming Events - Absolute Center */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <Link
            href="/upcoming-events"
            aria-current={isActive("/upcoming-events") ? "page" : undefined}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              isActive("/upcoming-events")
                ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                : "text-slate-700 hover:bg-green-50 hover:text-green-600 dark:text-slate-300 dark:hover:bg-green-950/60 dark:hover:text-green-300"
            }`}
          >
            <CalendarDays size={19} />
            Upcoming Events
          </Link>
        </div>

        {/* Right Side - Theme + Authentication + Profile */}
        <div className="relative z-10 flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          <div className="hidden items-center gap-3 md:flex">
            {isPending ? (
              <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : user ? (
              /* Logged In User */
              <Popover>
                <PopoverTrigger
                  nativeButton={false}
                  render={
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-border p-1.5 pr-3 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                      aria-label="Open profile menu"
                    >
                      <Avatar className="size-10">
                        <AvatarImage
                          src={user.image ?? undefined}
                          alt={user.name || "User"}
                          referrerPolicy="no-referrer"
                        />

                        <AvatarFallback>
                          {user?.name?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>

                      <ChevronDown size={17} />
                    </button>
                  }
                />

                <PopoverContent align="end" className="w-64">
                  <PopoverHeader>
                    <PopoverTitle>{user.name || "Guest User"}</PopoverTitle>

                    <PopoverDescription>{user.email}</PopoverDescription>
                  </PopoverHeader>

                  <div className="my-2 border-t border-border" />

                  {/* Profile Menu Items */}
                  <div className="flex flex-col gap-1">
                    {menuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                            isActive(item.href)
                              ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                              : "text-slate-700 hover:bg-green-50 hover:text-green-600 dark:text-slate-300 dark:hover:bg-green-950/60 dark:hover:text-green-300"
                          }`}
                        >
                          <Icon size={18} />
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="my-2 border-t border-border" />

                  {/* Sign Out */}
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={handleSignOut}
                  >
                    <LogOut size={17} />
                    Sign Out
                  </Button>
                </PopoverContent>
              </Popover>
            ) : (
              /* Logged Out User */
              <>
                <Link
                  href="/login"
                  className={`rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold transition ${
                    isActive("/login")
                      ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                      : "text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/60"
                  }`}
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 hover:shadow-md ${
                    isActive("/signup") ? "bg-green-700" : "bg-green-600"
                  }`}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="relative z-10 rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-background px-4 py-4 shadow-lg md:hidden"
        >
          {/* Upcoming Events */}
          <Link
            href="/upcoming-events"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 font-semibold transition ${
              isActive("/upcoming-events")
                ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                : "text-slate-700 hover:bg-green-50 hover:text-green-600 dark:text-slate-300 dark:hover:bg-green-950/60 dark:hover:text-green-300"
            }`}
          >
            <CalendarDays size={20} />
            Upcoming Events
          </Link>

          <div className="my-3 border-t border-border" />

          {isPending ? (
            <div className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ) : user ? (
            <>
              {/* Mobile User Information */}
              <div className="flex items-center gap-3 rounded-lg bg-green-50 p-3 dark:bg-green-950/60">
                <Avatar className="size-11">
                  <AvatarImage
                    src={user.image || ""}
                    alt={user.name || "User"}
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback>
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-300">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Mobile Profile Menu */}
              <div className="mt-2 flex flex-col">
                {menuItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                        isActive(item.href)
                          ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                          : "text-slate-700 hover:bg-green-50 hover:text-green-600 dark:text-slate-300 dark:hover:bg-green-950/60 dark:hover:text-green-300"
                      }`}
                    >
                      <Icon size={19} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>

              <div className="my-3 border-t border-border" />

              {/* Mobile Sign Out */}
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleSignOut}
              >
                <LogOut size={17} />
                Sign Out
              </Button>
            </>
          ) : (
            /* Mobile Login + Sign Up */
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-green-600 px-4 py-2.5 text-center text-sm font-semibold text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/60"
              >
                Login
              </Link>

              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-green-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
